(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    root.SupaCore = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function apiUrl() {
    if (typeof window !== "undefined" && window.SUPACORE_API_URL) {
      return String(window.SUPACORE_API_URL).replace(/\/$/, "");
    }
    return "http://127.0.0.1:8787";
  }

  function projectId() {
    if (typeof window !== "undefined" && window.SUPACORE_PROJECT_ID) {
      return window.SUPACORE_PROJECT_ID;
    }
    return "supachess";
  }

  function userId() {
    if (typeof window === "undefined") return "";
    if (window.SUPACORE_USER_ID) return String(window.SUPACORE_USER_ID);
    try {
      return window.localStorage.getItem("supacore_uid") || "";
    } catch (error) {
      return "";
    }
  }

  function headers() {
    const result = { "Content-Type": "application/json" };
    const uid = userId();
    if (uid) result["x-user-id"] = uid;
    return result;
  }

  function setUid(uid) {
    if (!uid) return;
    if (typeof window === "undefined") return;
    window.SUPACORE_USER_ID = uid;
    try {
      window.localStorage.setItem("supacore_uid", uid);
    } catch (error) {
      return;
    }
  }

  function publish(data) {
    if (typeof window === "undefined") return;
    window.SupaCoreState = data || {};
    window.isUserVip = Boolean(data && data.isVip);
    window.dispatchEvent(new CustomEvent("supacore:vip", { detail: window.SupaCoreState }));
  }

  async function me() {
    if (!userId()) {
      publish({ isVip: false, authenticated: false });
      return { isVip: false, authenticated: false };
    }
    const response = await fetch(apiUrl() + "/api/me", {
      headers: Object.assign({}, headers(), { "x-project-id": projectId() })
    });
    if (!response.ok) {
      publish({ isVip: false, error: "acces indisponible" });
      return { isVip: false, error: "acces indisponible" };
    }
    const data = await response.json();
    publish(data);
    return data;
  }

  async function plans() {
    const response = await fetch(apiUrl() + "/api/plans", { headers: headers() });
    if (!response.ok) return { plans: [] };
    return response.json();
  }

  async function checkout(plan, provider) {
    const payload = {
      plan: plan,
      provider: provider || "stripe",
      projectId: projectId()
    };
    const response = await fetch(apiUrl() + "/api/billing/create-checkout", {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(function () {
      return { error: "reponse illisible" };
    });
    if (!response.ok) {
      const error = new Error(data.error || "checkout refuse");
      error.code = response.status;
      throw error;
    }
    if (data.url) {
      window.location.href = data.url;
      return data;
    }
    if (data.sandbox) {
      await me();
      return data;
    }
    return data;
  }

  function isVip() {
    return typeof window !== "undefined" && Boolean(window.SupaCoreState && window.SupaCoreState.isVip);
  }

  return {
    apiUrl: apiUrl,
    projectId: projectId,
    userId: userId,
    setUid: setUid,
    me: me,
    plans: plans,
    checkout: checkout,
    isVip: isVip
  };
});
