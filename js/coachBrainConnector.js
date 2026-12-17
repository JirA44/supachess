/* Liaison SupaCoachBrain ↔ échiquier : chrono impulsivité + badges + indices 1/3. */
"use strict";
(function (global) {
  function connectSupaCoachBrain() {
    const Brain = global.SupaChessUpgrade && global.SupaChessUpgrade.SupaCoachBrain;
    if (!Brain) {
      return {
        startPlayerTurnTimer() {},
        onPlayerMoveEvaluated() { return null; },
      };
    }

    const brain = new Brain();
    let moveTurnStartTime = (typeof performance !== "undefined" ? performance.now() : Date.now());
    let currentHints = null;
    let hintStep = 0;

    const summaryEl = document.getElementById("supa-brain-summary");
    const insightsEl = document.getElementById("supa-brain-insights");
    const hintsWrapper = document.getElementById("supa-progressive-hints");
    const nextHintBtn = document.getElementById("btn-next-hint");
    const hintDisplayEl = document.getElementById("supa-hint-display");

    nextHintBtn?.addEventListener("click", () => {
      if (!currentHints || !hintDisplayEl) return;
      hintStep++;
      if (hintStep === 1) {
        hintDisplayEl.innerHTML = `<strong>${currentHints.hint1_zone}</strong>`;
        if (nextHintBtn) nextHintBtn.textContent = "💡 Demander un indice progressif (2/3)";
      } else if (hintStep === 2) {
        hintDisplayEl.innerHTML += `<br><strong>${currentHints.hint2_piece}</strong>`;
        if (nextHintBtn) nextHintBtn.textContent = "💡 Révéler le coup exact (3/3)";
      } else {
        hintDisplayEl.innerHTML += `<br><span style="color:#34d399;"><strong>${currentHints.hint3_action}</strong></span>`;
        if (nextHintBtn) {
          nextHintBtn.disabled = true;
          nextHintBtn.textContent = "✅ Tous les indices affichés";
        }
      }
    });

    function startPlayerTurnTimer() {
      moveTurnStartTime = typeof performance !== "undefined" ? performance.now() : Date.now();
    }

    function onPlayerMoveEvaluated({
      fenBefore,
      userMoveSan,
      bestMoveSan,
      evalBefore,
      evalAfter,
      forcedOverCoachCount = 0,
    }) {
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();
      const durationSec = (now - moveTurnStartTime) / 1000;
      const result = brain.analyzePositionAndMove({
        fenBefore,
        userMoveSan,
        bestMoveSan,
        evalBefore,
        evalAfter,
        moveDurationSec: durationSec,
        forcedOverCoachCount,
      });

      if (summaryEl) summaryEl.textContent = result.coachSummary;

      if (insightsEl) {
        insightsEl.innerHTML = (result.insights || []).map((item) => `
          <div class="supa-brain-insight">
            <strong>${item.tag} :</strong> ${item.text}
          </div>
        `).join("");
      }

      if (result.progressiveHints && hintsWrapper && nextHintBtn && hintDisplayEl) {
        currentHints = result.progressiveHints;
        hintStep = 0;
        hintsWrapper.hidden = false;
        hintsWrapper.style.display = "block";
        hintDisplayEl.innerHTML = "";
        nextHintBtn.disabled = false;
        nextHintBtn.textContent = "💡 Demander un indice progressif (1/3)";
      } else if (hintsWrapper) {
        hintsWrapper.hidden = true;
        hintsWrapper.style.display = "none";
        currentHints = null;
      }

      startPlayerTurnTimer();
      return result;
    }

    startPlayerTurnTimer();
    return { startPlayerTurnTimer, onPlayerMoveEvaluated };
  }

  global.SupaChessUpgrade = global.SupaChessUpgrade || {};
  global.SupaChessUpgrade.connectSupaCoachBrain = connectSupaCoachBrain;
})(typeof window !== "undefined" ? window : globalThis);
