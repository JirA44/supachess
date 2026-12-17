const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Chess } = require('chess.js');

const ROOT = path.join(__dirname, '..');
const SEEDS_DIR = path.join(ROOT, 'js', 'curriculum-seeds');
const taxonomy = require(path.join(ROOT, 'js', 'curriculum-taxonomy.js'));
const mastery = require(path.join(ROOT, 'js', 'curriculum-mastery.js'));
const corpus = require(path.join(ROOT, 'js', 'book-lessons.js'));

function seedFiles() {
  return fs
    .readdirSync(SEEDS_DIR)
    .filter((name) => name.endsWith('.js'))
    .sort();
}

function loadAllSeeds() {
  const files = seedFiles();
  for (const file of files) {
    require(path.join(SEEDS_DIR, file));
  }
  return files;
}

const FILES = loadAllSeeds();
const SEEDS = globalThis.SupaChessCurriculumSeeds || [];
const BUILT = mastery.buildCurriculum({ ChessClass: Chess, taxonomy, seeds: SEEDS });

function startPosition(lesson) {
  const position = new Chess();
  if (lesson.fen) {
    try {
      position.load(lesson.fen);
    } catch (error) {
      return null;
    }
  }
  if (Array.isArray(lesson.setup)) {
    for (const san of lesson.setup) {
      if (!position.move(san)) return null;
    }
  }
  return position;
}

function replay(lesson) {
  const position = startPosition(lesson);
  if (!position) return { ok: false, uci: '(position illisible)', fen: '' };
  for (const action of lesson.sequence || []) {
    const uci = String(action.uci || '');
    const played = position.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.slice(4, 5) || 'q',
    });
    if (!played) {
      return { ok: false, uci, fen: position.fen() };
    }
  }
  return { ok: true };
}

test('le moteur de curriculum charge automatiquement tous les fichiers de graines', () => {
  assert.ok(FILES.length >= 1, 'au moins un fichier de graines attendu');
  const loader = fs.readFileSync(path.join(ROOT, 'js', 'curriculum-seeds.js'), 'utf8');
  for (const file of FILES) {
    assert.ok(
      loader.includes(file),
      `js/curriculum-seeds.js doit referencer ${file} (chargement navigateur)`
    );
  }
  assert.equal(SEEDS.length, FILES.reduce((sum, file) => sum + require(path.join(SEEDS_DIR, file)).length, 0));
});

test('le moteur de curriculum rejette aucune graine', () => {
  const report = BUILT.rejected
    .map((entry) => `${entry.id || '(sans id)'} / ${entry.node || '(sans noeud)'}: ${(entry.issues || []).join(' | ')}`)
    .join('\n');
  assert.equal(BUILT.rejected.length, 0, `Rejets du moteur :\n${report}`);
});

test('chaque graine est complete et rattachee a un noeud de la taxonomie', () => {
  const nodeIds = new Set();
  for (const domain of taxonomy.domains) {
    for (const node of domain.nodes) nodeIds.add(node.id);
  }
  const problems = [];
  for (const seed of SEEDS) {
    if (!nodeIds.has(seed.node)) problems.push(`${seed.node}: noeud inconnu`);
    if (!taxonomy.levels.includes(seed.level)) problems.push(`${seed.node}: niveau invalide ${seed.level}`);
    for (const field of ['title', 'question', 'principle', 'transfer', 'pitfall']) {
      if (!String(seed[field] || '').trim()) problems.push(`${seed.node}: champ vide ${field}`);
    }
    if (!Array.isArray(seed.hints) || seed.hints.filter((hint) => String(hint || '').trim()).length < 1) {
      problems.push(`${seed.node}: aucun indice`);
    }
    if (!Array.isArray(seed.positions) || seed.positions.length < 1) {
      problems.push(`${seed.node}: aucune position`);
    }
  }
  assert.equal(problems.length, 0, `Graines incompletes :\n${problems.join('\n')}`);
});

