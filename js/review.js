/* review.js — analyse complète d'un PGN collé : Stockfish coup par coup
   (multipv 2, movetime 400), classification (?! ≥0.3, ? ≥0.6, ?? ≥2.0),
   précision par joueur, bilan pédagogique via supa_coach_server POST /review
   (fallback : bilan local SF si supa offline), puis relecture ◀ ▶. */
"use strict";

const REVIEW_BASE = "http://localhost:8778";
const REVIEW_TIMEOUT_MS = 150000;
const REVIEW_HISTORY_KEY = "supachess_reviewed_pgns";
const REVIEW_HISTORY_LIMIT = 50;
const REVIEW_MOVE_CLASSES = [
  { id: "brilliant", symbol: "!!", label: "Brillant" },
  { id: "best", symbol: "★", label: "Meilleur coup" },
  { id: "very-good", symbol: "!", label: "Très bon coup" },
  { id: "good", symbol: "✓", label: "Bon coup" },
  { id: "ok", symbol: "=", label: "Coup OK" },
  { id: "inaccuracy", symbol: "?!", label: "Imprécision" },
  { id: "mistake", symbol: "?", label: "Erreur" },
  { id: "blunder", symbol: "??", label: "Gaffe" },
  { id: "unrated", symbol: "…", label: "Non évalué" },
];

const reviewState = { fens: [], moves: [], grades: [], moveGrades: [], correctionExercises: [], currentHeaders: {}, gameSummary: null, sessionStats: null, exercise: null, displayActive: false, running: false, analysisGeneration: 0, returnState: null, modalReturnFocus: null, variation: null, bestMovePending: false };
window.reviewState = reviewState;
window.SupaChessClearReviewAccuracy = () => { reviewState.gameSummary = null; reviewState.sessionStats = null; };
window.SupaChessPrepareNewGame = (options = {}) => {
  reviewState.analysisGeneration++;
  reviewState.running = false;
  reviewState.returnState = null;
  reviewState.variation = null;
  reviewState.exercise = null;
  reviewState.displayActive = false;
  reviewState.bestMovePending = false;
  reviewState.fens = [];
  reviewState.moves = [];
  reviewState.grades = [];
  reviewState.moveGrades = [];
  reviewState.correctionExercises = [];
  reviewState.currentHeaders = {};
  reviewState.gameSummary = null;
  reviewState.sessionStats = null;
  window.SupaReplayHistory = null;
  window.setSupaCorrectionExerciseMode?.(false);
  document.getElementById("review-panel")?.classList.add("hidden");
  document.getElementById("review-exercise-panel")?.classList.add("hidden");
  document.getElementById("review-report").innerHTML = "";
  document.getElementById("btn-replay-game").classList.add("hidden");
  document.getElementById("replay-bar").classList.add("hidden");
  document.getElementById("replay-label").textContent = "Importez ou analysez une partie pour la parcourir";
  if (!options.preserveModal) document.getElementById("pgn-modal")?.classList.add("hidden");
  reviewHideBestMoveExplanation();
  reviewSetPlayerClocksHidden(false);
  reviewSetReplayControls(false);
  reviewClearCorrectionResumeParams();
};

function trapModalKeys(modal, close) {
  modal.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;
    const items = Array.from(modal.querySelectorAll('a[href],button:not([disabled]):not([hidden]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'))
      .filter((item) => item.getClientRects().length > 0);
    if (!items.length) { event.preventDefault(); return; }
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
}

function reviewShowModal(pgn) {
  const modal = document.getElementById("pgn-modal");
  reviewState.modalReturnFocus = document.activeElement;
  modal.classList.remove("hidden");
  document.getElementById("pgn-input").value = pgn || "";
  const fileStatus = document.getElementById("pgn-file-status");
  if (fileStatus) fileStatus.textContent = "";
  document.getElementById("pgn-input").focus();
}
function reviewHideModal() {
  document.getElementById("pgn-modal").classList.add("hidden");
  const target = reviewState.modalReturnFocus;
  reviewState.modalReturnFocus = null;
  if (target && target.isConnected && typeof target.focus === "function") target.focus();
  else document.getElementById("btn-analyze-pgn").focus();
}

function reviewSetPlayerClocksHidden(hidden) {
  const clocks = document.querySelector(".player-clocks");
  if (clocks) clocks.hidden = Boolean(hidden);
}

/* Point d'entrée (bouton "Analyser PGN (Supa)" ou panneau Parties). */
function reviewStart(pgn, headers = {}) {
  window.deactivateLevelDiagnosticForReview?.("analyse PGN");
  // A fresh PGN analysis must leave any replay/correction session first;
  if (reviewState.returnState || reviewState.exercise || window.SupaChessIsCorrectionExercise?.()) {
    reviewRestoreAfterReplay();
  }
  reviewSetPlayerClocksHidden(true);
  const source = pgn || "";
  const suppliedHeaders = headers && typeof headers === "object" ? headers : {};
  let parsedHeaders = {};
  if (source.trim()) {
    const game = new Chess();
    const loadFn = game.load_pgn ? "load_pgn" : "loadPgn";
    if (game[loadFn](source, { sloppy: true }) && typeof game.header === "function") parsedHeaders = game.header();
  }
  reviewState.currentHeaders = { ...suppliedHeaders, ...parsedHeaders };
  reviewState.displayActive = Boolean(source.trim() || Object.keys(suppliedHeaders).length);
  reviewState.gameSummary = source.trim() || Object.keys(suppliedHeaders).length
    ? { headers: { ...reviewState.currentHeaders }, players: [] }
    : null;
  window.applyLevelDiagnosticLock?.();
  window.SupaChessRenderAccuracy?.();
  reviewShowModal(source);
}

function reviewHistoryLoad() {
  try {
    const items = JSON.parse(localStorage.getItem(REVIEW_HISTORY_KEY) || "[]");
    return Array.isArray(items) ? items.filter((item) => item && typeof item.pgn === "string" && item.pgn.trim()) : [];
  } catch (_e) { return []; }
}

