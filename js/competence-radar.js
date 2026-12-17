/* competence-radar.js — radar de compétence calculé sur les notes de coups RÉELLES.
   Aucune valeur n'est codée en dur : chaque axe est une fonction des demi-coups
   notés (perte en centipions, catégories). Sans historique suffisant, le radar
   n'est pas dessiné et l'interface affiche « données insuffisantes ».
   Exportable en CommonJS pour les tests node --test. */
"use strict";
const SupaChessCompetenceRadar = (() => {
  const MIN_SAMPLE = 8;
  const RATED_CATEGORIES = new Set(["brilliant", "best", "very-good", "good", "ok", "inaccuracy", "error", "mistake", "blunder"]);
  const GOOD_CATEGORIES = new Set(["brilliant", "best", "very-good", "good"]);
  const ERROR_CATEGORIES = new Set(["error", "mistake", "blunder"]);

  const AXIS_DEFINITIONS = [
    { key: "precision", label: "Précision", metric: "perte moyenne", unit: "cp" },
    { key: "tactics", label: "Tactique", metric: "coups en erreur", unit: "%" },
    { key: "choices", label: "Choix", metric: "coups de qualité", unit: "%" },
    { key: "regularity", label: "Régularité", metric: "écart-type", unit: "cp" },
    { key: "progress", label: "Progression", metric: "perte moyenne", unit: "cp" },
  ];

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const round1 = (value) => Math.round(value * 10) / 10;

  function usableEntries(entries) {
    return (Array.isArray(entries) ? entries : []).filter((entry) => {
      if (!entry || typeof entry !== "object") return false;
      if (!RATED_CATEGORIES.has(entry.category)) return false;
      return entry.lossCp === null || entry.lossCp === undefined || Number.isFinite(Number(entry.lossCp));
    });
  }

  function lossesOf(entries) {
    const values = [];
    for (const entry of entries) {
      const loss = Number(entry.lossCp);
      if (Number.isFinite(loss)) values.push(Math.max(0, loss));
    }
    return values;
  }

  function average(values) {
    if (!values.length) return null;
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }

  function standardDeviation(values) {
    if (values.length < 2) return null;
    const mean = average(values);
    const variance = values.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / values.length;
    return Math.sqrt(variance);
  }

  /* Regroupe les demi-coups notés de plusieurs parties. */
  function collectEntries(games) {
    const all = [];
    for (const game of Array.isArray(games) ? games : []) {
      if (!game) continue;
      for (const entry of Array.isArray(game.moveGrades) ? game.moveGrades : []) {
        if (!entry) continue;
        all.push({ ...entry, gameId: game.id || null });
      }
    }
    return all;
  }

  function computeRadar(entries) {
    const rated = usableEntries(entries);
    const sampleSize = rated.length;
    if (sampleSize < MIN_SAMPLE) {
      return {
        status: "INSUFFICIENT_DATA",
        sampleSize,
        minSample: MIN_SAMPLE,
        axes: AXIS_DEFINITIONS.map((axis) => ({ key: axis.key, label: axis.label, value: null, metric: axis.metric, unit: axis.unit, detail: null })),
        total: null,
        message: `Données insuffisantes : ${sampleSize} demi-coup(s) noté(s) sur ${MIN_SAMPLE} minimum. Joue des parties analysées pour activer le radar.`,
      };
    }
    const losses = lossesOf(rated);
    const meanLoss = average(losses);
    const deviation = standardDeviation(losses);
    const errorCount = rated.filter((entry) => ERROR_CATEGORIES.has(entry.category)).length;
    const goodCount = rated.filter((entry) => GOOD_CATEGORIES.has(entry.category)).length;
    const errorRate = (errorCount / sampleSize) * 100;
    const goodRate = (goodCount / sampleSize) * 100;

    const half = Math.floor(rated.length / 2);
    const firstHalf = lossesOf(rated.slice(0, half));
    const secondHalf = lossesOf(rated.slice(half));
    const firstMean = average(firstHalf);
    const secondMean = average(secondHalf);

    const precisionValue = meanLoss === null ? null : clamp(100 - meanLoss / 2.5, 0, 100);
    const tacticsValue = clamp(100 - errorRate * 4, 0, 100);
    const choicesValue = clamp(goodRate * 1.25, 0, 100);
    const regularityValue = deviation === null ? null : clamp(100 - deviation / 2.5, 0, 100);
    const progressValue = firstMean === null || secondMean === null ? null : clamp(50 + (firstMean - secondMean) * 0.25, 0, 100);

    const axes = [
      {
        key: "precision",
        label: "Précision",
        value: precisionValue === null ? null : round1(precisionValue),
        metric: "perte moyenne",
        unit: "cp",
        detail: meanLoss === null ? "Aucune perte mesurée" : `${round1(meanLoss)} cp perdus par demi-coup`,
      },
      {
        key: "tactics",
        label: "Tactique",
        value: round1(tacticsValue),
        metric: "coups en erreur",
        unit: "%",
        detail: `${round1(errorRate)} % des demi-coups notés (${errorCount}/${sampleSize})`,
      },
      {
        key: "choices",
        label: "Choix",
        value: round1(choicesValue),
        metric: "coups de qualité",
        unit: "%",
        detail: `${round1(goodRate)} % de coups de qualité ou mieux (${goodCount}/${sampleSize})`,
      },
      {
        key: "regularity",
        label: "Régularité",
        value: regularityValue === null ? null : round1(regularityValue),
        metric: "écart-type",
        unit: "cp",
        detail: deviation === null ? "Écart-type indisponible" : `${round1(deviation)} cp d'écart-type sur les pertes`,
      },
      {
        key: "progress",
        label: "Progression",
        value: progressValue === null ? null : round1(progressValue),
        metric: "perte moyenne",
        unit: "cp",
        detail: firstMean === null || secondMean === null
          ? "Comparaison impossible"
          : `${round1(firstMean)} cp puis ${round1(secondMean)} cp (début / fin d'historique)`,
      },
    ];

    const scored = axes.filter((axis) => axis.value !== null);
    const total = scored.length ? round1(scored.reduce((sum, axis) => sum + axis.value, 0) / scored.length) : null;
    return {
      status: "OK",
      sampleSize,
      minSample: MIN_SAMPLE,
      axes,
      total,
      message: `Radar calculé sur ${sampleSize} demi-coups notés.`,
    };
  }

  /* Géométrie pure du radar (testable hors DOM). */
  function buildRadarGeometry(result, options) {
    const settings = options || {};
    const size = Number(settings.size) || 260;
    const center = { x: size / 2, y: size / 2 };
    const radius = size / 2 - (Number(settings.padding) || 34);
    const axes = (result && Array.isArray(result.axes) ? result.axes : []).slice(0, 5);
    const step = (Math.PI * 2) / (axes.length || 5);
    const points = axes.map((axis, index) => {
      const angle = -Math.PI / 2 + index * step;
      const value = axis && typeof axis.value === "number" ? clamp(axis.value, 0, 100) : null;
      const ratio = value === null ? 0 : value / 100;
      return {
        key: axis.key,
        label: axis.label,
        value,
        axis: { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius },
        point: value === null ? null : { x: center.x + Math.cos(angle) * radius * ratio, y: center.y + Math.sin(angle) * radius * ratio },
      };
    });
    const polygon = points.filter((item) => item.point).map((item) => `${item.point.x.toFixed(1)},${item.point.y.toFixed(1)}`).join(" ");
    return { size, center, radius, points, polygon };
  }

  function renderRadar(container, result) {
    if (!container || typeof container.replaceChildren !== "function") return null;
    container.replaceChildren();
    const data = result || { status: "INSUFFICIENT_DATA", axes: [], sampleSize: 0, minSample: MIN_SAMPLE };
    if (data.status !== "OK") {
      const message = document.createElement("p");
      message.className = "competence-radar-empty";
      message.textContent = data.message || "Données insuffisantes pour calculer le radar de compétence.";
      container.appendChild(message);
      return message;
    }
    const geometry = buildRadarGeometry(data, { size: 260, padding: 36 });
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "competence-radar-svg");
    svg.setAttribute("viewBox", `0 0 ${geometry.size} ${geometry.size}`);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", `Radar de compétence : ${data.axes.map((axis) => `${axis.label} ${axis.value}/100`).join(", ")}`);
    for (const item of geometry.points) {
      const spoke = document.createElementNS("http://www.w3.org/2000/svg", "line");
      spoke.setAttribute("x1", String(geometry.center.x));
      spoke.setAttribute("y1", String(geometry.center.y));
      spoke.setAttribute("x2", String(item.axis.x));
      spoke.setAttribute("y2", String(item.axis.y));
      spoke.setAttribute("class", "competence-radar-spoke");
      svg.appendChild(spoke);
      const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
      label.setAttribute("x", String(item.axis.x));
      label.setAttribute("y", String(item.axis.y));
      label.setAttribute("class", "competence-radar-label");
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("dominant-baseline", "middle");
      label.textContent = `${item.label} ${item.value === null ? "—" : item.value}`;
      svg.appendChild(label);
    }
    if (geometry.polygon) {
      const polygon = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
      polygon.setAttribute("points", geometry.polygon);
      polygon.setAttribute("class", "competence-radar-polygon");
      svg.appendChild(polygon);
    }
    container.appendChild(svg);
    const caption = document.createElement("p");
    caption.className = "competence-radar-caption";
    caption.textContent = `${data.message} Score moyen : ${data.total}/100.`;
    container.appendChild(caption);
    return svg;
  }

  function initCompetenceRadar(options) {
    if (typeof document === "undefined") return null;
    const settings = options || {};
    const container = settings.container || document.getElementById("competence-radar-content") || document.getElementById("competence-radar");
    const panel = settings.panel || document.getElementById("competence-radar");
    const button = settings.button || document.getElementById("btn-competence-radar-refresh");
    const storage = settings.storage || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!container) return null;

    function loadGames() {
      try {
        const raw = storage && storage.getItem ? storage.getItem("supachess_games") : null;
        const parsed = JSON.parse(raw || "[]");
        return Array.isArray(parsed) ? parsed : [];
      } catch (_error) { return []; }
    }

    function refresh() {
      let entries = collectEntries(loadGames());
      let game = null;
      try { game = typeof state !== "undefined" ? state : (typeof window !== "undefined" ? window.SupaChessGameState || null : null); } catch (_error) { game = null; }
      if (game && Array.isArray(game.moveGradeHistory)) entries = entries.concat(game.moveGradeHistory);
      const result = computeRadar(entries);
      renderRadar(container, result);
      if (panel) panel.hidden = false;
      return result;
    }

    if (button && typeof button.addEventListener === "function") button.addEventListener("click", refresh);
    refresh();
    return { refresh };
  }

  return {
    MIN_SAMPLE,
    AXIS_DEFINITIONS,
    usableEntries,
    collectEntries,
    computeRadar,
    buildRadarGeometry,
    renderRadar,
    initCompetenceRadar,
  };
})();
if (typeof module !== "undefined" && module.exports) module.exports = SupaChessCompetenceRadar;
if (typeof window !== "undefined") {
  window.SupaChessCompetenceRadar = SupaChessCompetenceRadar;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { window.SupaChessCompetenceRadarPanel = SupaChessCompetenceRadar.initCompetenceRadar(); });
    else window.SupaChessCompetenceRadarPanel = SupaChessCompetenceRadar.initCompetenceRadar();
  }
}
