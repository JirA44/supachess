/* Live account + distinct-browser counters shared across SupaChess sites.
 *
 * Metric shown: distinct browser profiles that kept a stable localStorage id
 * (`supachess_device_id`). This is NOT unique IPs or unique people — static
 * GitHub Pages has no server-side IP log available to the client.
 *
 * Legacy `unique_visitors` (weak UA/screen/timezone hash) inflated on every
 * browser update / agent change and is no longer incremented or displayed.
 */
(function () {
  "use strict";

  var DEVICE_STORAGE_KEY = "supachess_device_id";
  var SESSION_TRACK_KEY = "cn_visit_tracked";
  var accountOutput = document.getElementById("registered-members-count");
  var visitorOutput = document.getElementById("unique-visitors-count");
  var labels = {
    accounts: "Comptes inscrits",
    visitors: "Appareils distincts (navigateur)"
  };
  var visitorTitle =
    "Compteur = profils navigateur avec identifiant localStorage stable. " +
    "Pas un décompte d’adresses IP (indisponible côté client sur GitHub Pages).";

  function unavailable(output) {
    if (output) output.hidden = true;
  }

  function showCount(output, label, value, title) {
    if (!output) return;
    if (!Number.isSafeInteger(value) || value <= 0) {
      unavailable(output);
      return;
    }
    var locale = document.documentElement.lang === "en" ? "en-US" : "fr-FR";
    output.textContent = label + " : " + new Intl.NumberFormat(locale).format(value);
    if (title) output.title = title;
    output.hidden = false;
  }

  function looksLikeBot() {
    try {
      if (navigator.webdriver) return true;
    } catch (_error) { /* ignore */ }
    var ua = String(navigator.userAgent || "").toLowerCase();
    return /(?:^|[^a-z])(?:bot|crawl|spider|slurp|headless|preview|facebookexternalhit|bytespider)(?:[^a-z]|$)/.test(ua);
  }

  function getStableDeviceId() {
    try {
      var existing = window.localStorage.getItem(DEVICE_STORAGE_KEY);
      if (existing && /^[a-f0-9]{32}$/.test(existing)) return existing;

      var id;
      if (window.crypto && typeof window.crypto.randomUUID === "function") {
        id = window.crypto.randomUUID().replace(/-/g, "");
      } else {
        id = "";
        for (var i = 0; i < 32; i++) {
          id += Math.floor(Math.random() * 16).toString(16);
        }
      }
      window.localStorage.setItem(DEVICE_STORAGE_KEY, id);
      return id;
    } catch (_error) {
      // Private mode / blocked storage: do not invent ephemeral uniques.
      return null;
    }
  }

  function trackVisit(database) {
    if (looksLikeBot()) return;

    try {
      if (window.sessionStorage.getItem(SESSION_TRACK_KEY)) return;
      window.sessionStorage.setItem(SESSION_TRACK_KEY, "1");
    } catch (_error) {
      return;
    }

    var counters = database.collection("site_stats").doc("counters");
    counters.set({
      total_visits: firebase.firestore.FieldValue.increment(1)
    }, { merge: true }).catch(function () { });

    var deviceId = getStableDeviceId();
    if (!deviceId) return;

    var fingerprint = "v_" + deviceId;
    var visitor = database.collection("visitors").doc(fingerprint);
    visitor.get().then(function (snapshot) {
      if (snapshot.exists) {
        return visitor.update({
          last_visit: firebase.firestore.FieldValue.serverTimestamp(),
          visit_count: firebase.firestore.FieldValue.increment(1)
        });
      }
      return visitor.set({
        first_visit: firebase.firestore.FieldValue.serverTimestamp(),
        last_visit: firebase.firestore.FieldValue.serverTimestamp(),
        visit_count: 1
      }).then(function () {
        // New honest counter — do not touch legacy unique_visitors.
        return counters.set({
          unique_devices: firebase.firestore.FieldValue.increment(1)
        }, { merge: true });
      });
    }).catch(function () { });
  }

  try {
    if (typeof firebase === "undefined" || !firebase.firestore) {
      unavailable(accountOutput);
      unavailable(visitorOutput);
      return;
    }

    var config = {
      apiKey: "AIzaSyA8duVGo5Vgzn7VXyDTJcdkvThVElYmTss",
      authDomain: "chessnova.firebaseapp.com",
      projectId: "chessnova",
      storageBucket: "chessnova.firebasestorage.app",
      messagingSenderId: "260734552934",
      appId: "1:260734552934:web:c2bf0995c1dd72d87896a7"
    };

    var app = firebase.apps.length ? firebase.app() : firebase.initializeApp(config);
    var database = firebase.firestore(app);
    trackVisit(database);
    database.collection("site_stats").doc("counters").onSnapshot(function (snapshot) {
      if (!snapshot.exists) {
        unavailable(accountOutput);
        unavailable(visitorOutput);
        return;
      }
      var data = snapshot.data();
      showCount(accountOutput, labels.accounts, data.registered_users);
      showCount(visitorOutput, labels.visitors, data.unique_devices, visitorTitle);
    }, function () {
      unavailable(accountOutput);
      unavailable(visitorOutput);
    });
  } catch (_error) {
    unavailable(accountOutput);
    unavailable(visitorOutput);
  }
})();