const REVIEW_CORRECTION_PROGRESS_KEY = "supachess-correction-progress-v1";
function reviewCorrectionProgressKey(gameId, ply) {
  return String(gameId || "") + ":" + String(Number(ply) || 0);
}
function reviewCorrectionProgressLoad() {
  try {
    const value = JSON.parse(localStorage.getItem(REVIEW_CORRECTION_PROGRESS_KEY) || "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch (_e) { return {}; }
}
function reviewCorrectionProgressSave(gameId, item) {
  if (!gameId || !item || !Number.isFinite(Number(item.ply)) || Number(item.ply) < 1) return;
  const progress = reviewCorrectionProgressLoad();
  const category = item.classification === "error" ? "mistake" : item.classification;
  progress[reviewCorrectionProgressKey(gameId, item.ply)] = {
    gameId: String(gameId), ply: Number(item.ply), category,
    completedAt: new Date().toISOString()
  };
  try { localStorage.setItem(REVIEW_CORRECTION_PROGRESS_KEY, JSON.stringify(progress)); } catch (_e) {}
}
function reviewCorrectionTargetForPgn(pgn, saved, target) {
  const normalized = String(pgn || "").replace(/\r\n?/g, "\n").trim();
  let sourceGame = null;
  if (typeof gamesLoad === "function") {
    sourceGame = gamesLoad().find((game) =>
      String(game && game.pgn || "").replace(/\r\n?/g, "\n").trim() === normalized
    ) || null;
  }
  return {
    ...(target || {}),
    sourceGameId: target && target.sourceGameId || sourceGame && sourceGame.id ||
      saved && (saved.sourceGameId || saved.id) || null
  };
}


let reviewMoveGradeIndex = null;
let reviewMoveGradeIndexSignature = "";
function reviewFindKnownMoveGrade(fen, uci) {
  const key = evaluationPositionKey(fen);
  if (Array.isArray(reviewState.fens) && Array.isArray(reviewState.moves)) {
    for (let i = 0; i < reviewState.moves.length; i++) {
      const move = reviewState.moves[i];
      if (evaluationPositionKey(reviewState.fens[i]) !== key) continue;
      if (move.from + move.to + (move.promotion || "") !== uci) continue;
      const grade = reviewState.grades[i];
      if (grade && grade.category && grade.category !== "unrated") {
        return { category: grade.category, evaluation: grade.evaluation || "—", source: "déjà évalué dans cette analyse PGN" };
      }
    }
  }

  const games = typeof gamesLoad === "function" ? gamesLoad() : [];
  const items = [...games, ...reviewHistoryLoad()];
  const signature = JSON.stringify(items.map((item) => [item.pgn, item.moveGrades]));
  if (!reviewMoveGradeIndex || signature !== reviewMoveGradeIndexSignature) {
    reviewMoveGradeIndex = new Map();
    reviewMoveGradeIndexSignature = signature;
    for (const item of items) {
      const grades = Array.isArray(item.moveGrades) ? item.moveGrades : [];
      if (!grades.length || typeof item.pgn !== "string") continue;
      const parsed = new Chess();
      const loadFn = parsed.load_pgn ? "load_pgn" : "loadPgn";
      if (!parsed[loadFn](item.pgn, { sloppy: true })) continue;
      const headers = parsed.header();
      const moves = parsed.history({ verbose: true });
      const cursor = headers.FEN ? new Chess(headers.FEN) : new Chess();
      for (let i = 0; i < moves.length; i++) {
        const move = moves[i];
        const moveUci = move.from + move.to + (move.promotion || "");
        const grade = grades.find((entry) => entry.ply === i + 1);
        if (grade && grade.category && grade.category !== "unrated") {
          const position = evaluationPositionKey(cursor.fen());
          reviewMoveGradeIndex.set(position + "|" + moveUci, {
            category: grade.category,
            evaluation: grade.evaluation || "—",
            source: "déjà évalué dans une partie enregistrée",
          });
        }
        cursor.move(move.san);
      }
    }
  }
  return reviewMoveGradeIndex.get(key + "|" + uci) || null;
}

function reviewHistorySave(pgn, headers = {}, correctionExercises = [], analysis = null, moveGrades = []) {
  const normalizedPgn = String(pgn || "").replace(/\r\n?/g, "\n").trim();
  if (!normalizedPgn) return false;
  const previous = reviewHistoryLoad();
  const existing = previous.find((item) => item.pgn.replace(/\r\n?/g, "\n").trim() === normalizedPgn);
  const item = {
    id: existing ? existing.id : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    pgn: normalizedPgn,
    white: headers.White || "Blancs",
    black: headers.Black || "Noirs",
    whiteElo: headers.WhiteElo || "",
    blackElo: headers.BlackElo || "",
    result: headers.Result || "*",
    event: headers.Event || "",
    date: /^\d{4}\.\d{2}\.\d{2}$/.test(String(headers.Date || "")) ? headers.Date : "",
    timeControl: headers.TimeControl || "",
    sourceGameId: headers.SupaChessSourceGameId || (existing && existing.sourceGameId) || null,
    accountUid: headers.SupaChessAccountUid || (existing && existing.accountUid) || null,
    userColor: headers.SupaChessUserColor || (existing && existing.userColor) || null,
    trainingAidsUsed: headers.SupaChessTrainingAidsUsed === "true" ? true
      : headers.SupaChessTrainingAidsUsed === "false" ? false
      : existing && typeof existing.trainingAidsUsed === "boolean" ? existing.trainingAidsUsed : null,
    unassistedMode: headers.SupaChessUnassistedMode === "true" ||
      (headers.SupaChessTrainingAidsUsed === "false" && headers.SupaChessUnassistedMode !== "false") ||
      Boolean(existing && existing.unassistedMode),
    correctionExercises: Array.isArray(correctionExercises) ? correctionExercises : [],
    moveGrades: Array.isArray(moveGrades) ? moveGrades : (existing && Array.isArray(existing.moveGrades) ? existing.moveGrades : []),
    analysis: analysis && analysis.version === 1 ? analysis : (existing && existing.analysis) || null,
    analyzedAt: analysis && analysis.version === 1 ? new Date().toISOString() : (existing && existing.analyzedAt) || null,
  };
  const next = [item, ...previous.filter((saved) => saved.id !== item.id &&
    saved.pgn.replace(/\r\n?/g, "\n").trim() !== normalizedPgn)].slice(0, REVIEW_HISTORY_LIMIT);
  try {
    localStorage.setItem(REVIEW_HISTORY_KEY, JSON.stringify(next));
  } catch (_e) {
    const status = document.getElementById("review-history-status");
    if (status) status.textContent = "Analyse terminée, mais l’historique n’a pas pu être enregistré sur cet appareil.";
    return false;
  }
  reviewHistoryRender("PGN enregistré sur cet appareil.");
  if (typeof gamesRenderPanel === "function") gamesRenderPanel();
  if (window.SupaChessProgressionPath && typeof window.SupaChessProgressionPath.notifyProgressionUpdated === "function") {
    try { window.SupaChessProgressionPath.notifyProgressionUpdated({}); } catch (_progressionErr) { /* ignore */ }
  }
  return true;
}

function reviewValidCorrectionExercises(items) {
  return Array.isArray(items) ? items.filter((exercise) =>
    exercise && typeof exercise.fen === "string" && exercise.fen.trim() &&
    typeof exercise.bestUci === "string" && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(exercise.bestUci)
  ) : [];
}

function reviewHistoryExerciseButton(item){
  const count=reviewValidCorrectionExercises(item.correctionExercises).length;
  const title=`${item.white||"Blancs"} vs ${item.black||"Noirs"}`;
  return count
    ? `<button class="btn mini" type="button" data-review-history-act="exercise" aria-label="Corriger les coups de ${esc(title)} (${count})">Corriger (${count})</button>`
    : `<button class="btn mini" type="button" data-review-history-act="reanalyze-corrections" aria-label="Analyser ${esc(title)} pour créer ses exercices">Analyser pour corriger</button>`;
}

function reviewCorrectionButtons(){
  return [
    ...document.querySelectorAll('#games-list button[data-act="correct"]'),
    ...document.querySelectorAll('#review-history-list button[data-review-history-act="exercise"], #review-history-list button[data-review-history-act="reanalyze-corrections"]')
  ];
}

function reviewRefreshCorrectionHotkeys(){
  const api=typeof window!=="undefined"?window.SupaKeyboardShortcuts:null;
  const bindings=api&&api.getBindings();
  const correctionKeys=bindings&&bindings.corrections||["Numpad1","Numpad2","Numpad3","Numpad4","Numpad5","Numpad6","Numpad7","Numpad8","Numpad9","Numpad0"];
  reviewCorrectionButtons().forEach((button,index)=>{
    const label=button.dataset.correctionLabel || button.textContent.trim();
    button.dataset.correctionLabel=label;
    if(index>=10){
      button.textContent=label;
      delete button.dataset.correctionHotkey;
      button.removeAttribute("aria-keyshortcuts");
      return;
    }
    const token=correctionKeys[index];
    const keyLabel=api?api.keyLabel(token):String(index===9?0:index+1);
    button.dataset.correctionHotkey=token;
    button.textContent=label.startsWith("Corriger") && button.closest("#games-list")
      ? `Corriger (${keyLabel})`
      : `${label} [${keyLabel}]`;
    button.setAttribute("aria-keyshortcuts",token);
    if(!button.dataset.baseCorrectionTitle)button.dataset.baseCorrectionTitle=button.title;
    button.title=`${button.dataset.baseCorrectionTitle ? button.dataset.baseCorrectionTitle+" · " : ""}Raccourci clavier ${keyLabel}`;
  });
}

function reviewHistoryMoveButtons(item){
  try{
    const game=new Chess();
    const loadFn=game.load_pgn?"load_pgn":"loadPgn";
    if(!game[loadFn](item.pgn,{sloppy:true}))return "";
    const moves=game.history({verbose:true});
    if(!moves.length)return "";
    const headers=typeof game.header==="function"?game.header():{};
    const fields=String(headers.FEN||"").split(/\s+/);
    let moveNumber=Number(fields[5])||1;
    const buttons=moves.map((move,index)=>{
      const label=moveNumber+(move.color==="w"?".":"...")+" "+sanFr(move.san);
      if(move.color==="b")moveNumber++;
      return '<li><button class="review-history-ply" type="button" data-review-history-act="goto-ply" data-ply="'+(index+1)+'" aria-label="Afficher la position après '+esc(label)+'">'+esc(label)+'</button></li>';
    }).join("");
    return '<details class="review-history-moves"><summary>Afficher les '+moves.length+' demi-coups</summary><ol>'+buttons+'</ol></details>';
  }catch(_error){return "";}
}

function reviewHistoryReplayAtPly(item,ply){
  try{
    const parsed=new Chess();
    const loadFn=parsed.load_pgn?"load_pgn":"loadPgn";
    if(!parsed[loadFn](item.pgn,{sloppy:true}))throw new Error("PGN invalide");
    const moves=parsed.history({verbose:true});
    const headers=typeof parsed.header==="function"?parsed.header():{};
    const startFen=headers.FEN||undefined;
    const replay=startFen?new Chess(startFen):new Chess();
    const fens=[replay.fen()];
    for(const move of moves){
      if(!replay.move({from:move.from,to:move.to,promotion:move.promotion}))throw new Error("Coup illégal");
      fens.push(replay.fen());
    }
    reviewState.fens=fens;
    reviewState.moves=moves;
    reviewState.currentHeaders={...headers,White:item.white||headers.White,Black:item.black||headers.Black};
    reviewState.moveGrades=Array.isArray(item.moveGrades)?item.moveGrades:[];
    reviewState.grades=moves.map((move,index)=>({
      deltaCp:null,brilliant:false,category:reviewState.moveGrades[index]?.category||"unrated",evaluation:"—"
    }));
    document.getElementById("review-panel")?.classList.remove("hidden");
    reviewBeginReplay();
    document.getElementById("replay-bar")?.classList.remove("hidden");
    replayGoto(Math.max(0,Math.min(moves.length,Number(ply)||0))).catch(console.error);
    document.getElementById("board")?.scrollIntoView({behavior:"smooth",block:"center"});
  }catch(_error){
    const status=document.getElementById("review-history-status");
    if(status)status.textContent="Impossible de retrouver cette position : le PGN de l’historique est illisible.";
  }
}

function reviewHistoryRender(statusText) {
  const list = document.getElementById("review-history-list");
  if (!list || typeof localStorage === "undefined") return;
  const items = reviewHistoryLoad();
  list.innerHTML = items.length ? items.map((item) => {
    const when = item.analyzedAt ? new Date(item.analyzedAt).toLocaleDateString("fr-FR") : "";
    const title = `${item.white || "Blancs"} vs ${item.black || "Noirs"}`;
    const players = Array.isArray(item.analysis?.players) ? item.analysis.players : [];
    const whiteAccuracy = players.find((player) => player && player.color === "w")?.accuracy;
    const blackAccuracy = players.find((player) => player && player.color === "b")?.accuracy;
    const gap = Number.isFinite(whiteAccuracy) && Number.isFinite(blackAccuracy)
      ? Math.abs(whiteAccuracy - blackAccuracy) : null;
    const gapDetail = gap === null ? "" :
      `Écart de précision : ${gap.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} points (${whiteAccuracy === blackAccuracy ? "égalité" : "en faveur de " + (whiteAccuracy > blackAccuracy ? item.white || "Blancs" : item.black || "Noirs")})`;
    const detail = [item.event, item.result, when, gapDetail].filter(Boolean).join(" · ");
    return `<div class="review-history-row" data-review-history-id="${esc(item.id)}">
      <div class="review-history-meta"><strong>${esc(title)}</strong>${detail ? `<br><small>${esc(detail)}</small>` : ""}${reviewHistoryMoveButtons(item)}</div>
      <span class="review-history-actions">
        <button class="btn mini" type="button" data-review-history-act="open">Analyser à nouveau</button>
        ${reviewHistoryExerciseButton(item)}
        <button class="btn mini danger" type="button" data-review-history-act="delete" aria-label="Supprimer ${esc(title)}">×</button>
      </span>
    </div>`;
  }).join("") : "<em>Aucun PGN analysé.</em>";
  reviewRefreshCorrectionHotkeys();
  const status = document.getElementById("review-history-status");
  if (status && statusText) status.textContent = statusText;
}

function reviewHistoryRemove(id) {
  const remaining = reviewHistoryLoad().filter((item) => item.id !== id);
  try { localStorage.setItem(REVIEW_HISTORY_KEY, JSON.stringify(remaining)); }
  catch (_e) { return; }
  reviewHistoryRender("PGN supprimé de cet appareil.");
}

function reviewSetProgress(txt) {
  const el = document.getElementById("review-progress");
  if (el) el.textContent = txt;
}

function reviewTagOf(delta) {
  if (delta >= 2.0) return "??";
  if (delta >= 0.6) return "?";
  if (delta >= 0.3) return "?!";
  return "";
}

function reviewClassOf(row, grade = {}) {
  if (Number.isFinite(grade.mateAwareLoss)) {
    const loss = grade.mateAwareLoss;
    if (loss >= 200) return "blunder";
    if (loss >= 60) return "mistake";
    if (loss >= 30) return "inaccuracy";
    if (row.bestMove) return "best";
    if (loss <= 10) return "very-good";
    if (loss <= 20) return "good";
    return "ok";
  }
  if (!Number.isFinite(row.lossCp)) return "unrated";
  if (row.lossCp >= 200) return "blunder";
  if (row.lossCp >= 60) return "mistake";
  if (row.lossCp >= 30) return "inaccuracy";
  if (grade.brilliant && row.lossCp < 30) return "brilliant";
  if (row.bestMove && row.lossCp <= 10) return "best";
  if (row.lossCp <= 10) return "very-good";
  if (row.lossCp <= 20) return "good";
  return "ok";
}

function reviewBuildCorrectionExercises(rows,fens,moves,positionLines){
  return rows.flatMap((row,index)=>{
    if(!Number.isFinite(row.lossCp)||row.lossCp<=0)return [];
    const move=moves[index], bestLine=positionLines[index], bestUci=bestLine&&bestLine.pv&&bestLine.pv[0];
    if(!move||!fens[index]||typeof bestUci!=="string"||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(bestUci))return [];
    const playedUci=move.from+move.to+(move.promotion||"");
    if(bestUci===playedUci)return [];
    return [{fen:fens[index],bestUci,bestScoreCp:bestLine.scoreCp,bestMate:bestLine.mate,
      ply:index+1,moveNumber:row.n,color:row.color,playedSan:row.san,classification:row.classification,lossCp:row.lossCp,diagnostics:row.diagnostics||[],centipawns:row.centipawns||null}];
  });
}

function reviewCorrectionLabel(classification){
  return ({
    brilliant:"Brillant",best:"Meilleur coup","very-good":"Très bon coup",good:"Bon coup",
    ok:"Coup OK",inaccuracy:"Imprécision",mistake:"Erreur",blunder:"Gaffe",unrated:"Non évalué"
  })[classification]||"Coup à corriger";
}

async function reviewAnalyzePosition(options, moveNumber, totalMoves) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await state.engine.analyze(options);
    } catch (error) {
      if (attempt === 0 && error && error.retryable) {
        reviewSetProgress("Stockfish ne répond pas au demi-coup " + moveNumber + "/" + totalMoves +
          " — redémarrage du moteur et nouvelle tentative…");
        continue;
      }
      throw error;
    }
  }
  throw new Error("Stockfish n’a pas pu terminer l’analyse après une nouvelle tentative.");
}

function reviewBuildSessionStats(rows) {
  const stats = {
    w: { moves: 0, ranked: 0, top1: 0, top2: 0, accuracyMoves: 0, accuracyAbove60: 0, accuracyAbove75: 0, accuracyAbove90: 0 },
    b: { moves: 0, ranked: 0, top1: 0, top2: 0, accuracyMoves: 0, accuracyAbove60: 0, accuracyAbove75: 0, accuracyAbove90: 0 },
  };
  (Array.isArray(rows) ? rows : []).forEach((row) => {
    if (!row || !stats[row.color]) return;
    const side = stats[row.color];
    side.moves++;
    side.ranked++;
    if (row.rank === 1) side.top1++;
    if (Number.isInteger(row.rank) && row.rank <= 2) side.top2++;
    if (Number.isFinite(row.accuracy)) {
      side.accuracyMoves++;
      if (row.accuracy > 60) side.accuracyAbove60++;
      if (row.accuracy > 75) side.accuracyAbove75++;
      if (row.accuracy > 90) side.accuracyAbove90++;
    }
  });
  return stats;
}

