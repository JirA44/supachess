(function (root) {
  "use strict";

  const files = [
    "./curriculum-seeds/00-regles-notation-materiel.js",
    "./curriculum-seeds/01-tactique-strategie.js",
    "./curriculum-seeds/02-calcul-ouverture-milieu.js",
    "./curriculum-seeds/03-finales-moteurs-histoire.js",
    "./curriculum-seeds/04-tournoi-ethique.js",
    "./curriculum-seeds/05-savoir-faire.js",
  ];

  if (typeof require === "function") {
    for (const file of files) {
      try {
        require(file);
      } catch (error) {
        if (!/Cannot find module/.test(String(error && error.message))) throw error;
      }
    }
  }

  const seeds = root.SupaChessCurriculumSeeds || [];
  if (typeof module !== "undefined" && module.exports) module.exports = seeds;
})(typeof globalThis !== "undefined" ? globalThis : this);