test('chaque lecon du curriculum a un FEN legal, des choix uniques et une sequence legale', () => {
  const problems = [];
  const ids = new Set();
  for (const lesson of BUILT.lessons) {
    if (ids.has(lesson.id)) problems.push(`${lesson.id}: identifiant duplique`);
    ids.add(lesson.id);
    let fenOk = true;
    try {
      const roundTrip = new Chess(lesson.fen).fen();
      fenOk = roundTrip === lesson.fen;
    } catch (error) {
      fenOk = false;
    }
    if (!fenOk) problems.push(`${lesson.id}: FEN non canonique`);
    const correct = (lesson.choices || []).filter((choice) => choice.correct);
    if (correct.length !== 1) problems.push(`${lesson.id}: ${correct.length} reponse(s) correcte(s)`);
    if ((lesson.choices || []).length < 2) problems.push(`${lesson.id}: moins de deux choix`);
    if (!(lesson.hints || []).length) problems.push(`${lesson.id}: aucun indice`);
    const result = replay(lesson);
    if (!result.ok) problems.push(`${lesson.id}: coup illegal ${result.uci} depuis ${result.fen}`);
    for (const action of lesson.sequence || []) {
      if (!String(action.explanation || '').trim()) {
        problems.push(`${lesson.id}: demi-coup sans explication`);
      }
    }
  }
  assert.equal(problems.length, 0, `Lecons du curriculum invalides :\n${problems.join('\n')}`);
});

test('chaque noeud couvert possede au moins une lecon et un exercice anticipation', () => {
  const problems = [];
  const coveredNodes = new Set();
  for (const domain of BUILT.coverage.domains) {
    for (const node of domain.nodes) {
      if (node.lessons === 0 && node.exercises === 0) continue;
      coveredNodes.add(node.id);
      if (!node.covered) {
        problems.push(
          `${node.id}: lecons=${node.lessons} exercices=${node.exercises} (il faut au moins un de chaque)`
        );
      }
    }
  }
  assert.equal(problems.length, 0, `Couverture incomplete :\n${problems.join('\n')}`);
  assert.ok(coveredNodes.size >= 12, `seulement ${coveredNodes.size} noeuds couverts`);
});

test('les identifiants du curriculum ne chevauchent pas le corpus existant', () => {
  const corpusIds = new Set(corpus.LESSONS.map((lesson) => lesson.id));
  const clashes = BUILT.lessons.map((lesson) => lesson.id).filter((id) => corpusIds.has(id));
  assert.equal(clashes.length, 0, `Identifiants en double : ${clashes.join(', ')}`);
});

test('le corpus existant reste entier : FEN, choix et sequences legales', () => {
  const problems = [];
  const ids = new Set();
  for (const lesson of corpus.LESSONS) {
    if (ids.has(lesson.id)) problems.push(`${lesson.id}: identifiant duplique`);
    ids.add(lesson.id);
    let fenOk = true;
    if (lesson.fen) {
      try {
        fenOk = new Chess(lesson.fen).fen() === lesson.fen;
      } catch (error) {
        fenOk = false;
      }
      if (!fenOk) problems.push(`${lesson.id}: FEN non canonique`);
    }
    const correct = (lesson.choices || []).filter((choice) => choice.correct);
    if (correct.length !== 1) problems.push(`${lesson.id}: ${correct.length} reponse(s) correcte(s)`);
    if (!(lesson.sequence || []).length) problems.push(`${lesson.id}: aucune sequence`);
    const result = replay(lesson);
    if (!result.ok) problems.push(`${lesson.id}: coup illegal ${result.uci} depuis ${result.fen}`);
  }
  assert.equal(problems.length, 0, `Corpus invalide :\n${problems.slice(0, 40).join('\n')}`);
});

test('la couverture globale est mesuree et coherente avec les graines', () => {
  assert.equal(BUILT.coverage.totalNodes, taxonomy.nodeCount);
  assert.ok(BUILT.coverage.coverageRatio > 0, 'couverture nulle');
  const seeded = new Set(SEEDS.map((seed) => seed.node));
  const covered = BUILT.coverage.domains
    .flatMap((domain) => domain.nodes)
    .filter((node) => node.covered)
    .map((node) => node.id);
  const missing = [...seeded].filter((id) => !covered.includes(id));
  assert.equal(missing.length, 0, `noeuds semes mais non couverts : ${missing.join(', ')}`);
});