async function reviewRun(options = {}) {
  if (reviewState.running) return false;
  reviewSetPlayerClocksHidden(true);
  const pgnText = document.getElementById("pgn-input").value.trim();
  if (!pgnText) { alert("Collez un PGN d'abord."); return false; }
  const game = new Chess();
  const loadFn = game.load_pgn ? "load_pgn" : "loadPgn";
  if (!game[loadFn](pgnText, { sloppy: true })) { alert("PGN invalide ou illisible."); return false; }
  const moves = game.history({ verbose: true });
  if (!moves.length) { alert("Aucun coup dans ce PGN."); return false; }
  const parsedHeaders = typeof game.header === "function" ? game.header() : {};
  const headers = { ...reviewState.currentHeaders, ...(options.headers || {}), ...parsedHeaders };

  if (!options.batch || options.startCorrections) {
    reviewState.displayActive = true;
    reviewState.gameSummary = { headers: { ...headers }, players: [] };
    window.SupaChessRenderAccuracy?.();
  }
  reviewState.running = true;
  const runGeneration = ++reviewState.analysisGeneration;
  reviewSetReplayControls(false);
  reviewHideModal();
  const panel = document.getElementById("review-panel");
  panel.classList.remove("hidden");
  document.getElementById("review-report").innerHTML = "";
  document.getElementById("btn-replay-game").classList.add("hidden");

  // Rejouer pour obtenir toutes les positions (gère [FEN] de départ).
  const startFen = headers.FEN || undefined;
  const c = startFen ? new Chess(startFen) : new Chess();
  const fens = [c.fen()];
  for (const m of moves) { c.move(m.san); fens.push(c.fen()); }

  // Analyse SF de chaque position (score POV trait).
  const cps = [];
  const positionLines = [];
  const positionCandidates = [];
  try {
    for (let i = 0; i < fens.length; i++) {
      reviewSetProgress(`Analyse Stockfish… coup ${Math.min(i + 1, moves.length)}/${moves.length}`);
      const tmp = new Chess(fens[i]);
      if (tmp.game_over()) { cps.push(tmp.in_checkmate() ? -1000 : 0); positionLines.push(null); positionCandidates.push([]); continue; }
      const res = await reviewAnalyzePosition({ fen: fens[i], multipv: 2, movetime: 400, elo: 0 }, Math.min(i + 1, moves.length), moves.length);
      if (runGeneration !== reviewState.analysisGeneration) return false;
      cps.push(res.lines.length ? clampCpFromLine(res.lines[0]) : 0);
      positionLines.push(res.lines[0] || null);
      positionCandidates.push(Array.isArray(res.lines) ? res.lines : []);
    }
  } catch (e) {
    if (runGeneration !== reviewState.analysisGeneration) return false;
    reviewSetProgress("Erreur d'analyse : " + e);
    reviewState.running = false;
    return false;
  }

  if (runGeneration !== reviewState.analysisGeneration) return false;
  // Deltas par coup + précision par joueur.
  const rows = [];
  const accs = { w: [], b: [] };
  for (let i = 0; i < moves.length; i++) {
    const before = cps[i];
    const after = -cps[i + 1];
    const next = new Chess(fens[i + 1]);
    const beforeValue = positionLines[i] ? scoreValue(positionLines[i]) : before;
    const replyValue = positionLines[i + 1] ? scoreValue(positionLines[i + 1]) :
      (next.in_checkmate() ? -100000 : cps[i + 1]);
    const delta = Math.max(0, beforeValue + replyValue) / 100;
    // Accuracy is not inferred from mate/unknown centipawn scores.
    // Retain only scores with fully comparable CP evaluations.

    const uciMove = moves[i].from + moves[i].to + (moves[i].promotion || "");
    const candidates = positionCandidates[i] || [];
    const rankIndex = candidates.findIndex((line) => line && Array.isArray(line.pv) && line.pv[0] === uciMove);
    const rank = rankIndex >= 0 ? rankIndex + 1 : null;
    const bestMove = rank === 1;
    const blindspot = typeof ChessBlindspots !== "undefined"
      ? ChessBlindspots.tacticalMisses(fens[i], uciMove, { lossCp: delta * 100 }) : null;
    const cpEvidence = typeof SupaChessCentipawns !== "undefined"
      ? SupaChessCentipawns.explain({
          fenBefore:fens[i],fenAfter:fens[i+1],uci:uciMove,
          bestBefore:positionLines[i],bestAfter:positionLines[i+1],
          captureFacts:blindspot && blindspot.status === "OK" ? blindspot.facts : []
        }) : null;
    const verifiedLossCp = cpEvidence && cpEvidence.status === "OK" ? cpEvidence.lossCp : null;
    const mateAwareLoss = cpEvidence && cpEvidence.status === "MATE_EVALUATION" && Number.isFinite(delta)
      ? Math.round(delta * 100) : null;
    const displayDelta = verifiedLossCp === null ? null : verifiedLossCp / 100;
    const comparableCentipawnScores = positionLines[i] && positionLines[i + 1]
      && positionLines[i].mate === null && positionLines[i + 1].mate === null
      && Number.isFinite(positionLines[i].scoreCp) && Number.isFinite(positionLines[i + 1].scoreCp);
    const moveAccuracy = comparableCentipawnScores ? moveAccuracyPct(before, after) : null;
    if (moveAccuracy !== null) accs[moves[i].color].push(moveAccuracy);
    rows.push({
      n: Math.floor(i / 2) + 1,
      color: moves[i].color,
      san: moves[i].san,
      bestMove,
      rank,
      accuracy: moveAccuracy,
      delta: displayDelta === null ? null : +displayDelta.toFixed(2),
      tag: displayDelta === null ? "" : reviewTagOf(displayDelta),
      diagnostics: blindspot && blindspot.status === "OK" ? blindspot.diagnostics : [],
      centipawns: cpEvidence,
      lossCp: verifiedLossCp,
      mateAwareLoss,
      fenBefore: fens[i],
      fenAfter: fens[i + 1],
      playedUci: uciMove,
      bestMoveUci: candidates[0] && Array.isArray(candidates[0].pv) ? candidates[0].pv[0] || "" : "",
      opponentBestReplyUci: positionCandidates[i + 1] && positionCandidates[i + 1][0] && Array.isArray(positionCandidates[i + 1][0].pv)
        ? positionCandidates[i + 1][0].pv[0] || "" : "",
      opponentBestReplyLine: positionCandidates[i + 1] && positionCandidates[i + 1][0] && Array.isArray(positionCandidates[i + 1][0].pv)
        ? positionCandidates[i + 1][0].pv.slice(0, 8) : [],
    });
  }
  const r1 = (v) => (v === null ? null : Math.round(v * 10) / 10);
  const accW = r1(avgAccuracy(accs.w));
  const accB = r1(avgAccuracy(accs.b));

  if (!options.batch || options.startCorrections) {
    reviewState.gameSummary = {
      headers: { ...headers },
      players: [{ color: "w", accuracy: accW }, { color: "b", accuracy: accB }],
    };
    reviewState.sessionStats = reviewBuildSessionStats(rows);
    window.SupaChessRenderAccuracy?.();
  }

  reviewState.fens = fens;
  reviewState.moves = moves;
  window.SupaReplayHistory = { moves: moves.map((move) => move.san), currentPly: 0 };
  reviewState.currentHeaders = { ...headers };
  reviewState.grades = rows.map((row, i) => {
    const reply = positionLines[i + 1];
    const move = moves[i];
    const uci = move.from + move.to + (move.promotion || "");
    const cand = { deltaCp: row.lossCp, line: reply ? { ...reply, pv: [uci, ...reply.pv] } : null };
    const eligible = Number.isFinite(cand.deltaCp);
    const evaluation = reply && (reply.scoreCp !== null || reply.mate !== null)
      ? formatScore(reply, move.color === "b") : "—";
    const brilliant = eligible ? isBrilliantCandidate(fens[i], cand) : false;
    const category = reviewClassOf(row, { brilliant, mateAwareLoss: row.mateAwareLoss });
    return { deltaCp: eligible ? cand.deltaCp : null, mateAwareLoss: row.mateAwareLoss, brilliant, category, evaluation };
  });
  rows.forEach((row, i) => { row.evaluation = reviewState.grades[i].evaluation; row.classification = reviewClassOf(row, reviewState.grades[i]); });
  reviewState.moveGrades = reviewState.grades.map((grade, index) => ({
    ply: index + 1, color: moves[index].color, san: moves[index].san,
    category: grade.category || "unrated",
    lossCp: Number.isFinite(grade.deltaCp) ? grade.deltaCp : null,
    bestMove: rows[index].bestMove,
    playedUci: rows[index].playedUci,
    bestUci: rows[index].bestMoveUci || null,
    bestMoveUci: rows[index].bestMoveUci,
    bestSan: null,
    opponentBestReplyUci: rows[index].opponentBestReplyUci,
    opponentBestReplyLine: rows[index].opponentBestReplyLine,
    fenBefore: rows[index].fenBefore,
    fenAfter: rows[index].fenAfter,
  }));
  // Types pédagogiques (dual/ghost/anchored/probe/…) calculés pour chaque demi-coup analysé.
  const pedagogyApi = (typeof window !== "undefined" && window.SupaChessMovePedagogy) || null;
  if (pedagogyApi && typeof pedagogyApi.attachToGrade === "function") {
    for (const gradeEntry of reviewState.moveGrades) {
      try {
        pedagogyApi.attachToGrade(gradeEntry, {
          fenBefore: gradeEntry.fenBefore,
          uci: gradeEntry.playedUci,
          san: gradeEntry.san,
          bestUci: gradeEntry.bestMoveUci || gradeEntry.bestUci,
          lossCp: gradeEntry.lossCp,
        });
      } catch (_pedErr) { /* ignore demi-coup isolé */ }
    }
    if (typeof window !== "undefined" && window.SupaChessExperimentalMoves
        && typeof window.SupaChessExperimentalMoves.recordPlayedTag === "function") {
      for (const gradeEntry of reviewState.moveGrades) {
        try {
          window.SupaChessExperimentalMoves.recordPlayedTag(
            gradeEntry.ply, gradeEntry.color, gradeEntry.fenBefore, gradeEntry.playedUci, gradeEntry.san,
            {
              bestUci: gradeEntry.bestMoveUci || gradeEntry.bestUci || null,
              bestSan: gradeEntry.bestSan || null,
              lossCp: Number.isFinite(gradeEntry.lossCp) ? gradeEntry.lossCp : null,
            }
          );
        } catch (_tagErr) { /* ignore */ }
      }
    }
  }
  reviewState.correctionExercises = reviewBuildCorrectionExercises(rows, fens, moves, positionLines);
  reviewSetProgress("Analyse Stockfish terminée — bilan en cours…");
  reviewRenderLocal(rows, accW, accB, headers);
  const analysisSummary = typeof ReviewInsights !== "undefined"
    ? ReviewInsights.buildGameSummary({ rows, moves, fens, accuracyW: accW, accuracyB: accB, headers }) : null;
  reviewHistorySave(pgnText, headers, reviewState.correctionExercises, analysisSummary, reviewState.moveGrades);
  // Affiche immédiatement les compteurs de la partie entière après son analyse.
  reviewSetMoveGradeHistory(reviewState.moveGrades, moves.length);
  document.getElementById("btn-replay-game").classList.remove("hidden");

  // Le lot reste local : le bilan transversal est calculé après les analyses.
  if (!options.batch) {
    await reviewAskSupa(rows, accW, accB, headers);
    if (runGeneration !== reviewState.analysisGeneration) return false;
    if (!options.startCorrections) {
      reviewBeginReplay();
      document.getElementById("replay-bar").classList.remove("hidden");
      reviewSetReplayControls(true);
      await replayGoto(moves.length);
    }
  }
  if (runGeneration !== reviewState.analysisGeneration) return false;
  reviewState.running = false;
  if (options.startCorrections) {
    const exercises = reviewValidCorrectionExercises(reviewState.correctionExercises);
    if (exercises.length) reviewStartCorrectionExercises(exercises, headers, analysisSummary, reviewState.moveGrades, options.correctionResumeTarget || null);
    else {
      const status = document.getElementById("review-history-status");
      if (status) status.textContent = "Analyse terminée : aucun demi-coup à corriger n’a été détecté.";
    }
  }
  return true;
}

function reviewCancelAnalysis() {
  reviewState.analysisGeneration++;
  reviewState.running = false;
  reviewSetProgress("Analyse annulée.");
}
window.reviewCancelAnalysis = reviewCancelAnalysis;

async function reviewRunBatch(items, onProgress, onComplete) {
  const queue = (Array.isArray(items) ? items : []).map((item) =>
    typeof item === "string" ? { pgn: item } : item
  ).filter((item) => item && typeof item.pgn === "string" && item.pgn.trim());
  const results = [];
  for (let index = 0; index < queue.length; index++) {
    const item = queue[index];
    const input = document.getElementById("pgn-input");
    if (input) input.value = item.pgn;
    reviewState.currentHeaders = { ...(item.headers || {}) };
    if (typeof onProgress === "function") onProgress({ index: index + 1, total: queue.length, item });
    const completed = await reviewRun({ batch: true, headers: item.headers || {} });
    const result = { pgn: item.pgn, completed: completed === true };
    results.push(result);
    if (typeof onComplete === "function") await onComplete({
      index: index + 1, total: queue.length, item, completed: result.completed
    });
    if (!result.completed) break;
    // Laisse le navigateur respirer entre deux parties (évite de saturuer le thread UI).
    await new Promise((resolve) => setTimeout(resolve, 40));
  }
  return results;
}

function reviewCount(rows, color, tag) {
  return rows.filter((r) => r.color === color && r.classification === tag).length;
}

function reviewCorrectionExercisesHtml(items){
  const list=Array.isArray(items)?items:[];
  const count=list.length;
  const description=count
    ? `${count} demi-coup(s) avec une perte mesurée en centipions. Choisis cette partie et retrouve le meilleur coup à chaque position.`
    : "Aucun demi-coup avec une perte mesurable en centipions et un meilleur coup distinct dans cette partie.";
  return `<section class="review-correction-practice">
    <h3>Exercices de correction par partie</h3>
    <p>${esc(description)}</p>
    <button id="btn-review-corrections" class="btn" type="button" ${count?"":"disabled"}>Corriger ces coups (${count})</button>
  </section>`;
}

