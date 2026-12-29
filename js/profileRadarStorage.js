/* Persistance / export du Radar 5 axes + badges VIP. */
"use strict";
(function (global) {
  const PROFILE_KEY = "supachess_player_radar_v1";

  class PlayerProfileTracker {
    constructor() {
      this.profile = this.load() || {
        gamesAnalyzed: 0,
        radar: {
          safety: 60,
          tactics: 60,
          structure: 60,
          initiative: 60,
          endgame: 60,
        },
        unlockedBadges: [],
      };
    }

    updateAfterGame(gameMetrics, radarContainerEl) {
      this.profile.gamesAnalyzed++;
      const alpha = 0.25;
      for (const axis of ["safety", "tactics", "structure", "initiative", "endgame"]) {
        if (typeof gameMetrics[axis] === "number") {
          const current = this.profile.radar[axis];
          const updated = Math.round(current * (1 - alpha) + gameMetrics[axis] * alpha);
          this.profile.radar[axis] = Math.max(5, Math.min(100, updated));
        }
      }
      this.checkMilestones();
      this.save();
      this.renderBadges();
      radarContainerEl = radarContainerEl || (typeof document !== "undefined" ? document.getElementById("supa-skill-radar-box") : null);
      if (radarContainerEl && global.SupaChessUpgrade?.renderSkillRadar) {
        global.SupaChessUpgrade.renderSkillRadar(radarContainerEl, this.profile.radar);
      } else if (radarContainerEl) {
        this.renderSimpleRadar(radarContainerEl, this.profile.radar);
      }
      return this.profile;
    }

    renderSimpleRadar(container, radar) {
      if (!container) return;
      const axes = [
        ["safety", "Sécurité"],
        ["tactics", "Tactique"],
        ["structure", "Structure"],
        ["initiative", "Initiative"],
        ["endgame", "Finales"],
      ];
      container.innerHTML = '<strong>Radar de compétence</strong>' + axes.map(([key, label]) => {
        const value = radar[key] || 0;
        return `<div class="supa-radar-bar"><span>${label}</span><strong>${value}</strong>
          <i style="display:block;height:8px;border-radius:999px;background:linear-gradient(90deg,#0284c7,#9333ea);width:${value}%"></i></div>`;
      }).join("");
    }

    checkMilestones() {
      const r = this.profile.radar;
      const rules = [
        { id: "iron_shield", label: "🛡️ Bouclier d’Acier (Sécurité ≥ 85)", cond: r.safety >= 85 },
        { id: "tactical_vision", label: "⚡ Œil de Lynx (Tactique ≥ 85)", cond: r.tactics >= 85 },
        { id: "pawn_architect", label: "⚓ Architecte (Structure ≥ 85)", cond: r.structure >= 85 },
        { id: "initiative_master", label: "⚔️ Maître de l’Initiative (Initiative ≥ 85)", cond: r.initiative >= 85 },
        { id: "syzygy_master", label: "👑 Maître des Finales (Finales ≥ 85)", cond: r.endgame >= 85 },
      ];
      for (const rule of rules) {
        if (rule.cond && !this.profile.unlockedBadges.includes(rule.id)) {
          this.profile.unlockedBadges.push(rule.id);
        }
      }
      this._badgeRules = rules;
    }

    renderBadges() {
      if (typeof document === "undefined") return;
      const box = document.getElementById("supa-unlocked-badges");
      if (!box) return;
      this.checkMilestones();
      const rules = this._badgeRules || [];
      const unlocked = new Set(this.profile.unlockedBadges);
      box.innerHTML = rules
        .filter((rule) => unlocked.has(rule.id))
        .map((rule) => `<span class="supa-badge">${rule.label}</span>`)
        .join("");
    }

    exportProfileJson() {
      const dataStr = JSON.stringify(this.profile, null, 2);
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `supachess-profil-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }

    async importProfileJson(file) {
      try {
        const data = JSON.parse(await file.text());
        const axes = ["safety", "tactics", "structure", "initiative", "endgame"];
        if (!data || !Number.isInteger(data.gamesAnalyzed) || data.gamesAnalyzed < 0 ||
            !data.radar || !axes.every(key => Number.isFinite(data.radar[key]) && data.radar[key] >= 5 && data.radar[key] <= 100) ||
            !Array.isArray(data.unlockedBadges) || !data.unlockedBadges.every(id => typeof id === "string")) {
          throw new Error("Profil invalide");
        }
        this.profile = {
          gamesAnalyzed: data.gamesAnalyzed,
          radar: Object.fromEntries(axes.map(key => [key, data.radar[key]])),
          unlockedBadges: [...new Set(data.unlockedBadges)]
        };
        this.save();
        this.renderBadges();
        const container = typeof document !== "undefined" ? document.getElementById("supa-skill-radar-box") : null;
        if (container) this.renderSimpleRadar(container, this.profile.radar);
        return this.profile;
      } catch (_) {
        throw new Error("Profil invalide");
      }
    }

    metricsFromMoveGrades(moveGrades) {
      const grades = Array.isArray(moveGrades) ? moveGrades : [];
      const rated = grades.filter((g) => g && g.category && g.category !== "unrated");
      if (!rated.length) {
        return { safety: 60, tactics: 60, structure: 60, initiative: 60, endgame: 60 };
      }
      const blunders = rated.filter((g) => g.category === "blunder").length;
      const errors = rated.filter((g) => g.category === "error" || g.category === "mistake").length;
      const goods = rated.filter((g) => ["brilliant", "best", "very-good", "good"].includes(g.category)).length;
      const losses = rated.map((g) => Number(g.lossCp)).filter(Number.isFinite);
      const meanLoss = losses.length ? losses.reduce((a, b) => a + b, 0) / losses.length : 40;
      const safety = Math.max(5, Math.min(100, Math.round(100 - (blunders / rated.length) * 120 - meanLoss / 4)));
      const tactics = Math.max(5, Math.min(100, Math.round(100 - (errors / rated.length) * 100)));
      const structure = Math.max(5, Math.min(100, Math.round(55 + (goods / rated.length) * 45)));
      const initiative = Math.max(5, Math.min(100, Math.round(50 + (goods / Math.max(1, rated.length)) * 50 - blunders * 5)));
      const endgame = Math.max(5, Math.min(100, Math.round(60 + (goods - errors) * 3)));
      return { safety, tactics, structure, initiative, endgame };
    }

    load() {
      try { return JSON.parse(global.localStorage.getItem(PROFILE_KEY)); }
      catch { return null; }
    }

    save() {
      try { global.localStorage.setItem(PROFILE_KEY, JSON.stringify(this.profile)); }
      catch (_) {}
    }
  }

  function bootProfileUi() {
    if (!global.SupaChessUpgrade) return;
    const tracker = global.SupaChessPlayerProfile || new PlayerProfileTracker();
    global.SupaChessUpgrade.profileTracker = tracker;
    const container = document.getElementById("supa-skill-radar-box");
    if (container) tracker.renderSimpleRadar(container, tracker.profile.radar);
    tracker.renderBadges();
    /* Radar / badges / export sont montés dans le modal Profil.
       Ici on prépare seulement le tracker (pas d’UI sous l’échiquier). */
  }

  global.SupaChessUpgrade = global.SupaChessUpgrade || {};
  global.SupaChessUpgrade.PlayerProfileTracker = PlayerProfileTracker;
  if (typeof document !== "undefined") {
    global.SupaChessPlayerProfile = new PlayerProfileTracker();
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootProfileUi);
    else bootProfileUi();
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { PlayerProfileTracker };
})(typeof window !== "undefined" ? window : globalThis);