function reviewAcplMetrics(rows) {
  const values = (color) => (Array.isArray(rows) ? rows : [])
    .filter((row) => row && row.color === color && Number.isFinite(row.lossCp))
    .map((row) => row.lossCp);
  const average = (color) => {
    const losses = values(color);
    return losses.length ? losses.reduce((sum, loss) => sum + loss, 0) / losses.length : null;
  };
  const white = average("w");
  const black = average("b");
  return {
    white,
    black,
    difference: white === null || black === null ? null : Math.abs(white - black),
    moreAccurateColor: white === null || black === null || white === black ? null : white < black ? "w" : "b",
  };
}
window.SupaChessReviewAcplMetrics = reviewAcplMetrics;
function reviewAcplDifferenceHtml(rows, headers = {}) {
  const metrics = reviewAcplMetrics(rows);
  const format = (value) => value === null ? "—" : value.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const difference = metrics.difference === null ? "indisponible" : format(metrics.difference) + " cp";
  const moreAccurate = metrics.moreAccurateColor === "w" ? " · pour " + esc(headers.White || "les Blancs")
    : metrics.moreAccurateColor === "b" ? " · pour " + esc(headers.Black || "les Noirs")
    : metrics.difference === 0 ? " · égalité" : "";
  return `<div class="review-acpl-difference"><strong>ACPL —</strong> (Blanc) ${esc(headers.White || "Blancs")} : ${format(metrics.white)} cp · (Noir) ${esc(headers.Black || "Noirs")} : ${format(metrics.black)} cp · <strong>Écart ACPL :</strong> ${difference}${moreAccurate}</div>`;
}
function reviewRenderLocal(rows, accW, accB, headers) {
  rows.forEach((row, i) => {
    row.classification = reviewClassOf(row, reviewState.grades[i]);
    row.ply = i + 1;
  });
  const worst = rows.filter((r) => r.tag).sort((a, b) => b.delta - a.delta).slice(0, 6);
  const moveLabel = (r) => `${r.n}.${r.color === "b" ? ".." : ""} ${sanFr(r.san)} ${r.tag} (${Number.isFinite(r.delta) ? "−" + r.delta.toFixed(2) : "non chiffrable"})`;
  const moveButton = (row) => {
    const heading = `${row.n}${row.color === "w" ? "." : "..."} ${sanFr(row.san)}`;
    const lesson = lessonForMistake(row, row.ply - 1);
    const lessonAnchor = lesson
      ? `<a class="review-lesson-link" href="book-lessons.html?lesson=${encodeURIComponent(lesson.id)}">Leçon : ${esc(lesson.title)}</a><small class="review-lesson-suggestion">À travailler : ${esc(lesson.practice)} Après la leçon, reviens à cette position et refais ton calcul sans indice.</small>` : "";
    return `<li class="review-ply" data-review-ply="${row.ply}"><button type="button" class="review-ply-link" data-review-ply="${row.ply}" aria-label="Aller à la position après ${esc(heading)}">${esc(heading)}</button> ${lessonAnchor}</li>`;
  };
  const playerCard = (color, name, accuracy) => {
    const playerLosses = rows.filter((row) => row.color === color && Number.isFinite(row.lossCp)).map((row) => row.lossCp);
    const playerAcpl = playerLosses.length
      ? `${(playerLosses.reduce((sum, loss) => sum + loss, 0) / playerLosses.length).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} cp · ${playerLosses.length} demi-coup(s) mesuré(s)`
      : "indisponible";
    return `<section class="review-player-card review-player-${color}">
    <div class="review-player-head"><div class="review-player-identity"><span class="review-player-side-label">${color === "w" ? "Joueur 1 · Blancs" : "Joueur 2 · Noirs"}</span><h4>${esc(name)}</h4></div><strong class="review-player-accuracy">${Number.isFinite(accuracy) ? `${accuracy}%` : "—"}</strong></div>
    <div class="review-player-acpl"><strong>ACPL :</strong> ${playerAcpl}</div>
    <div class="review-grade-list">${REVIEW_MOVE_CLASSES.map((category) => {
      const moves = rows.filter((row) => row.color === color && row.classification === category.id);
      const count = reviewCount(rows, color, category.id);
      const firstMove = moves[0];
      const moveList = moves.length
        ? `<details class="review-grade-moves"><summary>${moves.length} coup${moves.length === 1 ? "" : "s"}</summary><ol>${moves.map(moveButton).join("")}</ol></details>`
        : "";
      const categoryJump = firstMove
        ? `<button type="button" class="review-grade-jump review-ply-link" data-review-ply="${firstMove.ply}" aria-label="Aller au premier demi-coup classé ${esc(category.label)}" style="grid-column:3 / 5;display:flex;align-items:center;justify-content:space-between;width:100%;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer"><span class="review-grade-label">${category.label}</span><span class="review-grade-count">${count}</span></button>`
        : `<span class="review-grade-label">${category.label}</span><span class="review-grade-count">${count}</span>`;
      return `<div class="review-grade-row review-grade-${category.id}" title="${category.label}"><span class="review-grade-dot" aria-hidden="true"></span><span class="review-grade-symbol" aria-hidden="true">${category.symbol}</span>${categoryJump}${moveList}</div>`;
    }).join("")}</div>
  </section>`;
  };
  const lessonForMistake = (row, index) => {
    if (!row || !["inaccuracy", "mistake", "blunder"].includes(row.classification)) return null;
    const codes = (Array.isArray(row.diagnostics) ? row.diagnostics : []).map((item) => item && item.code);
    if (codes.includes("PIECE_EN_PRISE_EN_UN_COUP")) return {
      id: "avoid-hanging-piece", title: "Vérifier les pièces en prise",
      practice: "Avant de valider un coup, repère une capture adverse possible et calcule les reprises.",
    };
    if (codes.includes("PIECE_SOUS_PRESSION_SUPERIEURE") || codes.includes("DEFENSE_A_VERIFIER")) return {
      id: "remove-defender", title: "Identifier le défenseur clé",
      practice: "Compte les attaquants et les défenseurs, puis recalcule après chaque échange.",
    };
    const phase = reviewCorrectionPhase({ fen: reviewState.fens && reviewState.fens[index], moveNumber: row.n });
    const lessons = {
      opening: { id: "phase-opening-01-center", title: "Contrôler le centre", practice: "Vérifie le centre, le développement et la sécurité du roi avant de choisir ton plan." },
      middlegame: { id: "phase-middlegame-01-plan", title: "Choisir un plan d’amélioration", practice: "Compare deux coups candidats et calcule la meilleure réponse adverse." },
      endgame: { id: "phase-endgame-01-king", title: "Activer le roi", practice: "Compte les tempos et vérifie l’activité des rois avant de pousser un pion." },
    };
    return lessons[phase] || lessons.middlegame;
  };
  const lessonLink = (row, index) => {
    const lesson = lessonForMistake(row, index);
    if (!lesson) return "";
    return `<a class="review-lesson-link" href="book-lessons.html?lesson=${encodeURIComponent(lesson.id)}">Voir la leçon : ${esc(lesson.title)}</a><small class="review-lesson-suggestion">À travailler : ${esc(lesson.practice)} Après la leçon, reviens à cette position et refais ton calcul sans indice.</small>`;
  };
  const halfmoveExplanations = rows.map((r, idx) => {
    const cp = r.centipawns;
    const heading = `${r.n}${r.color === "w" ? "." : "..."} ${sanFr(r.san)}`;
    const moveLink = `<button type="button" class="review-ply-link" data-review-ply="${idx + 1}" aria-label="Aller à la position après ${esc(heading)}">${esc(heading)}</button>`;
    const evaluation = r.evaluation && r.evaluation !== "—"
      ? ` · évaluation après ce demi-coup : <strong>${esc(r.evaluation)}</strong>`
      : " · évaluation après ce demi-coup indisponible";
    if (!cp) return `<li class="review-ply" data-review-ply="${idx + 1}">${moveLink}${evaluation} — analyse en centipions indisponible. ${lessonLink(r, idx)}</li>`;
    const loss = cp.lossCp === null ? "non chiffrable (mat ou analyse incomplète)"
      : `${(Math.round(cp.lossCp*10)/10).toLocaleString("fr-FR")} cp`;
    const evalChange = Number.isFinite(cp.swingWhiteCp)
      ? ` · variation côté Blancs : ${cp.swingWhiteCp>=0?"+":""}${cp.swingWhiteCp.toFixed(0)} cp` : "";
    const facts = (cp.observations||[]).map(o=>o.text).join(" ");
    const principles = (cp.principles||[]).map(p=>`<strong>Principe à vérifier : ${esc(p.label)}.</strong> ${esc(p.text)} <small>${esc(p.caveat)}</small>`).join(" ");
    const mateQualityNote = Number.isFinite(r.mateAwareLoss)
      ? " Le classement du coup utilise la distance au mat calculée par Stockfish; aucune perte en centipions n’est revendiquée." : "";
    const noCauseYet=facts||principles?"":"<small>Les contrôles de prise immédiate, pression attaquants/défenseurs et meilleure ligne moteur n’ont pas établi ici une cause tactique précise. La perte est mesurée; une cause positionnelle peut demander une variante plus profonde.</small>";
    return `<li class="review-ply" data-review-ply="${idx + 1}">${moveLink}${evaluation} — perte / meilleur coup : ${esc(loss)}${esc(evalChange)}. ${esc(cp.explanation)}${esc(mateQualityNote)} ${esc(facts)} ${principles} ${noCauseYet} ${lessonLink(r, idx)}</li>`;
  }).join("");
  const blindspots = rows.flatMap((r) => (r.diagnostics || []).map((d) => ({ ...d, n: r.n, color: r.color })));
  const examples = blindspots.slice(0, 8).map((d) => `<li><strong>${d.n}${d.color === "w" ? "." : "..."} :</strong> ${esc(d.text)} <small>${esc(d.caveat)}</small></li>`).join("");
  const principleGroups = new Map();
  rows.forEach((row) => (row.centipawns?.principles || []).forEach((principle) => {
    const current = principleGroups.get(principle.code) || { ...principle, plies: [] };
    current.plies.push(`${row.n}${row.color === "w" ? "." : "..."} ${sanFr(row.san)}`);
    principleGroups.set(principle.code, current);
  }));
  const principlesToWork = [...principleGroups.values()].map((principle) => {
    const candidatesOnly = principle.confidence !== "evidence";
    const status = candidatesOnly ? "Piste suggérée par le moteur, à vérifier dans la variante" :
      principle.plies.length > 1 ? "Motif observé plusieurs fois dans cette partie" : "Observation ponctuelle, récurrence à confirmer";
    return `<li><strong>${esc(principle.label)} :</strong> ${principle.plies.map(esc).join(", ")}. ${esc(status)}. <small>${esc(principle.caveat)}</small></li>`;
  }).join("");
  const lessonRows = rows.map((r, idx) => ({
    color:r.color, san:r.san, ply:idx+1, fenBefore:null,
    diagnostics:r.diagnostics || []
  }));
  const learningPlan = typeof SupaChessLearning !== "undefined"
    ? SupaChessLearning.plan({reports:lessonRows}) : [];
  const nextPractice = learningPlan.slice(0,3).map((p) =>
    `<li><strong>${esc(p.skill)} :</strong> ${esc(p.practice)} ${p.exercisesToTry} situations d’entraînement suggérées, puis vérification à J+1, J+3 et J+7. <small>${p.confidence === "pattern_supported" ? "Motif corroboré" : "Observation à confirmer sur plusieurs parties"}.</small></li>`
  ).join("");
  const pedagogical = ["w", "b"].map((color) => {
    const total = rows.filter((r) => r.color === color).length;
    const exposed = rows.filter((r) => r.color === color && (r.diagnostics || []).length).length;
    if (!exposed) return `${color === "w" ? "Blancs" : "Noirs"} : aucune prise immédiate signalée par ce détecteur.`;
    const label = exposed >= 3
      ? "Motif observé plusieurs fois : vérifier les prises adverses à chaque coup."
      : "Observation ponctuelle : pas assez d'exemples pour conclure à une lacune récurrente.";
    return `${color === "w" ? "Blancs" : "Noirs"} : ${exposed} coup(s) sur ${total} avec une prise adverse immédiate possible. ${label}`;
  }).map(esc).join("<br>");
  const measuredLosses = rows.map((row) => row.lossCp).filter(Number.isFinite);
  const averageLossCp = measuredLosses.length
    ? (measuredLosses.reduce((sum, loss) => sum + loss, 0) / measuredLosses.length).toLocaleString("fr-FR", { maximumFractionDigits: 1 })
    : "indisponible";
  const accuracyGap = Number.isFinite(accW) && Number.isFinite(accB)
    ? `<div class="review-accuracy-difference"><strong>Précision —</strong> (Blanc) ${esc(headers.White || "Blancs")} : ${accW.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} % · (Noir) ${esc(headers.Black || "Noirs")} : ${accB.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} % · <strong>Écart de précision :</strong> ${Math.abs(accW - accB).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} % (${accW === accB ? "égalité" : "en faveur de " + esc(accW > accB ? headers.White || "Blancs" : headers.Black || "Noirs")})</div>`
    : `<div class="review-accuracy-difference"><strong>Écart de précision :</strong> non calculable avec les données disponibles.</div>`;
  document.getElementById("review-report").innerHTML = `
    <div class="review-local">
      <h3>Bilan Stockfish (local)</h3>
      <div class="review-meta">${esc(headers.White || "Blancs")} vs ${esc(headers.Black || "Noirs")} — ${esc(headers.Result || "*")}</div>
      ${accuracyGap}
      ${reviewAcplDifferenceHtml(rows, headers)}
      <div class="review-player-grid">${playerCard("w", headers.White || "Blancs", accW)}${playerCard("b", headers.Black || "Noirs", accB)}</div>
      <div id="review-acpl-summary"><strong>Perte moyenne (ACPL)</strong> ${averageLossCp}${measuredLosses.length?" cp · "+measuredLosses.length+" demi-coup(s) mesuré(s)":""}</div>
      ${worst.length ? `<div class="review-worst"><strong>Moments clés :</strong> ${worst.map(moveLabel).map(esc).join(" · ")}</div>`
        : "<div class='review-worst'>Aucune erreur notable détectée.</div>"}
    </div>
    ${examples ? `<div class="review-worst analysis-detail"><h4>Vérification des pièces en prise (preuve d’une capture légale)</h4><ul>${examples}</ul></div>` : ""}
    <div class="review-worst analysis-detail"><h4>Principes et fondamentaux à travailler</h4>${principlesToWork ? `<ul>${principlesToWork}</ul>` : "<p>Aucun fondamental précis n’est confirmé par les preuves de cette partie. Une partie seule ne suffit pas à établir une lacune récurrente.</p>"}</div>
    <div class="review-worst analysis-detail"><h4>Habitude à entraîner : échecs, prises, menaces</h4><p>${pedagogical}</p></div>
    ${nextPractice ? `<div class="review-worst analysis-detail"><h4>Plan d’entraînement personnalisé</h4><ol>${nextPractice}</ol></div>` : ""}
    <div class="review-worst analysis-detail"><h4>Chaque demi-coup expliqué : centipions et causes démontrables</h4><p><small>Perte relative au meilleur coup ≠ variation absolue de l’évaluation. Le moteur ne peut pas toujours établir le pourquoi en une phrase; les mats sont traités séparément.</small></p><ol>${halfmoveExplanations}</ol></div>
    ${reviewCorrectionExercisesHtml(reviewState.correctionExercises)}
    <div id="review-supa"></div>`;
  const correctionButton = document.getElementById("btn-review-corrections");
  if (correctionButton) correctionButton.addEventListener("click", () =>
    reviewStartCorrectionExercises(reviewState.correctionExercises, reviewState.currentHeaders));
  document.querySelectorAll("#review-report .review-ply-link").forEach((link) => {
    link.addEventListener("click", () => reviewJumpToPly(Number(link.dataset.reviewPly)));
  });
  reviewSyncSelectedPly(state.replayIdx || 0);
}

function reviewSyncSelectedPly(ply) {
  document.querySelectorAll("#review-report .review-ply[data-review-ply]").forEach((item) => {
    item.classList.toggle("selected", Number(item.dataset.reviewPly) === ply);
  });
  document.querySelectorAll("#review-report .review-ply-link[data-review-ply]").forEach((link) => {
    if (Number(link.dataset.reviewPly) === ply) link.setAttribute("aria-current", "step");
    else link.removeAttribute("aria-current");
  });
}

function reviewCorrectionLossText(lossCp){
  return Number.isFinite(lossCp)?`${lossCp.toLocaleString("fr-FR",{maximumFractionDigits:1})} centipions`:"perte mesurée";
}

function reviewCorrectionPhase(item){
  const pieces=new Chess(item.fen).board().flat().filter((piece)=>piece&&piece.type!=="k"&&piece.type!=="p");
  const queens=pieces.filter((piece)=>piece.type==="q").length;
  if(queens===0||pieces.length<=4)return "endgame";
  if(item.moveNumber<=10&&queens===2&&pieces.length>=12)return "opening";
  return "middlegame";
}

function reviewSetCorrectionPhase(phase){
  const exercise=reviewState.exercise;
  if(!exercise)return;
  exercise.phase=phase;
  exercise.items=phase==="all"?exercise.allItems:
    exercise.allItems.filter((item)=>reviewCorrectionPhase(item)===phase);
  exercise.index=0;
  exercise.solved=false;
  reviewShowCorrectionExercise(0);
}

function reviewCompareCorrectionExercises(a,b){
  const moveA=Number.isFinite(Number(a.moveNumber))?Number(a.moveNumber):Number.MAX_SAFE_INTEGER;
  const moveB=Number.isFinite(Number(b.moveNumber))?Number(b.moveNumber):Number.MAX_SAFE_INTEGER;
  if(moveA!==moveB)return moveA-moveB;
  if(a.color===b.color)return 0;
  return a.color==="w"?-1:1;
}

async function reviewCorrectPgn(pgn,headers={},resumeTarget=null){
  const normalized=String(pgn||"").replace(/\r\n?/g,"\n").trim();
  if(!normalized)return false;
  if(reviewState.running){
    const status=document.getElementById("review-history-status");
    if(status)status.textContent="Une analyse est déjà en cours. Attends sa fin avant de lancer une correction.";
    return false;
  }
  window.deactivateLevelDiagnosticForReview?.("correction");
  const saved=reviewHistoryLoad().find((item)=>
    item.pgn.replace(/\r\n?/g,"\n").trim()===normalized);
  const correctionTarget=reviewCorrectionTargetForPgn(normalized,saved,resumeTarget);
  if(saved){
    const exercises=reviewValidCorrectionExercises(saved.correctionExercises)
      .sort(reviewCompareCorrectionExercises);
    const targetPly=Number(correctionTarget&&correctionTarget.ply);
    const exactTargetAvailable=!Number.isFinite(targetPly)||exercises.some((exercise)=>Number(exercise.ply)===targetPly);
    if(exercises.length&&Array.isArray(saved.moveGrades)&&saved.moveGrades.length&&exactTargetAvailable){
      reviewState.currentHeaders={White:saved.white||headers.White||"Blancs",Black:saved.black||headers.Black||"Noirs"};
      reviewStartCorrectionExercises(exercises,reviewState.currentHeaders,saved.analysis||null,saved.moveGrades,correctionTarget);
      return true;
    }
    if(saved.analysis&&saved.analysis.version===1&&
      (!Array.isArray(saved.correctionExercises)||saved.correctionExercises.length===0)&&
      !Number.isFinite(targetPly)){
      const status=document.getElementById("review-history-status");
      if(status)status.textContent="Cette partie a déjà été analysée : aucun demi-coup à corriger n’a été détecté.";
      document.getElementById("review-panel")?.scrollIntoView({block:"start"});
      return true;
    }
  }
  const input=document.getElementById("pgn-input");
  if(!input)return false;
  input.value=normalized;
  reviewState.currentHeaders={...headers};
  const panel=document.getElementById("review-panel");
  if(panel)panel.classList.remove("hidden");
  const completed=await reviewRun({batch:true,startCorrections:true,headers:reviewState.currentHeaders,correctionResumeTarget:correctionTarget});
  if(!completed){
    const status=document.getElementById("review-history-status");
    if(status)status.textContent="Impossible d’analyser cette partie. Vérifie que son PGN est valide.";
  }
  return completed;
}

function reviewStartCorrectionExercises(items,headers={},analysis=null,moveGrades=reviewState.moveGrades,resumeTarget=null){
  let valid=reviewValidCorrectionExercises(items).sort(reviewCompareCorrectionExercises);
  if(resumeTarget&&Number.isFinite(Number(resumeTarget.ply))){
    const targetPly=Number(resumeTarget.ply);
    const targetItem=valid.find((item)=>Number(item.ply)===targetPly);
    const category=targetItem&&targetItem.classification||resumeTarget.category;
    if(category)valid=valid.filter((item)=>item.classification===category);
  }else if(resumeTarget&&resumeTarget.category){
    valid=valid.filter((item)=>item.classification===resumeTarget.category);
  }
  if(!valid.length){
    const status=document.getElementById("review-history-status");
    if(status)status.textContent="Aucune position de correction exploitable n’est enregistrée. Rouvre et analyse le PGN pour créer les exercices.";
    return;
  }
  window.setSupaCorrectionExerciseMode?.(true);
  reviewBeginReplay();
  reviewState.currentHeaders={...reviewState.currentHeaders,...headers};
  reviewState.moveGrades=Array.isArray(moveGrades)?moveGrades:[];
  reviewState.exercise={allItems:valid,items:valid,index:0,solved:false,phase:"all",headers:{...reviewState.currentHeaders},analysis,progressGameId:resumeTarget&&resumeTarget.sourceGameId||null};
  const focusIndex=resumeTarget&&Number.isFinite(Number(resumeTarget.ply))
    ?valid.findIndex((item)=>Number(item.ply)===Number(resumeTarget.ply)):0;
  const initialIndex=focusIndex>=0?focusIndex:0;
  reviewState.exercise.index=initialIndex;
  const phaseSelect=document.getElementById("review-exercise-phase");
  if(phaseSelect)phaseSelect.value="all";
  const panel=document.getElementById("review-exercise-panel");
  if(panel)panel.classList.remove("hidden");
  reviewShowCorrectionExercise(initialIndex);
  panel?.scrollIntoView({block:"start"});
}

function reviewHideCorrectionCandidates(){
  reviewClearCorrectionCandidates("Bulles candidates : masquées pendant la correction.");
}
function reviewClearCorrectionCandidates(message){
  state.candidates=[];
  boardUI.dots=[];
  const list=document.getElementById("candidates-list");
  if(list)list.innerHTML="<em>"+message+"</em>";
}

async function reviewAnalyzeCorrectionCandidates(exercise,index){
  const fen=state.chess.fen();
  const list=document.getElementById("candidates-list");
  if(document.body.dataset.engineReady!=="1"||!state.engine){
    if(list)list.innerHTML="<em>Stockfish prépare l’analyse des coups candidats…</em>";
    document.addEventListener("supachess:engine-ready",function(){
      if(reviewState.exercise===exercise&&exercise.index===index)reviewAnalyzeCorrectionCandidates(exercise,index);
    },{once:true});
    return;
  }
  const legalMoveCount=state.chess.moves({verbose:true}).length;
  if(!legalMoveCount){
    reviewClearCorrectionCandidates("Aucun coup légal dans cette position.");
    return;
  }
  const generation=state.gen;
  if(list)list.innerHTML="<em>Stockfish analyse les coups candidats…</em>";
  try{
    const result=await state.engine.analyze({fen,multipv:Math.min(12,legalMoveCount),movetime:1200,elo:0});
    if(reviewState.exercise!==exercise||exercise.index!==index||state.gen!==generation)return;
    exercise.candidateLines=result.lines||[];
    if(state.chess.fen()!==fen)return;
    if(typeof buildCandidates==="function")buildCandidates(result.lines||[],fen);
    if(!state.candidates.length){
      reviewClearCorrectionCandidates("Stockfish n’a pas fourni de coup candidat pour cette position.");
      return;
    }
    renderCandidatesList();
    renderBoard();
    if(result.lines&&result.lines.length&&typeof updateEvalBar==="function")updateEvalBar(result.lines[0]);
  }catch(error){
    if(reviewState.exercise!==exercise||exercise.index!==index||state.chess.fen()!==fen)return;
    reviewClearCorrectionCandidates("Analyse Stockfish indisponible pour ces coups candidats. Tu peux tout de même résoudre l’exercice.");
  }
}

function reviewShowCorrectionExercise(index){
  const exercise=reviewState.exercise;
  if(!exercise)return;
  if(!exercise.items.length){
    exercise.index=0;
    document.getElementById("review-exercise-heading").textContent="Aucun exercice dans cette phase.";
    document.getElementById("review-exercise-prompt").textContent="Choisis une autre phase ou affiche toutes les phases.";
    document.getElementById("review-exercise-feedback").textContent="";
    document.getElementById("btn-review-exercise-next").disabled=true;
    return;
  }
  if(index>=exercise.items.length){reviewExitCorrectionExercises();return;}
  exercise.index=index;
  exercise.solved=false;
  exercise.awaitingRetry=false;
  exercise.candidateLines=[];
  const explanationPanel=document.getElementById("review-exercise-analysis");
  if(explanationPanel)explanationPanel.hidden=true;
  const explanationContent=document.getElementById("review-exercise-analysis-content");
  if(explanationContent)explanationContent.replaceChildren();
  document.getElementById("btn-review-exercise-retry")?.classList.add("hidden");
  const item=exercise.items[index];
  reviewState.variation=null;
  reviewSyncBestMoveButton();
  reviewSetMoveGradeHistory(reviewState.moveGrades, Math.max(0, (Number(item.ply) || 1) - 1));
  state.gen++;
  state.chess=new Chess(item.fen);
  state.fenHistory=[fenKey(state.chess.fen())];
  state.evalHistory=[];
  state.candidates=[];
  state.pendingMove=null;
  state.phase="userTurn";
  state.userColor=state.chess.turn();
  boardUI.setFlipped(state.userColor==="b");
  document.getElementById("btn-review-exercise-flip").setAttribute("aria-pressed",String(boardUI.flipped));
  boardUI.selected=null;
  boardUI.legalTargets=[];
  boardUI.legalTargetHints={};
  boardUI.dots=[];
  boardUI.lastMove=null;
  hideCoach();
  moveFeedback.clear();
  const colorName=item.color==="w"?(reviewState.currentHeaders.White||"Blancs"):(reviewState.currentHeaders.Black||"Noirs");
  document.getElementById("review-exercise-heading").textContent=
    `Exercice ${index+1}/${exercise.items.length} · ${reviewCorrectionLabel(item.classification)} · ${colorName}`;
  const moveHeading=`${item.moveNumber}${item.color==="w"?".":"..."} ${item.playedSan}`;
  const lossText=reviewCorrectionLossText(item.lossCp);
  document.getElementById("review-exercise-prompt").textContent=
    `Dans la partie, ${moveHeading} (${reviewCorrectionLabel(item.classification).toLowerCase()}) faisait perdre ${lossText}. Trouve le meilleur coup.`;
  document.getElementById("review-exercise-feedback").textContent="À toi de jouer : clique une pièce puis sa case cible.";
  const next=document.getElementById("btn-review-exercise-next");
  next.disabled=true;
  next.textContent=index===exercise.items.length-1?"Terminer":"Exercice suivant";
  setStatus("Exercice de correction — trouve le meilleur coup.");
  renderAll();
  // Reapply the cumulative cutoff after rendering a correction position.
  reviewSetMoveGradeHistory(reviewState.moveGrades, Math.max(0, (Number(item.ply) || 1) - 1));
  window.applyLevelDiagnosticLock?.();
  if(typeof renderAccuracy==="function")renderAccuracy();
  if(Number.isFinite(item.bestScoreCp)||Number.isFinite(item.bestMate)){
    updateEvalBar({scoreCp:Number.isFinite(item.bestScoreCp)?item.bestScoreCp:null,
      mate:Number.isFinite(item.bestMate)?item.bestMate:null,pv:[item.bestUci]});
  }else document.getElementById("evalbar-label").textContent="—";
  reviewAnalyzeCorrectionCandidates(exercise,index);
}

function reviewAppendCorrectionExplanation(parent,label,text){
  if(!text)return;
  const row=document.createElement("p");
  const strong=document.createElement("strong");
  strong.textContent=label+" : ";
  row.append(strong,document.createTextNode(text));
  parent.appendChild(row);
}

function reviewCorrectionPv(fen,pv){
  if(!Array.isArray(pv)||!pv.length)return "Variante Stockfish indisponible.";
  const game=new Chess(fen), tokens=[];
  for(const uci of pv.slice(0,10)){
    if(typeof uci!=="string"||uci.length<4)break;
    const color=game.turn(), number=Number(game.fen().split(/\s+/)[5])||1;
    const move=game.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]});
    if(!move)break;
    tokens.push((color==="w"?number+".":tokens.length===0?number+"...":"")+move.san);
  }
  return tokens.length?tokens.join(" "):"Variante Stockfish indisponible.";
}

function reviewAppendCauseDictionary(parent){
  const catalog=typeof SupaChessCentipawns!=="undefined"?SupaChessCentipawns.causeCatalog:[];
  if(!catalog.length)return;
  const details=document.createElement("details");
  const summary=document.createElement("summary");
  summary.textContent="Dictionnaire des causes possibles ("+catalog.length+")";
  details.appendChild(summary);
  const intro=document.createElement("p");
  intro.textContent="Les motifs marqués comme candidats doivent être confirmés dans la variante. Les causes positionnelles demandent un examen plus profond et ne sont pas déduites automatiquement des centipions.";
  details.appendChild(intro);
  const labels={confirmable:"prise légale et variante",candidate:"piste géométrique à confirmer","engine-line":"ligne Stockfish à vérifier","deeper-analysis":"calcul plus profond requis","positional-review":"analyse positionnelle requise"};
  const groups=new Map();
  for(const cause of catalog){const list=groups.get(cause.group)||[];list.push(cause);groups.set(cause.group,list);}
  for(const [group,causes] of groups){
    const heading=document.createElement("h4");heading.textContent=group;details.appendChild(heading);
    const list=document.createElement("ul");
    for(const cause of causes){const row=document.createElement("li");
      const strong=document.createElement("strong");strong.textContent=cause.label+" : ";
      const description=document.createTextNode(cause.rule+" ");
      const status=document.createElement("small");status.textContent="Vérification : "+(labels[cause.level]||"analyse à confirmer")+".";
      row.append(strong,description,status);list.appendChild(row);}
    details.appendChild(list);
  }
  parent.appendChild(details);
}

async function reviewRenderCorrectionExplanation(exercise,index,item){
  const panel=document.getElementById("review-exercise-analysis");
  const content=document.getElementById("review-exercise-analysis-content");
  if(!panel||!content)return;
  panel.hidden=false;
  content.replaceChildren();
  const loading=document.createElement("p");
  loading.textContent="Stockfish compare le coup joué, la meilleure réponse adverse et leurs variantes…";
  content.appendChild(loading);
  try{
    let rootLines=exercise.candidateLines||[];
    if(!rootLines.length){
      const rootResult=await state.engine.analyze({fen:item.fen,multipv:1,movetime:1400,elo:0});
      rootLines=rootResult.lines||[];
    }
    const rootLine=rootLines.find(line=>line.pv&&line.pv[0]===item.bestUci)||null;
    const root=new Chess(item.fen);
    const playedMove=item.playedSan?root.move(item.playedSan):null;
    if(!playedMove)throw new Error("Le demi-coup joué n’est pas disponible dans l’exercice.");
    const playedUci=playedMove.from+playedMove.to+(playedMove.promotion||"");
    const afterPlayedFen=root.fen();
    const afterResult=await state.engine.analyze({fen:afterPlayedFen,multipv:1,movetime:1400,elo:0});
    if(reviewState.exercise!==exercise||exercise.index!==index||!exercise.solved)return;
    const afterLine=afterResult.lines&&afterResult.lines[0];
    content.replaceChildren();

    const heading=document.createElement("h3");
    heading.id="review-exercise-analysis-title";
    heading.textContent="Pourquoi "+item.playedSan+" était moins bon";
    content.appendChild(heading);

    const bestPosition=new Chess(item.fen);
    const bestMove=bestPosition.move({from:item.bestUci.slice(0,2),to:item.bestUci.slice(2,4),promotion:item.bestUci[4]});
    reviewAppendCorrectionExplanation(content,"Écart relevé dans l’analyse de la partie",
      (Number.isFinite(item.lossCp)?`-${Math.abs(item.lossCp).toLocaleString("fr-FR",{maximumFractionDigits:1})} centipions`:"écart non chiffré")+" par rapport au meilleur coup retenu.");
    reviewAppendCorrectionExplanation(content,"Meilleur coup et suite calculée",
      bestMove?(rootLine?reviewCorrectionPv(item.fen,rootLine.pv):"Meilleur coup retenu : "+(bestMove?bestMove.san:item.bestUci)+"; variante détaillée indisponible."):"Meilleur coup légal confirmé; variante détaillée indisponible.");
    reviewAppendCorrectionExplanation(content,"Réponse adverse après le coup joué",
      afterLine?reviewCorrectionPv(afterPlayedFen,afterLine.pv):"Stockfish n’a pas fourni de variante après le coup joué.");

    const facts=typeof ChessBlindspots!=="undefined"
      ?ChessBlindspots.tacticalMisses(item.fen,playedUci,{lossCp:item.lossCp}):null;
    const evidence=typeof SupaChessCentipawns!=="undefined"&&afterLine
      ?SupaChessCentipawns.explain({fenBefore:item.fen,fenAfter:afterPlayedFen,uci:playedUci,
        bestBefore:rootLine,bestAfter:afterLine,captureFacts:facts&&facts.status==="OK"?facts.facts:[]}):null;
    if(evidence&&evidence.principles&&evidence.principles.length){
      for(const principle of evidence.principles)
        reviewAppendCorrectionExplanation(content,"Cause détectée · "+principle.label,principle.text+" "+(principle.caveat||""));
    }
    const immediate=facts&&facts.status==="OK"?(facts.facts||[]).filter(f=>f.newlyExposed):[];
    if(immediate.length){
      reviewAppendCorrectionExplanation(content,"Conséquence tactique vérifiée",
        "Après "+item.playedSan+", l’adversaire avait une prise légale immédiate : "+immediate.slice(0,4).map(f=>f.captureSan).join(", ")+". Une prise légale ne garantit pas seule un gain net de matériel.");
    }
    const pressureDiagnoses=facts&&facts.status==="OK"?(facts.diagnostics||[]).filter(d=>d.evidence==="GEOMETRIC_ATTACK_DEFENDER_COUNT"):[];
    for(const diagnosis of pressureDiagnoses)
      reviewAppendCorrectionExplanation(content,diagnosis.severity==="piste_a_verifier"?"Pression ou défense à vérifier":"Cause détectée",diagnosis.text+" "+(diagnosis.caveat||""));
    if(evidence&&evidence.observations)
      for(const observation of evidence.observations)
        reviewAppendCorrectionExplanation(content,"Observation Stockfish",observation.text);
    if(evidence&&evidence.explanation)
      reviewAppendCorrectionExplanation(content,"Comparaison Stockfish",evidence.explanation);
    const concreteObservations=evidence&&Array.isArray(evidence.observations)?evidence.observations.filter(o=>o.code!=="ENGINE_PREFERS_ALTERNATIVE"):[];
    if(!((evidence&&evidence.principles&&evidence.principles.length)||immediate.length||pressureDiagnoses.length||concreteObservations.length)){
      reviewAppendCorrectionExplanation(content,"Ce qui reste à établir",
        "Cette analyse a vérifié les prises immédiates, les changements de défense, les rapports attaquants/défenseurs et les variantes Stockfish. Aucun motif tactique précis n’est confirmé ici; cela ne signifie pas que le coup n’a pas de cause. Une ligne plus profonde ou une analyse positionnelle est nécessaire pour la préciser.");
    }
    reviewAppendCauseDictionary(content);
    if(rootLine&&afterLine&&Number.isFinite(rootLine.scoreCp)&&Number.isFinite(afterLine.scoreCp)){
      const beforeWhite=rootLine.scoreCp*(new Chess(item.fen).turn()==="w"?1:-1);
      const afterWhite=afterLine.scoreCp*(new Chess(afterPlayedFen).turn()==="w"?1:-1);
      const beforeMover=beforeWhite*(new Chess(item.fen).turn()==="w"?1:-1);
      const afterMover=afterWhite*(new Chess(item.fen).turn()==="w"?1:-1);
      reviewAppendCorrectionExplanation(content,"Évaluation recalculée",
        "Position après le coup joué : "+formatScore(afterLine,new Chess(afterPlayedFen).turn()==="w")+
        " du point de vue des Blancs; perte réestimée "+reviewCorrectionLossText(Math.max(0,beforeMover-afterMover))+
        ". Cette comparaison peut varier avec la profondeur et le temps de recherche.");
    }
    const caveat=document.createElement("small");
    caveat.textContent="Les variantes sont les meilleures lignes trouvées pendant cette recherche locale; elles ne constituent pas une preuve exhaustive de toutes les suites possibles.";
    content.appendChild(caveat);
  }catch(error){
    if(reviewState.exercise!==exercise||exercise.index!==index||!exercise.solved)return;
    content.replaceChildren();
    const message=document.createElement("p");
    message.textContent="L’explication détaillée Stockfish n’a pas pu être calculée. Le coup joué, le meilleur coup et la perte relevée restent affichés.";
    content.appendChild(message);
  }
}

globalThis.reviewUndoCorrectionExercise = function(){
  const exercise=reviewState.exercise;
  if(!exercise||!state.chess.history().length)return false;
  const item=exercise.items[exercise.index];
  state.gen++;
  state.chess.undo();
  state.fenHistory=[fenKey(state.chess.fen())];
  state.positionFenHistory=[state.chess.fen()];
  state.evalHistory=[];
  state.candidates=[];
  state.pendingMove=null;
  state.phase="userTurn";
  state.userColor=state.chess.turn();
  exercise.solved=false;
  exercise.awaitingRetry=false;
  exercise.candidateLines=[];
  boardUI.selected=null;
  boardUI.legalTargets=[];
  boardUI.legalTargetHints={};
  boardUI.dots=[];
  boardUI.lastMove=null;
  document.getElementById("btn-review-exercise-next").disabled=true;
  document.getElementById("btn-review-exercise-retry")?.classList.add("hidden");
  const explanation=document.getElementById("review-exercise-analysis");
  if(explanation)explanation.hidden=true;
  const explanationContent=document.getElementById("review-exercise-analysis-content");
  if(explanationContent)explanationContent.replaceChildren();
  document.getElementById("review-exercise-feedback").textContent="Coup annulé. À toi de jouer : clique une pièce puis sa case cible.";
  reviewSetMoveGradeHistory(reviewState.moveGrades,Math.max(0,(Number(item.ply)||1)-1));
  hideCoach();
  moveFeedback.clear();
  setStatus("Demi-coup annulé — rejoue la position.");
  renderAll();
  reviewAnalyzeCorrectionCandidates(exercise,exercise.index);
  return true;
};

function reviewHandleExerciseSquareClick(square){
  const exercise=reviewState.exercise;
  if(!exercise)return false;
  if(exercise.solved||exercise.awaitingRetry)return true;
  const item=exercise.items[exercise.index];
  const piece=state.chess.get(square);
  const selected=boardUI.selected;
  if(selected){
    if(selected===square){
      boardUI.selected=null;boardUI.legalTargets=[];renderBoard();return true;
    }
    const legal=state.chess.moves({square:selected,verbose:true}).find((move)=>move.to===square);
    if(legal){
      const bestPromotion=item.bestUci.length>4?item.bestUci[4]:null;
      const promotion=legal.flags.includes("p")
        ? (item.bestUci.slice(0,4)===selected+square&&bestPromotion?bestPromotion:"q")
        : undefined;
      const uci=selected+square+(promotion||"");
      if(uci!==item.bestUci){
        const played=state.chess.move({from:selected,to:square,promotion});
        if(!played){
          document.getElementById("review-exercise-feedback").textContent="Ce déplacement est illégal dans cette position.";
          boardUI.selected=null;boardUI.legalTargets=[];renderBoard();return true;
        }
        exercise.awaitingRetry=true;
        reviewSyncBestMoveButton();
        boardUI.selected=null;boardUI.legalTargets=[];boardUI.legalTargetHints={};
        boardUI.lastMove={from:selected,to:square,san:played.san};
        document.getElementById("review-exercise-feedback").textContent=
          `${played.san} est légal, mais ne corrige pas l’erreur. Observe la position puis recommence pour chercher un meilleur coup.`;
        document.getElementById("btn-review-exercise-retry")?.classList.remove("hidden");
        setStatus("Coup légal joué — recommence pour trouver la correction.");
        renderAll();
        reviewClearCorrectionCandidates("Le coup joué ne corrige pas l’erreur. Recommence pour relancer les candidats de la position initiale.");
        return true;
      }
      const played=state.chess.move({from:selected,to:square,promotion});
      exercise.solved=true;
      reviewSyncBestMoveButton();
      reviewCorrectionProgressSave(exercise.progressGameId,item);
      boardUI.selected=null;boardUI.legalTargets=[];
      boardUI.lastMove={from:selected,to:square,san:played.san};
      document.getElementById("review-exercise-feedback").textContent=
        `Bien joué : ${played.san} est le meilleur coup. Dans la partie, ${item.playedSan} faisait perdre ${reviewCorrectionLossText(item.lossCp)}.`;
      document.getElementById("btn-review-exercise-next").disabled=false;
      setStatus("Position corrigée.");
      renderAll();
      reviewRenderCorrectionExplanation(exercise,exercise.index,item);
      reviewClearCorrectionCandidates("Correction trouvée. Passe à l’exercice suivant quand tu es prêt.");
      return true;
    }
  }
  if(piece&&piece.color===state.chess.turn()){
    boardUI.selected=square;
    const legalMoves=state.chess.moves({square,verbose:true});
    boardUI.legalTargets=[...new Set(legalMoves.map((move)=>move.to))];
    boardUI.legalTargetHints={};
    for(const move of legalMoves){
      const prefix=move.from+move.to;
      const candidate=state.candidates
        .filter((entry)=>entry.uci.startsWith(prefix))
        .sort((a,b)=>a.deltaCp-b.deltaCp)[0];
      const previous=boardUI.legalTargetHints[move.to];
      if(previous&&candidate&&previous.rank<=candidate.rank)continue;
      boardUI.legalTargetHints[move.to]={
        quality:candidate?qualityClass(candidate.deltaCp,candidate.rank):null,
        rank:candidate?.rank??999,
        capture:move.flags.includes("c")||move.flags.includes("e"),
        san:move.san,
        evaluation:candidate&&(candidate.line.scoreCp!==null||candidate.line.mate!==null)
          ? formatScore(candidate.line,state.chess.turn()==="w"):"—",
      };
    }
  }else{
    boardUI.selected=null;boardUI.legalTargets=[];
  }
  renderBoard();
  return true;
}

function reviewClearCorrectionResumeParams(){
  if(typeof window==="undefined"||!window.history||typeof URL==="undefined")return;
  const url=new URL(window.location.href);
  const resumeKeys=["resume-exercises","resume-correction-game","resume-correction-profile"];
  if(!resumeKeys.some((key)=>url.searchParams.has(key)))return;
  [...resumeKeys,"focus-category","focus-ply"].forEach((key)=>url.searchParams.delete(key));
  window.history.replaceState(window.history.state,"",url.pathname+(url.search?url.search:"")+url.hash);
}

function reviewExitCorrectionExercises(){
  reviewState.exercise=null;
  reviewRestoreAfterReplay();
}

function reviewSyncBestMoveButton() {
  const button = document.getElementById("btn-replay-best-move");
  if (!button) return;
  const active = Boolean(reviewState.returnState && (reviewState.fens.length || reviewState.exercise));
  const correctionNeedsRetry = Boolean(reviewState.exercise && (reviewState.exercise.awaitingRetry || reviewState.exercise.solved));
  button.disabled = !active || !state.engine || reviewState.bestMovePending || correctionNeedsRetry;
}

function reviewExplainBestMove(fen, move, line) {
  const output = document.getElementById("review-best-move-explanation");
  if (!output) return;
  const position = new Chess(fen);
  const continuation = [];
  for (const uci of (line.pv || []).slice(0, 5)) {
    try {
      const played = position.move(uciToMoveObj(uci));
      if (!played) break;
      continuation.push(played.san);
    } catch (_) { break; }
  }
  const facts = [];
  if (move.captured) facts.push("capture " + ({ p: "un pion", n: "un cavalier", b: "un fou", r: "une tour", q: "une dame" }[move.captured] || "une pièce"));
  if (move.flags.includes("k") || move.flags.includes("q")) facts.push("met le roi et la tour en place par le roque");
  if (move.san.includes("+")) facts.push("donne échec");
  if (move.san.includes("#")) facts.push("fait échec et mat");
  if (move.promotion) facts.push("permet une promotion");
  if ((move.piece === "n" && ["b1", "g1", "b8", "g8"].includes(move.from)) ||
      (move.piece === "b" && ["c1", "f1", "c8", "f8"].includes(move.from))) {
    facts.push("développe " + (move.piece === "n" ? "un cavalier" : "un fou") + " depuis sa case initiale");
  }
  if (["d4", "e4", "d5", "e5"].includes(move.to)) facts.push("occupe une case centrale");
  const depth = Number.isFinite(line.depth) ? " à profondeur " + line.depth : "";
  output.textContent = "Stockfish classe " + move.san + " premier" + depth + "." +
    (facts.length ? " Ce coup " + facts.join(" et ") + "." : " Le motif stratégique précis reste à confirmer.") +
    (continuation.length ? " Variante calculée : " + continuation.join(" ") + "." : "");
  output.hidden = false;
  window.SupaReviewPv?.show(fen, line, move.color === "w");
}

function reviewHideBestMoveExplanation() {
  window.SupaReviewPv?.clear();
  const output = document.getElementById("review-best-move-explanation");
  if (output) { output.hidden = true; output.textContent = ""; }
}

function reviewSetReplayControls(active) {
  const enabled = Boolean(active && reviewState.fens.length);
  const currentPly = Math.max(0, Number(state.replayIdx) || 0);
  document.getElementById("btn-replay-start").disabled = !enabled || currentPly === 0;
  document.getElementById("btn-replay-prev").disabled = !enabled || currentPly === 0;
  document.getElementById("btn-replay-next").disabled = !enabled;
  document.getElementById("btn-replay-quit").classList.toggle("hidden", !enabled);
  if (!enabled) document.getElementById("replay-label").textContent =
    reviewState.fens.length ? "Relecture en pause" : "Importez ou analysez une partie pour la parcourir";
  reviewSyncBestMoveButton();
}

function reviewBeginReplay() {
  window.deactivateLevelDiagnosticForReview?.("relecture");
  if (reviewState.returnState) return;
  reviewState.displayActive = true;
  reviewSetPlayerClocksHidden(true);
  reviewState.variation = null;
  document.getElementById("replay-bar").classList.remove("hidden");
  reviewSetReplayControls(true);
  const feedback = document.getElementById("move-feedback");
  reviewState.returnState = {
    state: { ...state, accuracy: { ...state.accuracy, w: [...state.accuracy.w], b: [...state.accuracy.b] } },
    boardUI: { ...boardUI, dots: [...boardUI.dots], legalTargets: [...boardUI.legalTargets],
      lastMove: boardUI.lastMove ? { ...boardUI.lastMove } : null },
    status: document.getElementById("status-line").textContent,
    evalHeight: document.getElementById("evalbar-white").style.height,
    evalPct: document.getElementById("evalbar-white").style.getPropertyValue("--eval-pct"),
    evalLabel: document.getElementById("evalbar-label").textContent,
    feedbackClass: feedback.className,
    feedbackHtml: feedback.innerHTML,
    coachClass: document.getElementById("coach-panel").className,
  };
  window.applyLevelDiagnosticLock?.();
  reviewSyncBestMoveButton();
  window.SupaChessRenderAccuracy?.();
}

function reviewRestoreAfterReplay() {
  const wasCorrection = Boolean(reviewState.exercise) || Boolean(window.SupaChessIsCorrectionExercise?.());
  const exercisePanel = document.getElementById("review-exercise-panel");
  if (exercisePanel) exercisePanel.classList.add("hidden");
  reviewState.exercise = null;
  const saved = reviewState.returnState;
  if (!saved) {
    reviewState.displayActive = false;
    window.setSupaCorrectionExerciseMode?.(false);
    if (wasCorrection) reviewClearCorrectionResumeParams();
    return;
  }
  const nextGen = state.gen + 1; // invalidate any analysis started by the replay
  Object.assign(state, saved.state);
  state.gen = nextGen;
  Object.assign(boardUI, saved.boardUI);
  document.getElementById("status-line").textContent = saved.status;
  document.getElementById("evalbar-white").style.height = saved.evalHeight;
  if (saved.evalPct) document.getElementById("evalbar-white").style.setProperty("--eval-pct", saved.evalPct);
  document.getElementById("evalbar-label").textContent = saved.evalLabel;
  const feedback = document.getElementById("move-feedback");
  feedback.className = saved.feedbackClass;
  feedback.innerHTML = saved.feedbackHtml;
  document.getElementById("coach-panel").className = saved.coachClass;
  reviewState.returnState = null;
  reviewState.variation = null;
  reviewState.displayActive = false;
  window.applyLevelDiagnosticLock?.();
  reviewSyncBestMoveButton();
  reviewState.bestMovePending = false;
  window.SupaReplayHistory = null;
  document.getElementById("replay-bar").classList.remove("hidden");
  reviewSetReplayControls(false);
  window.setSupaCorrectionExerciseMode?.(false);
  if (wasCorrection) reviewClearCorrectionResumeParams();
  renderAll();
  if (["engineThinking", "analyzing"].includes(state.phase)) startTurn();
}

function reviewJumpToPly(ply) {
  reviewBeginReplay();
  document.getElementById("replay-bar").classList.remove("hidden");
  replayGoto(ply).catch(console.error);
}

async function reviewAskSupa(rows, accW, accB, headers) {
  const payload = {
    white: headers.White || "Blancs",
    black: headers.Black || "Noirs",
    result: headers.Result || "*",
    accuracy_w: accW,
    accuracy_b: accB,
    moves: rows,
  };
  let resp;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), REVIEW_TIMEOUT_MS);
    const r = await fetch(REVIEW_BASE + "/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    }).finally(() => clearTimeout(t));
    resp = await r.json();
  } catch (_e) {
    reviewSetProgress("Bilan Supa indisponible (hors-ligne) — bilan local affiché.");
    return;
  }
  const rep = resp && resp.report;
  const box = document.getElementById("review-supa");
  if (!rep || !box) {
    reviewSetProgress("Bilan Supa indisponible — bilan local affiché.");
    return;
  }
  const list = (title, arr) => (Array.isArray(arr) && arr.length)
    ? `<h4>${title}</h4><ul>${arr.map((x) => `<li>${esc(String(x))}</li>`).join("")}</ul>` : "";
  box.innerHTML = `<div class="supa-section"><div class="supa-head">🤖 Bilan Supa <span class="supa-model">${esc(resp.source || "")}</span></div>` +
    (typeof rep === "string" ? `<p>${esc(rep)}</p>`
      : list("Points forts", rep.points_forts) + list("Erreurs récurrentes", rep.erreurs) + list("Conseils de progression", rep.conseils)) +
    "</div>";
  reviewSetProgress("Analyse terminée.");
}

/* Les compteurs ne comprennent que les demi-coups joués jusqu'à la position affichée. */
function reviewSetMoveGradeHistory(grades, ply) {
  state.moveGradeHistory = (Array.isArray(grades) ? grades : []).filter((grade) => Number(grade.ply) <= ply)
    .map((grade) => ({ ply: Number(grade.ply), color: grade.color,
      category: grade.category === "mistake" ? "error" : (grade.category || "unrated") }));
  if (typeof renderMoveGradeSummary === "function") renderMoveGradeSummary();
}

/* Jouer le meilleur coup à la place du demi-coup sélectionné, dans une variante temporaire. */
async function reviewPlayBestHalfMove() {
  if (!reviewState.returnState || !state.engine) {
    setStatus("La relecture ou le moteur Stockfish n’est pas prêt.");
    return false;
  }
  if (reviewState.bestMovePending) return false;
  let basePly, baseFen;
  if (reviewState.exercise && !reviewState.variation) {
    const item = reviewState.exercise.items[reviewState.exercise.index];
    basePly = Math.max(0, (Number(item && item.ply) || 1) - 1);
    baseFen = state.chess.fen();
  } else if (reviewState.variation) {
    basePly = reviewState.variation.basePly;
    baseFen = state.chess.fen();
  } else {
    const currentPly = Math.max(0, Number(state.replayIdx) || 0);
    basePly = currentPly > 0 ? currentPly - 1 : 0;
    baseFen = reviewState.fens[basePly];
  }
  if (!baseFen) {
    setStatus("Impossible de retrouver la position avant le demi-coup à remplacer.");
    return false;
  }

  reviewState.bestMovePending = true;
  const button = document.getElementById("btn-best-move");
  if (button) button.dataset.pending = "true";
  reviewSyncBestMoveButton();
  const generation = ++state.gen;
  state.phase = "analyzing";
  setStatus("Stockfish calcule le meilleur demi-coup pour remplacer celui de la partie…");
  try {
    const result = await state.engine.analyze({ fen: baseFen, multipv: 1, movetime: movetime(), elo: 0 });
    if (state.gen !== generation) return false;
    const line = result && result.lines && result.lines[0];
    const uci = line && line.pv && line.pv[0];
    if (!uci) {
      state.phase = "userTurn";
      renderAll();
      setStatus("Stockfish n’a pas renvoyé de coup jouable dans cette position.");
      return false;
    }

    const variant = new Chess(baseFen);
    const move = variant.move(uciToMoveObj(uci));
    if (!move) {
      state.phase = "userTurn";
      renderAll();
      setStatus("Stockfish a renvoyé un demi-coup illégal pour cette position.");
      return false;
    }
    reviewExplainBestMove(baseFen, move, line);
    if (!reviewState.variation) reviewState.variation = { basePly, moves: [] };
    reviewState.variation.moves.push({ from: move.from, to: move.to, san: move.san, color: move.color, uci });
    state.chess = variant;
    state.replayIdx = basePly + reviewState.variation.moves.length;
    reviewSetReplayControls(Boolean(reviewState.returnState));
    state.userColor = state.chess.turn();
    state.fenHistory = [fenKey(state.chess.fen())];
    state.positionFenHistory = [state.chess.fen()];
    state.evalHistory = [];
    state.candidates = [];
    state.accuracy.pendingEngine = null;
    state.pendingMove = null;
    const evaluation = formatScore(line, move.color === "w");
    boardUI.lastMove = { from: move.from, to: move.to, san: move.san, grade: moveGrade(0, false, true), evaluation };
    boardUI.previewDot = null;
    boardUI.dots = [];
    boardUI.selected = null;
    boardUI.legalTargets = [];
    boardUI.legalTargetHints = {};
    moveFeedback.show({
      san: move.san, color: move.color, moveNumber: moveNumberFromFen(baseFen), square: move.to,
      deltaCp: 0, best: true, categoryOverride: "best", mode: "replay"
    });
    const variationGrades = reviewState.moveGrades.filter((grade) => Number(grade.ply) <= basePly);
    reviewState.variation.moves.forEach((item, index) => variationGrades.push({
      ply: basePly + index + 1, color: item.color, category: "best"
    }));
    reviewSetMoveGradeHistory(variationGrades, state.replayIdx);
    if (reviewState.exercise) {
      reviewState.exercise.awaitingRetry = true;
      document.getElementById("review-exercise-feedback").textContent =
        `Stockfish joue ${move.san}, le meilleur demi-coup dans cette position. L’aide ne valide pas l’exercice : utilise « Réessayer » pour le refaire toi-même.`;
      document.getElementById("btn-review-exercise-retry")?.classList.remove("hidden");
    }
    renderAll();
    const originalMove = reviewState.moves[basePly];
    const replaced = reviewState.variation.moves.length === 1 && originalMove ? " · remplace " + originalMove.san : "";
    document.getElementById("replay-label").textContent =
      "Variante Stockfish · " + moveNumberFromFen(baseFen) + (move.color === "w" ? ". " : "... ") +
      move.san + replaced + " · " + reviewState.variation.moves.length + " demi-coup(s)";
    await analyzeForUser();
    return true;
  } catch (error) {
    if (state.gen === generation) {
      state.phase = "userTurn";
      renderAll();
      setStatus("Le meilleur demi-coup n’a pas pu être joué : " + (error && error.message || error));
    }
    return false;
  } finally {
    reviewState.bestMovePending = false;
    if (button) button.dataset.pending = "false";
    if (typeof syncBestMoveButton === "function") syncBestMoveButton();
    reviewSyncBestMoveButton();
  }
}
window.reviewPlayBestHalfMove = reviewPlayBestHalfMove;

/* ── Relecture de la partie analysée ── */
async function replayGoto(i) {
  if (!reviewState.fens.length) return;
  reviewHideBestMoveExplanation();
  reviewState.variation = null;
  const idx = Math.max(0, Math.min(reviewState.fens.length - 1, i));
  window.SupaReplayHistory = {
    moves: reviewState.moves.map((move) => move.san),
    moveGrades: reviewState.moveGrades,
    currentPly: idx,
  };
  state.gen++;
  moveFeedback.clear();
  if (idx > 0) {
    const move = reviewState.moves[idx - 1];
    const grade = reviewState.grades[idx - 1];
    moveFeedback.show({ san: move.san, color: move.color, moveNumber: moveNumberFromFen(reviewState.fens[idx - 1]),
      square: move.to, deltaCp: grade ? grade.deltaCp : null, brilliant: grade ? grade.brilliant : false,
      best: grade?.category === "best", categoryOverride: grade?.category, mode: "replay" });
    const replayGrade = moveGrade(grade ? grade.deltaCp : null, grade ? grade.brilliant : false, grade?.category === "best", grade?.category);
    boardUI.lastMove = { from: move.from, to: move.to, san: move.san, grade: replayGrade,
      evaluation: reviewState.grades[idx - 1]?.evaluation || "—" };
  }
  state.replayIdx = idx;
  reviewSetReplayControls(Boolean(reviewState.returnState));
  reviewSetMoveGradeHistory(reviewState.moveGrades, idx);
  state.chess = new Chess(reviewState.fens[idx]);
  state.fenHistory = [fenKey(state.chess.fen())];
  state.evalHistory = [];
  state.candidates = [];
  state.accuracy.pendingEngine = null;
  state.pendingMove = null;
  boardUI.lastMove = idx > 0 ? { from: reviewState.moves[idx - 1].from, to: reviewState.moves[idx - 1].to, san: reviewState.moves[idx - 1].san,
    grade: moveGrade(reviewState.grades[idx - 1] ? reviewState.grades[idx - 1].deltaCp : null, reviewState.grades[idx - 1] ? reviewState.grades[idx - 1].brilliant : false, reviewState.grades[idx - 1]?.category === "best", reviewState.grades[idx - 1]?.category),
    evaluation: reviewState.grades[idx - 1]?.evaluation || "—" } : null;
  boardUI.dots = [];
  boardUI.previewDot = null;
  boardUI.selected = null;
  boardUI.legalTargets = [];
  hideCoach();
  state.userColor = state.chess.turn(); // dots/candidats du côté au trait
  document.getElementById("replay-label").textContent =
    `Coup ${idx}/${reviewState.fens.length - 1}`;
  renderAll();
  reviewSyncSelectedPly(idx);
  await analyzeForUser(); // recalcul dots + candidats à chaque position
}

document.getElementById("btn-analyze-pgn").addEventListener("click", () => reviewStart(""));
document.getElementById("btn-run-review").addEventListener("click", () => { reviewRun().catch(console.error); });
document.getElementById("btn-close-pgn").addEventListener("click", reviewHideModal);
trapModalKeys(document.getElementById("pgn-modal"), reviewHideModal);
document.getElementById("btn-review-exercise-flip").addEventListener("click", () => {
  if (!reviewState.exercise) return;
  boardUI.setFlipped(!boardUI.flipped);
  document.getElementById("btn-review-exercise-flip").setAttribute("aria-pressed",String(boardUI.flipped));
  renderBoard();
});
document.getElementById("btn-review-exercise-next").addEventListener("click", () => {
  const exercise = reviewState.exercise;
  if (!exercise || !exercise.solved) return;
  if (exercise.index + 1 < exercise.items.length) reviewShowCorrectionExercise(exercise.index + 1);
  else reviewExitCorrectionExercises();
});
document.getElementById("btn-review-exercise-retry").addEventListener("click", () => {
  const exercise=reviewState.exercise;
  if(exercise&&!exercise.solved)reviewShowCorrectionExercise(exercise.index);
});
document.getElementById("btn-review-exercise-quit").addEventListener("click", reviewExitCorrectionExercises);
document.getElementById("review-exercise-phase").addEventListener("change",(event)=>reviewSetCorrectionPhase(event.target.value));
const reviewHistoryList = document.getElementById("review-history-list");
if (reviewHistoryList) reviewHistoryList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-review-history-act]");
  const row = button && button.closest("[data-review-history-id]");
  if (!button || !row) return;
  const id = row.dataset.reviewHistoryId;
  const item = reviewHistoryLoad().find((saved) => saved.id === id);
  if (button.dataset.reviewHistoryAct === "delete") reviewHistoryRemove(id);
  else if (button.dataset.reviewHistoryAct === "open" && item) reviewStart(item.pgn,{ White:item.white, Black:item.black });
  else if (button.dataset.reviewHistoryAct === "reanalyze-corrections" && item)
    reviewCorrectPgn(item.pgn,{White:item.white,Black:item.black});
  else if (button.dataset.reviewHistoryAct === "exercise" && item)
    reviewCorrectPgn(item.pgn,{White:item.white,Black:item.black});
  else if (button.dataset.reviewHistoryAct === "goto-ply" && item)
    reviewHistoryReplayAtPly(item,button.dataset.ply);
});
reviewHistoryRender();
if(typeof document!=="undefined"&&typeof document.addEventListener==="function")document.addEventListener("supachess:shortcuts-changed",reviewRefreshCorrectionHotkeys);
function resumeCorrectionExercisesFromUrl() {
  if (typeof URLSearchParams === "undefined") return;
  const params = new URLSearchParams(location.search);
  const resumeId = params.get("resume-exercises");
  const openReview = params.get("open-review") === "1";
  const focusCategory = params.get("focus-category");
  const validFocusCategories = new Set(["inaccuracy","mistake","blunder"]);
  if (!resumeId && !openReview) return;
  const item = resumeId ? reviewHistoryLoad().find((saved) => saved.id === resumeId) : null;
  if (resumeId && !item) return;
  const resume = () => {
    if (!item) { reviewShowModal(); return; }
    const exercises = reviewValidCorrectionExercises(item.correctionExercises);
    if (exercises.length) {
      const headers = { White: item.white, Black: item.black };
      if (focusCategory && validFocusCategories.has(focusCategory)) {
        const focusedExercises = exercises.filter((exercise) => exercise.classification === focusCategory);
        reviewState.currentHeaders = headers;
        reviewStartCorrectionExercises(focusedExercises,headers,item.analysis||null,item.moveGrades||[]);
        if (!focusedExercises.length) {
          const feedback=document.getElementById("review-exercise-feedback");
          if (feedback) feedback.textContent = "Aucun exercice de cette catégorie n’est enregistré dans cette partie. Actualise ton classement des lacunes.";
        }
      } else {
        reviewState.currentHeaders = headers;
        reviewCorrectPgn(item.pgn,headers);
      }
      document.getElementById("review-exercise-panel")?.scrollIntoView({ block: "start" });
    } else {
      reviewStart(item.pgn);
      document.getElementById("review-history-status").textContent = "Cette partie n’a pas encore d’exercices enregistrés. Analyse-la pour les créer.";
    }
  };
  if (document.body.dataset.engineReady === "1") resume();
  else document.addEventListener("supachess:engine-ready", resume, { once: true });
}
function resumeDiagnosticCorrectionFromUrl(){
  if(typeof URLSearchParams==="undefined")return;
  const params=new URLSearchParams(location.search);
  const profileResume=params.get("resume-correction-profile")==="1";
  const gameId=params.get("resume-correction-game");
  const category=params.get("focus-category");
  const ply=Number(params.get("focus-ply"));
  const allowed=new Set(["inaccuracy","mistake","blunder"]);
  if((!gameId&&!profileResume)||!allowed.has(category)||!Number.isFinite(ply)||ply<1||typeof gamesLoad!=="function")return;

  let profilePayload=null;
  if(profileResume){
    try{profilePayload=JSON.parse(sessionStorage.getItem("supachess_pending_correction")||"null");}catch(_){}
    if(!profilePayload||typeof profilePayload.pgn!=="string"||!profilePayload.pgn.trim())return;
    sessionStorage.removeItem("supachess_pending_correction");
    if(profilePayload.category!==category||Number(profilePayload.ply)!==ply)return;
  }
  const game=gameId?gamesLoad().find((entry)=>String(entry&&entry.id)===gameId):null;
  if(gameId&&!game&&!profilePayload)return;
  if(!game&&!profilePayload)return;
  const pgn=profilePayload?profilePayload.pgn:game.pgn;
  const resume=()=>{
    const headers=profilePayload&&profilePayload.headers
      ?profilePayload.headers
      :{White:game.white||"Blancs",Black:game.black||"Noirs"};
    const sourceGameId=profilePayload&&profilePayload.sourceGameId||game&&String(game.id)||gameId||null;
    reviewCorrectPgn(pgn,headers,{sourceGameId,category,ply});
    document.getElementById("review-exercise-panel")?.scrollIntoView({block:"start"});
  };
  if(document.body.dataset.engineReady==="1")resume();
  else document.addEventListener("supachess:engine-ready",resume,{once:true});
}
resumeCorrectionExercisesFromUrl();
resumeDiagnosticCorrectionFromUrl();
document.getElementById("btn-replay-game").addEventListener("click", () => {
  reviewBeginReplay();
  document.getElementById("replay-bar").classList.remove("hidden");
  replayGoto(0).catch(console.error);
});
document.getElementById("btn-replay-start").addEventListener("click", () => replayGoto(0).catch(console.error));
document.getElementById("btn-replay-prev").addEventListener("click", () => replayGoto((state.replayIdx || 0) - 1).catch(console.error));
document.getElementById("btn-replay-next").addEventListener("click", () => replayGoto((state.replayIdx || 0) + 1).catch(console.error));
document.getElementById("btn-replay-quit").addEventListener("click", reviewRestoreAfterReplay);
document.getElementById("btn-replay-best-move").addEventListener("click", () => {
  reviewPlayBestHalfMove().catch((error) =>
    setStatus("Impossible de jouer le meilleur demi-coup : " + (error && error.message || error)));
});
if (typeof document.addEventListener === "function") document.addEventListener("keydown", (event) => {
  const shortcutApi=typeof window!=="undefined"?window.SupaKeyboardShortcuts:null;
  const target=event.target;
  const editableTarget=target instanceof HTMLElement&&(target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)||target.closest("[data-shortcut-capture]"));
  if(!event.altKey&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!editableTarget){
    const correctionIndex=shortcutApi
      ? shortcutApi.getBindings().corrections.findIndex((token)=>shortcutApi.matchesEvent(event,token))
      : (()=>{const match=event.code.match(/^Numpad([0-9])$/);return match?(Number(match[1])===0?9:Number(match[1])-1):-1;})();
    if(correctionIndex>=0){
      const button=reviewCorrectionButtons()[correctionIndex];
      if(button){event.preventDefault();button.click();return;}
    }
  }
  if (!reviewState.returnState || document.getElementById("replay-bar").classList.contains("hidden")) return;
  if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    replayGoto((state.replayIdx || 0) - 1).catch(console.error);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    replayGoto((state.replayIdx || 0) + 1).catch(console.error);
  }
});

