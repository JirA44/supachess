/* Interactive lessons adapted from Capablanca and Larsen chess books. */
(function (root) {
  "use strict";

  const LARSEN_PDF = "https://masterinchess.com/Media/2024/07/Larsen%20Best%20Move%20Guide.pdf";
  const LESSONS = [
    {
      id: "capablanca-rook-king",
      level: "Avancé",
      title: "Couper le roi avec la tour",
      category: "Finale · Tour et roi contre roi",
      author: "J. R. Capablanca",
      program: "Capablanca · fondamentaux et principes",
      book: "Les principes fondamentaux des échecs",
      url: "https://archive.org/download/cu31924014756724/cu31924014756724.pdf",
      reference: "Première partie, chapitre I, exemple 1, p. 11",
      fen: "7k/8/8/8/8/8/8/R6K w - - 0 1",
      color: "w",
      question: "Quel est l’objectif du premier coup de la tour ?",
      choices: [
        { text: "Limiter l’espace du roi adverse sur la rangée", correct: true },
        { text: "Échanger immédiatement la tour", correct: false },
        { text: "Avancer le roi blanc sans regarder le roi adverse", correct: false },
      ],
      principle: "La tour coupe d’abord le roi adverse; ensuite, le roi blanc vient aider la tour à le repousser.",
      transfer: "En finale, demande-toi si ta tour peut limiter le roi adverse avant de chercher un échec. Puis active ton roi sans laisser la tour perdre sa coupure.",
      hints: ["Cherche une rangée qui empêche le roi noir de descendre vers le centre.", "Le coup de tour du livre est Ra7."],
      sequence: [
        { side: "user", uci: "a1a7", explanation: "La tour barre la septième rangée et réduit les cases du roi noir." },
        { side: "book", uci: "h8g8", explanation: "Le roi noir quitte la rangée où la tour le confinait." },
        { side: "user", uci: "h1g2", explanation: "Le roi rejoint la tour: les deux pièces coopèrent pour repousser le roi adverse." },
      ],
    },
    {
      id: "capablanca-king-pawn",
      level: "Débutant",
      title: "Activer le roi avant le pion",
      category: "Finale · Roi et pion",
      author: "J. R. Capablanca",
      program: "Capablanca · fondamentaux et principes",
      book: "Les principes fondamentaux des échecs",
      url: "https://archive.org/download/cu31924014756724/cu31924014756724.pdf",
      reference: "Première partie, chapitre I, p. 15",
      fen: "8/8/5k2/8/5K2/8/4P3/8 w - - 0 1",
      color: "w",
      question: "Que faut-il améliorer avant d’avancer le pion ?",
      choices: [
        { text: "La position du roi, tout en gardant le pion défendu", correct: true },
        { text: "La vitesse du pion, même s’il n’est plus protégé", correct: false },
        { text: "La position du roi adverse en échangeant les rois", correct: false },
      ],
      principle: "En finale, le roi est une pièce active. Fais-le progresser tant que le pion reste en sécurité; pousse le pion quand la position l’exige.",
      transfer: "Avant de pousser un pion passé, vérifie l’activité des deux rois, l’opposition et si ton roi peut soutenir la case de promotion.",
      hints: ["Le roi blanc peut avancer vers le centre sans abandonner la défense du pion e2.", "Le premier coup illustré est Ke4."],
      sequence: [
        { side: "user", uci: "f4e4", explanation: "Le roi gagne une case centrale tout en gardant le pion e2 sous protection." },
        { side: "book", uci: "f6e6", explanation: "Le roi noir se rapproche du centre pour contester l’activité du roi blanc." },
        { side: "user", uci: "e2e3", explanation: "Le pion avance maintenant pour libérer la route du roi et rester défendu." },
      ],
    },
    {
      id: "larsen-center-break",
      level: "Avancé",
      title: "Trouver le moment de jouer …d5",
      category: "Milieu de jeu · Plan et centre",
      author: "Bent Larsen",
      book: "Bent Larsen’s Good Move Guide",
      reference: "Part III, game 12, pp. 74–75",
      url: LARSEN_PDF,
      setup: ["e4", "e5", "Nf3", "Nc6", "d4", "exd4", "Nxd4", "Nf6", "Nxc6", "bxc6", "Bd3"],
      color: "b",
      question: "Après Bd3, quel plan noir conteste le centre blanc ?",
      choices: [
        { text: "Ouvrir le centre par …d5", correct: true },
        { text: "Reculer toutes les pièces vers la dernière rangée", correct: false },
        { text: "Échanger le fou actif contre un pion de l’aile", correct: false },
      ],
      principle: "Quand l’adversaire installe un centre de pions, un coup central au bon moment peut éviter de subir son espace.",
      transfer: "Face à un centre adverse, cherche une rupture centrale et calcule les échanges qui en découlent. Un principe guide l’analyse; il ne remplace pas le calcul des variantes.",
      hints: ["Le pion d7 peut avancer de deux cases et attaquer le centre.", "La ligne du livre commence par …d5, puis répond à e5 par …Ng4."],
      sequence: [
        { side: "user", uci: "d7d5", explanation: "Le pion noir conteste immédiatement le centre au lieu d’attendre que les Blancs le consolident." },
        { side: "book", uci: "e4e5", explanation: "Le pion blanc avance et ferme le centre, ce qui change les cases disponibles." },
        { side: "user", uci: "f6g4", explanation: "Après la fermeture du centre, le cavalier prend une case active et met la pression sur le camp blanc." },
        { side: "book", uci: "c1f4", explanation: "Le fou blanc se développe sur une diagonale active." },
        { side: "user", uci: "f8c5", explanation: "Le fou se développe sur une diagonale active, conformément à la suite de Larsen." },
      ],
    },
      {"id":"develop-before-attack","title":"Développer avant l’attaque","category":"Ouverture · Développement","level":"Débutant","author":"SupaChess Académie","book":"Parcours original SupaChess","reference":"Leçon originale · Débutant","setup":["e4","e5"],"color":"w","question":"Quel coup développe une pièce tout en préparant le roque ?","choices":[{"text":"Développer le cavalier vers le centre","correct":true},{"text":"Avancer un pion de l’aile sans raison","correct":false},{"text":"Sortir la dame pour chasser un pion","correct":false}],"principle":"Le cavalier f3 contrôle des cases centrales et aide à préparer le roque. Un développement utile crée des options sans lancer une attaque prématurée.","transfer":"À l’ouverture, développe une pièce vers le centre, puis vérifie la sécurité du roi avant d’ouvrir le jeu.","hints":["Le cavalier g1 peut attaquer le pion e5.","Le coup de développement est Cf3."],"sequence":[{"side":"user","uci":"g1f3","explanation":"Le cavalier se développe vers le centre et attaque le pion e5."},{"side":"book","uci":"b8c6","explanation":"Le cavalier noir défend e5 et occupe une case centrale."},{"side":"user","uci":"f1c4","explanation":"Le fou vise le centre et complète le développement."}]},
    {"id":"castle-safely","title":"Roi à l’abri, pièces en jeu","category":"Ouverture · Sécurité du roi","level":"Débutant","author":"SupaChess Académie","book":"Parcours original SupaChess","reference":"Leçon originale · Débutant","setup":["e4","e5","Nf3","Nc6","Bc4","Nf6"],"color":"w","question":"Quel coup met le roi à l’abri et active une tour ?","choices":[{"text":"Roquer côté roi","correct":true},{"text":"Pousser un pion devant le roi","correct":false},{"text":"Jouer plusieurs coups de dame","correct":false}],"principle":"Le petit roque met le roi derrière ses pions et amène la tour f1 vers le centre.","transfer":"Avant d’attaquer, demande-toi si ton roi est en sécurité et si le roque est encore possible.","hints":["Le roi blanc peut aller en g1 avec la tour h1.","Le coup est le petit roque."],"sequence":[{"side":"user","uci":"e1g1","explanation":"Le roi se met à l’abri et la tour rejoint la colonne f."},{"side":"book","uci":"f8c5","explanation":"Le fou noir sort sur une diagonale active."},{"side":"user","uci":"d2d3","explanation":"Le pion soutient le centre et ouvre la diagonale du fou c1."}]},
    {"id":"central-recapture","title":"Reprendre vers le centre","category":"Ouverture · Structure de pions","level":"Débutant","author":"SupaChess Académie","book":"Parcours original SupaChess","reference":"Leçon originale · Débutant","setup":["e4","c5","Nf3","d6","d4","cxd4"],"color":"w","question":"Quelle pièce reprend le pion central ?","choices":[{"text":"Le cavalier f3 reprend en d4","correct":true},{"text":"La dame reprend en d4","correct":false},{"text":"Ignorer le pion et jouer un coup d’aile","correct":false}],"principle":"Le cavalier reprend en développant une pièce vers le centre. La dame reste à l’abri d’un gain de tempo.","transfer":"Après une prise, compare les recaptures : développement, contrôle central et sécurité de la pièce qui reprend.","hints":["Le cavalier f3 peut atteindre d4.","Choisis la reprise qui développe une pièce."],"sequence":[{"side":"user","uci":"f3d4","explanation":"Le cavalier reprend le pion en occupant une case centrale."},{"side":"book","uci":"g8f6","explanation":"Le cavalier noir se développe et attaque le pion e4."},{"side":"user","uci":"b1c3","explanation":"Le second cavalier renforce le contrôle du centre."}]},
    {"id":"trade-not-retreat","title":"Répondre à l’attaque du fou","category":"Ouverture · Gain de temps","level":"Débutant","author":"SupaChess Académie","book":"Parcours original SupaChess","reference":"Leçon originale · Débutant","setup":["e4","e5","Nf3","Nc6","Bb5"],"color":"b","question":"Comment gagner du temps sur le fou tout en développant ?","choices":[{"text":"Jouer …a6 puis développer le cavalier","correct":true},{"text":"Déplacer un pion devant le roi","correct":false},{"text":"Échanger une pièce sans calculer","correct":false}],"principle":"…a6 demande au fou de choisir une case; …Cf6 développe ensuite une pièce avec une menace sur e4.","transfer":"Quand une pièce adverse est avancée, cherche un coup utile qui la questionne sans retarder ton propre développement.","hints":["Un pion peut attaquer le fou b5 depuis a7.","Le coup est …a6."],"sequence":[{"side":"user","uci":"a7a6","explanation":"Le pion demande au fou blanc de préciser sa case."},{"side":"book","uci":"b5a4","explanation":"Le fou se replie en gardant la pression sur la diagonale."},{"side":"user","uci":"g8f6","explanation":"Le cavalier se développe et attaque le pion e4."}]},
    {"id":"knight-fork","title":"Fourchette avec tempo","category":"Tactique · Fourchette","level":"Intermédiaire","author":"SupaChess Académie","book":"Parcours original SupaChess","reference":"Leçon originale · Intermédiaire","setup":["e4","e5","Nf3","Nc6","Bc4","Nf6","Ng5","d5","exd5","Nxd5"],"color":"w","question":"Quel coup attaque deux pièces à la fois ?","choices":[{"text":"Le cavalier prend f7","correct":true},{"text":"Reculer le cavalier en h3","correct":false},{"text":"Échanger le fou contre le cavalier c6","correct":false}],"principle":"Le cavalier en f7 attaque la dame d8 et la tour h8. La suite montre que le roi peut reprendre; il faut calculer la réponse avant de jouer.","transfer":"Une fourchette n’est utile que si tu as calculé les prises et les cases de sortie des pièces attaquées.","hints":["Le cavalier g5 peut prendre le pion f7.","Après la prise, vérifie les menaces sur la dame et la tour."],"sequence":[{"side":"user","uci":"g5f7","explanation":"Le cavalier attaque simultanément la dame d8 et la tour h8."},{"side":"book","uci":"e8f7","explanation":"Le roi reprend le cavalier: cette réponse est à intégrer au calcul."},{"side":"user","uci":"d1f3","explanation":"La dame donne échec sur la colonne f et poursuit l’attaque."}]},
    {"id":"relative-pin","title":"Clouer avant de pousser","category":"Tactique · Clouage relatif","level":"Intermédiaire","author":"SupaChess Académie","book":"Parcours original SupaChess","reference":"Leçon originale · Intermédiaire","setup":["e4","e5","Nf3","Nc6","Bc4","Bc5","d3","Nf6","Nc3","d6"],"color":"w","question":"Quel plan met une pression sur le cavalier f6 ?","choices":[{"text":"Placer le fou en g5","correct":true},{"text":"Échanger le fou c4 contre le fou c5","correct":false},{"text":"Pousser les pions de l’aile sans développer","correct":false}],"principle":"Le fou g5 attaque le cavalier f6; celui-ci est lié à la dame d8 sur la diagonale vers le roi.","transfer":"Un clouage relatif vise une pièce importante derrière la pièce attaquée. Vérifie toujours si la pièce clouée peut bouger sans conséquence.","hints":["La diagonale c1–g5 est libre.","Le fou peut attaquer le cavalier f6 depuis g5."],"sequence":[{"side":"user","uci":"c1g5","explanation":"Le fou attaque le cavalier f6, placé devant la dame noire."},{"side":"book","uci":"h7h6","explanation":"Le pion demande au fou de choisir entre échange et retrait."},{"side":"user","uci":"g5h4","explanation":"Le fou se retire tout en conservant sa pression à distance."}]},
    {"id":"central-break","title":"Ouvrir le centre au bon moment","category":"Plan · Rupture centrale","level":"Intermédiaire","author":"SupaChess Académie","book":"Parcours original SupaChess","reference":"Leçon originale · Intermédiaire","setup":["e4","e5","Nf3","Nc6","Bc4","Nf6"],"color":"w","question":"Quel coup conteste le centre noir et libère des lignes ?","choices":[{"text":"Pousser d4","correct":true},{"text":"Pousser a3","correct":false},{"text":"Reculer le fou sans raison","correct":false}],"principle":"d4 attaque le pion e5 et ouvre des lignes si les pions centraux s’échangent.","transfer":"Avant une rupture, calcule les prises possibles et vérifie quelles pièces profiteront des lignes ouvertes.","hints":["Le pion d2 peut avancer de deux cases.","Cherche un coup qui attaque e5 et libère le fou c1."],"sequence":[{"side":"user","uci":"d2d4","explanation":"Le pion attaque e5 et ouvre le centre à une éventuelle prise."},{"side":"book","uci":"e5d4","explanation":"Le pion noir prend en d4."},{"side":"user","uci":"f3d4","explanation":"Le cavalier reprend en d4 et occupe le centre."}]},
    {"id":"bishop-retreat","title":"Choisir une retraite utile","category":"Ouverture · Conservation des pièces","level":"Intermédiaire","author":"SupaChess Académie","book":"Parcours original SupaChess","reference":"Leçon originale · Intermédiaire","setup":["e4","e5","Nf3","Nc6","Bb5","a6"],"color":"w","question":"Quelle case garde le fou actif après …a6 ?","choices":[{"text":"Reculer en a4","correct":true},{"text":"Échanger en c6 sans regarder la position","correct":false},{"text":"Reculer en h4","correct":false}],"principle":"Ba4 préserve le fou et garde la diagonale vers le centre; il n’est pas nécessaire d’échanger immédiatement.","transfer":"Quand une pièce est attaquée, compare les retraites qui gardent son activité et les échanges qui changent la structure.","hints":["Le fou peut suivre la diagonale b5–a4.","La retraite en a4 garde la pression sur e8."],"sequence":[{"side":"user","uci":"b5a4","explanation":"Le fou se retire en gardant sa diagonale vers le centre."},{"side":"book","uci":"g8f6","explanation":"Le cavalier noir se développe en attaquant le pion e4."},{"side":"user","uci":"e1g1","explanation":"Les Blancs mettent le roi à l’abri avant de poursuivre le plan."}]},
    {"id":"intermezzo-check","title":"L’échec intermédiaire","category":"Tactique · Coup intermédiaire","level":"Avancé","author":"SupaChess Académie","book":"Parcours original SupaChess","reference":"Leçon originale · Avancé","setup":["e4","e5","Nf3","Nc6","Bc4","Nf6","Ng5","d5","exd5","Na5"],"color":"w","question":"Avant de reprendre une pièce, quel coup force une réponse ?","choices":[{"text":"Donner échec par Fb5+","correct":true},{"text":"Reprendre immédiatement en c6","correct":false},{"text":"Déplacer la dame sans menace","correct":false}],"principle":"Fb5+ exploite la diagonale libérée par le cavalier qui a quitté c6. Après …c6, le pion d5 peut reprendre en c6.","transfer":"Dans une séquence de prises, cherche un échec ou une menace intermédiaire qui change l’ordre des échanges.","hints":["Le fou c4 peut aller en b5.","Le cavalier noir a quitté c6, libérant la diagonale vers le roi e8."],"sequence":[{"side":"user","uci":"c4b5","explanation":"Le fou donne échec sur la diagonale désormais ouverte."},{"side":"book","uci":"c7c6","explanation":"Le pion bloque l’échec et attaque le fou."},{"side":"user","uci":"d5c6","explanation":"Le pion reprend en c6 pendant que le fou est encore attaqué."}]},
    {"id":"rook-file","title":"Placer la tour sur la colonne utile","category":"Plan · Coordination des pièces","level":"Avancé","author":"SupaChess Académie","book":"Parcours original SupaChess","reference":"Leçon originale · Avancé","setup":["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7"],"color":"w","question":"Quel coup relie le roi à la tour et prépare la colonne e ?","choices":[{"text":"Jouer Te1","correct":true},{"text":"Pousser h4 immédiatement","correct":false},{"text":"Reculer le cavalier en g1","correct":false}],"principle":"Te1 place la tour derrière le pion e et prépare son soutien si le centre s’ouvre.","transfer":"Après le roque, cherche une colonne où la tour peut soutenir un pion ou une pièce active.","hints":["La tour f1 peut aller en e1.","La tour peut soutenir le pion e4."],"sequence":[{"side":"user","uci":"f1e1","explanation":"La tour soutient le pion e4 et se place sur une colonne centrale."},{"side":"book","uci":"e8g8","explanation":"Le roi noir roque et met la tour h8 en jeu."},{"side":"user","uci":"b1c3","explanation":"Le cavalier rejoint le centre pour renforcer e4 et d5."}]},
    {"id":"improve-piece","title":"Améliorer la pièce la moins active","category":"Plan · Repositionnement","level":"Avancé","author":"SupaChess Académie","book":"Parcours original SupaChess","reference":"Leçon originale · Avancé","setup":["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7","Re1","b5"],"color":"w","question":"Comment garder le fou tout en choisissant une diagonale durable ?","choices":[{"text":"Le replier en b3","correct":true},{"text":"L’échanger contre le cavalier c6","correct":false},{"text":"Le ramener en c2 sans nécessité","correct":false}],"principle":"Bb3 conserve le fou et le place sur une diagonale qui regarde le roi et le centre.","transfer":"Dans une position calme, repère ta pièce la moins active et cherche une case plus utile sans affaiblir ton roi.","hints":["Le fou a4 peut reculer sur la diagonale vers b3.","Le pion b5 attaque le fou."],"sequence":[{"side":"user","uci":"a4b3","explanation":"Le fou se retire sur une diagonale active."},{"side":"book","uci":"d7d6","explanation":"Le pion renforce e5 et ouvre la diagonale du fou c8."},{"side":"user","uci":"c2c3","explanation":"Le pion prépare un centre stable et libère la case c2 pour une pièce."}]},
    {"id":"calculate-before-capture","title":"Calculer avant de capturer","category":"Calcul · Sécurité tactique","level":"Expert","author":"SupaChess Académie","book":"Parcours original SupaChess","reference":"Leçon originale · Expert","setup":["e4","e5","Nf3","Nc6","Bc4","Nf6","Ng5","d5","exd5","Nxd5"],"color":"w","question":"Après …Cxd5, que faut-il vérifier avant de prendre f7 ?","choices":[{"text":"Les réponses forcées du roi et les menaces sur les pièces lourdes","correct":true},{"text":"Uniquement la valeur du pion","correct":false},{"text":"Le nombre de pièces déjà développées","correct":false}],"principle":"Nxf7 crée une fourchette, mais …Kxf7 reprend le cavalier. La valeur du motif dépend des suites calculées, pas du seul coup spectaculaire.","transfer":"Avant toute combinaison, calcule les réponses forcées jusqu’à une position que tu peux évaluer; ne t’arrête pas à la première menace.","hints":["Le cavalier g5 peut prendre f7.","Calcule la reprise du roi puis cherche un échec utile."],"sequence":[{"side":"user","uci":"g5f7","explanation":"Le cavalier attaque la dame et la tour, mais il peut être repris."},{"side":"book","uci":"e8f7","explanation":"Le roi prend le cavalier: cette réponse doit être prévue."},{"side":"user","uci":"d1f3","explanation":"La dame donne échec au roi f7; évalue alors la suite et le matériel."}]},
    {
      "id": "pgn-queen-capture-knight",
      "kind": "reinforcement",
      "level": "Débutant",
      "title": "La dame laissée en prise",
      "category": "PGN d’entraînement · pièces en prise",
      "author": "SupaChess Académie",
      "program": "Anti-erreurs · anticiper l’adversaire",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "PGN SupaChess–Stockfish · 29 janvier 2026 · fichier game_20260129_172220.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "game_20260129_172220.pgn",
      "fen": "rnbqkb1r/pppppppp/5n2/8/6Q1/4P3/PPPP1PPP/RNB1KBNR b KQkq - 2 2",
      "color": "b",
      "question": "Dans cette partie, quelle capture noire prend la dame blanche en g4 ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer Cxg4",
          "correct": true
        },
        {
          "text": "Jouer Cc6",
          "correct": false
        },
        {
          "text": "Jouer Ca6",
          "correct": false
        }
      ],
      "principle": "Après 2. Dg4, la dame blanche se trouve sur une case attaquable par le cavalier noir f6. Le coup du PGN gagne la dame : avant chaque demi-coup, contrôler les pièces adverses qui peuvent capturer une pièce de grande valeur.",
      "transfer": "Repérer immédiatement la pièce adverse capable de prendre la dame.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Après 2. Dg4, la dame blanche se trouve sur une case attaquable par le cavalier noir f6. Le coup du PGN gagne la dame : avant chaque demi-coup, contrôler les pièces adverses qui peuvent capturer une pièce de grande valeur.",
      "hints": [
        "La dame blanche est restée en g4 : regarde les coups de cavalier noirs.",
        "Cherche une capture du cavalier f6 sur la case g4."
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "f6g4",
          "explanation": "Le cavalier f6 capture la dame en g4. Ce coup gagne la pièce la plus précieuse sans détour."
        }
      ]
    },
    {
      "id": "pgn-win-queen-bishop",
      "kind": "reinforcement",
      "level": "Débutant",
      "title": "Prendre la dame après un échec",
      "category": "PGN d’entraînement · diagonales",
      "author": "SupaChess Académie",
      "program": "Anti-erreurs · anticiper l’adversaire",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "PGN SupaChess–Stockfish · 29 janvier 2026 · fichier game_20260129_172151.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "game_20260129_172151.pgn",
      "fen": "rnbqkbnr/pp3ppp/2p1Q3/1B1pp3/8/4P3/PPPP1PPP/RNB1K1NR b KQkq - 1 4",
      "color": "b",
      "question": "La dame blanche vient en e6 avec échec. Quel coup noir la capture ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer Fxe6",
          "correct": true
        },
        {
          "text": "Jouer De7",
          "correct": false
        },
        {
          "text": "Jouer Fe7",
          "correct": false
        }
      ],
      "principle": "Le pion d7 a quitté sa case pour aller en d5, ce qui ouvre la diagonale du fou c8 vers e6. Le fait de donner échec ne rend pas la dame intouchable : calcule les captures adverses après tout coup forcing.",
      "transfer": "Vérifier si une pièce qui donne échec peut être capturée.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Le pion d7 a quitté sa case pour aller en d5, ce qui ouvre la diagonale du fou c8 vers e6. Le fait de donner échec ne rend pas la dame intouchable : calcule les captures adverses après tout coup forcing.",
      "hints": [
        "L’échec ne protège pas automatiquement la pièce qui le donne.",
        "Vérifie la diagonale du fou c8, libérée par le pion d7."
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "c8e6",
          "explanation": "Le fou c8 suit la diagonale d7–e6 et capture la dame."
        }
      ]
    },
    {
      "id": "pgn-knight-fork-rook-king",
      "kind": "reinforcement",
      "level": "Intermédiaire",
      "title": "La fourchette du cavalier en c2",
      "category": "PGN d’entraînement · fourchette",
      "author": "SupaChess Académie",
      "program": "Anti-erreurs · anticiper l’adversaire",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "PGN SupaChess–Stockfish · 29 janvier 2026 · fichier game_20260129_172151.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "game_20260129_172151.pgn",
      "fen": "r2q1bnr/pp1k1ppp/4b3/1N1pp3/Pn6/4P3/1PPP1PPP/R1B1K1NR b KQ - 4 8",
      "color": "b",
      "question": "Après 8. Cb5, quel échec de cavalier attaque le roi e1 et la tour a1 ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer Cxc2+",
          "correct": true
        },
        {
          "text": "Jouer Tb8",
          "correct": false
        },
        {
          "text": "Jouer Tc8",
          "correct": false
        }
      ],
      "principle": "Le cavalier noir b4 peut sauter en c2 avec échec. Depuis c2, il attaque aussi la tour a1 : si le roi répond, le cavalier peut ensuite prendre la tour. C’est une fourchette royale, préparée par le coup précédent ...Cb4.",
      "transfer": "Calculer un échec de cavalier qui attaque aussi une tour.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Le cavalier noir b4 peut sauter en c2 avec échec. Depuis c2, il attaque aussi la tour a1 : si le roi répond, le cavalier peut ensuite prendre la tour. C’est une fourchette royale, préparée par le coup précédent ...Cb4.",
      "hints": [
        "Le cavalier noir b4 a une entrée qui donne échec.",
        "Après l’échec, vérifie quelles pièces le cavalier attaque depuis c2."
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "b4c2",
          "explanation": "Le cavalier b4 prend le pion c2 avec échec et attaque simultanément la tour a1."
        },
        {
          "side": "book",
          "uci": "e1e2",
          "explanation": "Le roi doit répondre à l’échec; la tour a1 reste attaquée."
        },
        {
          "side": "user",
          "uci": "c2a1",
          "explanation": "Le cavalier prend la tour a1 et matérialise la fourchette."
        }
      ]
    },
    {
      "id": "pgn-mate-after-g6",
      "kind": "reinforcement",
      "level": "Débutant",
      "title": "Punir le pion qui ouvre le roi",
      "category": "PGN d’entraînement · mat en un",
      "author": "SupaChess Académie",
      "program": "Anti-erreurs · anticiper l’adversaire",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "PGN Stockfish–SupaChess · 29 janvier 2026 · fichier game_20260129_172154.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "game_20260129_172154.pgn",
      "fen": "rnbqkbnr/ppppp3/6pp/5P1Q/8/8/PPPP1PPP/RNB1KBNR w KQkq - 0 4",
      "color": "w",
      "question": "Après 3…g6, quel coup de dame termine la partie ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer Dxg6#",
          "correct": true
        },
        {
          "text": "Jouer f6",
          "correct": false
        },
        {
          "text": "Jouer fxg6",
          "correct": false
        }
      ],
      "principle": "Le pion g6 bloque la diagonale de la dame vers le roi, mais il devient une cible et ne crée pas de case de fuite. La dame prend le pion avec échec et mat. Après chaque réponse à un échec, cherche les coups de mat adverses.",
      "transfer": "Repérer le mat immédiat après une défense qui bloque la diagonale.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Le pion g6 bloque la diagonale de la dame vers le roi, mais il devient une cible et ne crée pas de case de fuite. La dame prend le pion avec échec et mat. Après chaque réponse à un échec, cherche les coups de mat adverses.",
      "hints": [
        "Le pion qui vient de bloquer la diagonale est-il défendu ?",
        "Cherche une capture de dame qui donne échec, puis vérifie toutes les cases du roi."
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "h5g6",
          "explanation": "La dame prend le pion g6 et fait mat : le roi noir n’a aucune case de fuite ni pièce capable de capturer la dame."
        }
      ]
    },
    {
      "id": "pgn-capture-unprotected-bishop",
      "kind": "reinforcement",
      "level": "Débutant",
      "title": "Reprendre le fou arrivé en h6",
      "category": "PGN d’entraînement · pièce en prise",
      "author": "SupaChess Académie",
      "program": "Anti-erreurs · anticiper l’adversaire",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "PGN SupaChess–Stockfish · 29 janvier 2026 · fichier game_20260129_172204.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "game_20260129_172204.pgn",
      "fen": "rnbq1b1r/pp1pnkpp/4p2B/1B6/3pP3/8/PPP2PPP/RN2K1NR b KQ - 1 6",
      "color": "b",
      "question": "Le fou blanc vient en h6 sans protection. Quel pion noir le capture ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer gxh6",
          "correct": true
        },
        {
          "text": "Jouer Cbc6",
          "correct": false
        },
        {
          "text": "Jouer Ca6",
          "correct": false
        }
      ],
      "principle": "Le pion noir g7 peut prendre le fou en h6. Avant de répondre à une menace ou de poursuivre son plan, faire le contrôle des pièces laissées en prise sur la dernière destination.",
      "transfer": "Contrôler les prises possibles après un coup adverse.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Le pion noir g7 peut prendre le fou en h6. Avant de répondre à une menace ou de poursuivre son plan, faire le contrôle des pièces laissées en prise sur la dernière destination.",
      "hints": [
        "Le fou blanc a quitté sa diagonale pour se placer en h6.",
        "Vérifie si le pion g7 peut capturer sur h6."
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "g7h6",
          "explanation": "Le pion g7 prend le fou en h6. La pièce blanche n’est pas protégée par une autre pièce."
        }
      ]
    },
    {
      "id": "pgn-open-file-mating-attack",
      "kind": "reinforcement",
      "level": "Intermédiaire",
      "title": "Ouvrir la colonne devant le roi",
      "category": "PGN d’entraînement · attaque du roi",
      "author": "SupaChess Académie",
      "program": "Anti-erreurs · anticiper l’adversaire",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "PGN Stockfish–SupaChess · 29 janvier 2026 · fichier game_20260129_172208.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "game_20260129_172208.pgn",
      "fen": "r1bqkbnr/p1ppp2p/np4p1/5P1Q/3P4/2N5/PPP2PPP/R1B1KBNR w KQkq - 0 6",
      "color": "w",
      "question": "Dans la partie, quel coup de pion blanc prend g6 et prépare l’attaque sur h7 ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer fxg6",
          "correct": true
        },
        {
          "text": "Jouer f6",
          "correct": false
        },
        {
          "text": "Jouer Dxg6+",
          "correct": false
        }
      ],
      "principle": "Le pion f5 prend le pion g6 et libère l’avancée vers h7. Après ...Rb8, le PGN se termine par gxh7#. Leçon : ne pas regarder seulement l’échec actuel; repérer la menace concrète créée au demi-coup suivant.",
      "transfer": "Reconnaître comment une prise de pion prépare une menace de mat.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Le pion f5 prend le pion g6 et libère l’avancée vers h7. Après ...Rb8, le PGN se termine par gxh7#. Leçon : ne pas regarder seulement l’échec actuel; repérer la menace concrète créée au demi-coup suivant.",
      "hints": [
        "La dame blanche est déjà en h5; repère le pion avancé en f5.",
        "Quel coup du pion f5 capture g6 et menace ensuite h7 ?"
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "f5g6",
          "explanation": "Le pion f5 prend g6 et ouvre la voie à la menace sur h7."
        },
        {
          "side": "book",
          "uci": "a8b8",
          "explanation": "Les Noirs jouent ...Rb8 et ne répondent pas à la menace directe."
        },
        {
          "side": "user",
          "uci": "g6h7",
          "explanation": "Le pion prend h7 et fait mat."
        }
      ]
    },
    {
      "id": "pgn-diagonal-mate-h5",
      "kind": "reinforcement",
      "level": "Débutant",
      "title": "La diagonale vers le roi sans abri",
      "category": "PGN d’entraînement · mat en un",
      "author": "SupaChess Académie",
      "program": "Anti-erreurs · anticiper l’adversaire",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "PGN Stockfish–SupaChess · 29 janvier 2026 · fichier game_20260129_172225.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "game_20260129_172225.pgn",
      "fen": "rnbqkbnr/2ppp3/p4p1p/1p4p1/P2PP2P/4B3/1PP2PP1/RN1QKBNR w KQkq - 0 6",
      "color": "w",
      "question": "Après 5…f6, quel coup de dame donne mat ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer Dh5#",
          "correct": true
        },
        {
          "text": "Jouer a5",
          "correct": false
        },
        {
          "text": "Jouer axb5",
          "correct": false
        }
      ],
      "principle": "La poussée ...f6 n’empêche pas l’échec sur la diagonale et ne crée aucune fuite pour le roi noir. La dame va en h5 et fait mat. Avant de pousser un pion devant son roi, contrôler les diagonales ouvertes et les cases de fuite.",
      "transfer": "Repérer une diagonale devenue mortelle après une poussée de pion.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. La poussée ...f6 n’empêche pas l’échec sur la diagonale et ne crée aucune fuite pour le roi noir. La dame va en h5 et fait mat. Avant de pousser un pion devant son roi, contrôler les diagonales ouvertes et les cases de fuite.",
      "hints": [
        "Le pion f6 ne ferme pas la diagonale h5–e8.",
        "Cherche un échec de dame sur cette diagonale et confirme le mat."
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "d1h5",
          "explanation": "La dame vient en h5 et fait mat le long de la diagonale vers le roi e8."
        }
      ]
    },
    {
      "id": "pgn-carlsen-central-capture",
      "kind": "reinforcement",
      "level": "Intermédiaire",
      "title": "Carlsen : calculer la reprise au centre",
      "category": "PGN Carlsen · calcul de captures",
      "author": "SupaChess Académie",
      "program": "Carlsen · amélioration et conversion",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "Magnus Carlsen–Deepan Chakkravarthy · Dubai, 2004 · coup joué · fichier carlsen_vs_deepan_2004.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "carlsen_vs_deepan_2004.pgn",
      "fen": "r1bqkb1r/pp3ppp/2p2n2/2p1p3/4P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 6",
      "color": "w",
      "question": "Dans la partie Carlsen–Deepan, quel cavalier prend le pion e5 ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer Cxe5",
          "correct": true
        },
        {
          "text": "Jouer Ca4",
          "correct": false
        },
        {
          "text": "Jouer Cb5",
          "correct": false
        }
      ],
      "principle": "Carlsen joue Cxe5. La partie continue par ...Cxe4 puis Cxe4 : il faut calculer la reprise adverse et sa propre reprise avant de conclure que la capture est sûre. Cette leçon étudie la séquence jouée, sans prétendre que le coup est l’unique meilleur choix moteur.",
      "transfer": "Calculer les reprises avant de prendre un pion central.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Carlsen joue Cxe5. La partie continue par ...Cxe4 puis Cxe4 : il faut calculer la reprise adverse et sa propre reprise avant de conclure que la capture est sûre. Cette leçon étudie la séquence jouée, sans prétendre que le coup est l’unique meilleur choix moteur.",
      "hints": [
        "Le pion e5 est attaqué; calcule la réponse noire sur e4.",
        "Vérifie si les Blancs peuvent reprendre après ...Cxe4."
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "f3e5",
          "explanation": "Le cavalier f3 prend le pion e5."
        },
        {
          "side": "book",
          "uci": "f6e4",
          "explanation": "Le cavalier noir prend le pion e4 et crée du contre-jeu."
        },
        {
          "side": "user",
          "uci": "c3e4",
          "explanation": "Le cavalier c3 reprend le cavalier noir en e4."
        }
      ]
    },
    {
      "id": "pgn-nezhmetdinov-forcing-combination",
      "kind": "reinforcement",
      "level": "Expert",
      "title": "Nezhmetdinov : calculer la combinaison forcing",
      "category": "PGN Nezhmetdinov · sacrifices et échecs",
      "author": "SupaChess Académie",
      "program": "Tal · tactique et sacrifices à calculer",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "Nezhmetdinov–Chernikov · championnat de la RSFSR, 1962 · coup joué · fichier nezhmetdinov_vs_chernikov_1962.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "nezhmetdinov_vs_chernikov_1962.pgn",
      "fen": "3q2k1/p1r2p2/3p2p1/1p2r1N1/3BPP2/1B5R/PPP3PP/5K2 w - - 2 28",
      "color": "w",
      "question": "Dans la partie Nezhmetdinov–Chernikov, quel échec lance la combinaison ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer Fxf7+",
          "correct": true
        },
        {
          "text": "Jouer Ce6",
          "correct": false
        },
        {
          "text": "Jouer Cxf7",
          "correct": false
        }
      ],
      "principle": "Fxf7+ lance une suite d’échecs et de sacrifices calculée jusqu’à Nxd8, qui prend la dame noire. Il faut vérifier chaque réponse forcée du roi et ne pas juger le premier sacrifice isolément. C’est la combinaison réellement jouée dans le PGN.",
      "transfer": "Suivre une suite forcing sans s’arrêter au premier sacrifice.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Fxf7+ lance une suite d’échecs et de sacrifices calculée jusqu’à Nxd8, qui prend la dame noire. Il faut vérifier chaque réponse forcée du roi et ne pas juger le premier sacrifice isolément. C’est la combinaison réellement jouée dans le PGN.",
      "hints": [
        "Cherche un échec qui attire la tour noire sur une case calculée.",
        "La combinaison doit se terminer par un échec de cavalier qui attaque la dame d8."
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "b3f7",
          "explanation": "Le fou prend f7 avec échec et force la réponse de la tour."
        },
        {
          "side": "book",
          "uci": "c7f7",
          "explanation": "La tour prend le fou en f7."
        },
        {
          "side": "user",
          "uci": "h3h8",
          "explanation": "La tour arrive en h8 avec échec, forçant le roi à la capturer."
        },
        {
          "side": "book",
          "uci": "g8h8",
          "explanation": "Le roi prend la tour en h8."
        },
        {
          "side": "user",
          "uci": "g5f7",
          "explanation": "Le cavalier prend la tour en f7 avec échec."
        },
        {
          "side": "book",
          "uci": "h8h7",
          "explanation": "Le roi se déplace vers h7."
        },
        {
          "side": "user",
          "uci": "f7d8",
          "explanation": "Le cavalier prend la dame noire en d8."
        }
      ]
    },
    {
      "id": "pgn-tarrasch-recapture-sequence",
      "kind": "reinforcement",
      "level": "Avancé",
      "title": "Tarrasch : calculer une reprise en chaîne",
      "category": "PGN Tarrasch · calcul des échanges",
      "author": "SupaChess Académie",
      "program": "Anti-erreurs · anticiper l’adversaire",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "Tarrasch–Marco · Dresde, 1892 · coup joué · fichier tarrasch_vs_marco_1892.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "tarrasch_vs_marco_1892.pgn",
      "fen": "3r1rk1/ppp1bppp/5n2/4N3/4b3/2N5/PPP2PPP/R1B1R1K1 w - - 0 12",
      "color": "w",
      "question": "Dans la partie Tarrasch–Marco, quel cavalier prend le fou noir en e4 ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer Cxe4",
          "correct": true
        },
        {
          "text": "Jouer Cc6",
          "correct": false
        },
        {
          "text": "Jouer Cd7",
          "correct": false
        }
      ],
      "principle": "Tarrasch reprend le fou avec le cavalier, puis Marco reprend ce cavalier avec le sien. Nd3 termine la séquence et met le cavalier à l’abri. La leçon porte sur le calcul de la chaîne de reprises effectivement jouée.",
      "transfer": "Calculer une séquence de reprises avant de choisir une capture.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Tarrasch reprend le fou avec le cavalier, puis Marco reprend ce cavalier avec le sien. Nd3 termine la séquence et met le cavalier à l’abri. La leçon porte sur le calcul de la chaîne de reprises effectivement jouée.",
      "hints": [
        "Le fou noir en e4 est attaqué par plusieurs pièces.",
        "Calcule les deux reprises possibles avant de déplacer le cavalier restant."
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "c3e4",
          "explanation": "Le cavalier prend le fou noir en e4."
        },
        {
          "side": "book",
          "uci": "f6e4",
          "explanation": "Le cavalier noir reprend la pièce en e4."
        },
        {
          "side": "user",
          "uci": "e5d3",
          "explanation": "Le cavalier blanc se retire en d3 après les échanges."
        }
      ]
    },
    {
      "id": "pgn-alphazero-bishop-sacrifice",
      "kind": "reinforcement",
      "level": "Expert",
      "title": "AlphaZero : le sacrifice ouvre le roi",
      "category": "PGN AlphaZero · sacrifice et attaque",
      "author": "SupaChess Académie",
      "program": "Stockfish · comparer et vérifier",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "AlphaZero–Stockfish 8 · partie 2017 · coup joué · fichier alphazero_vs_stockfish8_sacrificial_masterpiece.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "alphazero_vs_stockfish8_sacrificial_masterpiece.pgn",
      "fen": "2rr2k1/3q3p/p2p1bpP/1p1P4/4B1Q1/1N3P2/PPP5/1K1R3R w - - 0 25",
      "color": "w",
      "question": "Dans la partie AlphaZero–Stockfish 8, quel sacrifice de fou commence l’attaque ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer Fxg6",
          "correct": true
        },
        {
          "text": "Jouer Ff5",
          "correct": false
        },
        {
          "text": "Jouer Fd3",
          "correct": false
        }
      ],
      "principle": "Le fou prend g6 et attire le pion h7 sur g6. La dame blanche entre ensuite avec échec, puis poursuit l’attaque. Le sacrifice se comprend par la suite forcing, pas par sa valeur matérielle isolée; ces coups sont ceux du PGN étudié.",
      "transfer": "Évaluer un sacrifice de fou en suivant les échecs qui l’accompagnent.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Le fou prend g6 et attire le pion h7 sur g6. La dame blanche entre ensuite avec échec, puis poursuit l’attaque. Le sacrifice se comprend par la suite forcing, pas par sa valeur matérielle isolée; ces coups sont ceux du PGN étudié.",
      "hints": [
        "Le roi noir est défendu par des pions avancés; cherche une prise de fou qui les attire.",
        "Calcule la reprise du pion h7 puis l’entrée de la dame avec échec."
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "e4g6",
          "explanation": "Le fou prend le pion g6 et provoque une ouverture devant le roi."
        },
        {
          "side": "book",
          "uci": "h7g6",
          "explanation": "Le pion h7 reprend le fou en g6."
        },
        {
          "side": "user",
          "uci": "g4g6",
          "explanation": "La dame prend g6 avec échec."
        },
        {
          "side": "book",
          "uci": "g8f8",
          "explanation": "Le roi se déplace en f8."
        },
        {
          "side": "user",
          "uci": "g6f6",
          "explanation": "La dame prend le fou en f6 avec échec."
        }
      ]
    },
    {
      "id": "pgn-nakamura-rook-sacrifice-check",
      "kind": "reinforcement",
      "level": "Avancé",
      "title": "Nakamura : forcer une réponse par l’échec",
      "category": "PGN Nakamura · initiative",
      "author": "SupaChess Académie",
      "program": "Anti-erreurs · anticiper l’adversaire",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "Nakamura–Van Wely · Tata Steel, 2010 · coup joué · fichier nakamura_vs_van_wely_2010.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "nakamura_vs_van_wely_2010.pgn",
      "fen": "1rb1k2r/2q2pp1/p1N2b2/1p1Pp2p/1P6/P2B1Q2/2P4P/1K2R2R w k h6 0 22",
      "color": "w",
      "question": "Dans la partie Nakamura–Van Wely, quel coup de tour donne échec en e5 ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer Txe5+",
          "correct": true
        },
        {
          "text": "Jouer Ca7",
          "correct": false
        },
        {
          "text": "Jouer Cxb8",
          "correct": false
        }
      ],
      "principle": "Txe5+ est le coup de la partie. La réponse ...Fxe5 est suivie de Te1, qui maintient l’initiative et continue l’attaque. On étudie ici le calcul de la séquence réelle; le coup est présenté comme le coup joué, pas comme une certification Stockfish.",
      "transfer": "Examiner un coup de tour avec échec et calculer la reprise adverse.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Txe5+ est le coup de la partie. La réponse ...Fxe5 est suivie de Te1, qui maintient l’initiative et continue l’attaque. On étudie ici le calcul de la séquence réelle; le coup est présenté comme le coup joué, pas comme une certification Stockfish.",
      "hints": [
        "Cherche d’abord les coups donnant échec; la tour peut capturer en e5.",
        "Après la reprise du fou, identifie la seconde tour qui peut rejoindre la colonne e."
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "e1e5",
          "explanation": "La tour prend en e5 avec échec."
        },
        {
          "side": "book",
          "uci": "f6e5",
          "explanation": "Le fou noir reprend la tour."
        },
        {
          "side": "user",
          "uci": "h1e1",
          "explanation": "La seconde tour revient sur la colonne e pour poursuivre la partie."
        },
        {
          "side": "book",
          "uci": "c8g4",
          "explanation": "Le fou se développe en g4 et attaque la dame blanche."
        }
      ]
    },
    {
      "id": "pgn-ding-gukesh-defend-draw-repetition",
      "kind": "reinforcement",
      "level": "Expert",
      "title": "Ding–Gukesh : sauver la partie par répétition",
      "category": "PGN championnat du monde · répétition",
      "author": "SupaChess Académie",
      "program": "Anti-erreurs · anticiper l’adversaire",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "Ding Liren–Gukesh · championnat du monde, partie 4 · 2024 · coup joué · fichier ding_liren_vs_gukesh_wcc_2024_game4.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "ding_liren_vs_gukesh_wcc_2024_game4.pgn",
      "fen": "8/p5p1/6kp/P1pr4/4K3/6PP/5P2/2R5 b - - 3 37",
      "color": "b",
      "question": "Dans cette finale, quel échec de tour commence la répétition ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer Td4+",
          "correct": true
        },
        {
          "text": "Jouer a6",
          "correct": false
        },
        {
          "text": "Jouer Rf7",
          "correct": false
        }
      ],
      "principle": "Gukesh joue Td4+ puis répète les échecs et les retours de tour. La séquence reproduit la position et mène à la nulle inscrite dans le PGN. En finale, savoir reconnaître la répétition permet de défendre une position difficile et d’éviter de forcer une victoire inexistante.",
      "transfer": "Reconnaître une série d’échecs qui sécurise la nulle en finale.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Gukesh joue Td4+ puis répète les échecs et les retours de tour. La séquence reproduit la position et mène à la nulle inscrite dans le PGN. En finale, savoir reconnaître la répétition permet de défendre une position difficile et d’éviter de forcer une victoire inexistante.",
      "hints": [
        "La position est une finale de tours et le roi blanc est exposé aux échecs.",
        "Cherche une série d’échecs qui ramène le roi sur e3 puis e4."
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "d5d4",
          "explanation": "La tour donne échec en d4 et force le roi à répondre."
        },
        {
          "side": "book",
          "uci": "e4e3",
          "explanation": "Le roi se place en e3."
        },
        {
          "side": "user",
          "uci": "d4d5",
          "explanation": "La tour revient en d5, sans abandonner la défense des pions."
        },
        {
          "side": "book",
          "uci": "e3e4",
          "explanation": "Le roi revient en e4."
        },
        {
          "side": "user",
          "uci": "d5d4",
          "explanation": "La tour donne à nouveau échec en d4."
        },
        {
          "side": "book",
          "uci": "e4e3",
          "explanation": "Le roi répète son déplacement en e3."
        },
        {
          "side": "user",
          "uci": "d4d5",
          "explanation": "La tour revient en d5."
        },
        {
          "side": "book",
          "uci": "e3e4",
          "explanation": "Le roi revient en e4; la répétition de la position conduit à la nulle du PGN."
        }
      ]
    },
    {
      "id": "pgn-anand-block-check",
      "kind": "reinforcement",
      "level": "Débutant",
      "title": "Anand : interposer une pièce contre l’échec",
      "category": "PGN championnat du monde · parade à l’échec",
      "author": "SupaChess Académie",
      "program": "Carlsen · amélioration et conversion",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "Anand–Carlsen · championnat du monde, 2013 · coup joué · fichier lichess_study_2013-world-championship-anand-carlsen_by_Lichess_2021.11.29.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "lichess_study_2013-world-championship-anand-carlsen_by_Lichess_2021.11.29.pgn",
      "fen": "rnbqkbnr/pp2pppp/3p4/1Bp5/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 1 3",
      "color": "b",
      "question": "Dans la partie Anand–Carlsen, quel coup noir interpose le cavalier pour parer l’échec ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer Cd7",
          "correct": true
        },
        {
          "text": "Jouer Cc6",
          "correct": false
        },
        {
          "text": "Jouer Fd7",
          "correct": false
        }
      ],
      "principle": "Le cavalier d7 s’interpose sur la diagonale du fou b5 et répond à l’échec sans déplacer le roi. Il rejoint ensuite le jeu. En défense, compare les interpositions légales et vérifie si la pièce reste attaquée après avoir paré l’échec.",
      "transfer": "Trouver une interposition légale qui développe une pièce.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Le cavalier d7 s’interpose sur la diagonale du fou b5 et répond à l’échec sans déplacer le roi. Il rejoint ensuite le jeu. En défense, compare les interpositions légales et vérifie si la pièce reste attaquée après avoir paré l’échec.",
      "hints": [
        "Tu peux répondre à l’échec en bloquant la diagonale avec une pièce.",
        "Cherche l’interposition jouée par le cavalier noir en d7."
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "b8d7",
          "explanation": "Le cavalier va en d7 et bloque la diagonale du fou qui donne échec."
        }
      ]
    },
    {
      "id": "pgn-carlsen-centralize-knight",
      "kind": "reinforcement",
      "level": "Intermédiaire",
      "title": "Carlsen : installer le cavalier en d5",
      "category": "PGN championnat du monde · case forte",
      "author": "SupaChess Académie",
      "program": "Carlsen · amélioration et conversion",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "Carlsen–Anand · championnat du monde, 2014 · coup joué · fichier lichess_study_2014-world-championship-anand-vs-carlsen-ii_by_Lichess_2021.11.29.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "lichess_study_2014-world-championship-anand-vs-carlsen-ii_by_Lichess_2021.11.29.pgn",
      "fen": "r1k2b1r/p1p2pp1/1p2b2p/2p1Pn2/8/1PN2N1P/PBP2PP1/3RR1K1 w - - 2 15",
      "color": "w",
      "question": "Quel coup joué par Carlsen place son cavalier sur la case centrale d5 ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer Cd5",
          "correct": true
        },
        {
          "text": "Jouer b4",
          "correct": false
        },
        {
          "text": "Jouer Ca4",
          "correct": false
        }
      ],
      "principle": "Le cavalier rejoint d5, une case avancée qui organise le jeu blanc. Le PGN montre ensuite ...g5 et c4. Cette position sert à étudier une pièce centralisée et les décisions prises autour d’elle; l’exercice identifie le coup joué dans la partie.",
      "transfer": "Reconnaître l’installation d’une pièce sur une case centrale avancée.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Le cavalier rejoint d5, une case avancée qui organise le jeu blanc. Le PGN montre ensuite ...g5 et c4. Cette position sert à étudier une pièce centralisée et les décisions prises autour d’elle; l’exercice identifie le coup joué dans la partie.",
      "hints": [
        "Repère le cavalier blanc placé près du centre et cherche sa case avancée.",
        "Quel coup amène le cavalier sur d5 ?"
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "c3d5",
          "explanation": "Le cavalier f4 se centralise en d5."
        },
        {
          "side": "book",
          "uci": "g7g5",
          "explanation": "Les Noirs jouent ...g5 pour contester les pièces et les cases de l’aile roi."
        },
        {
          "side": "user",
          "uci": "c2c4",
          "explanation": "Les Blancs poursuivent avec c4 et renforcent leur espace."
        },
        {
          "side": "book",
          "uci": "c8b7",
          "explanation": "Le roi noir se déplace en b7."
        }
      ]
    },
    {
      "id": "pgn-carlsen-calculate-central-capture",
      "kind": "reinforcement",
      "level": "Avancé",
      "title": "Carlsen : calculer la prise en e5",
      "category": "PGN championnat du monde · calcul de reprises",
      "author": "SupaChess Académie",
      "program": "Carlsen · amélioration et conversion",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "Carlsen–Karjakin · championnat du monde, 2016 · coup joué · fichier lichess_study_2016-chess-world-championship-carlsen-vs-karjakin_by_Lichess_2021.11.29.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "lichess_study_2016-chess-world-championship-carlsen-vs-karjakin_by_Lichess_2021.11.29.pgn",
      "fen": "r1bqkb1r/pppp1ppp/2nn4/1B2p3/8/5N2/PPPP1PPP/RNBQR1K1 w kq - 2 6",
      "color": "w",
      "question": "Quel coup de Carlsen prend le pion e5 et lance la suite de reprises ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer Cxe5",
          "correct": true
        },
        {
          "text": "Jouer Fa6",
          "correct": false
        },
        {
          "text": "Jouer Fxc6",
          "correct": false
        }
      ],
      "principle": "Carlsen prend le pion e5. Les Noirs jouent ...Fe7, le fou blanc recule en f1, puis ...Cxe5 est repris par la tour. Il faut suivre toute la chaîne de coups avant de juger la capture. Ce cours reprend la suite effectivement jouée dans la partie.",
      "transfer": "Calculer les réponses et les reprises après une capture centrale.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Carlsen prend le pion e5. Les Noirs jouent ...Fe7, le fou blanc recule en f1, puis ...Cxe5 est repris par la tour. Il faut suivre toute la chaîne de coups avant de juger la capture. Ce cours reprend la suite effectivement jouée dans la partie.",
      "hints": [
        "Le pion e5 est accessible au cavalier; calcule la réponse noire.",
        "Si les Noirs reprennent en e5, cherche si une tour blanche peut répondre."
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "f3e5",
          "explanation": "Le cavalier blanc prend le pion e5."
        },
        {
          "side": "book",
          "uci": "f8e7",
          "explanation": "Le fou noir se développe en e7."
        },
        {
          "side": "user",
          "uci": "b5f1",
          "explanation": "Le fou blanc recule en f1, hors de la diagonale attaquée."
        },
        {
          "side": "book",
          "uci": "c6e5",
          "explanation": "Le cavalier noir prend e5."
        },
        {
          "side": "user",
          "uci": "e1e5",
          "explanation": "La tour blanche reprend ensuite le cavalier en e5."
        }
      ]
    },
    {
      "id": "pgn-carlsen-bishop-manoeuvre",
      "kind": "reinforcement",
      "level": "Avancé",
      "title": "Carlsen : manœuvrer le fou avec la dame",
      "category": "PGN championnat du monde · manœuvre",
      "author": "SupaChess Académie",
      "program": "Carlsen · amélioration et conversion",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "Caruana–Carlsen · championnat du monde, 2018 · coup joué · fichier lichess_study_2018-chess-world-championship-carlsen-caruana_by_Lichess_2021.11.29.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "lichess_study_2018-chess-world-championship-carlsen-caruana_by_Lichess_2021.11.29.pgn",
      "fen": "r2qkb1r/pp1b1ppp/3p2n1/1N1Pp3/1QP5/8/PP3PPP/R1B1KB1R b KQkq - 4 11",
      "color": "b",
      "question": "Dans cette séquence, quel coup Carlsen joue pour placer son fou en f5 ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer Ff5",
          "correct": true
        },
        {
          "text": "Jouer Tb8",
          "correct": false
        },
        {
          "text": "Jouer Tc8",
          "correct": false
        }
      ],
      "principle": "Le fou va en f5, puis la partie continue par h4, ...h5 et les retours de dame et de fou. La séquence montre une manœuvre et une lutte pour les cases, pas une combinaison forcée. Le coup demandé est celui réellement joué par Carlsen.",
      "transfer": "Suivre une répétition de manœuvres et comprendre les changements d’aile.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Le fou va en f5, puis la partie continue par h4, ...h5 et les retours de dame et de fou. La séquence montre une manœuvre et une lutte pour les cases, pas une combinaison forcée. Le coup demandé est celui réellement joué par Carlsen.",
      "hints": [
        "C’est le fou noir qui manœuvre entre d7 et f5.",
        "Repère le coup joué par le fou de d7 vers f5."
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "d7f5",
          "explanation": "Le fou noir se place en f5 et contrôle des cases utiles autour du roi blanc."
        },
        {
          "side": "book",
          "uci": "h2h4",
          "explanation": "Les Blancs avancent leur pion h."
        },
        {
          "side": "user",
          "uci": "h7h5",
          "explanation": "Les Noirs répondent par ...h5 et verrouillent la structure."
        },
        {
          "side": "book",
          "uci": "b4a4",
          "explanation": "La dame blanche revient en a4."
        },
        {
          "side": "user",
          "uci": "f5d7",
          "explanation": "Le fou noir revient en d7."
        },
        {
          "side": "book",
          "uci": "a4b4",
          "explanation": "La dame reprend la case b4."
        },
        {
          "side": "user",
          "uci": "d7f5",
          "explanation": "Le fou retourne en f5; les pièces répètent leur manœuvre."
        }
      ]
    },
    {
      "id": "pgn-carlsen-recapture-knight",
      "kind": "reinforcement",
      "level": "Intermédiaire",
      "title": "Carlsen–Nepo : reprendre le cavalier",
      "category": "PGN championnat du monde · reprise",
      "author": "SupaChess Académie",
      "program": "Carlsen · amélioration et conversion",
      "book": "Partie PGN · explication pédagogique originale",
      "reference": "Nepomniachtchi–Carlsen · championnat du monde, 2021 · coup joué · fichier lichess_study_2021-world-chess-championship-carlsen-nepo_2021.12.10.pgn · exercice sur un coup joué, pas un verdict Stockfish",
      "sourcePgn": "lichess_study_2021-world-chess-championship-carlsen-nepo_2021.12.10.pgn",
      "fen": "3r2k1/2pqnpp1/1p1pr2p/p3p3/P3P1n1/1QPPN2P/1P3PP1/3RR1K1 w - - 0 19",
      "color": "w",
      "question": "Après 18…C x g4, quel pion blanc reprend le cavalier dans la partie ? Ici, retrouve le coup réellement joué dans le PGN.",
      "choices": [
        {
          "text": "Jouer hxg4",
          "correct": true
        },
        {
          "text": "Jouer Db4",
          "correct": false
        },
        {
          "text": "Jouer Db5",
          "correct": false
        }
      ],
      "principle": "Le pion h3 reprend le cavalier en g4. La partie continue par ...d5 puis d4 : les deux camps jouent ensuite au centre. La leçon vérifie d’abord la reprise matérielle avant de passer à l’évaluation du contre-jeu.",
      "transfer": "Reprendre une pièce attaquante avant de calculer la rupture centrale.",
      "pitfall": "Ne suppose pas que le coup de la partie est automatiquement le meilleur. Après l’avoir trouvé, vérifie les menaces adverses, les prises et les réponses forcées dans la suite. Le pion h3 reprend le cavalier en g4. La partie continue par ...d5 puis d4 : les deux camps jouent ensuite au centre. La leçon vérifie d’abord la reprise matérielle avant de passer à l’évaluation du contre-jeu.",
      "hints": [
        "Le cavalier noir vient de prendre en g4; cherche quelle pièce blanche peut le reprendre.",
        "Le pion h3 peut-il capturer le cavalier placé en g4 ?"
      ],
      "sequence": [
        {
          "side": "user",
          "uci": "h3g4",
          "explanation": "Le pion h3 capture le cavalier noir en g4."
        },
        {
          "side": "book",
          "uci": "d6d5",
          "explanation": "Les Noirs jouent ...d5 et contestent le centre."
        },
        {
          "side": "user",
          "uci": "d3d4",
          "explanation": "Les Blancs avancent d4 pour répondre au changement de structure."
        },
        {
          "side": "book",
          "uci": "e5d4",
          "explanation": "Les Noirs capturent le pion d4 avec leur pion e5."
        }
      ]
    }
  ];

  // New, original SupaChess exercises covering the recurring themes taught in classic chess manuals.
  const expandedLessonData = [
    ["develop-second-knight","Développer les deux cavaliers","Débutant","Ouverture · Développement","w",["e4","e5"],"Quelle pièce complète le développement en attaquant le centre ?","Développer le cavalier g1 en f3","Avancer un pion de l’aile","Sortir la dame sans nécessité","Le cavalier f3 contrôle d4 et e5 et prépare le roque. Un développement harmonieux met les pièces en jeu avant de lancer une attaque.","À l’ouverture, demande-toi si chaque coup développe une pièce, contrôle le centre ou protège le roi.",["Le cavalier g1 peut attaquer e5.","Cherche une case centrale qui prépare le roque."],[["user","g1f3","Le cavalier se développe vers le centre et met e5 sous pression."],["book","b8c6","Le cavalier noir défend e5 et occupe une case centrale."],["user","f1c4","Le fou sort sur une diagonale active et complète le développement."]]],
    ["castle-before-attack","Roquer avant d’ouvrir le jeu","Débutant","Ouverture · Sécurité du roi","w",["e4","e5","Nf3","Nc6","Bc4","Nf6"],"Quel coup met le roi en sécurité tout en activant une tour ?","Roquer côté roi","Pousser un pion devant le roi","Déplacer plusieurs fois la dame","Le petit roque met le roi à l’abri et amène la tour f1 vers le centre.","Avant une poussée qui ouvre des lignes, vérifie la sécurité de ton roi et les droits au roque.",["Le roi blanc peut rejoindre g1 si le chemin est libre.","Le coup développe aussi la tour h1."],[["user","e1g1","Le roi se met à l’abri et la tour rejoint la colonne f."],["book","d7d6","Le pion renforce le centre et prépare le développement du fou."],["user","d2d3","Le pion renforce e4 et ouvre la diagonale du fou c1."]]],
    ["recapture-with-development","Reprendre en développant","Débutant","Ouverture · Centre","w",["e4","c5","Nf3","d6","d4","cxd4"],"Quelle reprise occupe le centre et développe une pièce ?","Le cavalier f3 reprend en d4","La dame reprend en d4","Ignorer le pion et jouer un coup d’aile","La reprise du cavalier gagne un temps de développement et garde la dame à l’abri des attaques avec tempo.","Après un échange, compare les reprises selon le développement, le contrôle central et la sécurité.",["Le cavalier f3 peut reprendre le pion en d4.","Choisis la reprise qui développe une pièce."],[["user","f3d4","Le cavalier reprend en occupant une case centrale."],["book","g8f6","Le cavalier noir se développe et attaque e4."],["user","b1c3","Le second cavalier renforce le centre."]]],
    ["central-break-c3","Préparer la rupture centrale","Débutant","Plan · Rupture centrale","w",["e4","e5","Nf3","Nc6","Bc4","Bc5"],"Quel plan soutient une poussée d4 ?","Jouer c3 pour soutenir le centre","Pousser un pion de l’aile sans plan","Reculer une pièce développée","c3 prépare d4 et soutient le centre; le calcul des prises reste nécessaire avant la rupture.","Quand tu prépares une poussée centrale, vérifie qui pourra reprendre et quelles lignes s’ouvriront.",["Le pion d2 peut avancer de deux cases.","Quel pion peut soutenir d4 ?"],[["user","c2c3","Le pion soutient d4 et prépare à contester e5."],["book","g8f6","Le cavalier noir se développe et attaque e4."],["user","d2d4","La poussée centrale ouvre le jeu après calcul des échanges."]]],
    ["bishop-retreat-square","Retraite active du fou","Débutant","Ouverture · Activité des pièces","w",["e4","e5","Nf3","Nc6","Bb5","a6"],"Où garder le fou sans l’échanger immédiatement ?","Le replier en a4","L’échanger en c6 sans examiner la position","Le ramener en h4","Ba4 conserve le fou et sa pression sur le centre; il ne s’agit pas d’éviter tout échange, mais de choisir le bon moment.","Quand une pièce est attaquée, compare les retraites qui gardent son activité avec les échanges possibles.",["Le fou peut suivre la diagonale b5–a4.","Cherche une case qui garde une diagonale vers le centre."],[["user","b5a4","Le fou se retire et conserve sa diagonale active."],["book","g8f6","Le cavalier se développe en attaquant e4."],["user","b1c3","Le cavalier se développe et renforce le contrôle central."]]],
    ["develop-with-tempo","Développer en attaquant","Débutant","Ouverture · Gain de temps","b",["e4","e5","Nf3","Nc6","Bb5"],"Quel coup questionne le fou tout en préparant le développement ?","Jouer …a6 puis développer","Pousser un pion devant le roi","Déplacer la dame pour attaquer un pion","…a6 demande au fou de choisir une case; …Cf6 développe ensuite une pièce avec une menace sur e4.","Cherche des coups utiles qui développent une pièce ou gagnent un tempo sans retarder ton roi.",["Le pion a7 peut attaquer le fou b5.","Le cavalier g8 peut ensuite attaquer e4."],[["user","a7a6","Le pion demande au fou de préciser sa case."],["book","b5a4","Le fou se replie en gardant sa diagonale."],["user","g8f6","Le cavalier se développe et attaque e4."]]],
    ["central-pawn-support","Soutenir le centre avant l’échange","Débutant","Ouverture · Structure de pions","w",["e4","e5","Nf3","Nc6","Bc4","Bc5"],"Quel coup soutient e4 et développe une autre pièce ensuite ?","Jouer d3 pour consolider le centre","Pousser g4 en affaiblissant le roi","Sortir la dame vers h5 sans calcul","d3 donne un appui à e4 et ouvre la diagonale du fou c1 sans créer de faiblesse autour du roi.","Un centre solide laisse tes pièces se développer derrière les pions.",["Le pion d2 peut protéger e3 et soutenir le centre.","Choisis un coup qui prépare aussi le développement du fou c1."],[["user","d2d3","Le pion renforce e4 et ouvre une diagonale au fou."],["book","g8f6","Le cavalier noir se développe vers le centre."],["user","b1c3","Le cavalier renforce e4 et contrôle d5."]]],
    ["connect-rooks","Relier les tours","Intermédiaire","Ouverture · Coordination","w",["e4","e5","Nf3","Nc6","Bc4","Bc5"],"Quel coup aide à coordonner les tours et protège le roi ?","Roquer côté roi","Avancer la tour a1 dans une colonne fermée","Pousser un pion devant le roi","Le roque met le roi à l’abri et rapproche les tours; leur coordination permettra de choisir une colonne utile.","Après le développement, relie tes tours avant de chercher une opération sur une colonne.",["Le roi blanc peut roquer.","Le coup active également la tour h1."],[["user","e1g1","Le roi se met à l’abri et les tours se rapprochent."],["book","g8f6","Le cavalier noir se développe vers le centre."],["user","b1c3","Le cavalier se développe et renforce le centre."]]],
    ["trade-when-ahead","Évaluer la position après un échange","Intermédiaire","Stratégie · Simplification","w",["e4","e5","Nf3","Nc6","Bb5","a6","Bxc6","dxc6"],"Après avoir gagné un pion, quel principe aide à convertir l’avantage ?","Échanger les pièces actives sans rendre le matériel","Lancer une attaque de pions devant le roi","Donner un pion pour garder les dames","Quand tu as un avantage matériel stable, des échanges calculés réduisent les contre-jeux; il faut encore surveiller les tactiques.","Avec un pion de plus, compare le risque de contre-attaque avant chaque échange de pièces.",["Les Noirs viennent de reprendre en c6.","Le cavalier f3 peut prendre e5; vérifie les réponses avant d’agir."],[["user","d2d3","Les Blancs consolident le centre avant de simplifier la position."],["book","g8f6","Le cavalier noir se développe vers le centre."],["user","b1c3","Le cavalier se développe et soutient le centre."]]],
    ["avoid-hanging-piece","Vérifier les pièces en prise","Débutant","Tactique · Sécurité des pièces","w",["e4","e5","Nf3","Nc6","Bc4","Nf6"],"Avant de jouer, quelle vérification évite de laisser une pièce sans défense ?","Repérer les pièces attaquées et compter les défenseurs","Chercher seulement un échec","Pousser le premier pion disponible","Une pièce attaquée n’est pas toujours perdue: compare attaquants, défenseurs et menaces plus fortes avant de conclure.","À chaque tour, repère les menaces adverses et les pièces qui n’ont pas assez de défenseurs.",["Regarde le cavalier f3 et le pion e4.","Compare le nombre de pièces qui attaquent et défendent."],[["user","d2d3","Le coup consolide e4 et ouvre la diagonale du fou c1."],["book","d7d6","Le pion défend e5 et libère le fou c8."],["user","b1c3","Le cavalier renforce le centre et soutient e4."]]],
    ["king-pawn-endgame","Activer le roi dans la finale","Débutant","Finale · Roi et pion","w",[],"Avant de pousser le pion, quelle pièce doit devenir active ?","Le roi, tout en gardant le pion défendu","La dame qui n’est plus sur l’échiquier","Le pion, sans regarder le roi adverse","En finale, le roi devient une pièce active. Il faut gagner de l’espace sans abandonner le pion.","Avant une poussée, vérifie le roi adverse, l’opposition et le chemin de promotion.",["Le roi blanc peut quitter e1 tout en restant près du pion.","Cherche une case centrale sûre pour le roi."],[["user","e1d1","Le roi avance vers le centre sans abandonner le pion e2."],["book","e4d4","Le roi noir se rapproche pour contester le pion."],["user","d1e1","Le roi garde une distance utile du pion et se prépare à soutenir sa marche."]], "8/8/8/8/4k3/8/4P3/4K3 w - - 0 1"],
    ["pawn-opposition","Prendre l’opposition","Intermédiaire","Finale · Opposition","w",[],"Quel coup rapproche le roi tout en gardant l’opposition à l’adversaire ?","Avancer le roi d’une case centrale","Pousser le pion immédiatement","Éloigner le roi du pion","L’opposition est un outil pour gagner l’accès aux cases; elle se calcule selon le trait et la position exacte des rois.","Dans les finales de pions, compte les cases entre les rois et vérifie le trait avant d’avancer.",["Les rois sont alignés sur la colonne e.","Un pas de roi peut obliger l’adversaire à céder une case."],[["user","e4d4","Le roi avance vers une case centrale."],["book","e6d6","Le roi noir conteste la route vers le pion."],["user","e3e4","Le pion avance avec le roi blanc à proximité."]], "8/8/4k3/8/4K3/4P3/8/8 w - - 0 1"],
    ["passed-pawn-support","Soutenir un pion passé","Intermédiaire","Finale · Pion passé","w",[],"Quel plan augmente les chances de promotion du pion ?","Approcher le roi pour soutenir le pion","Pousser le pion hors de portée du roi","Échanger le roi contre le pion","Un pion passé a besoin du soutien du roi; la course à la promotion se calcule avec les tempos et les cases de contrôle.","Avant de pousser, calcule si le roi peut escorter le pion jusqu’à la promotion.",["Le roi noir est proche du pion e2.","Le roi blanc peut se rapprocher du centre."],[["user","e1d1","Le roi gagne une case de soutien vers le pion."],["book","e4d4","Le roi noir tente de barrer la route."],["user","d1c2","Le roi continue vers le pion sans le pousser trop tôt."]], "8/8/8/8/4k3/8/4P3/4K3 w - - 0 1"],
    ["rook-behind-passer","Placer la tour derrière le pion passé","Intermédiaire","Finale · Tours","w",[],"Où la tour soutient-elle le mieux un pion passé ?","Derrière le pion, sur sa colonne","Devant le pion en bloquant son avance","Sur une colonne sans lien avec le pion","Une tour placée derrière un pion passé peut soutenir sa marche; si le pion est adverse, la tour peut le freiner par derrière.","Dans les finales de tours, compare l’activité de la tour et la position du roi avant de pousser.",["La colonne a est libre.","La tour peut rejoindre la colonne a sur la case a5."],[["user","h5a5","La tour se place derrière le pion passé."],["book","g8g7","Le roi noir se rapproche du pion."],["user","a7a8q","Le pion avance en promotion avec le soutien de la tour."]], "6k1/P7/8/7R/8/8/8/7K w - - 0 1"],
    ["rook-cutoff","Couper le roi avec la tour","Intermédiaire","Finale · Tour et roi contre roi","w",[],"Quel est le premier objectif de la tour ?","Réduire l’espace du roi adverse","Donner des échecs sans plan","Éloigner son propre roi de la finale","Une tour peut couper le roi adverse sur une rangée ou une colonne; le roi ami vient ensuite participer à la poursuite.","Dans les finales de tours, cherche une coupure utile avant une série d’échecs.",["Le roi noir est sur h8.","Une tour peut barrer la septième rangée depuis a1."],[["user","a1a7","La tour coupe une rangée et limite le roi adverse."],["book","h8g8","Le roi noir quitte la rangée contrôlée."],["user","h1g2","Le roi blanc avance pour soutenir la tour."]], "7k/8/8/8/8/8/8/R6K w - - 0 1"],
    ["scholars-mate","Reconnaître le mat du berger","Intermédiaire","Tactique · Mat sur f7","w",["e4","e5","Qh5","Nc6","Bc4","Nf6"],"Quel coup exploite la faiblesse f7 et termine la partie ?","Dame prend f7 avec échec et mat","Échanger la dame contre le cavalier c6","Reculer la dame sans calculer","La dame prend f7 avec l’appui du fou c4. Le motif fonctionne dans cette position précise; les défenses antérieures peuvent l’empêcher.","Repère les cases faibles près du roi, puis vérifie les défenseurs et toutes les réponses légales.",["La case f7 est proche du roi noir.","La dame h5 et le fou c4 visent f7."],[["user","h5f7","La dame prend f7 avec le soutien du fou et mate le roi e8."]]],
    ["fools-mate","Punir un roi affaibli","Intermédiaire","Tactique · Diagonale du roi","b",["f3","e5","g4"],"Quel coup exploite la diagonale affaiblie vers le roi blanc ?","Dame h4 donne échec et mat","Développer le cavalier b8","Pousser le pion a7","Les poussées f3 et g4 ont ouvert la diagonale vers le roi; la dame peut atteindre h4 dans cette position.","Après des poussées devant le roi, vérifie les diagonales et les cases de mat avant de poursuivre l’attaque.",["La diagonale d8–h4 est libre.","Vérifie si le roi blanc possède une case de fuite."],[["user","d8h4","La dame donne mat sur la diagonale affaiblie."]]],
    ["back-rank-mate","Repérer le mat du couloir","Intermédiaire","Tactique · Mat du couloir","w",[],"Quel coup exploite les pions qui enferment le roi noir ?","Placer la tour en e8 avec échec et mat","Échanger la tour contre un pion","Déplacer le roi blanc","Les pions du roi noir lui retirent ses cases de fuite; la tour peut pénétrer sur la huitième rangée.","Quand le roi est derrière ses pions, cherche les cases de fuite et les pièces capables d’atteindre la dernière rangée.",["La colonne e est libre.","La tour e1 peut atteindre e8."],[["user","e1e8","La tour arrive sur la huitième rangée et mate le roi enfermé."]], "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1"],
    ["zwischenzug","Chercher un coup intermédiaire","Avancé","Tactique · Coup intermédiaire","w",["e4","e5","Nf3","Nc6","Bc4","Nf6","Ng5","d5","exd5","Na5"],"Avant de reprendre le cavalier, quel coup force une réponse ?","Fou b5 donne échec sur la diagonale libérée","Reprendre immédiatement le cavalier c6","Déplacer un pion sans menace","Le départ du cavalier c6 libère une diagonale; l’échec intermédiaire oblige les Noirs à répondre avant de régler la tension au centre.","Dans une séquence de prises, vérifie les échecs, les menaces et les coups qui modifient l’ordre des échanges.",["Le cavalier noir a quitté c6.","Le fou c4 peut atteindre b5 avec échec."],[["user","c4b5","Le fou donne échec sur la diagonale ouverte."],["book","c7c6","Le pion bloque l’échec et attaque le fou."],["user","d5c6","Le pion reprend en c6 pendant que le fou est encore attaqué."]]],
    ["discover-check","Exploiter une attaque à découvert","Avancé","Tactique · Attaque à découvert","w",["e4","e5","Nf3","Nc6","Bc4","Nf6","Ng5","d5","exd5","Na5"],"Quel échec profite du départ du cavalier c6 ?","Fou b5 donne échec à découvert","Échanger le fou contre le pion h7","Pousser le pion a2","Le cavalier a quitté la diagonale du fou c4 vers le roi e8; le fou peut donner échec depuis b5.","Quand une pièce quitte une ligne, vérifie si elle a découvert une attaque ou un échec.",["Le cavalier noir n’est plus en c6.","Le fou c4 peut se placer en b5."],[["user","c4b5","Le fou donne échec sur la diagonale dégagée."],["book","c7c6","Le pion interpose et attaque le fou."],["user","d5c6","Le pion reprend en c6 et conserve l’initiative."]]],
    ["king-safety-check","Calculer les échecs forcés","Avancé","Calcul · Coups candidats","w",["e4","e5","Nf3","Nc6","Bc4","Bc5"],"Avant un coup calme, quelle catégorie de coups candidats vérifier en premier ?","Les échecs, les prises et les menaces","Les coups de pions de l’aile seulement","Les échanges de dames automatiques","Les coups forcés réduisent les réponses possibles; examine-les avant de choisir un plan calme.","À chaque position, liste échecs, prises et menaces, puis compare-les aux coups de développement.",["Regarde les rois et les pièces attaquées.","Commence par les coups qui obligent une réponse."],[["user","d2d3","Le coup consolide le centre après l’examen des menaces."],["book","g8f6","Le cavalier se développe et attaque e4."],["user","b1c3","Le cavalier renforce le contrôle des cases centrales."]]],
    ["remove-defender","Identifier le défenseur clé","Avancé","Tactique · Défenseur","b",["e4","e5","Nf3","Nc6","Bc4","Bc5","c3"],"Avant d’échanger, quelle question révèle souvent une tactique ?","Quelle pièce défend plusieurs cases ou pièces importantes ?","Quelle pièce est la plus éloignée du roi ?","Quel pion peut avancer sans calcul ?","Une pièce qui assure plusieurs défenses peut être surchargée; son échange peut rendre une autre cible vulnérable.","Avant une prise, identifie les défenseurs et vérifie ce qui devient sans protection après l’échange.",["Repère les pièces qui défendent le roi et le centre.","Imagine la position après l’échange."],[["user","g8f6","Le cavalier se développe et attaque e4."],["book","d2d4","Les Blancs contestent le centre."],["user","e5d4","Le pion reprend au centre; les échanges doivent être recalculés."]]],
    ["weak-square","Contester le centre par d4","Avancé","Plan · Rupture centrale","w",["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7","Re1","b5","Bb3","d6"],"Quel coup conteste e5 et ouvre une ligne pour les pièces ?","Jouer d4 et reprendre avec le cavalier si nécessaire","Pousser h4 sans préparation","Échanger le fou b3 immédiatement","d4 attaque e5 et peut ouvrir des lignes après les échanges; vérifie les reprises avant de jouer.","Avant une rupture centrale, calcule les prises possibles et identifie quelles pièces profiteront des lignes ouvertes.",["La case d5 est au centre.","Le pion d2 peut avancer de deux cases et attaquer e5."],[["user","d2d4","Le pion conteste e5 et ouvre le centre."],["book","e5d4","Le pion noir capture le pion d4."],["user","f3d4","Le cavalier reprend en d4 et occupe le centre."]]],
    ["exchange-good-bad-bishop","Évaluer l’échange des fous","Intermédiaire","Stratégie · Bons et mauvais fous","w",["d4","d5","c4","e6","Nc3","Nf6","Bg5","Be7"],"Avant d’échanger le fou, quel élément de structure comparer ?","Les chaînes de pions et les cases que chaque fou contrôle","La seule valeur nominale des fous","Le nombre de coups déjà joués","L’activité d’un fou dépend souvent de la couleur des cases bloquées par les pions; un échange peut modifier durablement cette activité.","Avant un échange de fous, observe les pions centraux et les diagonales qui resteront ouvertes.",["Regarde les pions d4, c4 et e6.","Compare les diagonales de chaque fou."],[["user","e2e3","Le pion renforce le centre et libère le fou f1."],["book","e8g8","Les Noirs roquent et mettent le roi à l’abri."],["user","g1f3","Le cavalier se développe et renforce le contrôle central."]]],
    ["minority-attack","Comprendre l’attaque de majorité minoritaire","Avancé","Plan · Structure de pions","w",["d4","d5","c4","e6","Nc3","Nf6","Nf3","Be7","e3","O-O","Bd3","c5"],"Quel objectif poursuit une poussée de pions sur l’aile où tu es en minorité ?","Créer une faiblesse de pion chez l’adversaire","Ouvrir automatiquement la colonne devant son roi","Échanger tous les pions du centre","Une majorité minoritaire cherche souvent à provoquer un pion arriéré ou isolé; le plan dépend de la structure et de la coordination des pièces.","Repère les majorités de pions avant de choisir une aile où créer une cible durable.",["Compare le nombre de pions sur chaque aile.","Cherche une poussée qui force une décision structurelle."],[["user","c4d5","Le pion échange au centre et transforme la structure."],["book","e6d5","Le pion noir reprend et crée une nouvelle structure."],["user","b2b3","Le pion prépare le développement du fou et soutient le centre."]]],
    ["prophylaxis","Prévenir le plan adverse","Avancé","Stratégie · Prophylaxie","w",["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7","Re1","b5","Bb3","d6","c3","O-O"],"Avant de choisir ton plan, quelle question prophylactique poser ?","Que prépare l’adversaire et quelle réponse utile peut le limiter ?","Quel pion d’aile peut avancer le plus vite ?","Comment échanger une pièce au hasard ?","La prophylaxie commence par comprendre le plan adverse, puis trouver une mesure utile qui réduit son efficacité sans créer de faiblesse inutile.","À chaque tour, imagine le meilleur plan adverse avant de choisir le tien.",["Observe les ruptures centrales possibles.","Cherche un coup utile qui améliore aussi une pièce."],[["user","h2h3","Le pion empêche une pièce noire de venir en g4 sans raison urgente."],["book","c6b4","Le cavalier prend la case b4 et exerce une pression sur c2."],["user","d2d4","La poussée centrale conteste l’espace noir."]]],
    ["calculate-capture","Calculer toute la séquence de prise","Expert","Calcul · Variantes forcées","w",["e4","e5","Nf3","Nc6","Bc4","Nf6","Ng5","d5","exd5","Nxd5"],"Que faut-il calculer avant une combinaison sur f7 ?","Les reprises, les échecs suivants et l’évaluation de la position finale","La première menace seulement","Le gain de pion sans les réponses","Une fourchette apparente peut coûter une pièce; calcule les réponses forcées jusqu’à une position que tu peux évaluer.","Pour chaque prise candidate, calcule la meilleure réponse adverse puis les coups forcés qui suivent.",["Le cavalier g5 peut prendre f7.","Le roi peut reprendre; cherche ensuite les échecs disponibles."],[["user","g5f7","Le cavalier menace deux pièces, mais peut être repris."],["book","e8f7","Le roi prend le cavalier: cette réponse doit être prévue."],["user","d1f3","La dame donne échec; il faut évaluer la suite et le matériel."]]],
    ["mate-in-one","Voir le mat en un coup","Débutant","Tactique · Mat du berger","w",["e4","e5","Qh5","Nc6","Bc4","Nf6"],"Quel coup termine la partie dans cette position ?","Prendre f7 avec la dame, protégée par le fou","Prendre le cavalier c6","Pousser le pion h2","La coordination de la dame et du fou vise le point f7; le mat existe ici car les Noirs ont laissé cette case accessible.","Dans chaque position, commence par chercher les échecs et confirme que le roi ne peut ni fuir, ni capturer, ni interposer.",["Les deux pièces blanches visent f7.","Vérifie toutes les cases de fuite du roi noir."],[["user","h5f7","La dame prend f7 avec l’appui du fou: échec et mat."]]],
    ["queen-trade-when-ahead","Échanger les dames pour réduire le contre-jeu","Intermédiaire","Stratégie · Échange des dames","w",["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7","Re1","b5","Bb3","d6","c3","O-O"],"Avant un échange de dames, quel facteur de position est prioritaire ?","La sécurité du roi et le contre-jeu qui disparaît ou apparaît","Le fait que les dames soient encore sur l’échiquier","La possibilité d’avancer un pion de l’aile","Un échange de dames peut réduire une attaque, mais aussi rendre une finale favorable à l’adversaire; il faut évaluer la position après l’échange.","Calcule la position simplifiée et compare activité des rois, structure et pions passés.",["Repère les menaces près des deux rois.","Imagine la position après l’échange de dames."],[["user","d2d4","Le centre s’ouvre seulement après vérification des menaces."],["book","c6b4","Le cavalier prend une case active et exerce une pression."],["user","h2h3","Le pion demande au cavalier s’il souhaite rester sur cette case."]]],
    ["candidate-moves","Comparer les coups candidats","Expert","Calcul · Méthode de réflexion","w",["e4","e5","Nf3","Nc6","Bc4","Bc5"],"Comment choisir entre plusieurs coups raisonnables ?","Comparer les coups candidats après les réponses adverses les plus fortes","Jouer le premier coup qui semble actif","Éviter tout calcul pour ne pas perdre de temps","Une bonne décision compare quelques candidats concrets et leurs réponses; les principes réduisent les options mais ne remplacent pas le calcul.","Choisis deux ou trois candidats, calcule les réponses forcées et évalue les positions finales.",["Liste d’abord les échecs, prises et menaces.","Puis compare un coup de développement et une poussée centrale."],[["user","c2c3","Ce coup prépare d4 tout en gardant plusieurs options."],["book","g8f6","Le cavalier se développe et attaque e4."],["user","d2d4","La poussée centrale ouvre le jeu après comparaison des réponses."]]],
    ["passed-pawn-race","Calculer une course de pions","Avancé","Finale · Course de pions","w",[],"Avant de pousser le pion, que faut-il comparer ?","Les tempos jusqu’à promotion et les cases contrôlées par les rois","La distance au bord de l’échiquier seulement","Le nombre de pièces échangées seulement","Une course de pions se calcule avec le trait, les tempos de poussée, les cases de contrôle et les échecs disponibles.","Compte les coups jusqu’à promotion et intègre les déplacements des rois, pas seulement les pions.",["Le pion blanc est en e2.","Le roi noir est proche; évalue la course avant d’avancer."],[["user","e1d1","Le roi se rapproche du pion avant la course."],["book","e4f4","Le roi noir avance pour contester la promotion."],["user","d1c2","Le roi continue à soutenir le pion." ]], "8/8/8/8/4k3/8/4P3/4K3 w - - 0 1"],
  ];
  LESSONS.push(...expandedLessonData.map((item) => {
    const [id,title,level,category,color,setup,question,correct,distractor1,distractor2,principle,transfer,hints,line,fen] = item;
    return {
      id, title, level, category, color, setup, fen,
      author: "SupaChess Académie",
      book: "Parcours original inspiré des thèmes des grands manuels d’échecs",
      reference: "Leçon pédagogique originale · " + level,
      question, principle, transfer, hints,
      choices: [{ text: correct, correct: true }, { text: distractor1, correct: false }, { text: distractor2, correct: false }],
      sequence: line.map(([side,uci,explanation]) => ({ side, uci, explanation })),
    };
  }));



  const academyData = root.SupaChessCurriculum ||
    (typeof require === "function" ? require("./curriculum.js") : null);
  const ChessClass = root.Chess || (typeof Chess !== "undefined" ? Chess : null) ||
    (typeof require === "function" ? require("chess.js").Chess : null);
  const frenchSanToEngine = (san) => String(san).replace(/([CFDRT])(?=x?[a-h])/g,
    (piece) => ({ C: "N", F: "B", D: "Q", R: "K", T: "R" })[piece]);
  /* Le site affiche la notation française (C, F, D, R, T) ; le moteur renvoie la notation
     internationale. On convertit pour que le QCM et la suite étudiée parlent la même langue. */
  const englishSanToFrench = (san) => String(san)
    .replace(/=Q/g, "=D")
    .replace(/([NBRQK])(?=[x]?[a-h])/g, (piece) => ({ N: "C", B: "F", R: "T", Q: "D", K: "R" })[piece]);
  const playUci = (position, uci) => position.move({
    from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4) || "q",
  });

  if (academyData && ChessClass) {
    for (const source of academyData.lessons || []) {
      if (LESSONS.some((lesson) => lesson.title === source.title)) continue;
      const position = new ChessClass();
      const setupPgn = frenchSanToEngine(source.setup);
      if (!position.load_pgn(setupPgn)) throw new Error("PGN de mise en place invalide: " + source.id);
      const fen = position.fen();
      const learnerColor = position.turn();
      const sequence = [];
      for (let index = 0; index < source.line.length; index++) {
        const move = position.move(frenchSanToEngine(source.line[index]));
        if (!move) throw new Error("Suite illégale du curriculum: " + source.id + " · " + source.line[index]);
        sequence.push({
          side: move.color === learnerColor ? "user" : "book",
          uci: move.from + move.to + (move.promotion || ""),
          explanation: source.notes[index],
        });
      }
      LESSONS.push({
        id: "curriculum-" + source.id,
        level: source.level,
        title: source.title,
        category: "Programme · " + source.theme,
        program: source.program || programForLesson({ category: source.theme, title: source.title }),
        author: "SupaChess Académie",
        book: "Curriculum original fusionné depuis le parcours local",
        reference: "Leçon originale · " + source.level,
        fen,
        setup: [],
        color: learnerColor,
        question: source.question,
        choices: source.choices.map((choice) => ({
          text: "Jouer " + choice,
          correct: choice === source.answer,
        })),
        principle: source.why,
        transfer: source.goal,
        hints: [source.goal, source.notes[0] || source.why],
        sequence,
        pitfall: source.pitfall || "Après chaque réponse adverse, réévalue les menaces avant de poursuivre ton idée.",
      });
    }
  }

  function programForLesson(lesson) {
    if (lesson.program) return lesson.program;
    if (lesson.kind === "anticipation") return "Anti-erreurs · anticiper l’adversaire";
    const category = String(lesson.category || "");
    const title = String(lesson.title || "");
    if (/stockfish|comparer les coups|analyse multipv/i.test(category + " " + title))
      return "Stockfish · comparer et vérifier";
    if (/tactique|clouage|fourchette|mat|sacrifice/i.test(category + " " + title))
      return "Tal · tactique et sacrifices à calculer";
    if (/calcul|candidat|défense forcing|décision/i.test(category + " " + title))
      return "Kasparov · coups candidats et calcul";
    if (/finale|roi et pion|tour et roi|conversion/i.test(category))
      return "Carlsen · amélioration et conversion";
    if (/ouverture|développement|centre/i.test(category))
      return "Fischer · préparation et précision";
    return "Carlsen · amélioration et conversion";
  }

  for (const lesson of LESSONS) {
    lesson.program = programForLesson(lesson);
    lesson.pitfall = lesson.pitfall || "Ne poursuis pas automatiquement ton plan après le coup adverse : recalcule les menaces et les réponses forcées.";
  }

  // Add 53 original application lessons at new, legal positions from the studied lines.
  // Each module asks the learner to replay a decision from a fresh point in the line;
  // it carries the original move-by-move explanations and remains separate from recall drills.
  const reinforcementSources = LESSONS.slice();
  const reinforcementPools = new Map();
  const reinforcementSeen = new Set();
  for (const source of reinforcementSources) {
    if (!Array.isArray(source.sequence) || !source.sequence.length || !Array.isArray(source.setup)) continue;
    let position;
    try { position = setupGame(source, ChessClass); } catch (_) { continue; }
    for (let index = 0; index < source.sequence.length; index++) {
      const action = source.sequence[index];
      if (action.side === "user") {
        const fen = position.fen();
        if (!reinforcementSeen.has(fen)) {
          const branch = new ChessClass(fen);
          const played = playUci(branch, action.uci);
          if (played) {
            const legal = position.moves({ verbose: true });
            const choices = [{ text: "Jouer " + played.san.replace(/N/g, "C").replace(/B/g, "F").replace(/Q/g, "D").replace(/R/g, "T").replace(/K/g, "R"), correct: true }];
            for (const option of legal) {
              if (option.from + option.to + (option.promotion || "") === action.uci) continue;
              const san = option.san.replace(/N/g, "C").replace(/B/g, "F").replace(/Q/g, "D").replace(/R/g, "T").replace(/K/g, "R");
              choices.push({ text: "Jouer " + san, correct: false });
              if (choices.length === 3) break;
            }
            if (choices.length >= 2) {
              let replay = new ChessClass(fen);
              const remaining = source.sequence.slice(index);
              let legalLine = true;
              for (const ply of remaining) {
                if (!playUci(replay, ply.uci)) { legalLine = false; break; }
              }
              if (legalLine) {
                const program = source.program || "Carlsen · amélioration et conversion";
                const item = {
                  id: "application-" + reinforcementSeen.size,
                  kind: "reinforcement",
                  level: source.level,
                  title: "Application · " + source.title + " · position " + (index + 1),
                  category: "Leçon de renforcement · " + program,
                  program,
                  author: "SupaChess Académie",
                  book: "Parcours original de renforcement SupaChess",
                  reference: "Application approfondie · " + source.level,
                  fen,
                  setup: [],
                  color: position.turn(),
                  question: "À partir de cette nouvelle position, retrouve le coup de la ligne étudiée puis calcule chaque réponse.",
                  choices,
                  principle: source.principle || "Compare les coups candidats et vérifie les menaces après la réponse adverse.",
                  transfer: source.transfer || "Recalcule la position après chaque demi-coup avant de poursuivre ton plan.",
                  hints: ["Repars des menaces et du thème de la leçon source.", "Calcule la meilleure réponse adverse avant de confirmer ton choix."],
                  sequence: remaining.map((ply) => ({ side: ply.side, uci: ply.uci, explanation: ply.explanation })),
                  pitfall: "Ne poursuis pas automatiquement la variante : arrête-toi après chaque réponse adverse et réévalue."
                };
                reinforcementSeen.add(fen);
                if (!reinforcementPools.has(program)) reinforcementPools.set(program, []);
                reinforcementPools.get(program).push(item);
              }
            }
          }
        }
      }
      if (!playUci(position, action.uci)) break;
    }
  }
  const reinforcementTargets = [
    ["Carlsen · amélioration et conversion", 14],
    ["Tal · tactique et sacrifices à calculer", 14],
    ["Kasparov · coups candidats et calcul", 13],
    ["Stockfish · comparer et vérifier", 12],
  ];
  const reinforcementAdded = [];
  const reinforcementUsed = new Set();
  for (const [program, count] of reinforcementTargets) {
    const preferred = reinforcementPools.get(program) || [];
    const fallback = Array.from(reinforcementPools.values()).flat();
    for (const item of [...preferred, ...fallback]) {
      if (reinforcementAdded.length >= reinforcementTargets.slice(0, reinforcementTargets.findIndex((entry) => entry[0] === program) + 1).reduce((sum, entry) => sum + entry[1], 0)) break;
      if (reinforcementUsed.has(item.fen)) continue;
      reinforcementUsed.add(item.fen);
      item.program = program;
      item.category = "Leçon de renforcement · " + program;
      item.id = "application-" + (reinforcementAdded.length + 1);
      item.title = "Application · " + program.split(" · ")[0] + " · " + String(reinforcementAdded.length + 1).padStart(2, "0");
      reinforcementAdded.push(item);
      if (reinforcementAdded.length === reinforcementTargets.slice(0, reinforcementTargets.findIndex((entry) => entry[0] === program) + 1).reduce((sum, entry) => sum + entry[1], 0)) break;
    }
  }
  if (reinforcementAdded.length !== 53) {
    throw new Error("Leçons de renforcement insuffisantes: " + reinforcementAdded.length + "/53 positions distinctes vérifiées.");
  }
  LESSONS.push(...reinforcementAdded);

  // Turn every studied reply into an active-recall challenge: the learner now plays
  // the opponent's half-move, then sees the original continuation and its explanation.
  const SELF_REFUTATION_PROGRAM = "Auto-réfutation · méthode Hikaru";
  const selfRefutationBlueprints = [
    {
      id: "self-refute-01-test-the-candidate", baseId: "avoid-hanging-piece",
      title: "01 · Ne valide pas ton premier avis",
      question: "Tu envisages un coup et tu le crois correct. Quelle question le met réellement à l’épreuve ?",
      principle: "Ne réponds pas seulement oui ou non. Cherche une réfutation concrète : échec, prise, menace ou défense adverse qui neutralise ton idée. Si tu n’en trouves pas, le coup survit à ce test; cela ne prouve pas encore qu’il est le meilleur.",
      transfer: "Écris ton candidat, puis cherche la meilleure réponse adverse. Calcule cette réponse avant de décider si ton idée tient.",
      pitfall: "Ne confonds pas « je ne vois pas de réfutation » avec « le coup est forcément bon ». Vérifie les coups forcing et la ligne Stockfish après ton propre calcul."
    },
    {
      id: "self-refute-02-find-the-forcing-reply", baseId: "trade-when-ahead",
      title: "02 · Cherche la réponse la plus gênante",
      question: "Ton candidat crée une menace. Quel test évite de ne voir que le plan que tu espères ?",
      principle: "Cherche d’abord les échecs, les prises et les menaces adverses. Une réponse forcing peut réfuter ton candidat ou te forcer à abandonner ton idée.",
      transfer: "Pour chaque candidat, note la réponse adverse la plus gênante et calcule au moins un coup de plus pour les deux camps.",
      pitfall: "N’analyse pas uniquement la réponse la plus naturelle. Cherche aussi l’échec, la prise et le coup intermédiaire qui changent la position."
    },
    {
      id: "self-refute-03-recheck-after-each-reply", baseId: "zwischenzug",
      title: "03 · Réfute ta variante à chaque demi-coup",
      question: "Tu as calculé une suite prometteuse, mais l’adversaire trouve une réponse inattendue. Que fais-tu ?",
      principle: "Arrête ta variante prévue, reconstruis la position et cherche à nouveau les meilleures réponses des deux camps. Un coup intermédiaire peut invalider une suite qui semblait forcée.",
      transfer: "Rejoue la variante demi-coup par demi-coup. À chaque réponse, vérifie les échecs, captures, menaces et pièces non défendues.",
      pitfall: "Ne poursuis pas ta ligne comme si l’adversaire devait suivre ton scénario."
    },
    {
      id: "self-refute-04-test-the-best-defense", baseId: "remove-defender",
      title: "04 · Défends le camp adverse",
      question: "Tu crois avoir trouvé un gain tactique. Comment tenter de réfuter ton propre calcul ?",
      principle: "Prends le point de vue adverse : trouve sa défense la plus résistante, même si elle paraît passive. Ton idée n’est confirmée que si elle reste valable contre cette défense.",
      transfer: "Calcule ta ligne, puis demande-toi quel coup te poserait le plus de problèmes si tu étais l’adversaire.",
      pitfall: "Ne prends pas la première reprise ou la réponse la plus commode pour preuve que ton sacrifice fonctionne."
    },
    {
      id: "self-refute-05-compare-with-stockfish", baseId: "candidate-moves",
      title: "05 · Comparer sans copier",
      question: "Tu as noté ton candidat et sa réfutation adverse possible. Comment utiliser Stockfish pour apprendre ?",
      principle: "Garde d’abord ta propre variante. Compare ensuite ton candidat et la meilleure ligne du moteur, puis explique la différence à partir des menaces, des pièces et des cases.",
      transfer: "Note ce que tu pensais, la meilleure réponse adverse que tu as trouvée et le point précis que Stockfish révèle ou confirme.",
      pitfall: "Ne copie pas la première ligne sans comprendre pourquoi ta variante échoue ou pourquoi ton candidat résiste."
    },
  ];
  for (const blueprint of selfRefutationBlueprints) {
    const base = LESSONS.find((lesson) => lesson.id === blueprint.baseId);
    if (!base || !Array.isArray(base.sequence) || !base.sequence.length) {
      throw new Error("Position source indisponible pour l’auto-réfutation: " + blueprint.baseId);
    }
    LESSONS.push({
      ...base,
      id: blueprint.id,
      kind: "method",
      title: blueprint.title,
      category: "Auto-réfutation · calcul et vérification",
      program: SELF_REFUTATION_PROGRAM,
      author: "SupaChess Académie",
      book: "Routine pédagogique originale d’auto-réfutation",
      reference: "Leçon originale SupaChess · aucun texte, citation ou protocole officiel attribué à Hikaru Nakamura",
      question: blueprint.question,
      choices: [
        { text: "Chercher la meilleure réponse adverse, calculer sa suite, puis comparer avec Stockfish.", correct: true },
        { text: "Garder mon coup parce qu’il semble bon à première vue.", correct: false },
        { text: "N’examiner que la réponse adverse que j’espère voir.", correct: false },
      ],
      principle: blueprint.principle,
      transfer: blueprint.transfer,
      pitfall: blueprint.pitfall,
      hints: [
        "Essaie de défendre le camp adverse et cherche ses coups forcing.",
        "Une réfutation doit être une suite concrète; l’absence d’idée immédiate ne prouve pas que ton coup est optimal.",
      ],
    });
  }

const SELF_EVALUATION_PROGRAM = "Auto-évaluation · méthode Hikaru";
  const selfEvaluationBlueprints = [
    {
      id: "self-eval-01-test-the-candidate", baseId: "avoid-hanging-piece",
      title: "01 · Juge ton propre demi-coup",
      question: "Tu viens de jouer un coup que tu crois correct. Quelle question te permet de l’auto-évaluer ?",
      principle: "Avant de deviner une réponse adverse, examine ton coup : quelle pièce devient vulnérable, quelle menace reste sans réponse, quelle faiblesse as-tu créée, et existait-il une meilleure option ?",
      transfer: "Note l’idée de ton coup, puis formule une raison concrète pour laquelle il pourrait être mauvais. Ensuite seulement, mets ton diagnostic à l’épreuve sur une ou plusieurs réponses possibles.",
      pitfall: "Ne décide pas qu’un coup est bon parce qu’il te plaît, ni mauvais sans preuve. Identifie un défaut vérifiable et compare les alternatives."
    },
    {
      id: "self-eval-02-find-the-forcing-reply", baseId: "trade-when-ahead",
      title: "02 · Repère le défaut de ton idée",
      question: "Ton coup crée une menace. Que dois-tu vérifier dans ton propre coup avant de te réjouir de cette menace ?",
      principle: "Évalue le prix de ton idée : pièce ou pion laissé en prise, défense abandonnée, roi fragilisé, tempo perdu ou menace adverse ignorée. Une réponse adverse calculée ensuite aide à confirmer le défaut.",
      transfer: "Écris d’abord le bénéfice visé, puis au moins un risque concret créé par ton coup. Après cela, examine des réponses adverses possibles pour tester ce risque.",
      pitfall: "Ne confonds pas ton intention avec la qualité du coup : une menace peut être lente ou laisser un problème plus urgent."
    },
    {
      id: "self-eval-03-recheck-after-each-reply", baseId: "zwischenzug",
      title: "03 · Réévalue ton coup dans la position",
      question: "Après une réponse que tu n’avais pas envisagée, comment juger ton demi-coup précédent ?",
      principle: "Reconstruis la position et réévalue ton idée à partir de ce qui est maintenant attaqué, défendu ou affaibli. Si ton plan ne tient plus, reconnais le défaut et cherche une meilleure option.",
      transfer: "Après chaque demi-coup, demande-toi si ton coup précédent a laissé une faiblesse concrète et si ton prochain coup peut la corriger.",
      pitfall: "Ne continue pas ton plan par inertie. La position a changé; ton évaluation doit pouvoir changer aussi."
    },
    {
      id: "self-eval-04-test-the-best-defense", baseId: "remove-defender",
      title: "04 · Vérifie le coût d’un sacrifice",
      question: "Tu envisages un sacrifice. Comment juger ton demi-coup sans te fier à son apparence brillante ?",
      principle: "Compte ce que ton propre coup abandonne et ce qu’il obtient réellement : activité, initiative, roi exposé, cases ou matériel récupérable. Une ligne adverse possible met ensuite ce bilan à l’épreuve.",
      transfer: "Avant de calculer les réponses, écris le coût immédiat de ton coup et la compensation concrète que tu attends.",
      pitfall: "Ne qualifie pas un sacrifice de correct parce qu’il semble actif. La compensation doit résister à l’analyse."
    },
    {
      id: "self-eval-05-compare-with-stockfish", baseId: "candidate-moves",
      title: "05 · Comparer ton jugement à Stockfish",
      question: "Tu as auto-évalué ton demi-coup. Comment utiliser Stockfish pour apprendre de l’écart éventuel ?",
      principle: "Compare ton diagnostic avec les coups et variantes du moteur. Repère le motif concret que tu as manqué ou la raison pour laquelle ton coup reste valable; le score seul n’explique pas la position.",
      transfer: "Note ton idée, le défaut que tu soupçonnes, puis la différence précise révélée par les candidats Stockfish.",
      pitfall: "Ne copie pas la première ligne. Explique en termes de menaces, pièces, roi, cases et alternatives pourquoi le moteur préfère un autre coup."
    },
  ];
  for (const blueprint of selfEvaluationBlueprints) {
    const base = LESSONS.find((lesson) => lesson.id === blueprint.baseId);
    if (!base || !Array.isArray(base.sequence) || !base.sequence.length) {
      throw new Error("Position source indisponible pour l’auto-évaluation: " + blueprint.baseId);
    }
    LESSONS.push({
      ...base,
      id: blueprint.id,
      kind: "method",
      title: blueprint.title,
      category: "Auto-évaluation · calcul et vérification",
      program: SELF_EVALUATION_PROGRAM,
      author: "SupaChess Académie",
      book: "Routine pédagogique originale d’auto-évaluation du demi-coup",
      reference: "Leçon originale SupaChess inspirée de la routine décrite par l’utilisateur; attribution non officielle à Hikaru Nakamura",
      question: blueprint.question,
      choices: [
        { text: "Chercher le défaut concret de mon coup avant d’examiner des réponses possibles.", correct: true },
        { text: "Le déclarer bon parce que mon idée me plaît.", correct: false },
        { text: "Deviner un coup adverse précis puis juger seulement ce scénario.", correct: false },
      ],
      principle: blueprint.principle,
      transfer: blueprint.transfer,
      pitfall: blueprint.pitfall,
      hints: [
        "Examine ce que ton propre coup laisse en prise, affaiblit ou ne résout pas.",
        "Ensuite, compare plusieurs réponses possibles; aucune réponse n’est connue à l’avance.",
      ],
    });
  }

  const CARLSEN_PATTERN_PROGRAM = "Carlsen · reconnaissance des motifs";
  const carlsenPatternBlueprints = [
    {
      id: "carlsen-pattern-fork", baseId: "knight-fork", patternName: "Fourchette avec tempo",
      title: "Reconnaître la fourchette avant de jouer",
      question: "Quel schéma tactique dois-tu reconnaître avant de déplacer le cavalier ?",
      principle: "Une fourchette attaque deux cibles avec une seule pièce. Repère les cases d’arrivée qui donnent échec ou attaquent simultanément roi, dame ou tour.",
      transfer: "Quand un cavalier peut entrer avec échec, vérifie toutes les pièces qu’il attaquerait depuis sa case d’arrivée.",
      pitfall: "Ne te contente pas de voir le motif : calcule aussi si le cavalier peut être repris et quelle compensation reste."
    },
    {
      id: "carlsen-pattern-pin", baseId: "relative-pin", patternName: "Clouage relatif",
      title: "Voir la pièce clouée et la cible derrière",
      question: "Quel motif relie la pièce attaquée à la pièce importante située derrière elle ?",
      principle: "Dans un clouage relatif, la pièce peut légalement bouger, mais le déplacement expose une dame, une tour ou une autre cible plus précieuse.",
      transfer: "Repère l’alignement entre attaquant, pièce clouée et cible; vérifie si la pièce clouée est réellement immobilisée ou peut encore bouger.",
      pitfall: "N’appelle pas tout alignement un clouage gagnant : la pièce clouée peut parfois se défendre par une tactique."
    },
    {
      id: "carlsen-pattern-intermezzo", baseId: "intermezzo-check", patternName: "Coup intermédiaire avec échec",
      title: "Chercher le coup intermédiaire",
      question: "Quel motif peut interrompre une reprise apparemment automatique ?",
      principle: "Avant une reprise attendue, cherche un coup forcing qui change l’ordre des échanges, notamment un échec, une attaque de dame ou une menace directe.",
      transfer: "Quand une pièce est prise, suspends la reprise automatique et cherche les coups forcing disponibles.",
      pitfall: "Ne joue pas le coup intermédiaire seulement parce qu’il existe : vérifie la réponse et le bilan matériel final."
    },
    {
      id: "carlsen-pattern-worst-piece", baseId: "improve-piece", patternName: "Amélioration de la pièce la moins active",
      title: "Reconnaître la pièce qui doit progresser",
      question: "Quel indice positionnel aide à reconnaître la pièce à améliorer ?",
      principle: "Compare les pièces de ton camp : mobilité, cases utiles, influence centrale, sécurité et coopération. La pièce la moins active indique souvent un plan d’amélioration.",
      transfer: "Avant une poussée de pion, nomme ta pièce la moins active et cherche une route concrète vers une meilleure case.",
      pitfall: "Ne poursuis pas une amélioration lente si l’adversaire menace une tactique immédiate."
    },
    {
      id: "carlsen-pattern-capture", baseId: "calculate-before-capture", patternName: "Capturer sans tomber dans une tactique",
      title: "Reconnaître le danger avant une prise",
      question: "Quel schéma dois-tu vérifier avant de capturer une pièce ou un pion ?",
      principle: "Une prise peut détourner un défenseur, ouvrir une ligne ou laisser une autre pièce sans protection. Reconnais ces motifs avant de décider si le gain apparent est réel.",
      transfer: "Avant de capturer, repère les pièces non défendues, les alignements et les reprises possibles des deux camps.",
      pitfall: "Ne compte pas seulement la pièce prise; calcule aussi les réponses forcing et ce qui reste vulnérable."
    },
  ];
  for (const blueprint of carlsenPatternBlueprints) {
    const base = LESSONS.find((lesson) => lesson.id === blueprint.baseId);
    if (!base || !Array.isArray(base.sequence) || !base.sequence.length) {
      throw new Error("Position source indisponible pour le motif Carlsen : " + blueprint.baseId);
    }
    LESSONS.push({
      ...base,
      id: blueprint.id,
      kind: "method",
      level: base.level,
      title: blueprint.title,
      category: "Carlsen · reconnaissance des motifs",
      program: CARLSEN_PATTERN_PROGRAM,
      patternName: blueprint.patternName,
      author: "SupaChess Académie",
      book: "Parcours original de reconnaissance des motifs",
      reference: "Leçon originale SupaChess inspirée par la pratique de reconnaissance de motifs; aucun texte protégé ni méthode officielle citée",
      question: blueprint.question,
      choices: [
        { text: "Reconnaître le motif décrit puis vérifier ses conséquences concrètes.", correct: true },
        { text: "Jouer le premier coup familier sans vérifier la position.", correct: false },
        { text: "Mémoriser une suite sans comprendre le motif.", correct: false },
      ],
      principle: blueprint.principle,
      transfer: blueprint.transfer,
      pitfall: blueprint.pitfall,
      hints: ["Nomme le motif avant de calculer.", "Vérifie qu’il s’applique vraiment à cette position."],
    });
  }

  const PHASE_STUDY_PROGRAMS = new Set(["Étude des ouvertures","Étude du milieu de jeu","Étude des finales"]);

  const OPPONENT_MOVE_STUDY_PROGRAM = "Étudier le demi-coup adverse";
  const opponentMoveBlueprints = [
    {
      id: "opponent-halfmove-01-threat", baseId: "develop-before-attack",
      title: "01 · Lire l’effet immédiat du coup adverse",
      question: "Quand l’adversaire joue un demi-coup, quelle première vérification révèle son effet immédiat ?",
      correct: "Repérer la pièce déplacée, les cases contrôlées, les cibles attaquées et les menaces créées.",
      wrongOne: "Chercher seulement une attaque contre le roi.",
      wrongTwo: "Répondre tout de suite sans regarder ce qui a changé.",
      principle: "Commence par les faits visibles : qu’est-ce qui est maintenant attaqué, défendu, ouvert ou bloqué ? Sépare l’effet direct du plan à plus long terme."
    },
    {
      id: "opponent-halfmove-02-plan", baseId: "central-break",
      title: "02 · Déduire son plan et sa stratégie",
      question: "Comment passer du coup adverse isolé à l’idée stratégique qu’il poursuit ?",
      correct: "Relier le coup à la structure de pions, aux pièces actives, aux cases clés et aux ruptures possibles.",
      wrongOne: "Attribuer un plan à l’adversaire sans vérifier la position.",
      wrongTwo: "Regarder seulement la dernière pièce déplacée.",
      principle: "Un plan est une suite d’objectifs plausibles, pas une certitude sur la pensée adverse. Cherche les indices dans la structure, l’activité et les cases."
    },
    {
      id: "opponent-halfmove-03-good-or-error", baseId: "knight-fork",
      title: "03 · Distinguer bon coup, imprécision et erreur",
      question: "Comment juger si le demi-coup adverse est bon ou s’il comporte un défaut ?",
      correct: "Comparer ses menaces et son idée aux meilleures alternatives, puis calculer ce qu’il permet aux deux camps.",
      wrongOne: "Le juger bon parce qu’il attaque quelque chose.",
      wrongTwo: "Le juger mauvais parce qu’il paraît surprenant.",
      principle: "Une attaque n’est pas forcément une menace efficace. Évalue les conséquences concrètes, les ressources tactiques et les alternatives; Stockfish donne un repère, pas une explication humaine complète."
    },
    {
      id: "opponent-halfmove-04-consequences", baseId: "intermezzo-check",
      title: "04 · Calculer les conséquences",
      question: "Après le coup adverse, quel calcul évite une réponse automatique ?",
      correct: "Vérifier échecs, prises et menaces pour les deux camps, puis comparer plusieurs réponses légales.",
      wrongOne: "Rejouer immédiatement le coup que tu avais prévu avant la réponse.",
      wrongTwo: "Échanger la pièce attaquée sans calculer les reprises.",
      principle: "Le demi-coup adverse peut changer l’ordre des priorités. Recalcule depuis la position actuelle et vérifie les réponses forcing avant de choisir."
    },
    {
      id: "opponent-halfmove-05-reply-and-evaluation", baseId: "king-pawn-endgame",
      title: "05 · Répondre au plan adverse",
      question: "Comment choisir une réponse après avoir compris le plan adverse ?",
      correct: "Évaluer le coup adverse, formuler son plan probable, puis trouver une réponse qui traite la menace et améliore sa propre position.",
      wrongOne: "Contrecopier le plan adverse sans évaluer s’il est urgent.",
      wrongTwo: "Ignorer le plan et jouer le coup le plus familier.",
      principle: "Une bonne réponse peut neutraliser une menace, contester une case clé ou poursuivre un plan plus urgent. Compare les conséquences plutôt que de réagir par réflexe."
    },
  ];
  for (const blueprint of opponentMoveBlueprints) {
    const base = LESSONS.find((lesson) => lesson.id === blueprint.baseId);
    if (!base || !Array.isArray(base.sequence) || base.sequence.length < 2 || base.sequence[0].side !== "user" || base.sequence[1].side !== "book") {
      throw new Error("Ligne source indisponible pour l’étude du demi-coup adverse : " + blueprint.baseId);
    }
    const beforeOpponentMove = setupGame(base, ChessClass);
    if (!playUci(beforeOpponentMove, base.sequence[0].uci)) {
      throw new Error("Coup de préparation illégal pour l’étude adverse : " + blueprint.baseId);
    }
    LESSONS.push({
      ...base,
      id: blueprint.id,
      kind: "method",
      title: blueprint.title,
      category: "Étude du demi-coup adverse · intentions et conséquences",
      program: OPPONENT_MOVE_STUDY_PROGRAM,
      author: "SupaChess Académie",
      book: "Parcours original d’analyse du coup adverse",
      reference: "Leçon originale utilisant une ligne existante; le coup montré est un exemple d’étude, pas une prédiction.",
      fen: beforeOpponentMove.fen(),
      setup: [],
      color: beforeOpponentMove.turn(),
      sequence: base.sequence.slice(1).map((item, index) => ({
        side: index % 2 === 0 ? "user" : "book",
        uci: item.uci,
        explanation: item.explanation,
      })),
      question: blueprint.question,
      choices: [
        { text: blueprint.correct, correct: true },
        { text: blueprint.wrongOne, correct: false },
        { text: blueprint.wrongTwo, correct: false },
      ],
      principle: blueprint.principle,
      transfer: "Après le coup montré, décris son effet direct, son plan plausible, les conséquences et les alternatives avant de choisir ta réponse.",
      pitfall: "Ne confonds pas une explication plausible du plan avec une certitude sur l’intention adverse; juge le coup par la position et le calcul.",
      hints: [
        "Compare la position avant et après le demi-coup.",
        "Demande-toi ce que ce coup attaque, prépare, abandonne et permet à ton camp.",
      ],
    });
  }

  const providedCourseLessons = root.SUPA_PROVIDED_COURSE_LESSONS ||
    (typeof module !== "undefined" && module.exports ? require("./provided-course-lessons.js") : []);
  LESSONS.push(...providedCourseLessons);

  const contentPipeline = root.SupaChessCourseContentPipeline ||
    (typeof module !== "undefined" && module.exports ? require("./course-content-pipeline.js") : null);
  const courseTransfers = contentPipeline && ChessClass
    ? contentPipeline.buildCourseTransfers(providedCourseLessons, ChessClass)
    : { generatedLessons: [], generatedExercises: [], rejected: [], sourceCount: 0 };
  LESSONS.push(...courseTransfers.generatedLessons, ...courseTransfers.generatedExercises);
  root.SUPA_COURSE_CONTENT_REPORT = {
    sourceLessons: providedCourseLessons.length,
    generatedLessons: courseTransfers.generatedLessons.length,
    generatedExercises: courseTransfers.generatedExercises.length,
    rejected: courseTransfers.rejected,
  };

  const sourceLessons = LESSONS.slice();
  const responseExercises = [];
  for (const source of sourceLessons) {
    if (!source.sequence || source.sequence.length < 2) continue;
    const position = setupGame(source, ChessClass);
    for (let index = 0; index < source.sequence.length; index++) {
      const action = source.sequence[index];
      if (action.side === "book" && index > 0 && source.sequence[index - 1].side === "user") {
        const replyPosition = new ChessClass(position.fen());
        const expected = playUci(replyPosition, action.uci);
        if (expected) {
          const previous = source.sequence[index - 1];
          const priorPosition = setupGame(source, ChessClass);
          for (let prior = 0; prior < index; prior++) playUci(priorPosition, source.sequence[prior].uci);
          const priorMove = priorPosition.history({ verbose: true }).slice(-1)[0];
          const replySan = englishSanToFrench(expected.san);
          const selfRefutationExercise = source.program === SELF_REFUTATION_PROGRAM;
          const selfEvaluationExercise = source.program === SELF_EVALUATION_PROGRAM;
          const carlsenPatternExercise = source.program === CARLSEN_PATTERN_PROGRAM;
          const phaseStudyExercise = PHASE_STUDY_PROGRAMS.has(source.program);
          const opponentMoveStudyExercise = source.program === OPPONENT_MOVE_STUDY_PROGRAM;
          responseExercises.push({
            id: source.id + "-anticipate-" + index,
            kind: "anticipation",
            level: source.level,
            title: opponentMoveStudyExercise ? "Conséquences du coup adverse · " + source.title : phaseStudyExercise ? "Révision de phase · " + source.title : carlsenPatternExercise ? "Rappel de motif · " + source.patternName : (selfEvaluationExercise ? "Défi d’auto-évaluation · " : selfRefutationExercise ? "Puzzle d’auto-réfutation · " : "Anticipation · prévoir la réponse à ") + source.title,
            category: opponentMoveStudyExercise ? "Étude active · conséquences et réponses" : phaseStudyExercise ? "Étude active · " + source.phaseLabel : carlsenPatternExercise ? "Carlsen · rappel actif des motifs" : (selfEvaluationExercise ? "Défi · auto-évaluation du demi-coup · " : selfRefutationExercise ? "Puzzle · meilleure réfutation adverse · " : "Anticipation · ") + source.category,
            program: opponentMoveStudyExercise ? OPPONENT_MOVE_STUDY_PROGRAM : phaseStudyExercise ? source.program : carlsenPatternExercise ? CARLSEN_PATTERN_PROGRAM : selfEvaluationExercise ? SELF_EVALUATION_PROGRAM : selfRefutationExercise ? SELF_REFUTATION_PROGRAM : "Anti-erreurs · anticiper l’adversaire",
            author: "SupaChess Académie",
            book: "Programme de renforcement et rappel actif",
            reference: opponentMoveStudyExercise ? "Exercice original · réponse à une ligne étudiée, pas prédiction du choix adverse" : phaseStudyExercise ? "Révision de phase · ligne à rejouer et principe à rappeler" : carlsenPatternExercise ? "Rappel de motif · réponse préparée pour rejouer le schéma" : selfEvaluationExercise ? "Défi original · réponse préparée comme test, pas comme prédiction" : selfRefutationExercise ? "Puzzle original · réponse de la ligne à vérifier" : "Exercice original de prévision du demi-coup adverse",
            fen: position.fen(),
            setup: [],
            color: position.turn(),
            question: opponentMoveStudyExercise
              ? "Après le coup adverse étudié, quelle réponse de la ligne permet d’examiner ses conséquences ? Calcule aussi d’autres réponses possibles."
              : phaseStudyExercise
              ? "Pour réviser cette position de " + source.phaseLabel.toLowerCase() + ", joue le coup de la ligne puis rappelle le principe qu’il illustre."
              : carlsenPatternExercise
              ? "Quel motif faut-il reconnaître ici avant de jouer le demi-coup de la ligne ?"
              : selfEvaluationExercise
              ? "Le demi-coup " + (priorMove ? priorMove.san : previous.uci) + " vient d’être joué. Avant de regarder la suite, quelle démarche juge correctement ton propre coup ?"
              : selfRefutationExercise
                ? "Mets-toi à la place de l’adversaire : quelle est sa meilleure réponse à la ligne étudiée ? Joue-la et vérifie ensuite ce qu’elle réfute."
                : "Après le dernier coup joué, quelle réponse de la ligne faut-il envisager avant de poursuivre ?",
            choices: opponentMoveStudyExercise
              ? [
                  { text: "Jouer " + replySan + " puis vérifier menaces, plan et conséquences pour les deux camps.", correct: true },
                  { text: "Répondre automatiquement sans vérifier ce que le coup adverse menace.", correct: false },
                  { text: "Supposer que la réponse de la ligne est la seule possibilité.", correct: false },
                ]
              : phaseStudyExercise
              ? [
                  { text: "Jouer " + replySan + " et l’expliquer par le principe étudié.", correct: true },
                  { text: "Mémoriser le coup sans regarder la position.", correct: false },
                  { text: "Passer à la suite sans rappeler l’idée du coup.", correct: false },
                ]
              : carlsenPatternExercise
              ? [
                  { text: "Reconnaître le motif « " + source.patternName + " » puis vérifier qu’il s’applique à la position.", correct: true },
                  { text: "Jouer un coup familier sans identifier ce qu’il crée.", correct: false },
                  { text: "Mémoriser la suite sans observer le schéma.", correct: false },
                ]
              : selfEvaluationExercise
              ? [
                  { text: "Chercher ce que mon coup laisse en prise, affaiblit ou néglige avant de tester des réponses possibles.", correct: true },
                  { text: "Supposer que l’adversaire jouera forcément le coup que je préfère.", correct: false },
                  { text: "Décider que mon coup est correct parce qu’il crée une menace.", correct: false },
                ]
              : [
                  { text: "Anticiper " + replySan + " et vérifier ses conséquences", correct: true },
                  { text: "Continuer son plan sans réexaminer la position", correct: false },
                  { text: "Jouer un coup d’aile sans vérifier les menaces", correct: false },
                ],
            principle: (opponentMoveStudyExercise
              ? "Réponse de la ligne : " + replySan + ". Vérifie ce qu’elle répond au coup adverse et compare ses conséquences aux autres réponses légales; elle ne prouve pas que ce choix est unique ni optimal."
              : phaseStudyExercise
              ? source.phaseLabel + " : " + action.explanation + " Rejoue le coup dans la position et rattache-le à son idée; une suite mémorisée sans contexte ne suffit pas."
              : carlsenPatternExercise
              ? "Motif à reconnaître : " + source.patternName + ". Le demi-coup " + replySan + " permet de rejouer ce schéma; vérifie la position concrète au lieu de répondre par simple mémorisation."
              : selfEvaluationExercise
              ? "La ligne préparée joue " + replySan + " comme test après ton diagnostic. Elle montre une conséquence possible, pas un coup adverse connu d’avance ni une preuve que cette réponse est unique."
              : selfRefutationExercise
                ? "Réponse de la ligne à tester : " + replySan + ". Cherche pourquoi elle met ton idée à l’épreuve; une ligne de partie ne prouve pas à elle seule que c’est l’unique meilleur coup."
                : "Réponse de la ligne étudiée : " + replySan + ". " + action.explanation),
            transfer: opponentMoveStudyExercise
              ? "Nomme l’effet et le plan plausible du demi-coup adverse, puis compare plusieurs réponses et vérifie l’évaluation avec Stockfish."
              : phaseStudyExercise
              ? "Rejoue le coup, explique le principe, puis compare une autre réponse candidate et les conséquences sur la position."
              : carlsenPatternExercise
              ? "Après avoir identifié le motif, joue le coup de la ligne et explique quelles pièces, cases ou menaces en montrent la présence."
              : selfEvaluationExercise
              ? "Après ton auto-évaluation, joue la réponse préparée et vérifie si elle met en évidence le défaut que tu avais formulé."
              : "Après chaque demi-coup adverse, recommence l’inventaire des échecs, prises et menaces avant de poursuivre ton plan.",
            pitfall: opponentMoveStudyExercise
              ? "Ne transforme pas une suite de partie en vérité générale; sépare faits observables, hypothèse de plan et évaluation calculée."
              : phaseStudyExercise
              ? "Ne mémorise pas un coup d’ouverture, de milieu de jeu ou de finale sans comprendre son but et ses limites dans cette position."
              : carlsenPatternExercise
              ? "Ne plaque pas un motif appris sur chaque position : confirme ses éléments sur l’échiquier."
              : selfEvaluationExercise
              ? "Ne prétends pas connaître le choix adverse : une ligne testée est un scénario d’analyse, pas une prédiction."
              : "Ne considère pas ton coup comme réussi tant que tu n’as pas examiné la réponse adverse la plus gênante.",
            hints: opponentMoveStudyExercise
              ? ["Quelles cases, pièces ou pions le demi-coup adverse attaque-t-il ou protège-t-il ?", "Quel plan plausible indique-t-il, et quelle réponse permet d’en tester les conséquences ?"]
              : phaseStudyExercise
              ? ["Observe les pièces, les pions, le roi et les cases clés de cette phase.", "Rappelle le principe, puis vérifie-le sur la ligne jouée."]
              : carlsenPatternExercise
              ? ["Cherche le schéma répété : alignement, double attaque, cible affaiblie ou pièce sans activité.", "Nomme le motif, puis vérifie chaque détail sur la position."]
              : selfEvaluationExercise
              ? [
                  "Examine ton demi-coup : quelles pièces ou cases laisse-t-il vulnérables, et quelle alternative existait ?",
                  "Après avoir formulé ton diagnostic, joue la réponse de la ligne pour le mettre à l’épreuve.",
                ]
              : [
                  "Observe ce que le dernier coup a attaqué ou laissé sans défense.",
                  "Compare les échecs, prises et menaces possibles pour le camp adverse.",
                ],
            sequence: source.sequence.slice(index).map((item) => ({
              side: item.side === "book" ? "user" : "book",
              uci: item.uci,
              explanation: item.explanation,
            })),
            anticipatedMove: replySan,
            previousMove: priorMove ? priorMove.san : previous.uci,
            patternName: source.patternName || null,
          });
        }
      }
      if (!playUci(position, action.uci)) throw new Error("Coup illégal lors de la création du rappel: " + source.id + " · " + action.uci);
    }
  }
  LESSONS.push(...responseExercises);

  // Five explicit starter lessons make every named method a playable, searchable lesson.
  // The teaching text is original SupaChess content; Stockfish contributes live analysis only.
  LESSONS.push(
    {
      id: "method-fischer-preparer-d4",
      kind: "method",
      level: "Débutant",
      title: "Méthode Fischer · Préparer la rupture d4",
      category: "Parcours joueur · Fischer · Préparation et précision",
      program: "Fischer · préparation et précision",
      author: "SupaChess Académie",
      book: "Exercice original inspiré des thèmes de préparation et de précision associés à Fischer",
      reference: "Leçon originale SupaChess · aucun texte ni commentaire attribué à Fischer",
      pitfall: "Ne pousse pas automatiquement d4 avant d’avoir prévu la réponse centrale adverse.",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O", "Be7", "Re1", "b5", "Bb3", "d6"],
      color: "w",
      question: "Pourquoi préparer c3 avant de pousser d4 dans cette position ?",
      choices: [
        { text: "Soutenir le centre et garder le choix du bon moment pour l’ouvrir", correct: true },
        { text: "Éviter tout échange de pièces jusqu’à la finale", correct: false },
        { text: "Forcer immédiatement le roi noir à quitter le centre", correct: false },
      ],
      principle: "Préparer d’abord c3 soutient le centre et laisse aux Blancs le choix du moment pour jouer d4. Le plan compte davantage que la récitation d’une suite.",
      transfer: "Dans une ouverture connue, identifie la structure, le but du coup préparatoire et les réponses adverses avant de jouer la rupture.",
      hints: ["Le pion c2 peut soutenir d4.", "Le plan est c3, puis d4 quand les pièces sont prêtes."],
      sequence: [
        { side: "user", uci: "c2c3", explanation: "c3 prépare d4 et soutient le centre; les Blancs gardent plusieurs réponses selon le jeu noir." },
        { side: "book", uci: "e8g8", explanation: "Les Noirs roquent et mettent leur roi à l’abri avant l’ouverture du centre." },
        { side: "user", uci: "d2d4", explanation: "Les Blancs ouvrent maintenant le centre après la préparation de c3." },
        { side: "book", uci: "e5d4", explanation: "Les Noirs peuvent prendre le pion d4; il faut déjà avoir calculé la reprise." },
        { side: "user", uci: "c3d4", explanation: "Le pion c reprend en d4 et maintient une présence centrale." },
      ],
    },
    {"id":"fischer-think-01-observer","kind":"method","level":"Débutant","title":"Fischer · Observer avant de choisir","category":"Parcours joueur · Fischer · routine en cinq temps","program":"Fischer · préparation et précision","author":"SupaChess Académie","book":"Exercice original · routine de réflexion aux échecs","reference":"Leçon pédagogique originale; aucune citation attribuée à Fischer","pitfall":"Ne confonds pas ton idée avec la menace réelle du dernier coup adverse.","fen":"r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 5","color":"w","question":"Après ...Cf6, quelle observation doit guider ta décision ?","choices":[{"text":"Le cavalier attaque e4; je vérifie aussi les échecs, prises, menaces et contraintes des deux camps.","correct":true},{"text":"Je poursuis automatiquement mon plan d’ouverture sans relire la position.","correct":false},{"text":"Je regarde seulement si mon adversaire menace le mat.","correct":false}],"principle":"Observe d’abord les deux rois, les pièces attaquées, les menaces directes et les contraintes. Ici, ...Cf6 attaque e4, mais tu dois contrôler toute la position.","transfer":"Après chaque coup adverse, formule la menace la plus urgente et vérifie qu’aucune autre pièce n’est en prise.","hints":["Le dernier coup noir a déplacé le cavalier vers f6.","Le cavalier f6 attaque le pion e4; quelle défense conserve une position cohérente?"],"sequence":[{"side":"user","uci":"d2d3","explanation":"d3 renforce e4; vérifie que tu as aussi contrôlé les autres menaces."},{"side":"book","uci":"d7d6","explanation":"Les Noirs consolident e5 et ferment une partie du centre; réobserve avant ton prochain coup."}]},
    {"id":"fischer-think-02-proposer","kind":"method","level":"Débutant","title":"Fischer · Proposer des coups candidats","category":"Parcours joueur · Fischer · routine en cinq temps","program":"Fischer · préparation et précision","author":"SupaChess Académie","book":"Exercice original · routine de réflexion aux échecs","reference":"Leçon pédagogique originale; aucune citation attribuée à Fischer","pitfall":"Ne choisis pas le premier coup plausible; compare plusieurs candidats légaux.","fen":"r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 5","color":"w","question":"Quel choix forme un candidat actif tout en ouvrant le calcul des réponses ?","choices":[{"text":"d4 : rupture centrale à comparer aux échecs, captures et menaces disponibles.","correct":true},{"text":"Un coup de pion de l’aile choisi sans vérifier le centre.","correct":false},{"text":"Sortir la dame sans créer de menace concrète.","correct":false}],"principle":"Propose deux ou trois candidats. Parcours les échecs, captures et menaces, puis ajoute les coups de plan.","transfer":"Avant une partie rapide, nomme au moins deux candidats dans les positions critiques et justifie leur but.","hints":["Cherche une rupture au centre et calcule la prise noire.","Après la prise, vérifie si une reprise développe une pièce."],"sequence":[{"side":"user","uci":"d2d4","explanation":"Tu testes la rupture d4 comme candidat."},{"side":"book","uci":"e5d4","explanation":"Les Noirs prennent au centre; examine les reprises possibles."},{"side":"user","uci":"f3d4","explanation":"Le cavalier reprend et développe une pièce; compare le résultat aux autres candidats."}]},
    {"id":"fischer-think-03-refuter","kind":"method","level":"Intermédiaire","title":"Fischer · Réfuter la meilleure réponse adverse","category":"Parcours joueur · Fischer · routine en cinq temps","program":"Fischer · préparation et précision","author":"SupaChess Académie","book":"Exercice original · routine de réflexion aux échecs","reference":"Leçon pédagogique originale; aucune citation attribuée à Fischer","pitfall":"Ne calcule pas seulement la réponse que tu espères voir; cherche l’échec, la capture et le coup intermédiaire les plus gênants.","fen":"r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 5","color":"w","question":"Après d4 exd4 Nxd4, quelle réponse noire doit être calculée en priorité ?","choices":[{"text":"...Bb4+ : un échec intermédiaire qui force une réponse précise.","correct":true},{"text":"Un coup de pion sans menace, parce que les Noirs ont repris le pion.","correct":false},{"text":"La position est terminée après la reprise du cavalier.","correct":false}],"principle":"Réfute ton propre candidat en cherchant la meilleure défense adverse. Les échecs, captures et coups intermédiaires peuvent changer la suite.","transfer":"Pour chaque candidat, complète au minimum mon coup → meilleure réponse → ma suite, puis prolonge tant que des coups forcing existent.","hints":["Après Nxd4, le fou noir f8 peut viser b4.","Vérifie la diagonale b4–e1 et cherche une interposition légale."],"sequence":[{"side":"user","uci":"d2d4","explanation":"La rupture centrale est ton candidat."},{"side":"book","uci":"e5d4","explanation":"Les Noirs prennent le pion; réponds après calcul."},{"side":"user","uci":"f3d4","explanation":"Le cavalier reprend; les Noirs peuvent maintenant créer une menace forcing."},{"side":"book","uci":"f8b4","explanation":"Le fou donne échec sur la diagonale vers e1."},{"side":"user","uci":"b1d2","explanation":"Le cavalier interpose légalement; compare les suites et leur matériel."}]},
    {"id":"fischer-think-04-comparer","kind":"method","level":"Intermédiaire","title":"Fischer · Comparer les positions obtenues","category":"Parcours joueur · Fischer · routine en cinq temps","program":"Fischer · préparation et précision","author":"SupaChess Académie","book":"Exercice original · routine de réflexion aux échecs","reference":"Leçon pédagogique originale; aucune citation attribuée à Fischer","pitfall":"Ne juge pas un candidat uniquement à son apparence : compare les suites complètes et les meilleures défenses.","fen":"r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 5","color":"w","question":"Après c3 d6 d4 exd4 cxd4, quel bilan faut-il comparer aux autres candidats ?","choices":[{"text":"Activité des pièces, structure centrale, sécurité des rois et ressources forcing des deux camps.","correct":true},{"text":"Le nombre de pions avancés uniquement.","correct":false},{"text":"Le fait que le coup choisi ressemble à une partie connue.","correct":false}],"principle":"Compare le matériel, l’activité, la sécurité des rois, les faiblesses et l’initiative après la meilleure réponse adverse.","transfer":"Pour chaque candidat, note un avantage, un risque et la réponse adverse qui te gêne le plus.","hints":["Le plan c3 prépare d4; les Noirs peuvent répondre au centre.","Évalue la structure après cxd4 et vérifie les menaces immédiates."],"sequence":[{"side":"user","uci":"c2c3","explanation":"Tu prépares d4 et compares ce plan à l’ouverture immédiate du centre."},{"side":"book","uci":"d7d6","explanation":"Les Noirs consolident e5 et préparent leur développement."},{"side":"user","uci":"d2d4","explanation":"Tu ouvres le centre après la préparation."},{"side":"book","uci":"e5d4","explanation":"Les Noirs échangent au centre; calcule la reprise."},{"side":"user","uci":"c3d4","explanation":"La structure obtenue peut maintenant être comparée aux autres candidats."}]},
    {"id":"fischer-think-05-verifier","kind":"method","level":"Avancé","title":"Fischer · Vérifier et apprendre après le coup","category":"Parcours joueur · Fischer · routine en cinq temps","program":"Fischer · préparation et précision","author":"SupaChess Académie","book":"Exercice original · routine de réflexion aux échecs","reference":"Leçon pédagogique originale; aucune citation attribuée à Fischer","pitfall":"Ne consulte pas Stockfish avant d’avoir noté ton propre candidat et ta variante; sinon tu mesures une réponse assistée.","fen":"4r1k1/8/8/8/8/8/4Q3/6K1 w - - 0 1","color":"w","question":"Avant de jouer Qxe8+, puis après la partie, quelle routine est la plus formatrice ?","choices":[{"text":"Vérifier les échecs, captures, menaces et cases du roi; noter mon idée puis comparer la suite à l’analyse.","correct":true},{"text":"Jouer sans contrôle, puis regarder seulement si Stockfish indique un coup rouge.","correct":false},{"text":"Enregistrer uniquement le résultat de la partie sans analyser mon raisonnement.","correct":false}],"principle":"Avant de jouer, contrôle les coups forcing adverses et la sécurité des pièces. Après la partie, compare ton idée écrite aux meilleures réponses et note une cause précise à retravailler.","transfer":"Dans tes analyses, enregistre le candidat et la variante avant d’afficher le moteur; ensuite classe l’écart et rejoue la position sans aide.","hints":["Qxe8+ est un échec : liste les cases légales du roi noir.","Après avoir joué la variante, garde une trace de ce que tu avais calculé avant de consulter l’analyse."],"sequence":[{"side":"user","uci":"e2e8","explanation":"Tu captures la tour avec échec; note avant de poursuivre les cases de fuite que tu as calculées."},{"side":"book","uci":"g8g7","explanation":"Le roi répond; vérifie la position obtenue et compare ensuite ton calcul avec l’analyse."}]},
    {
      id: "method-carlsen-roi-actif",
      kind: "method",
      level: "Intermédiaire",
      title: "Méthode Carlsen · Gagner l’opposition avant la poussée",
      category: "Parcours joueur · Carlsen · Amélioration et conversion",
      program: "Carlsen · amélioration et conversion",
      author: "SupaChess Académie",
      book: "Exercice original inspiré des thèmes de jeu de finale associés à Carlsen",
      reference: "Leçon originale SupaChess · aucun texte ni commentaire attribué à Carlsen",
      pitfall: "Ne pousse pas le pion en oubliant de vérifier si ton roi reste assez actif.",
      fen: "8/8/4k3/8/4K3/8/4P3/8 w - - 0 1",
      color: "w",
      question: "Quel est le plan le plus sûr avant de pousser le pion ?",
      choices: [
        { text: "Centraliser le roi tout en gardant le pion sous contrôle", correct: true },
        { text: "Pousser le pion immédiatement sans calculer la réponse noire", correct: false },
        { text: "Éloigner le roi du pion pour gagner un tempo", correct: false },
      ],
      principle: "En finale, l’activité du roi peut compter davantage qu’une poussée de pion immédiate. Il faut comparer l’activité des rois et garder le pion en sécurité.",
      transfer: "Avant toute course de pions, calcule l’opposition, les cases contrôlées et les tempos de promotion.",
      hints: ["Le roi blanc peut gagner une case centrale sans abandonner le pion.", "Commence par Kd4, puis vérifie la réponse noire."],
      sequence: [
        { side: "user", uci: "e4d4", explanation: "Le roi blanc se rapproche du centre tout en restant près du pion e2." },
        { side: "book", uci: "e6d6", explanation: "Le roi noir avance lui aussi pour contester les cases centrales." },
        { side: "user", uci: "e2e3", explanation: "Le pion avance d’une case et reste défendu par le roi blanc en d4." },
        { side: "book", uci: "d6e6", explanation: "Le roi noir se replace pour suivre la progression du pion." },
      ],
    },
    {
      id: "method-tal-calcul-sacrifice",
      kind: "method",
      level: "Avancé",
      title: "Méthode Tal · Vérifier une fourchette spectaculaire",
      category: "Parcours joueur · Tal · Tactique et sacrifices à calculer",
      program: "Tal · tactique et sacrifices à calculer",
      author: "SupaChess Académie",
      book: "Exercice tactique original inspiré du calcul des positions combinatoires associé à Tal",
      reference: "Leçon originale SupaChess · position pédagogique, pas une partie historique de Tal",
      pitfall: "Ne qualifie pas la combinaison de gagnante avant d’avoir calculé la meilleure défense.",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "d5", "exd5", "Nxd5"],
      color: "w",
      question: "Après Cxf7, quelle est la vérification tactique essentielle ?",
      choices: [
        { text: "La fourchette vise la dame et la tour; il faut calculer la meilleure défense noire avant de conclure", correct: true },
        { text: "Tout coup spectaculaire gagne forcément du matériel", correct: false },
        { text: "La tour h8 est perdue sans aucune réponse possible", correct: false },
      ],
      principle: "Cxf7 attaque la dame d8 et la tour h8. Une fourchette peut créer une menace concrète, mais on ne la juge pas gagnante sans calculer les défenses et la position après les échanges.",
      transfer: "Pour un sacrifice ou une combinaison, liste les réponses forcing, notamment les échecs et les prises, puis évalue la position obtenue.",
      hints: ["Le cavalier g5 peut prendre f7 et menacer deux pièces.", "Cherche une réponse qui sauve la dame sans laisser la tour sans défense."],
      sequence: [
        { side: "user", uci: "g5f7", explanation: "Le cavalier attaque à la fois la dame d8 et la tour h8; vérifie les défenses avant de compter un gain." },
        { side: "book", uci: "d8e7", explanation: "La dame se déplace et répond à la menace; la tactique ne gagne pas automatiquement les deux pièces." },
        { side: "user", uci: "f7h8", explanation: "Le cavalier prend la tour h8 après avoir calculé la mise à l’abri de la dame." },
      ],
    },
    {
      id: "method-kasparov-coups-candidats",
      kind: "method",
      level: "Expert",
      title: "Méthode Kasparov · Comparer les coups candidats",
      category: "Parcours joueur · Kasparov · Coups candidats et calcul",
      program: "Kasparov · coups candidats et calcul",
      author: "SupaChess Académie",
      book: "Exercice original inspiré des thèmes de calcul et d’initiative associés à Kasparov",
      reference: "Leçon originale SupaChess · aucun texte ni commentaire attribué à Kasparov",
      pitfall: "Ne t’arrête pas après ton premier candidat : calcule la réponse la plus forte.",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5"],
      color: "w",
      question: "Avant de jouer d4, quelle étape de calcul ne faut-il pas omettre ?",
      choices: [
        { text: "Comparer les coups candidats et calculer les prises ainsi que la meilleure reprise adverse", correct: true },
        { text: "Choisir le coup qui avance le plus de pièces vers le roi noir", correct: false },
        { text: "S’arrêter après avoir trouvé un coup qui attaque e5", correct: false },
      ],
      principle: "d4 est un candidat énergique, mais sa valeur dépend des prises et des réponses disponibles. Il faut comparer la position après la suite forcée.",
      transfer: "Établis plusieurs candidats, calcule les réponses les plus gênantes et compare les positions finales avant de choisir.",
      hints: ["Le coup d4 attaque le pion e5; les Noirs peuvent-ils le prendre ?", "Après …exd4, cherche une reprise qui développe une pièce."],
      sequence: [
        { side: "user", uci: "d2d4", explanation: "d4 conteste le centre et ouvre les lignes; ce coup doit être jugé après la réponse adverse." },
        { side: "book", uci: "e5d4", explanation: "Les Noirs prennent en d4; il faut recalculer au lieu de poursuivre mécaniquement le plan." },
        { side: "user", uci: "f3d4", explanation: "Le cavalier reprend en d4 et entre au centre avec tempo sur le fou c5." },
        { side: "book", uci: "c5b6", explanation: "Le fou se retire de l’attaque du cavalier." },
        { side: "user", uci: "b1c3", explanation: "Le cavalier rejoint le centre et les Blancs poursuivent leur développement." },
      ],
    },
    {
      id: "method-stockfish-comparer-lignes",
      kind: "method",
      level: "Expert",
      title: "Leçon avec Stockfish 19 · Comparer sa variante",
      category: "Parcours moteur · Stockfish · Comparer et vérifier",
      program: "Stockfish · comparer et vérifier",
      author: "SupaChess Académie",
      book: "Atelier original comparé à l’analyse de Stockfish 19",
      reference: "Lancer l’analyse Stockfish depuis la position de l’exercice; score dépendant du temps de recherche",
      pitfall: "Ne copie pas le premier coup du moteur sans comprendre sa variante et la réponse adverse.",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4"],
      color: "b",
      question: "Que faut-il faire avant de consulter la première ligne de Stockfish ?",
      choices: [
        { text: "Noter son candidat, la réponse adverse prévue et la suite calculée", correct: true },
        { text: "Copier le premier coup affiché sans examiner sa variante", correct: false },
        { text: "Traiter l’évaluation du moteur comme une explication complète", correct: false },
      ],
      principle: "Le moteur calcule et classe des variantes selon une recherche donnée. Pour apprendre, compare sa ligne à ton calcul et explique les menaces concrètes qui changent l’évaluation.",
      transfer: "Écris ton idée avant l’analyse, confronte les réponses forcing, puis rejoue et explique chaque demi-coup de la variante retenue.",
      hints: ["Distingue ton candidat et la réponse adverse que tu crains.", "La bonne routine commence par noter ta propre variante."],
      sequence: [
        { side: "user", uci: "g8f6", explanation: "Le cavalier se développe en attaquant e4; note d’abord les réponses blanches candidates." },
        { side: "book", uci: "e1g1", explanation: "Les Blancs roquent et mettent le roi à l’abri avant de poursuivre le développement." },
        { side: "user", uci: "f8e7", explanation: "Le fou se développe et prépare le roque noir; compare cette ligne aux candidats Stockfish depuis chaque position." },
      ],
    },
  );

  // Stockfish interpretation exercises: teach search outputs, not an invented inner monologue.
  LESSONS.push(
    {
      id: "stockfish-forced-mate",
      kind: "method",
      level: "Débutant",
      title: "Stockfish · Repérer le mat forcé",
      category: "Parcours moteur · Stockfish · Recherche de mat",
      program: "Stockfish · comparer et vérifier",
      author: "SupaChess Académie",
      book: "Exercice original d’interprétation d’une recherche Stockfish 19",
      reference: "Position pédagogique mate en un · la recherche du moteur doit être lancée depuis l’exercice",
      fen: "7k/8/5KQ1/8/8/8/8/8 w - - 0 1",
      color: "w",
      question: "Si Stockfish affiche #1 pour les Blancs dans cette position, que signifie ce résultat ?",
      choices: [
        { text: "Il a trouvé un mat forcé au prochain coup; la ligne montre le coup qui le réalise", correct: true },
        { text: "Les Blancs ont un avantage matériel d’un pion", correct: false },
        { text: "Le moteur affirme que tous les autres coups perdent immédiatement leur dame", correct: false },
      ],
      principle: "Un score de mat indique une ligne de mat trouvée par la recherche. Ici, Dg7 mate: le roi blanc protège la dame et la dame contrôle les cases de fuite.",
      transfer: "Quand le moteur signale un mat, rejoue la variante, vérifie les réponses légales et distingue une ligne de mat forcé d’un simple avantage matériel.",
      hints: ["Cherche les échecs qui limitent toutes les réponses noires.", "La dame peut aller en g7, protégée par le roi f6."],
      pitfall: "Ne confonds pas une évaluation en pions avec une annonce de mat, et vérifie toujours la ligne affichée.",
      sequence: [
        { side: "user", uci: "g6g7", explanation: "Dg7 est échec et mat: le roi noir n’a aucune case sûre et ne peut pas capturer la dame protégée par le roi blanc." },
      ],
    },
    {
      id: "stockfish-read-principal-variation",
      kind: "method",
      level: "Intermédiaire",
      title: "Stockfish · Lire la variante principale",
      category: "Parcours moteur · Stockfish · Variante principale",
      program: "Stockfish · comparer et vérifier",
      author: "SupaChess Académie",
      book: "Exercice original d’interprétation d’une variante Stockfish 19",
      reference: "Ligne pédagogique légale; les candidats affichés dépendent de la recherche lancée",
      setup: ["e4", "e5", "Nf3", "Nc6"],
      color: "w",
      question: "Pour comprendre pourquoi le moteur classe un coup en premier, que faut-il examiner ?",
      choices: [
        { text: "La variante complète et les meilleures réponses adverses, pas seulement le premier coup", correct: true },
        { text: "Le nom de l’ouverture sans regarder les coups suivants", correct: false },
        { text: "Le premier coup seul, car il donne toujours sa justification", correct: false },
      ],
      principle: "Le coup affiché est le premier d’une variante principale calculée. Les demi-coups suivants montrent les réponses que la recherche considère importantes; ils aident à vérifier les menaces et les défenses.",
      transfer: "Rejoue la ligne jusqu’à une position stable, puis compare la position finale et les autres coups candidats proposés.",
      hints: ["Un premier coup ne révèle pas à lui seul la tactique ou la défense trouvée.", "Lis la suite calculée et arrête-toi après chaque réponse adverse."],
      pitfall: "Ne présente pas la variante principale comme une explication en langage humain ni comme une vérité indépendante de la profondeur de recherche.",
      sequence: [
        { side: "user", uci: "f1b5", explanation: "Le fou vise la diagonale vers le roi et met une pression sur le cavalier c6; compare ce candidat à la ligne principale affichée par Stockfish." },
        { side: "book", uci: "a7a6", explanation: "Le pion demande au fou de choisir une case; cette réponse adverse fait partie du calcul à examiner." },
        { side: "user", uci: "b5a4", explanation: "Le fou conserve sa pression en reculant; poursuis la variante du moteur avant de conclure sur le premier coup." },
        { side: "book", uci: "g8f6", explanation: "Le cavalier se développe et attaque e4; la ligne doit être réévaluée après cette nouvelle position." },
      ],
    },
    {
      id: "stockfish-interpret-evaluation",
      kind: "method",
      level: "Avancé",
      title: "Stockfish · Interpréter l’évaluation et les candidats",
      category: "Parcours moteur · Stockfish · Évaluation et MultiPV",
      program: "Stockfish · comparer et vérifier",
      author: "SupaChess Académie",
      book: "Exercice original pour apprendre à lire les évaluations Stockfish 19",
      reference: "Exercice de comparaison des coups candidats; scores dépendants de la recherche et du point de vue affiché",
      setup: ["e4", "e5", "Nf3", "Nc6"],
      color: "w",
      question: "Quand tu compares deux évaluations Stockfish, quelle vérification évite une conclusion trompeuse ?",
      choices: [
        { text: "Comparer le même point de vue, la profondeur et la variante, puis examiner l’écart entre candidats", correct: true },
        { text: "Comparer uniquement les signes + et − sans vérifier quel camp a le trait", correct: false },
        { text: "Choisir systématiquement la ligne dont le nombre semble le plus grand", correct: false },
      ],
      principle: "Une évaluation dépend de la position, du point de vue indiqué, de la recherche et de la variante. MultiPV compare plusieurs candidats; l’écart aide à prioriser l’analyse mais ne remplace pas la vérification des lignes.",
      transfer: "Note le coup que tu aurais joué, lis le point de vue et la profondeur, puis rejoue les premières réponses des deux candidats pour trouver la différence concrète.",
      hints: ["Vérifie si l’évaluation est côté au trait ou côté blanc.", "Compare des scores produits dans des conditions et des points de vue cohérents."],
      pitfall: "Ne traite pas quelques centipions, une profondeur donnée ou un changement de signe isolé comme une mesure absolue de la qualité humaine du coup.",
      sequence: [
        { side: "user", uci: "d2d4", explanation: "d4 est un candidat central légal; demande à Stockfish de comparer plusieurs candidats plutôt que de supposer que ce coup est le meilleur." },
        { side: "book", uci: "e5d4", explanation: "Les Noirs prennent en d4; cette réponse modifie la position et le score doit être recalculé depuis le nouveau trait." },
        { side: "user", uci: "f3d4", explanation: "Le cavalier reprend; compare les évaluations dans le point de vue explicitement affiché et lis la variante principale." },
      ],
    },
  );

  // Original lessons about interpreting observable Stockfish search output.
  LESSONS.push(
    {
      id: "stockfish-evaluation-context",
      kind: "method",
      level: "Débutant",
      title: "Stockfish · Lire une évaluation avec le bon repère",
      category: "Parcours moteur · Stockfish · Lire une évaluation",
      program: "Stockfish · comparer et vérifier",
      author: "SupaChess Académie",
      book: "Leçon originale d’interprétation de Stockfish 19",
      reference: "Le score dépend de la position, du camp au trait et des paramètres de recherche",
      setup: ["e4", "e5", "Nf3", "Nc6"],
      color: "w",
      question: "Avant de tirer une conclusion d’un score Stockfish, que dois-tu vérifier ?",
      choices: [
        { text: "La position exacte, le camp au trait, le point de vue du score et s’il s’agit d’un mat ou de centipions", correct: true },
        { text: "Seulement si le nombre est positif, car cela signifie toujours que le camp au trait gagne", correct: false },
        { text: "Le niveau Elo FIDE humain que ce score attribuerait au joueur", correct: false },
      ],
      principle: "Une évaluation n’est pas un Elo FIDE. Elle décrit l’estimation du moteur pour une position et une recherche données; son signe dépend de la convention d’affichage, et un score de mat n’est pas un score en pions.",
      transfer: "Avant de comparer deux analyses, vérifie que tu regardes la même position, le même camp au trait, le même point de vue et des réglages de recherche comparables.",
      hints: ["Lis l’indication de perspective et regarde qui doit jouer.", "Distingue un score en centipions d’une annonce de mat."],
      pitfall: "Ne convertis pas un score de position en Elo FIDE et ne compare pas des nombres sans vérifier leur point de vue.",
      sequence: [
        { side: "user", uci: "f1c4", explanation: "Le fou se développe; note la position et le camp au trait avant de relever une évaluation." },
        { side: "book", uci: "g8f6", explanation: "Les Noirs attaquent e4. Recalcule depuis cette nouvelle position plutôt que de reporter le score précédent." },
        { side: "user", uci: "d2d3", explanation: "Les Blancs soutiennent le centre. Une évaluation reste un repère de recherche, à confronter aux variantes." },
      ],
    },
    {
      id: "stockfish-best-reply",
      kind: "method",
      level: "Intermédiaire",
      title: "Stockfish · Vérifier la meilleure réponse adverse",
      category: "Parcours moteur · Stockfish · Réponse la plus forte",
      program: "Stockfish · comparer et vérifier",
      author: "SupaChess Académie",
      book: "Exercice original sur les variantes principales de Stockfish 19",
      reference: "La meilleure défense affichée dépend de la position et de la recherche",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4"],
      color: "b",
      question: "Tu as trouvé un coup candidat. Quelle étape permet de voir s’il résiste à la défense adverse ?",
      choices: [
        { text: "Calculer la réponse adverse la plus gênante, puis comparer la position après cette réponse", correct: true },
        { text: "S’arrêter dès que le moteur affiche une première ligne", correct: false },
        { text: "Supposer que l’adversaire jouera la réponse qui arrange ton plan", correct: false },
      ],
      principle: "Une variante n’est utile que si elle tient compte des réponses adverses fortes. Stockfish fournit une ligne de recherche; le joueur doit rejouer chaque demi-coup et vérifier les menaces sur l’échiquier.",
      transfer: "Annonce ta réponse adverse probable avant l’analyse, puis compare-la à la première ligne et vérifie ce qui change après la meilleure défense.",
      hints: ["Après ton coup, donne le trait à l’adversaire et cherche ses échecs, prises et menaces.", "Compare ensuite cette réponse à celle affichée dans la variante principale."],
      pitfall: "Ne valide pas un plan en ne calculant que les réponses faibles ou naturelles de l’adversaire.",
      sequence: [
        { side: "user", uci: "g8f6", explanation: "Le cavalier attaque e4; il faut déjà examiner les réponses blanches les plus actives." },
        { side: "book", uci: "e1g1", explanation: "Le roque est une réponse légale qui sécurise le roi; compare-la aux autres réponses possibles." },
        { side: "user", uci: "f8e7", explanation: "Les Noirs développent le fou. Reprends l’analyse depuis cette position, avec le trait aux Blancs." },
      ],
    },
    {
      id: "stockfish-depth-stability",
      kind: "method",
      level: "Expert",
      title: "Stockfish · Tester la stabilité d’une variante",
      category: "Parcours moteur · Stockfish · Profondeur et stabilité",
      program: "Stockfish · comparer et vérifier",
      author: "SupaChess Académie",
      book: "Leçon originale sur les limites d’une recherche de moteur",
      reference: "Une recherche plus longue peut modifier les candidats et leur ordre",
      setup: ["e4", "e5", "Nf3", "Nc6"],
      color: "w",
      question: "Un candidat change de rang quand la recherche s’approfondit. Comment étudier ce résultat ?",
      choices: [
        { text: "Relancer depuis la même position, comparer les variantes et réponses adverses, puis noter si le choix reste stable", correct: true },
        { text: "Conclure que la première analyse était fausse et retenir le nouveau score sans lire la ligne", correct: false },
        { text: "Additionner les scores des recherches de profondeurs différentes", correct: false },
      ],
      principle: "La profondeur indique jusqu’où la recherche a exploré, pas une garantie d’exhaustivité. Des candidats proches peuvent changer d’ordre; les variantes, les réponses adverses et la stabilité du résultat comptent davantage qu’un nombre isolé.",
      transfer: "Conserve la même position, lance une comparaison MultiPV, augmente le temps de recherche puis confronte les lignes et les évaluations avec la même perspective.",
      hints: ["Assure-toi que les comparaisons partent de la même position et du même trait.", "Lis ce qui change dans les lignes avant de comparer leur rang."],
      pitfall: "Ne traite ni une profondeur ni un classement provisoire des coups comme une preuve absolue.",
      sequence: [
        { side: "user", uci: "f1b5", explanation: "Le fou développe et met une pression sur le cavalier c6; compare ce candidat aux autres avec les mêmes conditions de recherche." },
        { side: "book", uci: "a7a6", explanation: "Le pion attaque le fou et impose une nouvelle décision. La position après cette réponse doit être analysée séparément." },
        { side: "user", uci: "b5a4", explanation: "Le fou recule. Compare les lignes complètes et leur stabilité, pas seulement leur premier coup." },
      ],
    },
  );

  // Original teaching exercises derived from TCEC Season 18 Superfinal game 6.1.
  // The move score/engine intent is not inferred; explanations describe observable board facts.
  LESSONS.push(
    {
      id: "tcec18-stockfish-question-bishop",
      kind: "method",
      level: "Intermédiaire",
      title: "Partie TCEC · Mettre le fou b4 à l’épreuve",
      category: "Parties ordinateurs · TCEC 18 · Développement et structure",
      program: "Stockfish · comparer et vérifier",
      author: "SupaChess Académie",
      book: "Partie TCEC S18 Superfinal · Stockfish contre LCZero · PGN CC BY-SA 3.0",
      reference: "Partie TCEC 6.1 · 20 juin 2020 · Stockfish (Blancs) gagne 1-0 · explications SupaChess",
      sourceUrl: "https://github.com/TCEC-Chess/tcecgames",
      sourceLabel: "Source du PGN et licence TCEC",
      setup: ["e4", "e6", "d4", "d5", "Nc3", "Bb4", "e5", "c5"],
      color: "w",
      question: "Après 4…c5, que faut-il calculer avant de jouer a3 ?",
      choices: [
        { text: "Le fou peut échanger en c3 avec échec; après bxc3, comparer structure de pions et paire de fous", correct: true },
        { text: "Le fou b4 ne peut pas être échangé et sera gagné immédiatement", correct: false },
        { text: "a3 donne mat en un coup grâce au pion e5", correct: false },
      ],
      principle: "Dans cette partie TCEC, Stockfish a joué a3, mais le fou pouvait prendre le cavalier c3 avec échec. Après bxc3, les Blancs ont la paire de fous contre des pions doublés en c3.",
      transfer: "Quand tu attaques un fou, calcule ses prises avec échec avant de décider si l’échange améliore ta structure.",
      hints: ["Le fou b4 peut capturer le cavalier c3.", "Après Bxc3+, le pion b2 peut reprendre en c3."],
      pitfall: "Ne considère pas un coup qui attaque une pièce comme un gain forcé; vérifie les captures et les échecs intermédiaires.",
      sequence: [
        { side: "user", uci: "a2a3", explanation: "a3 questionne le fou b4; les Noirs peuvent toutefois choisir l’échange Bxc3+." },
        { side: "book", uci: "b4c3", explanation: "Le fou prend le cavalier avec échec sur la diagonale vers le roi e1." },
        { side: "user", uci: "b2c3", explanation: "Le pion reprend en c3, créant une structure modifiée mais conservant la paire de fous." },
        { side: "book", uci: "d8c7", explanation: "La dame se développe en c7 et met une pression sur le centre blanc." },
      ],
    },
    {
      id: "tcec18-stockfish-anticipate-f5",
      kind: "method",
      level: "Avancé",
      title: "Partie TCEC · Anticiper …f5 contre la dame",
      category: "Parties ordinateurs · TCEC 18 · Réponse adverse et tempo",
      program: "Stockfish · comparer et vérifier",
      author: "SupaChess Académie",
      book: "Partie TCEC S18 Superfinal · Stockfish contre LCZero · PGN CC BY-SA 3.0",
      reference: "Partie TCEC 6.1 · 20 juin 2020 · ligne jouée 7.Dg4 f5 8.Dg3 Cc6",
      sourceUrl: "https://github.com/TCEC-Chess/tcecgames",
      sourceLabel: "Source du PGN et licence TCEC",
      setup: ["e4", "e6", "d4", "d5", "Nc3", "Bb4", "e5", "c5", "a3", "Bxc3+", "bxc3", "Qc7"],
      color: "w",
      question: "Après 7.Dg4, quelle réponse réelle des Noirs faut-il anticiper ?",
      choices: [
        { text: "…f5 attaque la dame g4 et gagne un tempo; il faut déjà calculer sa retraite", correct: true },
        { text: "…f5 attaque directement le roi blanc et donne mat", correct: false },
        { text: "Les Noirs peuvent ignorer la dame car elle est protégée par le roi blanc", correct: false },
      ],
      principle: "Dans la partie, …f5 attaque la dame en g4 depuis f5. Stockfish a ensuite reculé en g3, puis développé le cavalier c6.",
      transfer: "Avant d’avancer une pièce vers le camp adverse, vérifie les coups avec tempo que cette pièce peut subir.",
      hints: ["Le pion noir f7 avance en f5 et attaque les cases g4 et e4.", "La partie poursuit par Dg3 puis …Cc6."],
      pitfall: "Ne calcule pas seulement ton attaque; après chaque coup, cherche les menaces adverses qui gagnent un tempo.",
      sequence: [
        { side: "user", uci: "d1g4", explanation: "Dg4 met une pression sur le flanc roi; la dame est exposée à une poussée de pion avec tempo." },
        { side: "book", uci: "f7f5", explanation: "…f5 attaque la dame g4, qui doit répondre à la menace." },
        { side: "user", uci: "g4g3", explanation: "La dame se replie en g3 et garde la pression sur la colonne g." },
        { side: "book", uci: "b8c6", explanation: "Le cavalier se développe vers le centre pendant que la position reste tendue." },
        { side: "user", uci: "g1f3", explanation: "Le cavalier se développe; après …cxd4, les Blancs devront décider comment reprendre au centre." },
        { side: "book", uci: "c5d4", explanation: "Le pion c5 prend en d4 et ouvre le centre." },
        { side: "user", uci: "c3d4", explanation: "Le pion reprend en d4 et rétablit un pion central." },
      ],
    },
    {
      id: "tcec18-stockfish-rook-sacrifice",
      kind: "method",
      level: "Expert",
      title: "Partie TCEC · Calculer le sacrifice de tour",
      category: "Parties ordinateurs · TCEC 18 · Échecs forcing et calcul",
      program: "Stockfish · comparer et vérifier",
      author: "SupaChess Académie",
      book: "Partie TCEC S18 Superfinal · Stockfish contre LCZero · PGN CC BY-SA 3.0",
      reference: "Partie TCEC 6.1 · position après 40…Ce3 · Stockfish 202006170741, pas Stockfish 19",
      sourceUrl: "https://github.com/TCEC-Chess/tcecgames",
      sourceLabel: "Source du PGN et licence TCEC",
      fen: "q3r2k/1R4p1/2n1p2p/3pP2P/5PP1/p1P1n1B1/R7/1Q4K1 w - - 1 41",
      color: "w",
      question: "Après 40…Ce3, comment évaluer 41.Txg7 ?",
      choices: [
        { text: "Calculer la prise Kxg7 puis la suite d’échecs avant de juger le sacrifice", correct: true },
        { text: "Jouer Txg7 parce qu’une prise de pion gagne automatiquement la partie", correct: false },
        { text: "Rejeter Txg7 sans examiner les échecs disponibles", correct: false },
      ],
      principle: "Dans cette partie, Stockfish a donné sa tour contre le pion g7; après Kxg7, il a enchaîné les échecs Dg6+, Dxh6+ et Dg7+. Le thème pédagogique est de calculer toute la séquence avant d’évaluer le sacrifice.",
      transfer: "Quand tu envisages un sacrifice, calcule la reprise adverse et poursuis les échecs, prises et menaces jusqu’à une position où tu peux évaluer le résultat.",
      hints: ["La tour blanche peut prendre le pion g7.", "Après …Kxg7, cherche les échecs de la dame blanche."],
      pitfall: "Ne copie pas le sacrifice historique sans recalculer: l’analyse dépend de la position, du moteur et de sa recherche.",
      sequence: [
        { side: "user", uci: "b7g7", explanation: "La tour prend le pion g7; la prise est un sacrifice candidat, pas une conclusion de gain." },
        { side: "book", uci: "h8g7", explanation: "Le roi reprend la tour; il faut poursuivre le calcul plutôt que s’arrêter au matériel sacrifié." },
        { side: "user", uci: "b1g6", explanation: "Dg6+ force une réponse du roi et ouvre une suite d’échecs." },
        { side: "book", uci: "g7f8", explanation: "Le roi se déplace en f8 pour répondre à l’échec." },
        { side: "user", uci: "g6h6", explanation: "Dxh6+ poursuit l’attaque avec échec." },
        { side: "book", uci: "f8e7", explanation: "Le roi quitte l’échec et reste exposé aux pièces blanches." },
        { side: "user", uci: "h6g7", explanation: "Dg7+ continue la séquence forcing." },
        { side: "book", uci: "e7d8", explanation: "Le roi se replie vers d8." },
        { side: "user", uci: "g3h4", explanation: "Fh4+ ajoute une pièce à l’attaque et oblige le roi à bouger de nouveau." },
        { side: "book", uci: "d8c8", explanation: "Le roi va en c8; la ligne continue dans la partie historique." },
      ],
    },
  );


  LESSONS.push(
    {
      id: "capablanca-development-tempo",
      kind: "method",
      level: "Débutant",
      title: "Développer le cavalier avec tempo",
      category: "Ouverture · Développement et attaque",
      program: "Capablanca · fondamentaux et principes",
      author: "J. R. Capablanca",
      book: "Les principes fondamentaux des échecs",
      url: "https://archive.org/download/cu31924014756724/cu31924014756724.pdf",
      reference: "Première partie, chapitre I, §6, exemple 17, pp. 25–27",
      sourceUrl: "https://www.gutenberg.org/ebooks/33870",
      sourceLabel: "Texte intégral de l’ouvrage",
      setup: ["e4", "e5"],
      color: "w",
      question: "Quel coup développe une pièce tout en attaquant le pion e5 ?",
      choices: [
        { text: "Cf3 : développer le cavalier et créer une menace sur e5", correct: true },
        { text: "Dh5 : sortir la dame avant les pièces mineures", correct: false },
        { text: "a3 : jouer un pion d’aile sans développer", correct: false },
      ],
      principle: "Un bon coup d’ouverture peut servir deux buts : développer une pièce et créer une pression utile.",
      transfer: "Avant un coup d’ouverture, vérifie s’il développe une pièce, contrôle le centre ou crée une menace concrète sans retarder la sécurité du roi.",
      pitfall: "Évite de sortir la dame ou de pousser un pion d’aile avant de développer, sauf raison tactique concrète.",
      hints: ["Le cavalier du roi peut sortir avec une attaque sur e5.", "Le coup illustré par Capablanca est Cf3."],
      sequence: [
        { side: "user", uci: "g1f3", explanation: "Le cavalier se développe et attaque le pion e5." },
        { side: "book", uci: "b8c6", explanation: "Le cavalier noir se développe en défendant e5." },
        { side: "user", uci: "b1c3", explanation: "Le second cavalier rejoint le jeu et renforce le contrôle central." },
        { side: "book", uci: "g8f6", explanation: "Les Noirs développent à leur tour leur cavalier." },
        { side: "user", uci: "f1b5", explanation: "Le fou se développe en créant une pression sur le cavalier c6." },
      ],
    },
    {
      id: "capablanca-control-centre",
      kind: "method",
      level: "Débutant",
      title: "Contester le centre au bon moment",
      category: "Ouverture · Contrôle du centre",
      program: "Capablanca · fondamentaux et principes",
      author: "J. R. Capablanca",
      book: "Les principes fondamentaux des échecs",
      url: "https://archive.org/download/cu31924014756724/cu31924014756724.pdf",
      reference: "Première partie, chapitre I, §7, exemple 18, pp. 28–30",
      sourceUrl: "https://www.gutenberg.org/ebooks/33870",
      sourceLabel: "Texte intégral de l’ouvrage",
      setup: ["e4", "e5", "Nf3", "d6"],
      color: "w",
      question: "Les Noirs ont joué …d6. Quel coup prend immédiatement de l’espace au centre ?",
      choices: [
        { text: "d4 : contester le centre et ouvrir des lignes", correct: true },
        { text: "h3 : attendre sans développer ni contester le centre", correct: false },
        { text: "a3 : déplacer un pion d’aile sans pression centrale", correct: false },
      ],
      principle: "Une avance centrale peut gagner de l’espace et faciliter le développement, mais il faut calculer la réponse adverse.",
      transfer: "Quand l’adversaire adopte une posture passive, cherche si une poussée centrale est sûre; vérifie les prises, les clouages et les pièces qui restent derrière.",
      pitfall: "Ne pousse pas au centre sans calculer les prises et les pièces qui pourraient rester en prise.",
      hints: ["Le coup central attaque e5 et ouvre une ligne pour les pièces.", "Dans l’exemple du livre, les Blancs jouent d4."],
      sequence: [
        { side: "user", uci: "d2d4", explanation: "Le pion d conteste le centre et soutient la présence blanche en e4." },
        { side: "book", uci: "b8d7", explanation: "Cette réponse développe le cavalier, mais la case d7 gêne le fou c8." },
        { side: "user", uci: "f1c4", explanation: "Le fou se développe sur une diagonale active." },
      ],
    },
    {
      id: "capablanca-unblock-bishop",
      kind: "method",
      level: "Intermédiaire",
      title: "Développer sans enfermer son fou",
      category: "Ouverture · Développement et coordination",
      program: "Capablanca · fondamentaux et principes",
      author: "J. R. Capablanca",
      book: "Les principes fondamentaux des échecs",
      url: "https://archive.org/download/cu31924014756724/cu31924014756724.pdf",
      reference: "Première partie, chapitre I, §7, exemple 18, pp. 29–30",
      sourceUrl: "https://www.gutenberg.org/ebooks/33870",
      sourceLabel: "Texte intégral de l’ouvrage",
      setup: ["e4", "e5", "Nf3", "d6", "d4"],
      color: "b",
      question: "Comment développer le cavalier sans bloquer inutilement le fou c8 ?",
      choices: [
        { text: "Cf6 : développer vers une case active", correct: true },
        { text: "Cd7 : placer le cavalier devant le fou c8", correct: false },
        { text: "h6 : pousser un pion d’aile avant de sortir une pièce", correct: false },
      ],
      principle: "Un coup de développement doit aider les pièces à coopérer; une case apparemment solide peut gêner une autre pièce.",
      transfer: "Avant de choisir une case pour un cavalier, regarde les diagonales et colonnes qu’il bloque, puis compare avec les cases actives disponibles.",
      pitfall: "Évite de placer une pièce devant une diagonale utile sans avoir vérifié le coût pour le fou.",
      hints: ["Le cavalier g8 peut sortir en attaquant e4.", "Le livre critique Cd7 parce qu’il gêne le fou c8."],
      sequence: [
        { side: "user", uci: "g8f6", explanation: "Le cavalier se développe et met une pression sur e4." },
        { side: "book", uci: "b1c3", explanation: "Les Blancs développent le second cavalier et défendent e4." },
        { side: "user", uci: "f8e7", explanation: "Le fou se développe sans être gêné par le cavalier d7." },
      ],
    }
  );


  LESSONS.push(
    {
      id: "capablanca-simple-queen-mate",
      kind: "method",
      level: "Débutant",
      title: "Finir avec le roi et la dame",
      category: "Finale · Mat élémentaire",
      program: "Capablanca · fondamentaux et principes",
      author: "J. R. Capablanca",
      book: "Les principes fondamentaux des échecs",
      url: "https://archive.org/download/cu31924014756724/cu31924014756724.pdf",
      reference: "Première partie, chapitre I, §1 « Some Simple Mates », p. 3 · position originale SupaChess",
      sourceUrl: "https://www.gutenberg.org/ebooks/33870",
      sourceLabel: "Texte intégral de l’ouvrage",
      fen: "7k/8/5KQ1/8/8/8/8/8 w - - 0 1",
      color: "w",
      question: "Quel coup donne immédiatement échec et mat ?",
      choices: [
        { text: "Dg7 mat : la dame est protégée par le roi", correct: true },
        { text: "Dh6 : donner un échec sans fermer les cases de fuite", correct: false },
        { text: "Reculer le roi blanc", correct: false },
      ],
      principle: "Pour mater, fais coopérer les pièces : la dame donne l’échec, tandis que le roi contrôle la case où elle se place.",
      transfer: "Avant chaque mat, vérifie les cases de fuite, les prises possibles et la protection de la pièce qui donne l’échec.",
      pitfall: "Ne donne pas un échec seulement parce qu’il est disponible : vérifie si le roi peut fuir ou prendre la pièce.",
      hints: ["Cherche un coup de dame qui attaque le roi h8 et contrôle aussi h7 et g8.", "La case g7 est protégée par le roi blanc f6."],
      sequence: [
        { side: "user", uci: "g6g7", explanation: "La dame attaque le roi h8 et contrôle les cases de fuite; le roi blanc protège la dame en g7." },
      ],
    },
    {
      id: "capablanca-promote-with-check",
      kind: "method",
      level: "Débutant",
      title: "Promouvoir avec tempo",
      category: "Finale · Promotion du pion",
      program: "Capablanca · fondamentaux et principes",
      author: "J. R. Capablanca",
      book: "Les principes fondamentaux des échecs",
      url: "https://archive.org/download/cu31924014756724/cu31924014756724.pdf",
      reference: "Première partie, chapitre I, §2 « Pawn Promotion », pp. 9–12 · position originale SupaChess",
      sourceUrl: "https://www.gutenberg.org/ebooks/33870",
      sourceLabel: "Texte intégral de l’ouvrage",
      fen: "7k/P7/8/8/8/8/8/K7 w - - 0 1",
      color: "w",
      question: "Quel choix transforme le pion tout en donnant échec ?",
      choices: [
        { text: "a8=D : promotion en dame avec échec", correct: true },
        { text: "a8=C : promouvoir en cavalier sans nécessité", correct: false },
        { text: "Avancer le roi loin du pion", correct: false },
      ],
      principle: "À la promotion, choisis la pièce qui répond au besoin concret de la position; ici, la dame gagne un tempo en donnant échec.",
      transfer: "Après une promotion, recalcule immédiatement les échecs, les prises et les menaces de l’adversaire.",
      pitfall: "Ne promeus pas automatiquement en dame sans vérifier les échecs, les pat et les réponses immédiates.",
      hints: ["La case a8 est libre et le pion peut y avancer.", "La nouvelle dame attaque le roi noir sur la huitième rangée."],
      sequence: [
        { side: "user", uci: "a7a8q", explanation: "La dame apparaît en a8 et donne échec au roi h8 sur la rangée." },
      ],
    },
    {
      id: "capablanca-castle-after-development",
      kind: "method",
      level: "Intermédiaire",
      title: "Mettre le roi à l’abri avant l’attaque",
      category: "Ouverture · Roque et développement",
      program: "Capablanca · fondamentaux et principes",
      author: "J. R. Capablanca",
      book: "Les principes fondamentaux des échecs",
      url: "https://archive.org/download/cu31924014756724/cu31924014756724.pdf",
      reference: "Première partie, chapitre I, §6, exemple 17, pp. 25–27 · application originale",
      sourceUrl: "https://www.gutenberg.org/ebooks/33870",
      sourceLabel: "Texte intégral de l’ouvrage",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6"],
      color: "w",
      question: "Les cavaliers sont sortis et le fou vise f7. Quel coup sécurise le roi et active la tour ?",
      choices: [
        { text: "Roquer côté roi", correct: true },
        { text: "Sortir la dame avant de mettre le roi à l’abri", correct: false },
        { text: "Jouer un pion de l’aile sans urgence", correct: false },
      ],
      principle: "Le roque remplit deux fonctions utiles : il met le roi à l’abri et relie une tour au jeu.",
      transfer: "Avant de lancer une attaque, vérifie la sécurité de ton roi, ton développement et les cases que le roque laissera libres.",
      pitfall: "N’ouvre pas une attaque ambitieuse en laissant ton roi au centre sans avoir vérifié les coups forcing adverses.",
      hints: ["Le roi et la tour n’ont pas bougé, et les cases entre eux sont libres.", "Le roque est le coup qui active aussi la tour h1."],
      sequence: [
        { side: "user", uci: "e1g1", explanation: "Le roi se met à l’abri et la tour h1 rejoint le centre en f1." },
        { side: "book", uci: "f8c5", explanation: "Les Noirs développent leur fou sur une diagonale active." },
        { side: "user", uci: "d2d3", explanation: "Le pion soutient e4 et ouvre une diagonale au fou c1." },
      ],
    },
    {
      id: "capablanca-attack-with-support",
      kind: "method",
      level: "Avancé",
      title: "Vérifier que l’attaque est soutenue",
      category: "Milieu de jeu · Attaque du roi",
      program: "Capablanca · fondamentaux et principes",
      author: "J. R. Capablanca",
      book: "Les principes fondamentaux des échecs",
      url: "https://archive.org/download/cu31924014756724/cu31924014756724.pdf",
      reference: "Première partie, chapitre IV, §21 « Direct Attacks en masse », pp. 78–82 · motif original SupaChess",
      sourceUrl: "https://www.gutenberg.org/ebooks/33870",
      sourceLabel: "Texte intégral de l’ouvrage",
      setup: ["e4", "e5", "Qh5", "Nc6", "Bc4", "Nf6"],
      color: "w",
      question: "La dame et le fou visent f7. Quel coup conclut par un mat vérifié ?",
      choices: [
        { text: "Dxf7 mat : le fou c4 protège la dame", correct: true },
        { text: "Retirer le fou c4 de la diagonale", correct: false },
        { text: "Déplacer la dame sans créer de menace", correct: false },
      ],
      principle: "Une attaque devient concrète quand les pièces se soutiennent et que les cases de fuite du roi sont contrôlées.",
      transfer: "Avant un sacrifice ou une entrée en attaque, calcule les défenses du roi, les prises possibles et la contribution de chaque pièce.",
      pitfall: "Ne lance pas une attaque spectaculaire si une pièce essentielle n’est pas prête à rejoindre l’action.",
      hints: ["La dame peut prendre le pion f7 avec échec.", "Vérifie que le fou c4 protège la dame sur f7 et que le roi n’a aucune case de fuite."],
      sequence: [
        { side: "user", uci: "h5f7", explanation: "La dame prend le pion f7; le fou c4 la protège et les cases de fuite du roi sont couvertes." },
      ],
    }
  );


  LESSONS.push(
    {
      id: "lasker-mobilize-knight",
      kind: "method",
      level: "Débutant",
      title: "Mobiliser une pièce avec tempo",
      category: "Ouverture · Mobilisation",
      program: "Lasker · mobilisation et principes",
      author: "Emanuel Lasker",
      book: "Common Sense in Chess",
      url: "https://archive.org/download/commonsenseinche00laskrich/commonsenseinche00laskrich.pdf",
      reference: "Conférences d’ouverture · mobilisation et développement · exercice original SupaChess",
      sourceUrl: "https://openlibrary.org/works/OL3782506W/Common_sense_in_chess",
      sourceLabel: "Notice bibliographique et accès au livre",
      setup: ["e4", "e5"],
      color: "w",
      question: "Quel coup développe une pièce tout en attaquant le pion e5 ?",
      choices: [
        { text: "Cf3 : sortir le cavalier en créant une menace", correct: true },
        { text: "Dh5 : exposer la dame avant de mobiliser les pièces", correct: false },
        { text: "a3 : jouer un pion d’aile sans nécessité", correct: false },
      ],
      principle: "Au début de la partie, mobilise tes pièces et donne-leur des cases actives avant de lancer une attaque lointaine.",
      transfer: "Pour chaque coup d’ouverture, vérifie le développement, le contrôle central, la sécurité du roi et la menace adverse.",
      pitfall: "Évite de promener la dame ou de multiplier les coups de pion pendant que tes pièces restent sur leur case de départ.",
      hints: ["Le cavalier g1 peut sortir en attaquant e5.", "Le coup d’ouverture est Cf3."],
      sequence: [
        { side: "user", uci: "g1f3", explanation: "Le cavalier se développe et attaque le pion e5." },
        { side: "book", uci: "b8c6", explanation: "Les Noirs développent le cavalier en défendant e5." },
        { side: "user", uci: "f1c4", explanation: "Le fou se développe et regarde la case f7." },
      ],
    },
    {
      id: "lasker-defend-while-develop",
      kind: "method",
      level: "Débutant",
      title: "Défendre sans retarder le développement",
      category: "Ouverture · Défense active",
      program: "Lasker · mobilisation et principes",
      author: "Emanuel Lasker",
      book: "Common Sense in Chess",
      url: "https://archive.org/download/commonsenseinche00laskrich/commonsenseinche00laskrich.pdf",
      reference: "Conférences d’ouverture · développement et défense du centre · exercice original SupaChess",
      sourceUrl: "https://openlibrary.org/works/OL3782506W/Common_sense_in_chess",
      sourceLabel: "Notice bibliographique et accès au livre",
      setup: ["e4", "e5", "Nf3"],
      color: "b",
      question: "Quel coup défend e5 tout en développant une pièce ?",
      choices: [
        { text: "Cc6 : développer le cavalier et protéger e5", correct: true },
        { text: "h6 : avancer un pion d’aile sans développer", correct: false },
        { text: "Dg5 : sortir tôt la dame sans résoudre le problème", correct: false },
      ],
      principle: "Une défense utile peut aussi développer une pièce et préparer les coups suivants.",
      transfer: "Quand une pièce ou un pion est attaqué, cherche une réponse qui pare la menace tout en améliorant une pièce.",
      pitfall: "N’emploie pas un coup défensif passif si une pièce peut défendre la cible en gagnant du temps.",
      hints: ["Le cavalier b8 peut se placer sur une case qui protège e5.", "Le coup est Cc6."],
      sequence: [
        { side: "user", uci: "b8c6", explanation: "Le cavalier se développe et défend le pion e5 attaqué par le cavalier f3." },
        { side: "book", uci: "f1c4", explanation: "Le fou blanc se développe sur une diagonale active." },
        { side: "user", uci: "g8f6", explanation: "Le second cavalier noir sort vers le centre et attaque e4." },
      ],
    },
    {
      id: "lasker-develop-before-repeat",
      kind: "method",
      level: "Intermédiaire",
      title: "Développer une nouvelle pièce",
      category: "Ouverture · Temps et développement",
      program: "Lasker · mobilisation et principes",
      author: "Emanuel Lasker",
      book: "Common Sense in Chess",
      url: "https://archive.org/download/commonsenseinche00laskrich/commonsenseinche00laskrich.pdf",
      reference: "Conférences d’ouverture · mobilisation des pièces · exercice original SupaChess",
      sourceUrl: "https://openlibrary.org/works/OL3782506W/Common_sense_in_chess",
      sourceLabel: "Notice bibliographique et accès au livre",
      setup: ["e4", "e5", "Nf3", "Nc6"],
      color: "w",
      question: "Quel coup mobilise le second cavalier et renforce le contrôle du centre ?",
      choices: [
        { text: "Cc3 : développer une nouvelle pièce vers le centre", correct: true },
        { text: "Cxe5 : prendre sans vérifier les reprises et les menaces", correct: false },
        { text: "h4 : pousser un pion d’aile avant la mobilisation", correct: false },
      ],
      principle: "Tant qu’aucune raison tactique ne l’exige, préfère mobiliser une nouvelle pièce plutôt que déplacer plusieurs fois la même.",
      transfer: "Compte tes pièces développées et demande-toi si un coup améliore une nouvelle pièce ou résout une menace urgente.",
      pitfall: "Ne répète pas les déplacements d’une pièce déjà active sans gain concret ou nécessité calculée.",
      hints: ["Le cavalier b1 peut sortir et soutenir d5 et e4.", "Le coup est Cc3."],
      sequence: [
        { side: "user", uci: "b1c3", explanation: "Le second cavalier se développe et renforce les cases centrales." },
        { side: "book", uci: "g8f6", explanation: "Les Noirs développent leur autre cavalier." },
        { side: "user", uci: "f1c4", explanation: "Le fou se développe et exerce une pression sur f7." },
      ],
    },
    {
      id: "lasker-attack-after-mobilization",
      kind: "method",
      level: "Avancé",
      title: "Lancer l’attaque après la mobilisation",
      category: "Ouverture · Sécurité du roi",
      program: "Lasker · mobilisation et principes",
      author: "Emanuel Lasker",
      book: "Common Sense in Chess",
      url: "https://archive.org/download/commonsenseinche00laskrich/commonsenseinche00laskrich.pdf",
      reference: "Conférences d’ouverture · mobilisation avant l’attaque · exercice original SupaChess",
      sourceUrl: "https://openlibrary.org/works/OL3782506W/Common_sense_in_chess",
      sourceLabel: "Notice bibliographique et accès au livre",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6"],
      color: "w",
      question: "Les deux camps ont développé des cavaliers et un fou. Quel coup termine la mobilisation du roi blanc ?",
      choices: [
        { text: "O-O : sécuriser le roi et activer la tour", correct: true },
        { text: "Dh5 : lancer une attaque avant de mettre le roi à l’abri", correct: false },
        { text: "a3 : perdre un temps sans répondre à une nécessité", correct: false },
      ],
      principle: "La mobilisation ne consiste pas seulement à sortir les pièces : elle comprend aussi la sécurité du roi et la mise en jeu des tours.",
      transfer: "Avant une attaque, vérifie si ton roi est en sécurité, si tes pièces se soutiennent et si tes tours peuvent participer.",
      pitfall: "Ne commence pas une attaque à outrance tant que tes pièces ne sont pas prêtes et que ton roi reste exposé.",
      hints: ["Le roi et la tour n’ont pas bougé et le chemin est libre.", "Le roque active aussi la tour h1."],
      sequence: [
        { side: "user", uci: "e1g1", explanation: "Le roi se met à l’abri et la tour rejoint le centre." },
        { side: "book", uci: "f8c5", explanation: "Les Noirs développent le fou sur une diagonale active." },
        { side: "user", uci: "d2d3", explanation: "Le pion soutient e4 et ouvre la diagonale du fou c1." },
      ],
    },
    {
      id: "edward-lasker-simple-calculation",
      kind: "method",
      level: "Débutant",
      title: "Calculer la reprise avant de prendre",
      category: "Calcul · Prise et reprise",
      program: "Edward Lasker · calcul et stratégie",
      author: "Edward Lasker",
      book: "Chess Strategy",
      url: "https://www.gutenberg.org/ebooks/5614",
      reference: "Part I, chapter II, Simple Calculation · exercice original SupaChess",
      sourceUrl: "https://www.gutenberg.org/files/5614/5614-h/5614-h.htm",
      sourceLabel: "Texte intégral gratuit · Project Gutenberg",
      setup: ["e4", "e5", "Nf3", "Nc6"],
      color: "w",
      question: "Avant de prendre le pion e5, quelle vérification de calcul est essentielle ?",
      choices: [
        { text: "Calculer la reprise possible et l’état de mes pièces après l’échange", correct: true },
        { text: "Prendre tout pion attaqué sans regarder la réponse", correct: false },
        { text: "Jouer un échec même s’il laisse une pièce en prise", correct: false },
      ],
      principle: "Une prise ne s’évalue pas seule : calcule la reprise adverse, puis vérifie les menaces et la sécurité de tes pièces.",
      transfer: "Pour chaque capture candidate, annonce la réponse adverse la plus forte et la position après l’échange avant de décider.",
      pitfall: "Ne confonds pas une pièce qui attaque un pion avec un pion qu’on peut gagner sans contrepartie.",
      hints: ["Le cavalier f3 peut prendre e5, mais qui reprendrait ?", "Développe plutôt le cavalier b1 vers une case active."],
      sequence: [
        { side: "user", uci: "b1c3", explanation: "Le cavalier se développe, soutient le centre et évite une capture dont la reprise coûterait une pièce." },
        { side: "book", uci: "g8f6", explanation: "Les Noirs développent à leur tour et attaquent le pion e4." },
        { side: "user", uci: "f1b5", explanation: "Le fou se développe et met une pression sur le cavalier c6, sans précipiter une prise." },
      ],
    },
    {
      id: "edward-lasker-mobility",
      kind: "method",
      level: "Intermédiaire",
      title: "Donner des cases utiles à ses pièces",
      category: "Stratégie · Mobilité",
      program: "Edward Lasker · calcul et stratégie",
      author: "Edward Lasker",
      book: "Chess Strategy",
      url: "https://www.gutenberg.org/ebooks/5614",
      reference: "Part I, chapter III, General Principles · Mobility · exercice original SupaChess",
      sourceUrl: "https://www.gutenberg.org/files/5614/5614-h/5614-h.htm",
      sourceLabel: "Texte intégral gratuit · Project Gutenberg",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "d3", "d6"],
      color: "w",
      question: "Quel plan développe une pièce tout en augmentant son influence sur le centre ?",
      choices: [
        { text: "Sortir le cavalier b1 vers c3, puis continuer la mobilisation", correct: true },
        { text: "Rejouer immédiatement le fou c4 sans menace précise", correct: false },
        { text: "Lancer un pion de bord sans regarder les cases libérées", correct: false },
      ],
      principle: "La mobilité vient des cases accessibles et de la coordination : une pièce active peut contribuer à plusieurs tâches.",
      transfer: "Compare les cases atteignables par chaque pièce candidate, puis choisis une amélioration qui aide le centre ou répond à une menace.",
      pitfall: "Ne juge pas une pièce seulement par sa valeur théorique : une pièce enfermée ou sans cases utiles participe peu.",
      hints: ["Cherche une pièce encore sur sa case initiale.", "Le cavalier peut se développer en contrôlant d4 et e5."],
      sequence: [
        { side: "user", uci: "b1c3", explanation: "Le cavalier gagne des cases d’action et renforce le contrôle des cases centrales." },
        { side: "book", uci: "g8f6", explanation: "Les Noirs développent un cavalier vers le centre." },
        { side: "user", uci: "c1e3", explanation: "Le fou sort sur une diagonale utile et participe à la lutte centrale." },
      ],
    },
    {
      id: "edward-lasker-pawn-skeleton",
      kind: "method",
      level: "Avancé",
      title: "Lire la structure avant la rupture centrale",
      category: "Stratégie · Structure de pions",
      program: "Edward Lasker · calcul et stratégie",
      author: "Edward Lasker",
      book: "Chess Strategy",
      url: "https://www.gutenberg.org/ebooks/5614",
      reference: "Part I, chapter IV, The Opening · Pawn Skeleton and the Centre · exercice original SupaChess",
      sourceUrl: "https://www.gutenberg.org/files/5614/5614-h/5614-h.htm",
      sourceLabel: "Texte intégral gratuit · Project Gutenberg",
      setup: ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Nf3", "Be7", "Bg5", "O-O", "e3", "h6", "Bh4", "b6"],
      color: "w",
      question: "Avant une rupture au centre, que faut-il comparer ?",
      choices: [
        { text: "Les recaptures possibles, les lignes qui s’ouvrent et l’activité des pièces", correct: true },
        { text: "Le nombre de pions avancés, sans tenir compte des pièces", correct: false },
        { text: "La possibilité d’échanger tout de suite, quel que soit le résultat", correct: false },
      ],
      principle: "La structure de pions doit être lue avec les pièces : une rupture peut ouvrir des lignes, créer des cases faibles ou libérer une pièce.",
      transfer: "Avant de pousser ou d’échanger au centre, calcule les reprises et demande-toi quelles pièces profiteront des lignes ouvertes.",
      pitfall: "N’échange pas automatiquement les pions centraux : vérifie quelle structure et quelles colonnes chaque camp obtiendra.",
      hints: ["Observe les pions d4 et c4 ainsi que les pions noirs d5 et e6.", "Termine la mobilisation avant de transformer la structure."],
      sequence: [
        { side: "user", uci: "f1e2", explanation: "Le fou se développe sans rompre prématurément la tension centrale." },
        { side: "book", uci: "c8b7", explanation: "Le fou noir rejoint une diagonale dirigée vers le centre." },
        { side: "user", uci: "e1g1", explanation: "Le roque sécurise le roi et met la tour en jeu avant les échanges centraux." },
        { side: "book", uci: "c7c5", explanation: "Les Noirs choisissent une rupture centrale; il faut maintenant recalculer les captures et les lignes ouvertes." },
      ],
    },
  );

  // Explicit progressive method: calculate the opponent's strongest practical reply at every branch.
  LESSONS.push(
    {
      id: "calculation-reflex-checklist",
      kind: "method",
      level: "Débutant",
      title: "Le réflexe de calcul · vérifier avant de jouer",
      category: "Calcul · meilleure réponse adverse",
      program: "Calcul · meilleure réponse adverse",
      author: "SupaChess Académie",
      book: "Méthode originale de réflexion",
      reference: "Leçon 1 · routine avant chaque coup",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6"],
      color: "w",
      question: "Avant de choisir un candidat comme Cg5, quelle vérification est indispensable ?",
      choices: [
        { text: "Chercher la meilleure réponse adverse, puis vérifier échecs, captures, menaces, pièces sans défense et tactiques", correct: true },
        { text: "Supposer que l’adversaire répondra comme je le souhaite", correct: false },
        { text: "Ne calculer que ma menace et jouer immédiatement", correct: false },
      ],
      principle: "Commence par diagnostiquer la position : sécurité des rois, matériel, activité des pièces, structure de pions, cases faibles et déséquilibres. Les échecs, captures et menaces sont un contrôle tactique utile, pas une liste à réciter avant chaque coup. Pour un candidat critique, cherche la meilleure défense adverse et calcule ses conséquences.",
      transfer: "Note ce qui a changé, deux ou trois candidats issus des besoins concrets de la position, puis la meilleure défense contre chacun. Recommence le diagnostic après chaque réponse importante.",
      hints: [
        "Remplace la question « que va-t-il probablement jouer ? » par « quelle est sa réponse la plus forte ? ».",
        "Après la réponse adverse, énumère les échecs, les captures et les menaces avant de continuer.",
      ],
      pitfall: "Ne transforme pas les échecs, captures et menaces en recette universelle : un coup de plan calme peut être meilleur. Ne calcule pas non plus contre une défense complaisante.",
      sequence: [
        { side: "user", uci: "e1g1", explanation: "Le roque est le coup joué dans la ligne d’étude; le réflexe à entraîner reste de calculer la meilleure réponse noire après chaque candidat." },
        { side: "book", uci: "f8c5", explanation: "Les Noirs développent le fou. Vérifie ses menaces et les pièces qu’il vise avant de poursuivre." },
        { side: "user", uci: "d2d3", explanation: "Les Blancs consolident e4. Avant ce coup, ils vérifient aussi les prises et les échecs dont les Noirs pourraient disposer." },
      ],
    },
    {
      id: "calculation-reflex-counterstrike",
      kind: "method",
      level: "Intermédiaire",
      title: "Calculer la meilleure riposte · …d5!",
      category: "Calcul · meilleure réponse adverse",
      program: "Calcul · meilleure réponse adverse",
      author: "SupaChess Académie",
      book: "Méthode originale de réflexion",
      reference: "Leçon 2 · réponse forcing à une attaque",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5"],
      color: "b",
      question: "Les Blancs menacent f7 avec Cg5. Quelle réponse noire forcing faut-il calculer en premier ?",
      choices: [
        { text: "…d5!, contre-attaquer le fou et contester le centre", correct: true },
        { text: "…h6, sans vérifier la prise au centre", correct: false },
        { text: "…a6, en ignorant la menace sur f7", correct: false },
      ],
      principle: "…d5! répond à l’idée blanche par une contre-attaque centrale. Il faut ensuite calculer les prises sur d5, les échecs et les menaces sur les pièces exposées.",
      transfer: "Quand l’adversaire attaque, cherche une réponse forcing qui retourne une menace : échec, capture ou attaque d’une pièce. Vérifie chaque variante jusqu’à ce que les menaces immédiates soient résolues.",
      hints: [
        "Une poussée centrale peut attaquer le fou c4 tout en ouvrant des lignes.",
        "La réponse recherchée est …d5!; calcule ensuite la reprise exd5 et la suite …Ca5.",
      ],
      pitfall: "Ne te contente pas de défendre f7 automatiquement; compare les contre-attaques forcing et vérifie les conséquences concrètes.",
      sequence: [
        { side: "user", uci: "d7d5", explanation: "…d5! attaque le fou c4 et impose une décision centrale aux Blancs." },
        { side: "book", uci: "e4d5", explanation: "Les Blancs prennent le pion d5. Il faut maintenant recalculer les menaces, pas continuer la ligne imaginée avant cette prise." },
        { side: "user", uci: "c6a5", explanation: "…Ca5! attaque le fou c4 avec tempo et poursuit la pression." },
        { side: "book", uci: "c4b5", explanation: "Fb5+ donne échec; les Noirs doivent traiter cette menace avant de poursuivre leur plan." },
        { side: "user", uci: "c7c6", explanation: "…c6 interpose le pion sur la diagonale d’échec et attaque le fou b5." },
      ],
    },
    {
      id: "calculation-reflex-forcing-check",
      kind: "method",
      level: "Avancé",
      title: "Réévaluer après la riposte · Fb5+",
      category: "Calcul · meilleure réponse adverse",
      program: "Calcul · meilleure réponse adverse",
      author: "SupaChess Académie",
      book: "Méthode originale de réflexion",
      reference: "Leçon 3 · échec, interposition et pièce attaquée",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "d5", "exd5", "Na5"],
      color: "w",
      question: "Après …Ca5, le fou c4 est attaqué. Quel coup donne échec tout en créant une nouvelle question à l’adversaire ?",
      choices: [
        { text: "Fb5+", correct: true },
        { text: "h3, sans traiter l’attaque du fou", correct: false },
        { text: "Cxf7, sans calculer la prise du roi", correct: false },
      ],
      principle: "Fb5+ répond à l’attaque du fou par un échec. Les Noirs doivent traiter le roi en échec; après …c6, les Blancs doivent à nouveau vérifier l’attaque du pion sur le fou.",
      transfer: "Dans une variante, chaque réponse adverse change la position. Après un échec, identifie les réponses légales; après une interposition, vérifie quelles pièces sont attaquées et où elles peuvent aller.",
      hints: [
        "Priorise les échecs disponibles; le fou c4 peut se déplacer avec échec.",
        "Joue le fou en b5. Après …c6, vérifie que le pion attaque ce fou.",
      ],
      pitfall: "Un échec ne termine pas le calcul : examine toutes les réponses légales, puis les menaces créées par l’interposition.",
      sequence: [
        { side: "user", uci: "c4b5", explanation: "Fb5+ est un échec légal et force les Noirs à répondre au roi attaqué." },
        { side: "book", uci: "c7c6", explanation: "…c6 bloque l’échec et attaque le fou b5; les Blancs doivent repérer les deux effets du coup." },
        { side: "user", uci: "b5f1", explanation: "Ff1 met le fou à l’abri après que les Blancs ont vérifié les cases de retraite." },
      ],
    },
  );

  // Active recall drills put the learner on the opponent's turn to practice the reply itself.
  LESSONS.push(
    {
      id: "calculation-reflex-exercise-counterattack",
      kind: "anticipation",
      level: "Débutant",
      title: "Exercice · trouver …d5! face à Cg5",
      category: "Calcul · réponse forcing",
      program: "Calcul · meilleure réponse adverse",
      author: "SupaChess Académie",
      book: "Rappel actif original",
      reference: "Exercice 1 · échecs, captures et menaces",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5"],
      color: "b",
      question: "Les Blancs visent f7. Quel coup forcing noir faut-il calculer avant de défendre passivement ?",
      choices: [
        { text: "…d5!, contre-attaquer le fou et le centre", correct: true },
        { text: "…h6, sans analyser la prise en d5", correct: false },
        { text: "…a6, sans traiter la menace sur f7", correct: false },
      ],
      principle: "…d5! est la réponse forcing de cette ligne. Après exd5, les Noirs doivent réexaminer les prises et les menaces plutôt que suivre une variante par cœur.",
      transfer: "Cherche la réponse adverse la plus forte, puis calcule sa meilleure suite.",
      pitfall: "Ne joue pas un coup défensif sans vérifier d’abord les menaces sur f7 et la réponse centrale …d5.",
      hints: ["Le coup central peut attaquer directement le fou c4.", "Joue …d5! puis vérifie la prise exd5."],
      anticipatedMove: "d5",
      previousMove: "Ng5",
      sequence: [
        { side: "user", uci: "d7d5", explanation: "…d5! attaque le fou c4 et contre le plan blanc." },
        { side: "book", uci: "e4d5", explanation: "exd5 est la prise à calculer; elle modifie les menaces et exige une nouvelle évaluation." },
        { side: "user", uci: "c6a5", explanation: "…Ca5! attaque le fou c4 avec tempo." },
      ],
    },
    {
      id: "calculation-reflex-exercise-capture",
      kind: "anticipation",
      level: "Intermédiaire",
      title: "Exercice · répondre à …d5",
      category: "Calcul · meilleure réponse adverse",
      program: "Calcul · meilleure réponse adverse",
      author: "SupaChess Académie",
      book: "Rappel actif original",
      reference: "Exercice 2 · prise et contre-menace",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "d5"],
      color: "w",
      question: "Après …d5, quelle prise centrale faut-il calculer en premier ?",
      choices: [
        { text: "exd5, puis calculer …Ca5 et ses menaces sur le fou", correct: true },
        { text: "h3, sans traiter l’attaque du fou", correct: false },
        { text: "Cxf7, sans vérifier la réponse du roi", correct: false },
      ],
      principle: "exd5 est la prise de la ligne. La réponse …Ca5 vise le fou c4; il faut alors calculer un échec intermédiaire avant de décider où reculer.",
      transfer: "Après chaque capture, compte les pièces attaquées et cherche les coups forcing des deux camps.",
      pitfall: "Ne reprends pas automatiquement sans examiner la menace créée contre le fou et les possibilités d’échec intermédiaire.",
      hints: ["Le pion e4 peut prendre en d5.", "Après exd5, la réponse …Ca5 attaque le fou c4."],
      anticipatedMove: "exd5",
      previousMove: "d5",
      sequence: [
        { side: "user", uci: "e4d5", explanation: "exd5 reprend le pion central; vérifie immédiatement la suite noire." },
        { side: "book", uci: "c6a5", explanation: "…Ca5 attaque le fou c4 et crée une menace concrète." },
        { side: "user", uci: "c4b5", explanation: "Fb5+ répond par un échec forcing avant de traiter la retraite du fou." },
        { side: "book", uci: "c7c6", explanation: "…c6 interpose et attaque le fou b5." },
      ],
    },
    {
      id: "calculation-reflex-exercise-check",
      kind: "anticipation",
      level: "Avancé",
      title: "Exercice · traiter l’échec puis la pièce attaquée",
      category: "Calcul · échec intermédiaire",
      program: "Calcul · meilleure réponse adverse",
      author: "SupaChess Académie",
      book: "Rappel actif original",
      reference: "Exercice 3 · échec, interposition et retraite",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "d5", "exd5", "Na5"],
      color: "w",
      question: "Après …Ca5, quel coup force d’abord une réponse du roi et prépare le traitement du fou attaqué ?",
      choices: [
        { text: "Fb5+", correct: true },
        { text: "h3, en ignorant l’attaque du fou", correct: false },
        { text: "Cxf7, sans vérifier les prises possibles", correct: false },
      ],
      principle: "Fb5+ est un échec. Après …c6, le pion attaque le fou : il faut repérer cette nouvelle menace et choisir une retraite légale.",
      transfer: "Un échec intermédiaire ne clôt pas le calcul. Après la réponse forcée, réévalue les pièces attaquées et les menaces créées.",
      pitfall: "Ne suppose pas que l’échec résout tout : vérifie la réponse adverse, la pièce attaquée ensuite et les cases de retraite.",
      hints: ["Le fou peut donner échec depuis b5.", "Après …c6, la diagonale d’échec est bloquée et le fou b5 est attaqué."],
      anticipatedMove: "Bb5+",
      previousMove: "Na5",
      sequence: [
        { side: "user", uci: "c4b5", explanation: "Fb5+ donne échec et impose une réponse aux Noirs." },
        { side: "book", uci: "c7c6", explanation: "…c6 bloque l’échec et attaque le fou b5." },
        { side: "user", uci: "b5f1", explanation: "Ff1 met le fou à l’abri après vérification de la diagonale." },
      ],
    },
  );


  // Twenty-four original, playable studies inspired by public-domain Project Gutenberg chess manuals.
  // Only themes and bibliographic references are reused; lesson prose and exercises are SupaChess originals.
  const GUTENBERG_METHOD_PROGRAM = "Manuels classiques · principes et technique";
  const GUTENBERG_SOURCES = {
    capablanca: {
      author: "J. R. Capablanca",
      book: "Chess Fundamentals",
      url: "https://www.gutenberg.org/ebooks/33870",
      sourceUrl: "https://www.gutenberg.org/cache/epub/33870/pg33870-images.html",
      reference: "Thèmes de développement, centre et finales · position pédagogique originale SupaChess",
    },
    edward: {
      author: "Edward Lasker",
      book: "Chess Strategy",
      url: "https://www.gutenberg.org/ebooks/5614",
      sourceUrl: "https://www.gutenberg.org/cache/epub/5614/pg5614-images.html",
      reference: "Part I, chap. III · principes stratégiques · exercice original SupaChess",
    },
    staunton: {
      author: "Howard Staunton",
      book: "The Blue Book of Chess",
      url: "https://www.gutenberg.org/ebooks/16377",
      sourceUrl: "https://www.gutenberg.org/files/16377/old/16377-h/16377-h.htm",
      reference: "Chess Handbook, chap. I et VII · règles, observations et finales · exercice original SupaChess",
    },
  };
  const GUTENBERG_START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  function makeGutenbergLesson(item) {
    const source = GUTENBERG_SOURCES[item.source];
    return {
      id: "gutenberg-" + item.id,
      kind: "method",
      level: item.level,
      title: item.title,
      category: item.category,
      program: GUTENBERG_METHOD_PROGRAM,
      author: source.author,
      book: source.book,
      url: source.url,
      sourceUrl: source.sourceUrl,
      sourceLabel: "Project Gutenberg · ouvrage du domaine public aux États-Unis",
      reference: source.reference,
      fen: item.fen || GUTENBERG_START_FEN,
      color: "w",
      setup: item.setup || [],
      question: item.question,
      choices: [
        { text: item.correct, correct: true },
        { text: item.wrong[0], correct: false },
        { text: item.wrong[1], correct: false },
      ],
      principle: item.principle,
      transfer: item.transfer,
      pitfall: item.pitfall,
      hints: item.hints,
      sequence: item.line.map(([side, uci, explanation]) => ({ side, uci, explanation })),
    };
  }
  LESSONS.push(
    makeGutenbergLesson({
      id:"capablanca-centre-developper",source:"capablanca",level:"Débutant",title:"Développer avant de chercher une attaque",category:"Ouverture · centre et développement",setup:["e4","e5"],
      question:"Quel coup met une pièce en jeu tout en contrôlant des cases centrales ?",
      correct:"Développer le cavalier g1 en f3",wrong:["Avancer un pion de l’aile sans plan","Sortir la dame sans nécessité"],
      principle:"Le cavalier f3 contrôle d4 et e5 et ouvre la voie au roque. Un coup de développement prépare aussi les décisions suivantes.",
      transfer:"Au début de partie, privilégie les coups qui développent une pièce et contrôlent le centre; vérifie ensuite la réponse adverse.",
      pitfall:"Ne lance pas une attaque avec une seule pièce pendant que plusieurs pièces restent sur leur case de départ.",
      hints:["Le cavalier g1 peut rejoindre le centre avec tempo.","Compare les cases contrôlées après le développement."],
      line:[["user","g1f3","Le cavalier se développe et attaque le pion e5."],["book","b8c6","Le cavalier défend e5 et occupe une case centrale."],["user","d2d4","Le pion conteste le centre et ouvre des lignes."]],
    }),
    makeGutenbergLesson({
      id:"capablanca-queen-gambit-development",source:"capablanca",level:"Débutant",title:"Développer en soutenant le centre",category:"Ouverture · mobilisation",setup:["d4","d5","c4","e6"],
      question:"Quel coup développe une pièce et prépare la pression sur d5 ?",
      correct:"Développer le cavalier b1 en c3",wrong:["Pousser un pion de bord","Déplacer la dame sans menace"],
      principle:"Le cavalier c3 soutient le pion c4 et augmente la pression sur le centre noir.",
      transfer:"Relie chaque développement à une tâche concrète : soutenir un pion, contrôler une case ou créer une menace.",
      pitfall:"N’empile pas des poussées de pions si une pièce peut déjà renforcer le centre.",
      hints:["Le pion c4 vise d5.","Une pièce peut soutenir le centre sans déplacer un pion de plus."],
      line:[["user","b1c3","Le cavalier soutient c4 et conteste d5."],["book","g8f6","Les Noirs développent et attaquent e4."],["user","c1g5","Le fou se développe et met le cavalier f6 sous pression."]],
    }),
    makeGutenbergLesson({
      id:"capablanca-central-break",source:"capablanca",level:"Intermédiaire",title:"Ouvrir le centre au bon moment",category:"Plan · rupture centrale",setup:["e4","e5","Nf3","Nc6"],
      question:"Quel coup conteste immédiatement le centre après le développement des cavaliers ?",
      correct:"Jouer d4",wrong:["Déplacer encore le même cavalier sans raison","Pousser un pion de l’aile"],
      principle:"d4 ouvre le centre et met à l’épreuve le pion e5. Il faut calculer la reprise avant de conclure que la rupture est favorable.",
      transfer:"Avant une rupture, calcule les prises possibles et repère quelles lignes s’ouvrent pour les deux camps.",
      pitfall:"Ne pousse pas un pion central sans prévoir ce qui se passe après une capture.",
      hints:["Le pion d2 peut avancer de deux cases.","Après d4, demande-toi si le pion e5 peut prendre."],
      line:[["user","d2d4","La poussée centrale attaque e5."],["book","e5d4","Les Noirs capturent le pion d4."],["user","f3d4","Le cavalier reprend et reste au centre."]],
    }),
    makeGutenbergLesson({
      id:"capablanca-castle-first",source:"capablanca",level:"Intermédiaire",title:"Mettre le roi à l’abri avant l’ouverture",category:"Sécurité du roi · roque",setup:["e4","e5","Nf3","Nc6","Bc4","Bc5","d3","d6"],
      question:"Quel coup sécurise le roi et active une tour en un seul geste ?",
      correct:"Roquer côté roi",wrong:["Pousser le pion g devant le roi","Sortir la dame pour chercher un échec"],
      principle:"Le roque met le roi à l’abri et relie une tour au jeu; il facilite ensuite le développement du centre.",
      transfer:"Avant d’ouvrir des lignes, vérifie les droits au roque, les cases libres et les menaces contre ton roi.",
      pitfall:"Ne lance pas les pions devant ton roi si tu peux encore le mettre en sécurité.",
      hints:["Les cases f1 et g1 sont libres.","Le roi et la tour peuvent bouger ensemble légalement."],
      line:[["user","e1g1","Le roi se met à l’abri et la tour rejoint f1."],["book","g8f6","Les Noirs développent une pièce."],["user","b1c3","Le cavalier renforce le centre."]],
    }),
    makeGutenbergLesson({
      id:"capablanca-rook-file",source:"capablanca",level:"Avancé",title:"Placer la tour derrière le centre",category:"Stratégie · activité des tours",setup:["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7"],
      question:"Quel coup place une tour sur la colonne e et soutient le centre ?",
      correct:"Re1",wrong:["Déplacer le fou développé sans raison","Pousser le pion h avant d’évaluer le centre"],
      principle:"La tour rejoint e1 derrière le pion e4; elle aide à soutenir le centre et prépare les échanges sur la colonne.",
      transfer:"Quand une colonne s’ouvre ou peut s’ouvrir, cherche une tour qui pourra l’occuper sans abandonner une menace.",
      pitfall:"Ne place pas une tour sur une colonne en oubliant qu’un pion peut encore la bloquer.",
      hints:["Le roi a déjà roqué, donc la case e1 est libre.","Le pion e4 se trouve devant la tour."],
      line:[["user","f1e1","La tour soutient le pion e4 depuis la colonne e."],["book","b7b5","Les Noirs gagnent de l’espace et attaquent le fou."],["user","a4b3","Le fou se retire sur une diagonale active."]],
    }),
    makeGutenbergLesson({
      id:"capablanca-reassess-after-reply",source:"capablanca",level:"Avancé",title:"Recalculer après la poussée adverse",category:"Calcul · réponse centrale",setup:["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7","Re1","b5","Bb3","d6"],
      question:"Après la préparation noire, quel coup occupe le centre sans oublier les menaces ?",
      correct:"Préparer c3 puis d4",wrong:["Pousser h4 sans regarder le centre","Jouer le même fou une seconde fois sans raison"],
      principle:"c3 prépare d4, mais la rupture doit être vérifiée contre les captures et les échecs disponibles.",
      transfer:"Après chaque coup adverse, reconstruis les menaces avant de poursuivre ton plan initial.",
      pitfall:"Ne confonds pas un plan logique avec un coup automatiquement bon dans la position actuelle.",
      hints:["Le pion c2 peut soutenir d4.","Calcule les réponses avant d’avancer le pion d."],
      line:[["user","c2c3","Le pion soutient d4 et prépare la contestation centrale."],["book","e8g8","Les Noirs mettent leur roi à l’abri."],["user","d2d4","Les Blancs ouvrent le centre après préparation."]],
    }),
    makeGutenbergLesson({
      id:"capablanca-active-king",source:"capablanca",level:"Expert",title:"Activer le roi dans une finale de pions",category:"Finale · activité du roi",
      fen:"8/8/4k3/3p4/4P3/8/4K3/8 w - - 0 1",
      question:"Quel plan donne au roi blanc une tâche active dans cette finale ?",
      correct:"Avancer le roi vers le centre en gardant l’œil sur les pions",wrong:["Laisser le roi sur sa case et pousser au hasard","Échanger le pion sans calculer la finale obtenue"],
      principle:"Le roi est une pièce active en finale; son trajet doit tenir compte des cases contrôlées par le roi et les pions adverses.",
      transfer:"En finale, compare les courses de rois et calcule si un pion peut être gagné ou promu.",
      pitfall:"Ne traite pas le roi comme une pièce à cacher quand les dames et les pièces lourdes ont disparu.",
      hints:["Le roi blanc peut avancer sans entrer dans le rayon du roi noir.","Vérifie les cases d’approche et la sécurité du pion e4."],
      line:[["user","e2e3","Le roi se rapproche du centre sans avancer dans une case attaquée."],["book","e6d6","Le roi noir se déplace pour contrôler les cases centrales."],["user","e3d4","Le roi blanc continue son approche et met la pression sur d5."]],
    }),
    makeGutenbergLesson({
      id:"capablanca-promote-passed-pawn",source:"capablanca",level:"Expert",title:"Convertir un pion passé en promotion",category:"Finale · promotion",
      fen:"8/P7/8/8/8/8/1k6/7K w - - 0 1",
      question:"Comment transformer le pion passé avant que le roi noir ne l’arrête ?",
      correct:"Promouvoir le pion en dame",wrong:["Déplacer le roi loin du pion","Attendre sans calculer la course des rois"],
      principle:"Le pion a une route libre vers la dernière rangée; la promotion crée une nouvelle pièce et change immédiatement les menaces.",
      transfer:"Dans une course de pions, calcule les tempos jusqu’à la promotion et vérifie les échecs disponibles après celle-ci.",
      pitfall:"Ne suppose pas que la promotion gagne sans vérifier les échecs et captures du roi adverse.",
      hints:["La case a8 est libre.","Compte les coups du pion et la distance du roi noir."],
      line:[["user","a7a8q","Le pion atteint la dernière rangée et devient une dame."],["book","b2c3","Le roi noir se rapproche sans capturer la nouvelle dame."],["user","a8c6","La dame prend une case active et met le roi sous pression."]],
    }),

    makeGutenbergLesson({
      id:"lasker-stop-early-queen",source:"edward",level:"Débutant",title:"Punir une dame sortie trop tôt",category:"Ouverture · gagner un tempo",setup:["e4","e5","Nf3","Qh4"],
      question:"La dame noire est attaquée par le cavalier : quelle action résout la menace immédiatement ?",
      correct:"Capturer la dame avec le cavalier f3",wrong:["Ignorer la dame et pousser un pion d’aile","Déplacer une autre pièce en laissant une dame en prise"],
      principle:"Le cavalier f3 attaque h4; la capture immédiate gagne la dame. Un principe général ne doit pas empêcher de voir une tactique concrète.",
      transfer:"Avant de jouer un coup de développement automatique, relève les pièces adverses en prise et les menaces immédiates.",
      pitfall:"Ne poursuis pas un plan abstrait lorsque l’adversaire a laissé une pièce directement capturable.",
      hints:["Le cavalier blanc se trouve en f3.","La dame noire est en h4."],
      line:[["user","f3h4","Le cavalier capture la dame qui s’est placée sur une case attaquée."],["book","d7d6","Les Noirs développent leur pion central."],["user","b1c3","Les Blancs continuent le développement avec avantage matériel."]],
    }),
    makeGutenbergLesson({
      id:"lasker-calculate-queen-trade",source:"edward",level:"Débutant",title:"Calculer la reprise après une capture",category:"Calcul · prises et recaptures",setup:["e4","d5","exd5","Qxd5"],
      question:"Quel coup développe une pièce tout en attaquant la dame noire ?",
      correct:"Développer le cavalier b1 en c3",wrong:["Avancer un pion de l’aile","Poursuivre la dame sans développer de pièce"],
      principle:"Nc3 développe le cavalier et attaque la dame; la menace sert à gagner un temps de développement.",
      transfer:"Après une prise adverse, vérifie les recaptures puis cherche un coup qui développe avec tempo.",
      pitfall:"Ne joue pas une attaque contre la dame si la pièce qui attaque peut être capturée sans compensation.",
      hints:["La dame noire est en d5.","Quelle case de développement attaque d5 ?"],
      line:[["user","b1c3","Le cavalier sort en attaquant la dame noire."],["book","d5a5","La dame se retire sur une case légale."],["user","d2d4","Le pion occupe le centre et ouvre le développement du fou c1."]],
    }),
    makeGutenbergLesson({
      id:"lasker-sicilian-structure",source:"edward",level:"Intermédiaire",title:"Lire la structure de la Sicilienne",category:"Structure de pions · Sicilienne",setup:["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","a6"],
      question:"Quel développement soutient le centre tout en préparant le roque ?",
      correct:"Développer le fou c1 en e3",wrong:["Pousser un pion de bord sans plan","Sortir la dame devant les pièces"],
      principle:"Be3 développe une pièce, soutient des cases centrales et prépare souvent la coordination des pièces lourdes.",
      transfer:"Lis la structure de pions avant de choisir un plan; développe ensuite les pièces vers les cases qui contrôlent les ruptures.",
      pitfall:"Ne joue pas une poussée automatique sans vérifier les cases que les pions laissent faibles.",
      hints:["Le fou c1 peut sortir sur e3 car d2 est libre.","Observe les cases d4, e5 et d5."],
      line:[["user","c1e3","Le fou se développe et soutient le centre."],["book","e7e5","Les Noirs gagnent de l’espace et attaquent le cavalier d4."],["user","d4b3","Le cavalier quitte la case attaquée et garde des cases actives."]],
    }),
    makeGutenbergLesson({
      id:"lasker-maintain-center-tension",source:"edward",level:"Intermédiaire",title:"Garder la tension avant l’échange central",category:"Plan · tension centrale",setup:["d4","d5","c4","e6","Nc3","Nf6","Bg5","Be7"],
      question:"Quel coup soutient le centre et développe une pièce sans échanger immédiatement ?",
      correct:"Jouer e3 puis développer le cavalier g1",wrong:["Échanger en d5 sans calculer les recaptures","Pousser le pion a sans lien avec le centre"],
      principle:"e3 stabilise le pion d4 et libère le fou f1; la tension reste en place jusqu’à ce qu’un échange soit utile.",
      transfer:"Avant de capturer, compare ce que chaque camp gagne en lignes ouvertes, cases et développement.",
      pitfall:"Ne transforme pas une tension centrale en échange automatique sans examiner la structure résultante.",
      hints:["Le pion e2 peut soutenir d4 en avançant d’une case.","Quel coup ouvre la diagonale du fou f1 ?"],
      line:[["user","e2e3","Le pion soutient d4 et ouvre la diagonale du fou f1."],["book","e8g8","Les Noirs sécurisent leur roi."],["user","g1f3","Le cavalier rejoint le centre et complète le développement."]],
    }),
    makeGutenbergLesson({
      id:"lasker-nimzo-pin-plan",source:"edward",level:"Avancé",title:"Répondre à un clouage par un plan",category:"Stratégie · clouage et centre",setup:["d4","Nf6","c4","e6","Nc3","Bb4"],
      question:"Quel coup renforce le centre et prépare une pièce à défendre le roi ?",
      correct:"Jouer e3",wrong:["Déplacer le cavalier cloué sans calculer","Pousser un pion de bord en ignorant le centre"],
      principle:"e3 soutient d4 et ouvre la diagonale du fou f1; le clouage du cavalier c3 ne signifie pas qu’il faut le bouger immédiatement.",
      transfer:"Face à un clouage, cherche les coups utiles qui renforcent la position avant de décider si la pièce doit bouger.",
      pitfall:"Ne déplace pas une pièce clouée sans vérifier la ligne qui s’ouvre vers le roi.",
      hints:["Le pion e2 peut soutenir d4.","La menace est sur la diagonale b4-e1."],
      line:[["user","e2e3","Le pion soutient d4 et libère le fou."],["book","e8g8","Les Noirs mettent leur roi à l’abri."],["user","f1d3","Le fou se développe et défend le roi blanc."]],
    }),
    makeGutenbergLesson({
      id:"lasker-complete-development",source:"edward",level:"Avancé",title:"Terminer le développement avant l’attaque",category:"Ouverture · coordination",setup:["e4","e5","Nf3","Nc6","Bc4","Bc5"],
      question:"Quel coup prépare le centre et ouvre des cases à tes pièces ?",
      correct:"Jouer c3 pour préparer d4",wrong:["Rejouer le fou c4 sans menace","Lancer un pion g sans évaluer le roi"],
      principle:"c3 prépare d4 et aide à ouvrir le centre pendant que les pièces se coordonnent.",
      transfer:"Compte les pièces développées des deux camps et ne commence une attaque que si tes forces peuvent la soutenir.",
      pitfall:"N’avance pas un pion contre le roi avant d’avoir vérifié les pièces qui peuvent rejoindre l’attaque.",
      hints:["Le pion d2 peut avancer de deux cases.","Quel pion peut soutenir d4 ?"],
      line:[["user","c2c3","Le pion prépare d4 et soutient le centre."],["book","g8f6","Les Noirs développent et attaquent e4."],["user","d2d4","La poussée centrale ouvre des lignes après vérification des captures."]],
    }),
    makeGutenbergLesson({
      id:"lasker-turns-capture-into-tempo",source:"edward",level:"Expert",title:"Transformer une cible en gain de temps",category:"Calcul · menaces avec tempo",setup:["e4","d5","exd5","Qxd5"],
      question:"Comment développer en obligeant la dame noire à répondre ?",
      correct:"Jouer Nc3 en attaquant la dame",wrong:["Pousser un pion sans attaquer de pièce","Déplacer une pièce déjà active vers une case passive"],
      principle:"Une pièce développée qui attaque la dame peut gagner un tempo, à condition que sa propre case soit sûre.",
      transfer:"Cherche les coups qui développent en créant une menace vérifiable; calcule ensuite la meilleure retraite adverse.",
      pitfall:"Ne poursuis pas une dame avec plusieurs coups si tu abandonnes le centre ou exposes ton roi.",
      hints:["La dame noire se trouve en d5.","Nc3 l’attaque depuis une case de développement."],
      line:[["user","b1c3","Le cavalier développe avec tempo en attaquant la dame."],["book","d5a5","La dame se retire."],["user","d2d4","Les Blancs occupent le centre et libèrent leur fou."]],
    }),
    makeGutenbergLesson({
      id:"lasker-calculate-sicilian-capture",source:"edward",level:"Expert",title:"Calculer une capture centrale jusqu’à la reprise",category:"Calcul · capture et recapture",setup:["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","a6","Be3","e5"],
      question:"Après la poussée noire qui attaque le cavalier d4, où le retirer sans perdre sa coordination ?",
      correct:"Reculer le cavalier d4 vers b3",wrong:["Laisser le cavalier en prise","Déplacer la dame en ignorant la menace"],
      principle:"Le cavalier attaqué doit quitter d4; le calcul tient compte de son soutien et des cases qu’il pourra occuper ensuite.",
      transfer:"Après chaque poussée adverse, repère les pièces attaquées et compare toutes leurs retraites légales.",
      pitfall:"Ne poursuis pas un plan de développement si l’adversaire vient d’attaquer une pièce.",
      hints:["Le pion noir e5 attaque le cavalier d4.","Le cavalier peut se retirer vers b3 ou f3."],
      line:[["user","d4b3","Le cavalier quitte la case attaquée et conserve des cases actives."],["book","f6e4","Le cavalier noir capture le pion e4."],["user","c3e4","Le cavalier c3 reprend la pièce qui a capturé e4."]],
    }),

    makeGutenbergLesson({
      id:"staunton-knight-center",source:"staunton",level:"Débutant",title:"Développer le cavalier vers le centre",category:"Ouverture · mobilité des pièces",setup:["e4","e5"],
      question:"Quel coup développe une pièce qui peut sauter par-dessus les pions ?",
      correct:"Développer le cavalier g1 en f3",wrong:["Sortir la tour à travers les pions","Déplacer le roi au centre dès le premier coup"],
      principle:"Le cavalier peut franchir les pièces qui bloquent les autres lignes et contrôler des cases centrales dès l’ouverture.",
      transfer:"Quand le centre est encore fermé, repère quelle pièce peut se développer sans déplacer plusieurs pions.",
      pitfall:"Ne confonds pas mobilité et activité : vérifie aussi les cases contrôlées et la sécurité de la pièce.",
      hints:["Le cavalier est la seule pièce qui peut sauter au-dessus d’autres pièces.","Depuis f3, il contrôle d4 et e5."],
      line:[["user","g1f3","Le cavalier saute vers une case centrale."],["book","b8c6","Les Noirs développent un cavalier."],["user","f1c4","Le fou rejoint une diagonale active."]],
    }),
    makeGutenbergLesson({
      id:"staunton-kings-gambit-development",source:"staunton",level:"Débutant",title:"Développer après un gambit",category:"Ouverture · développement et sécurité",setup:["e4","e5","f4","exf4"],
      question:"Après la prise du pion f4, quel coup développe une pièce et prépare le roi ?",
      correct:"Développer le cavalier g1 en f3",wrong:["Pousser plusieurs pions autour du roi","Sortir la dame pour récupérer le pion à tout prix"],
      principle:"Nf3 développe une pièce et aide à contrôler les cases centrales; le pion de gambit n’est pas une raison pour négliger le développement.",
      transfer:"Après une prise de pion, vérifie la menace, puis choisis entre reprise, développement et sécurité du roi.",
      pitfall:"Ne sacrifie pas des tempos pour récupérer automatiquement chaque pion.",
      hints:["Le cavalier peut se développer en attaquant les cases centrales.","Le roi blanc est encore au centre."],
      line:[["user","g1f3","Le cavalier se développe et contrôle e5 et d4."],["book","g7g5","Les Noirs soutiennent le pion gagné."],["user","f1c4","Le fou se développe sur une diagonale active."]],
    }),
    makeGutenbergLesson({
      id:"staunton-rook-safety",source:"staunton",level:"Intermédiaire",title:"Retirer le fou sans perdre le tempo du roque",category:"Ouverture · pièce attaquée",setup:["e4","e5","Nf3","Nc6","Bb5","a6"],
      question:"Le fou b5 est attaqué : quelle retraite conserve une pression utile et permet le roque ensuite ?",
      correct:"Reculer le fou en a4",wrong:["Capturer un pion sans regarder la réponse","Déplacer le roi et perdre le droit au roque"],
      principle:"Ba4 garde le fou sur la diagonale; ensuite, les Blancs peuvent développer et sécuriser leur roi.",
      transfer:"Quand une pièce est attaquée, cherche une retraite sûre qui conserve une fonction; vérifie aussi les droits spéciaux comme le roque.",
      pitfall:"Ne laisse pas une pièce attaquée en place pour poursuivre un plan qui peut attendre.",
      hints:["Le fou peut reculer sur la diagonale a4-e8.","Après Ba4, le roi blanc peut encore roquer si le chemin est libre."],
      line:[["user","b5a4","Le fou se retire en gardant une pression sur c6."],["book","g8f6","Les Noirs développent leur cavalier."],["user","e1g1","Les Blancs roquent et mettent le roi à l’abri."]],
    }),
    makeGutenbergLesson({
      id:"staunton-castle-before-pawn-storm",source:"staunton",level:"Intermédiaire",title:"Ne pas affaiblir son roque sans raison",category:"Sécurité du roi · pions de roque",setup:["e4","e5","Nf3","Nc6","Bc4","Bc5","d3","d6","O-O","Nf6"],
      question:"Quel coup soutient le centre sans avancer un pion devant le roi roqué ?",
      correct:"Jouer c3 pour préparer d4",wrong:["Pousser immédiatement g4","Avancer h4 sans calculer les lignes ouvertes"],
      principle:"Un coup central prépare le jeu sans créer de cases faibles autour du roi blanc.",
      transfer:"Avant d’avancer un pion devant ton roi, vérifie si une poussée centrale répond mieux à la position.",
      pitfall:"Ne considère pas les pions de roque comme des pièces gratuites à avancer : chaque poussée crée des cases faibles.",
      hints:["Le roi blanc est déjà roqué côté roi.","Le pion c2 peut soutenir d4."],
      line:[["user","c2c3","Le pion prépare la rupture centrale sans ouvrir le bouclier du roi."],["book","e8g8","Les Noirs roquent à leur tour."],["user","f1e1","La tour rejoint la colonne e derrière le pion central."]],
    }),
    makeGutenbergLesson({
      id:"staunton-queen-trade-tempo",source:"staunton",level:"Avancé",title:"Développer en attaquant la dame",category:"Ouverture · tempo de développement",setup:["e4","d5","exd5","Qxd5"],
      question:"Quel coup développe une pièce en attaquant la dame noire ?",
      correct:"Jouer Nc3",wrong:["Poursuivre la dame avec un pion de bord","Déplacer une pièce vers une case où elle est attaquée"],
      principle:"Nc3 développe le cavalier et attaque la dame en d5; la réponse noire ne doit pas être supposée, il faut la calculer.",
      transfer:"Une menace de tempo est utile si le coup reste sûr et aide réellement le développement.",
      pitfall:"Ne chasse pas une pièce de grande valeur avec un coup qui laisse une pièce en prise.",
      hints:["La dame noire a capturé le pion en d5.","Le cavalier b1 peut atteindre c3 et attaquer d5."],
      line:[["user","b1c3","Le cavalier développe en attaquant la dame."],["book","d5a5","La dame se met à l’abri sur a5."],["user","d2d4","Le pion prend de l’espace central."]],
    }),
    makeGutenbergLesson({
      id:"staunton-queen-gambit-accepted",source:"staunton",level:"Avancé",title:"Récupérer le pion sans retarder le développement",category:"Ouverture · gambit dame accepté",setup:["d4","d5","c4","dxc4"],
      question:"Quel coup ouvre le développement et prépare la reprise du pion c4 ?",
      correct:"Jouer e3",wrong:["Sortir la dame immédiatement pour reprendre le pion","Pousser le pion a sans développer"],
      principle:"e3 ouvre la diagonale du fou f1; après un développement adapté, la reprise peut se faire sans perte de temps inutile.",
      transfer:"Dans un gambit, vérifie si tu peux reprendre le matériel tout en développant tes pièces.",
      pitfall:"Ne poursuis pas un pion si cela bloque tes pièces ou laisse ton roi au centre.",
      hints:["Le fou f1 doit pouvoir sortir vers c4.","Le pion e2 peut libérer sa diagonale."],
      line:[["user","e2e3","Le pion libère la diagonale du fou f1."],["book","g8f6","Les Noirs développent leur cavalier."],["user","f1c4","Le fou reprend le pion et se développe."]],
    }),
    makeGutenbergLesson({
      id:"staunton-response-to-check",source:"staunton",level:"Expert",title:"Interposer une pièce et calculer la reprise",category:"Calcul · parade d’échec et recapture",setup:["d4","Nf6","Nf3","e6","e3","Bb4+"],
      question:"Après l’échec Bb4+, quelle réponse développe une pièce et bloque la diagonale ?",
      correct:"Développer le cavalier b1 en c3",wrong:["Ignorer l’échec et jouer un coup d’aile","Déplacer le roi vers une case contrôlée"],
      principle:"Nc3 interpose le cavalier sur la diagonale. Si le fou le capture, le pion b2 peut reprendre en c3.",
      transfer:"Pour parer un échec, examine les déplacements du roi, les captures du donneur d’échec et les interpositions légales.",
      pitfall:"Ne t’arrête pas à la parade : calcule aussi la capture et la reprise qui peuvent suivre.",
      hints:["Le fou b4 donne échec sur la diagonale c3-d2-e1.","Vérifie si le pion b2 peut reprendre après Bxc3+."],
      line:[["user","b1c3","Le cavalier interpose une pièce et développe une force vers le centre."],["book","b4c3","Le fou capture le cavalier et donne encore échec."],["user","b2c3","Le pion reprend le fou et retire le donneur d’échec."]],
    }),
    makeGutenbergLesson({
      id:"staunton-rook-cutoff-ending",source:"staunton",level:"Expert",title:"Utiliser la tour pour couper le roi",category:"Finale · tour active",
      fen:"8/8/4k3/8/8/8/4K3/R7 w - - 0 1",
      question:"Quel coup de tour donne échec et limite les cases du roi noir ?",
      correct:"Jouer Ra6+",wrong:["Éloigner le roi sans regarder l’échec","Déplacer la tour sur une case passive"],
      principle:"La tour active donne échec sur la sixième rangée et réduit les cases accessibles au roi.",
      transfer:"En finale de tour, cherche les échecs qui améliorent aussi la position de la tour ou coupent le roi adverse.",
      pitfall:"Ne donne pas un échec qui permet au roi adverse de gagner un tempo contre ta tour.",
      hints:["La tour blanche est en a1.","La rangée 6 est libre et le roi noir est en e6."],
      line:[["user","a1a6","La tour donne échec sur la rangée et coupe le roi."],["book","e6d7","Le roi noir sort de l’échec."],["user","a6a7","La tour continue à limiter les cases du roi."]],
    })
  );

  const COMPLEX_POSITION_LESSONS = [{"id":"morphy-complex-10-nxb5","kind":"method","level":"Avancé","title":"Ouvrir la défense par un sacrifice calculé","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Morphy–Duke/Count, Paris 1858 · position avant Nxb5 · suite de partie, pas un verdict Stockfish","sourceUrl":"https://en.wikipedia.org/wiki/Opera_Game","fen":"rn2kb1r/p3qppp/2p2n2/1p2p1B1/2B1P3/1QN5/PPP2PPP/R3K2R w KQkq b6 0 10","color":"w","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Le sacrifice de cavalier n’a de sens que si tu calcules la prise adverse, la suite des échecs et la sécurité du roi.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"c3b5","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"c6b5","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"c4b5","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"b8d7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"e1c1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"a8d8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"d1d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"d8d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"h1d1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"e7e6","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"b5d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"f6d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"b3b8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d7b8","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"d1d8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."}],"sourceGame":"morphy-opera-1858.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"morphy-complex-11-bxb5","kind":"method","level":"Avancé","title":"Enchaîner l’échec sans perdre le fil","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Morphy–Duke/Count, Paris 1858 · position avant Bxb5+ · suite de partie, pas un verdict Stockfish","sourceUrl":"https://en.wikipedia.org/wiki/Opera_Game","fen":"rn2kb1r/p3qppp/5n2/1p2p1B1/2B1P3/1Q6/PPP2PPP/R3K2R w KQkq - 0 11","color":"w","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Après l’échec, compare les réponses légales du roi et les blocages; ne poursuis pas une ligne qui laisse échapper le roi.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"c4b5","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"b8d7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"e1c1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"a8d8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"d1d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"d8d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"h1d1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"e7e6","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"b5d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"f6d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"b3b8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d7b8","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"d1d8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."}],"sourceGame":"morphy-opera-1858.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"morphy-complex-13-rxd7","kind":"method","level":"Avancé","title":"Éliminer le défenseur au bon moment","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Morphy–Duke/Count, Paris 1858 · position avant Rxd7 · suite de partie, pas un verdict Stockfish","sourceUrl":"https://en.wikipedia.org/wiki/Opera_Game","fen":"3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 3 13","color":"w","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"La prise force une reprise et transforme l’alignement des pièces; calcule la position après l’échange.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"d1d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"d8d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"h1d1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"e7e6","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"b5d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"f6d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"b3b8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d7b8","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"d1d8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."}],"sourceGame":"morphy-opera-1858.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"morphy-complex-15-bxd7","kind":"method","level":"Expert","title":"Échec intermédiaire et attaque du roi","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Morphy–Duke/Count, Paris 1858 · position avant Bxd7+ · suite de partie, pas un verdict Stockfish","sourceUrl":"https://en.wikipedia.org/wiki/Opera_Game","fen":"4kb1r/p2r1ppp/4qn2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 2 15","color":"w","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"L’échange avec échec prépare une suite forcée. Calcule jusqu’au réseau de mat, pas seulement jusqu’à la reprise.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"b5d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"f6d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"b3b8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d7b8","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"d1d8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."}],"sourceGame":"morphy-opera-1858.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"morphy-complex-16-qb8","kind":"method","level":"Expert","title":"Sacrifice de dame et mat de tour","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Morphy–Duke/Count, Paris 1858 · position avant Qb8+ · suite de partie, pas un verdict Stockfish","sourceUrl":"https://en.wikipedia.org/wiki/Opera_Game","fen":"4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16","color":"w","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Le sacrifice final est correct parce que la prise mène à un mat forcé; vérifie toutes les cases de fuite.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"b3b8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d7b8","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"d1d8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."}],"sourceGame":"morphy-opera-1858.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"fischer-complex-17-be6","kind":"method","level":"Expert","title":"Ignorer la dame attaquée, mais calculer toute la compensation","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Byrne–Fischer, New York 1956 · position avant Be6 · suite de partie, pas un verdict Stockfish","sourceUrl":"https://www.chesshistory.com/winter/extra/byrnefischer.html","fen":"r3r1k1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3R1K1R b - - 3 17","color":"b","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Un sacrifice de dame ne se juge pas au matériel immédiatement visible. Calcule les échecs forcés, les pièces gagnées et la sécurité du roi.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"g4e6","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"c5b6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"e6c4","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"f1g1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"c3e2","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"g1f1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"e2d4","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"f1g1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"d4e2","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"g1f1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"e2c3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"f1g1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a7b6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"a3b4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a8a4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"b4b6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."}],"sourceGame":"byrne-fischer-1956.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"fischer-complex-19-ne2","kind":"method","level":"Expert","title":"Poursuivre une chasse au roi sans répétition inutile","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Byrne–Fischer, New York 1956 · position avant Ne2+ · suite de partie, pas un verdict Stockfish","sourceUrl":"https://www.chesshistory.com/winter/extra/byrnefischer.html","fen":"r3r1k1/pp3pbp/1Bp3p1/8/2bP4/Q1n2N2/P4PPP/3R2KR b - - 1 19","color":"b","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Chaque échec doit améliorer la position ou gagner du matériel. Compare la poursuite du roi aux défenses qui pourraient arrêter l’attaque.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"c3e2","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"g1f1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"e2d4","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"f1g1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"d4e2","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"g1f1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"e2c3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"f1g1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a7b6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"a3b4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a8a4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"b4b6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."}],"sourceGame":"byrne-fischer-1956.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"fischer-complex-22-nc3","kind":"method","level":"Expert","title":"Coordonner les échecs et les pièces restantes","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Byrne–Fischer, New York 1956 · position avant Nc3+ · suite de partie, pas un verdict Stockfish","sourceUrl":"https://www.chesshistory.com/winter/extra/byrnefischer.html","fen":"r3r1k1/pp3pbp/1Bp3p1/8/2b5/Q4N2/P3nPPP/3R1K1R b - - 3 22","color":"b","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Calcule la réponse forcée au roi, puis identifie le gain matériel concret obtenu par le détour.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"e2c3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"f1g1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a7b6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"a3b4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a8a4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"b4b6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"c3d1","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"h2h3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a4a2","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"g1h2","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"d1f2","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"h1e1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."}],"sourceGame":"byrne-fischer-1956.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"fischer-complex-24-ra4","kind":"method","level":"Expert","title":"Trouver un coup calme au milieu des menaces","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Byrne–Fischer, New York 1956 · position avant Ra4 · suite de partie, pas un verdict Stockfish","sourceUrl":"https://www.chesshistory.com/winter/extra/byrnefischer.html","fen":"r3r1k1/1p3pbp/1pp3p1/8/1Qb5/2n2N2/P4PPP/3R2KR b - - 1 24","color":"b","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Quand la tactique semble terminée, recalcule les menaces sur la dame et la tour; cherche un coup qui garde l’initiative.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"a8a4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"b4b6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"c3d1","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"h2h3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a4a2","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"g1h2","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"d1f2","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"h1e1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"e8e1","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"b6d8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"g7f8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"f3e1","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."}],"sourceGame":"byrne-fischer-1956.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"fischer-complex-25-nxd1","kind":"method","level":"Expert","title":"Convertir l’attaque en gain matériel","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Byrne–Fischer, New York 1956 · position avant Nxd1 · suite de partie, pas un verdict Stockfish","sourceUrl":"https://www.chesshistory.com/winter/extra/byrnefischer.html","fen":"4r1k1/1p3pbp/1Qp3p1/8/r1b5/2n2N2/P4PPP/3R2KR b - - 0 25","color":"b","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Vérifie les échanges forcés et les pièces qui restent après la prise; ne confonds pas attaque spectaculaire et avantage durable.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"c3d1","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"h2h3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a4a2","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"g1h2","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"d1f2","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"h1e1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"e8e1","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"b6d8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"g7f8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"f3e1","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"c4d5","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"e1f3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."}],"sourceGame":"byrne-fischer-1956.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"fischer-complex-27-nxf2","kind":"method","level":"Expert","title":"Calculer la dernière vague d’échecs","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Byrne–Fischer, New York 1956 · position avant Nxf2 · suite de partie, pas un verdict Stockfish","sourceUrl":"https://www.chesshistory.com/winter/extra/byrnefischer.html","fen":"4r1k1/1p3pbp/1Qp3p1/8/2b5/5N1P/r4PPK/3n3R b - - 1 27","color":"b","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Avant de poursuivre l’attaque, vérifie les échecs, captures et menaces du camp adverse et calcule la ligne jusqu’à une position stable.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"d1f2","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"h1e1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"e8e1","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"b6d8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"g7f8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"f3e1","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"c4d5","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"e1f3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"f2e4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d8b8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"b7b5","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"h3h4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."}],"sourceGame":"byrne-fischer-1956.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"kasparov-complex-24-rxd4","kind":"method","level":"Expert","title":"Sacrifice de tour : calculer la ligne, pas l’intuition","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Kasparov–Topalov, Wijk aan Zee 1999 · position avant Rxd4 · suite de partie, pas un verdict Stockfish","sourceUrl":"https://chesshistory.app/stories/kasparov-immortal","fen":"b2r3r/k4p1p/p2q1np1/NppP4/3p1Q2/P4PPB/1PP4P/1K1RR3 w - - 1 24","color":"w","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Avant d’abandonner la tour, calcule la prise forcée, les échecs intermédiaires, les prises de dame et les cases de fuite du roi.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"d1d4","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"c5d4","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"e1e7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"a7b6","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"f4d4","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"b6a5","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"b2b4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"a5a4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"d4c3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d6d5","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"e7a7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"a8b7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a7b7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"d5c4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"c3f6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"a4a3","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"f6a6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"a3b4","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."}],"sourceGame":"kasparov-topalov-1999.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"kasparov-complex-25-re7","kind":"method","level":"Expert","title":"Trouver l’échec intermédiaire après la reprise","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Kasparov–Topalov, Wijk aan Zee 1999 · position avant Re7+ · suite de partie, pas un verdict Stockfish","sourceUrl":"https://chesshistory.app/stories/kasparov-immortal","fen":"b2r3r/k4p1p/p2q1np1/Np1P4/3p1Q2/P4PPB/1PP4P/1K2R3 w - - 0 25","color":"w","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Après la prise adverse, cherche les échecs forcing qui empêchent le roi de se stabiliser et préparent une reprise décisive.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"e1e7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"a7b6","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"f4d4","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"b6a5","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"b2b4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"a5a4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"d4c3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d6d5","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"e7a7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"a8b7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a7b7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"d5c4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"c3f6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"a4a3","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."}],"sourceGame":"kasparov-topalov-1999.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"kasparov-complex-26-qxd4","kind":"method","level":"Expert","title":"Continuer la combinaison malgré le roi en chasse","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Kasparov–Topalov, Wijk aan Zee 1999 · position avant Qxd4+ · suite de partie, pas un verdict Stockfish","sourceUrl":"https://chesshistory.app/stories/kasparov-immortal","fen":"b2r3r/4Rp1p/pk1q1np1/Np1P4/3p1Q2/P4PPB/1PP4P/1K6 w - - 2 26","color":"w","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Après l’échec, calcule la réponse du roi puis les coups qui gardent l’initiative sans laisser la dame être échangée.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"f4d4","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"b6a5","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"b2b4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"a5a4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"d4c3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d6d5","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"e7a7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"a8b7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a7b7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"d5c4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"c3f6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"a4a3","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."}],"sourceGame":"kasparov-topalov-1999.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"kasparov-complex-27-b4","kind":"method","level":"Expert","title":"Pousser avec échec pour gagner un tempo","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Kasparov–Topalov, Wijk aan Zee 1999 · position avant b4+ · suite de partie, pas un verdict Stockfish","sourceUrl":"https://chesshistory.app/stories/kasparov-immortal","fen":"b2r3r/4Rp1p/p2q1np1/kp1P4/3Q4/P4PPB/1PP4P/1K6 w - - 0 27","color":"w","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Un pion peut être un coup forcing : calcule les cases du roi et la suite avant de déplacer tes pièces lourdes.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"b2b4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"a5a4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"d4c3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d6d5","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"e7a7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"a8b7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a7b7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"d5c4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"c3f6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"a4a3","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"f6a6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"a3b4","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."}],"sourceGame":"kasparov-topalov-1999.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"kasparov-complex-28-qc3","kind":"method","level":"Expert","title":"Préserver l’attaque dans une position tactique","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Kasparov–Topalov, Wijk aan Zee 1999 · position avant Qc3 · suite de partie, pas un verdict Stockfish","sourceUrl":"https://chesshistory.app/stories/kasparov-immortal","fen":"b2r3r/4Rp1p/p2q1np1/1p1P4/kP1Q4/P4PPB/2P4P/1K6 w - - 1 28","color":"w","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Calcule les prises adverses et la menace sur ta dame avant de choisir une retraite active.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"d4c3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d6d5","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"e7a7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"a8b7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a7b7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"d5c4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"c3f6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"a4a3","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"f6a6","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"a3b4","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"c2c3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"b4c3","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."}],"sourceGame":"kasparov-topalov-1999.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"kasparov-complex-36-bf1","kind":"method","level":"Expert","title":"Trouver le coup calme au milieu de la combinaison","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Kasparov–Topalov, Wijk aan Zee 1999 · position avant Bf1 · suite de partie, pas un verdict Stockfish","sourceUrl":"https://chesshistory.app/stories/kasparov-immortal","fen":"3r3r/1R3p1p/6p1/1p6/2q5/5PPB/1Q5P/1K1k4 w - - 4 36","color":"w","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Une position tactique peut contenir un coup silencieux : cherche la menace que le coup prépare et compare les réponses adverses.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"h3f1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d8d2","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"b7d7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d2d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"f1c4","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"b5c4","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"b2h8","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"d7d3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"h8a8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"c4c3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a8a4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d1e1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."}],"sourceGame":"kasparov-topalov-1999.pgn","sourceLabel":"Ouvrir le relevé de la partie"},{"id":"kasparov-complex-37-rd7","kind":"method","level":"Expert","title":"Identifier le sacrifice final des pièces lourdes","category":"Calcul profond · tactique et variantes forcées","author":"SupaChess Académie","program":"Calcul profond · parties maîtresses","book":"Partie historique · étude pédagogique originale","reference":"Kasparov–Topalov, Wijk aan Zee 1999 · position avant Rd7 · suite de partie, pas un verdict Stockfish","sourceUrl":"https://chesshistory.app/stories/kasparov-immortal","fen":"7r/1R3p1p/6p1/1p6/2q5/5PP1/1Q1r3P/1K1k1B2 w - - 6 37","color":"w","question":"Retrouve le coup joué dans cette position complexe, calcule les meilleures défenses, puis compare les variantes avec Stockfish.","choices":[{"text":"Calculer les échecs, prises et menaces, puis la meilleure défense adverse.","correct":true},{"text":"Jouer le premier coup spectaculaire sans vérifier la reprise.","correct":false},{"text":"Évaluer seulement le matériel après mon premier coup.","correct":false}],"principle":"Calcule la reprise adverse après le sacrifice et vérifie si la promotion ou la capture finale est forcée.","transfer":"Note tes coups candidats; pour chacun, calcule la réponse la plus forte de l’adversaire et poursuis jusqu’à une position stable. Ensuite seulement, compare avec Stockfish.","pitfall":"Ne traite pas la suite réellement jouée comme preuve que chaque demi-coup était le meilleur. La partie fournit le trajet à rejouer; la comparaison Stockfish sert à vérifier les candidats à la profondeur affichée.","hints":["Commence par les échecs, les captures et les menaces forcing.","Pour chaque candidat, calcule la réponse adverse la plus exigeante et vérifie les pièces en prise."],"sequence":[{"side":"user","uci":"b7d7","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d2d7","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"f1c4","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"b5c4","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"user","uci":"b2h8","explanation":"Cette prise change le matériel et peut ouvrir une ligne : calcule la meilleure reprise adverse."},{"side":"book","uci":"d7d3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"h8a8","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"c4c3","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"a8a4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"d1e1","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"user","uci":"f3f4","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."},{"side":"book","uci":"f7f5","explanation":"Après ce coup de la partie, repère la menace créée et calcule la réponse adverse la plus résistante."}],"sourceGame":"kasparov-topalov-1999.pgn","sourceLabel":"Ouvrir le relevé de la partie"}];
  LESSONS.push(...COMPLEX_POSITION_LESSONS);

  const PRECISION_ROUTINE_LESSONS = [{"id":"precision-01-pause-scan","kind":"method","level":"Débutant","title":"La pause qui évite la gaffe","category":"Précision · routine anti-erreurs","author":"SupaChess Académie","program":"Précision · jouer juste et vérifier","book":"Programme original SupaChess · précision par le processus","reference":"Leçon originale · appliquer et vérifier","fen":"r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4","color":"w","question":"Avant de jouer dans cette position ouverte, quel contrôle fait baisser le risque d’une erreur immédiate?","choices":[{"text":"Appliquer le contrôle indiqué, calculer la meilleure réponse adverse et vérifier les conséquences.","correct":true},{"text":"Jouer le premier coup plausible sans réexaminer les menaces.","correct":false},{"text":"Suivre mon plan initial même si la position vient de changer.","correct":false}],"principle":"Avant de choisir ton coup, identifie les échecs, prises et menaces des deux camps; ensuite seulement, choisis un plan.","transfer":"Répète la même routine sur chaque position; après la partie, compare ton calcul à Stockfish et note une seule habitude à corriger.","pitfall":"Ne déplace pas une pièce parce que le coup est familier : une nouvelle menace peut avoir changé les priorités.","hints":["Commence par les échecs et captures possibles des Noirs.","Vérifie les pièces attaquées et celles qui n’ont plus de défenseur."],"sequence":[{"side":"user","uci":"c2c3","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"g8f6","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"user","uci":"d2d3","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"d7d6","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."}]},{"id":"precision-02-opponent-threat","kind":"method","level":"Débutant","title":"Commencer par la menace adverse","category":"Précision · routine anti-erreurs","author":"SupaChess Académie","program":"Précision · jouer juste et vérifier","book":"Programme original SupaChess · précision par le processus","reference":"Leçon originale · appliquer et vérifier","fen":"r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 5","color":"w","question":"Quel est le premier réflexe après le dernier coup adverse?","choices":[{"text":"Appliquer le contrôle indiqué, calculer la meilleure réponse adverse et vérifier les conséquences.","correct":true},{"text":"Jouer le premier coup plausible sans réexaminer les menaces.","correct":false},{"text":"Suivre mon plan initial même si la position vient de changer.","correct":false}],"principle":"Reformule la menace adverse avant de poursuivre ton propre plan. Le roque et le soutien du centre sont à comparer aux menaces réelles, pas joués automatiquement.","transfer":"Répète la même routine sur chaque position; après la partie, compare ton calcul à Stockfish et note une seule habitude à corriger.","pitfall":"N’assume pas que l’adversaire a joué un coup neutre : vérifie ce qui est attaqué ou préparé.","hints":["Le coup …Cf6 attaque le pion e4.","Regarde les échecs, prises et menaces que l’adversaire peut jouer ensuite."],"sequence":[{"side":"user","uci":"e1g1","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"f8e7","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"user","uci":"f1e1","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"b7b5","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."}]},{"id":"precision-03-piece-safety","kind":"method","level":"Débutant","title":"Compter les défenseurs et les attaquants","category":"Précision · routine anti-erreurs","author":"SupaChess Académie","program":"Précision · jouer juste et vérifier","book":"Programme original SupaChess · précision par le processus","reference":"Leçon originale · appliquer et vérifier","fen":"r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQ1RK1 w - - 3 6","color":"w","question":"Quelle vérification simple protège tes pièces contre une perte immédiate?","choices":[{"text":"Appliquer le contrôle indiqué, calculer la meilleure réponse adverse et vérifier les conséquences.","correct":true},{"text":"Jouer le premier coup plausible sans réexaminer les menaces.","correct":false},{"text":"Suivre mon plan initial même si la position vient de changer.","correct":false}],"principle":"Compte les attaquants et défenseurs de chaque pièce importante; une pièce apparemment protégée peut être surchargée si son défenseur doit garder autre chose.","transfer":"Répète la même routine sur chaque position; après la partie, compare ton calcul à Stockfish et note une seule habitude à corriger.","pitfall":"Ne te contente pas de voir une défense : vérifie si elle tient après une capture ou un échec.","hints":["Commence par les pièces qui sont attaquées une fois.","Vérifie si leur défenseur peut être cloué, chassé ou capturé."],"sequence":[{"side":"user","uci":"f1e1","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"d7d6","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"user","uci":"c2c3","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"a7a6","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."}]},{"id":"precision-04-candidates","kind":"method","level":"Intermédiaire","title":"Comparer trois coups candidats","category":"Précision · routine anti-erreurs","author":"SupaChess Académie","program":"Précision · jouer juste et vérifier","book":"Programme original SupaChess · précision par le processus","reference":"Leçon originale · appliquer et vérifier","fen":"r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4","color":"w","question":"Comment éviter de s’arrêter au premier coup qui semble actif?","choices":[{"text":"Appliquer le contrôle indiqué, calculer la meilleure réponse adverse et vérifier les conséquences.","correct":true},{"text":"Jouer le premier coup plausible sans réexaminer les menaces.","correct":false},{"text":"Suivre mon plan initial même si la position vient de changer.","correct":false}],"principle":"Génère quelques candidats distincts, puis compare sécurité, menaces et réponse adverse. L’important est de ne pas sélectionner un coup avant d’avoir vu les alternatives forcing.","transfer":"Répète la même routine sur chaque position; après la partie, compare ton calcul à Stockfish et note une seule habitude à corriger.","pitfall":"Ne confonds pas activité apparente et meilleure décision; un coup séduisant peut autoriser une tactique adverse.","hints":["Compare un coup forcing et un coup de développement.","Pour chacun, calcule la meilleure réponse noire."],"sequence":[{"side":"user","uci":"c2c3","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"g8f6","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"user","uci":"d2d4","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"e5d4","explanation":"Après la capture, calcule la meilleure reprise et les lignes qui s’ouvrent."},{"side":"user","uci":"c3d4","explanation":"Après la capture, calcule la meilleure reprise et les lignes qui s’ouvrent."}]},{"id":"precision-05-best-reply","kind":"method","level":"Intermédiaire","title":"Calculer la meilleure réponse adverse","category":"Précision · routine anti-erreurs","author":"SupaChess Académie","program":"Précision · jouer juste et vérifier","book":"Programme original SupaChess · précision par le processus","reference":"Leçon originale · appliquer et vérifier","fen":"rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6","color":"w","question":"Pour tester un candidat, quelle réponse faut-il calculer?","choices":[{"text":"Appliquer le contrôle indiqué, calculer la meilleure réponse adverse et vérifier les conséquences.","correct":true},{"text":"Jouer le premier coup plausible sans réexaminer les menaces.","correct":false},{"text":"Suivre mon plan initial même si la position vient de changer.","correct":false}],"principle":"Teste chaque candidat contre la défense la plus forte que tu trouves, pas contre une réponse coopérative. Si ton idée ne fonctionne qu’avec une faute adverse, elle n’est pas validée.","transfer":"Répète la même routine sur chaque position; après la partie, compare ton calcul à Stockfish et note une seule habitude à corriger.","pitfall":"Ne t’arrête pas à ta variante préférée; cherche activement la réfutation adverse.","hints":["Liste les échecs, captures et menaces adverses après ton candidat.","Puis cherche les coups calmes qui améliorent leur défense."],"sequence":[{"side":"user","uci":"f1e2","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"e7e5","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"user","uci":"d4b3","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"f8e7","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."}]},{"id":"precision-06-recalculate","kind":"method","level":"Intermédiaire","title":"Recalculer après chaque demi-coup","category":"Précision · routine anti-erreurs","author":"SupaChess Académie","program":"Précision · jouer juste et vérifier","book":"Programme original SupaChess · précision par le processus","reference":"Leçon originale · appliquer et vérifier","fen":"r1bqk2r/1pppbppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1 w kq - 4 6","color":"w","question":"Quand dois-tu refaire ton évaluation de la position?","choices":[{"text":"Appliquer le contrôle indiqué, calculer la meilleure réponse adverse et vérifier les conséquences.","correct":true},{"text":"Jouer le premier coup plausible sans réexaminer les menaces.","correct":false},{"text":"Suivre mon plan initial même si la position vient de changer.","correct":false}],"principle":"Après chaque coup adverse, mets à jour menaces, pièces en prise, sécurité des rois et coups candidats. Ton ancien plan ne reste valable que si la nouvelle position le permet.","transfer":"Répète la même routine sur chaque position; après la partie, compare ton calcul à Stockfish et note une seule habitude à corriger.","pitfall":"N’exécute pas une suite mémorisée quand l’adversaire a modifié la position.","hints":["Compare la position actuelle à celle avant …b5.","Le fou est attaqué : vérifie les retraites et les conséquences de chacune."],"sequence":[{"side":"user","uci":"f1e1","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"b7b5","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"user","uci":"a4b3","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"d7d6","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."}]},{"id":"precision-07-captures","kind":"method","level":"Intermédiaire","title":"Vérifier toutes les reprises","category":"Précision · routine anti-erreurs","author":"SupaChess Académie","program":"Précision · jouer juste et vérifier","book":"Programme original SupaChess · précision par le processus","reference":"Leçon originale · appliquer et vérifier","fen":"rnbq1rk1/ppp1bppp/4pn2/3p2B1/2PP4/2N1P3/PP3PPP/R2QKBNR w KQ - 1 6","color":"w","question":"Après un échange possible, comment éviter une reprise tactiquement mauvaise?","choices":[{"text":"Appliquer le contrôle indiqué, calculer la meilleure réponse adverse et vérifier les conséquences.","correct":true},{"text":"Jouer le premier coup plausible sans réexaminer les menaces.","correct":false},{"text":"Suivre mon plan initial même si la position vient de changer.","correct":false}],"principle":"Calcule chaque recapture légale et sa suite : structure, tempo, pièces exposées et échecs intermédiaires peuvent rendre une reprise inférieure.","transfer":"Répète la même routine sur chaque position; après la partie, compare ton calcul à Stockfish et note une seule habitude à corriger.","pitfall":"Ne reprends pas automatiquement avec la pièce la plus proche; cherche d’abord une réponse forcing.","hints":["Repère les prises qui ouvrent une ligne ou déplacent un défenseur.","Vérifie les échecs intermédiaires avant la recapture attendue."],"sequence":[{"side":"user","uci":"g1f3","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"h7h6","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"user","uci":"g5h4","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"b7b6","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."}]},{"id":"precision-08-king-safety","kind":"method","level":"Avancé","title":"Contrôle de sécurité avant une combinaison","category":"Précision · routine anti-erreurs","author":"SupaChess Académie","program":"Précision · jouer juste et vérifier","book":"Programme original SupaChess · précision par le processus","reference":"Leçon originale · appliquer et vérifier","fen":"r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w - - 2 7","color":"w","question":"Avant de lancer une attaque, quelle vérification empêche de laisser ton roi sans défense?","choices":[{"text":"Appliquer le contrôle indiqué, calculer la meilleure réponse adverse et vérifier les conséquences.","correct":true},{"text":"Jouer le premier coup plausible sans réexaminer les menaces.","correct":false},{"text":"Suivre mon plan initial même si la position vient de changer.","correct":false}],"principle":"Compare les menaces de mat, les échecs disponibles et les lignes qui peuvent s’ouvrir autour de ton roi; une attaque ne vaut pas une contre-attaque forcée.","transfer":"Répète la même routine sur chaque position; après la partie, compare ton calcul à Stockfish et note une seule habitude à corriger.","pitfall":"N’évalue pas seulement les chances contre le roi adverse : calcule aussi les échecs que tu vas subir.","hints":["Énumère les échecs adverses dans la position.","Vérifie les lignes ouvertes et les pièces qui défendent ton roi."],"sequence":[{"side":"user","uci":"f1e1","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"a7a6","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"user","uci":"h2h3","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"h7h6","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."}]},{"id":"precision-09-critical-moment","kind":"method","level":"Avancé","title":"Repérer les moments où ralentir","category":"Précision · routine anti-erreurs","author":"SupaChess Académie","program":"Précision · jouer juste et vérifier","book":"Programme original SupaChess · précision par le processus","reference":"Leçon originale · appliquer et vérifier","fen":"r1bq1rk1/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N2/PP1P1PPP/RNBQR1K1 w - - 1 9","color":"w","question":"Quels changements rendent le calcul plus important ici?","choices":[{"text":"Appliquer le contrôle indiqué, calculer la meilleure réponse adverse et vérifier les conséquences.","correct":true},{"text":"Jouer le premier coup plausible sans réexaminer les menaces.","correct":false},{"text":"Suivre mon plan initial même si la position vient de changer.","correct":false}],"principle":"Accorde davantage d’attention aux échanges, ruptures de pions, rois exposés et pièces attaquées : ces changements modifient rapidement les options tactiques.","transfer":"Répète la même routine sur chaque position; après la partie, compare ton calcul à Stockfish et note une seule habitude à corriger.","pitfall":"Ne répartis pas ton temps de façon identique à chaque coup; une position qui change exige un nouveau calcul.","hints":["Le pion c3 prépare une rupture centrale.","Calcule ce qui se passe si le centre s’ouvre."],"sequence":[{"side":"user","uci":"h2h3","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"c6a5","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"user","uci":"b3c2","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"c7c5","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."}]},{"id":"precision-10-quiet-move","kind":"method","level":"Avancé","title":"Ne pas forcer quand la position est stable","category":"Précision · routine anti-erreurs","author":"SupaChess Académie","program":"Précision · jouer juste et vérifier","book":"Programme original SupaChess · précision par le processus","reference":"Leçon originale · appliquer et vérifier","fen":"rnbq1rk1/ppp1bppp/4pn2/3p4/2PP4/2N1PN2/PP3PPP/R1BQKB1R w KQ - 1 6","color":"w","question":"S’il n’existe pas de combinaison forcée, que recherches-tu?","choices":[{"text":"Appliquer le contrôle indiqué, calculer la meilleure réponse adverse et vérifier les conséquences.","correct":true},{"text":"Jouer le premier coup plausible sans réexaminer les menaces.","correct":false},{"text":"Suivre mon plan initial même si la position vient de changer.","correct":false}],"principle":"Améliore une pièce, renforce une case ou empêche le plan adverse. La précision vient aussi du choix d’un coup utile qui conserve la position.","transfer":"Répète la même routine sur chaque position; après la partie, compare ton calcul à Stockfish et note une seule habitude à corriger.","pitfall":"Ne crée pas une attaque ou un sacrifice uniquement pour obtenir un coup spectaculaire.","hints":["Repère ta pièce la moins active.","Compare son amélioration à une rupture immédiate."],"sequence":[{"side":"user","uci":"f1d3","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"d5c4","explanation":"Après la capture, calcule la meilleure reprise et les lignes qui s’ouvrent."},{"side":"user","uci":"d3c4","explanation":"Après la capture, calcule la meilleure reprise et les lignes qui s’ouvrent."},{"side":"book","uci":"c7c5","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."}]},{"id":"precision-11-defense-first","kind":"method","level":"Expert","title":"Trouver la défense avant l’attaque","category":"Précision · routine anti-erreurs","author":"SupaChess Académie","program":"Précision · jouer juste et vérifier","book":"Programme original SupaChess · précision par le processus","reference":"Leçon originale · appliquer et vérifier","fen":"r1bqk1nr/pppp1ppp/2n5/b7/2BpP3/2P2N2/P4PPP/RNBQ1RK1 b kq - 1 7","color":"b","question":"Noirs jouent. Quel ordre de recherche aide à éviter une erreur sous pression?","choices":[{"text":"Appliquer le contrôle indiqué, calculer la meilleure réponse adverse et vérifier les conséquences.","correct":true},{"text":"Jouer le premier coup plausible sans réexaminer les menaces.","correct":false},{"text":"Suivre mon plan initial même si la position vient de changer.","correct":false}],"principle":"Cherche d’abord les échecs, captures et menaces de l’adversaire, puis les défenses actives et les échanges qui neutralisent son attaque.","transfer":"Répète la même routine sur chaque position; après la partie, compare ton calcul à Stockfish et note une seule habitude à corriger.","pitfall":"Ne cherche pas uniquement un contre-jeu; une menace adverse non traitée peut être décisive.","hints":["Le pion blanc peut avancer en e5 avec tempo.","Vérifie si une défense intermédiaire ou une contre-capture existe."],"sequence":[{"side":"user","uci":"g8f6","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"e4e5","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"user","uci":"d7d5","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"e5f6","explanation":"Après la capture, calcule la meilleure reprise et les lignes qui s’ouvrent."},{"side":"user","uci":"d5c4","explanation":"Après la capture, calcule la meilleure reprise et les lignes qui s’ouvrent."}]},{"id":"precision-12-engine-review","kind":"method","level":"Expert","title":"Analyser sans se laisser dicter le coup","category":"Précision · routine anti-erreurs","author":"SupaChess Académie","program":"Précision · jouer juste et vérifier","book":"Programme original SupaChess · précision par le processus","reference":"Leçon originale · appliquer et vérifier","fen":"r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4","color":"w","question":"Comment tirer un apprentissage durable de Stockfish après la partie?","choices":[{"text":"Appliquer le contrôle indiqué, calculer la meilleure réponse adverse et vérifier les conséquences.","correct":true},{"text":"Jouer le premier coup plausible sans réexaminer les menaces.","correct":false},{"text":"Suivre mon plan initial même si la position vient de changer.","correct":false}],"principle":"Note d’abord ton candidat et ta variante sans moteur. Ensuite compare la première réponse adverse, la ligne principale et l’écart d’évaluation; formule la cause en mots observables.","transfer":"Répète la même routine sur chaque position; après la partie, compare ton calcul à Stockfish et note une seule habitude à corriger.","pitfall":"Ne copie pas une longue variante sans comprendre quelle décision l’a rendue nécessaire.","hints":["Compare ta réponse prévue à la meilleure ligne calculée.","Identifie le premier demi-coup où ton analyse diverge."],"sequence":[{"side":"user","uci":"e1g1","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"f8c5","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"user","uci":"d2d3","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"d7d6","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."}]},{"id":"precision-13-error-log","kind":"method","level":"Expert","title":"Transformer chaque imprécision en exercice","category":"Précision · routine anti-erreurs","author":"SupaChess Académie","program":"Précision · jouer juste et vérifier","book":"Programme original SupaChess · précision par le processus","reference":"Leçon originale · appliquer et vérifier","fen":"r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 5","color":"w","question":"Que faut-il conserver après avoir trouvé une erreur dans une partie?","choices":[{"text":"Appliquer le contrôle indiqué, calculer la meilleure réponse adverse et vérifier les conséquences.","correct":true},{"text":"Jouer le premier coup plausible sans réexaminer les menaces.","correct":false},{"text":"Suivre mon plan initial même si la position vient de changer.","correct":false}],"principle":"Classe la cause précise, crée une position d’entraînement et refais-la plus tard sans indice; le progrès se mesure à la disparition du même type d’erreur.","transfer":"Répète la même routine sur chaque position; après la partie, compare ton calcul à Stockfish et note une seule habitude à corriger.","pitfall":"Ne te contente pas de lire la bonne réponse une fois et de passer à autre chose.","hints":["Nomme le défaut : menace ignorée, calcul incomplet, pièce en prise ou plan inadéquat.","Transforme-le en question que tu peux résoudre à nouveau."],"sequence":[{"side":"user","uci":"e1g1","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"f8e7","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"user","uci":"f1e1","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"b7b5","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."}]},{"id":"precision-14-spaced-practice","kind":"method","level":"Expert","title":"Répéter pour consolider sans mémoriser aveuglément","category":"Précision · routine anti-erreurs","author":"SupaChess Académie","program":"Précision · jouer juste et vérifier","book":"Programme original SupaChess · précision par le processus","reference":"Leçon originale · appliquer et vérifier","fen":"rnbqk2r/ppp1bppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR w KQkq - 4 5","color":"w","question":"Comment vérifier qu’un réflexe est vraiment acquis?","choices":[{"text":"Appliquer le contrôle indiqué, calculer la meilleure réponse adverse et vérifier les conséquences.","correct":true},{"text":"Jouer le premier coup plausible sans réexaminer les menaces.","correct":false},{"text":"Suivre mon plan initial même si la position vient de changer.","correct":false}],"principle":"Revois les mêmes familles de positions à distance, avec des variantes et sans indice; explique le principe puis calcule la meilleure réponse adverse.","transfer":"Répète la même routine sur chaque position; après la partie, compare ton calcul à Stockfish et note une seule habitude à corriger.","pitfall":"Ne confonds pas reconnaissance d’une position déjà vue et capacité à appliquer le principe dans une position nouvelle.","hints":["Résous d’abord sans voir le thème.","Explique ensuite ce qui change par rapport à la position révisée."],"sequence":[{"side":"user","uci":"e2e3","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"e8g8","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"user","uci":"g1f3","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"h7h6","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."}]},{"id":"precision-15-measurement","kind":"method","level":"Expert","title":"Interpréter la précision sans courir après un chiffre","category":"Précision · routine anti-erreurs","author":"SupaChess Académie","program":"Précision · jouer juste et vérifier","book":"Programme original SupaChess · précision par le processus","reference":"Leçon originale · appliquer et vérifier","fen":"r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4","color":"w","question":"Comment utiliser une précision proche de 100 % sans confondre chiffre et maîtrise?","choices":[{"text":"Appliquer le contrôle indiqué, calculer la meilleure réponse adverse et vérifier les conséquences.","correct":true},{"text":"Jouer le premier coup plausible sans réexaminer les menaces.","correct":false},{"text":"Suivre mon plan initial même si la position vient de changer.","correct":false}],"principle":"Sers-toi du pourcentage comme d’un indicateur sur les parties analysées; regarde aussi le nombre de demi-coups, les erreurs récurrentes, la difficulté des positions et leur évolution sur plusieurs parties.","transfer":"Répète la même routine sur chaque position; après la partie, compare ton calcul à Stockfish et note une seule habitude à corriger.","pitfall":"Ne prends pas un indice pour une preuve, ni 100 % comme une garantie de maîtrise générale : une partie simple ou courte n’éprouve pas toutes les compétences.","hints":["Compare plusieurs parties de difficulté différente.","Regarde les types d’erreurs et les situations où elles reviennent."],"sequence":[{"side":"user","uci":"e1g1","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"g8f6","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"user","uci":"d2d3","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."},{"side":"book","uci":"d7d6","explanation":"Après ce demi-coup, mets à jour les menaces et compare la meilleure réponse adverse."}]}];
  LESSONS.push(...PRECISION_ROUTINE_LESSONS);

  // Original five-step routine: inspect threats, generate candidates, calculate, compare, blunder-check.
  LESSONS.push(...[{"id":"best-move-method-01-threats","kind":"method","level":"Débutant","title":"Étape 1 · Lire les menaces adverses","category":"Méthode de réflexion · calcul avant chaque coup","author":"SupaChess Académie","program":"Méthode · trouver le meilleur coup","book":"Programme original SupaChess · méthode du meilleur coup","reference":"Leçon originale · position et calcul vérifiés","fen":"r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 5","color":"w","question":"Après ...Cf6, quelle vérification doit précéder ton plan ?","choices":[{"text":"Repérer la pression sur e4 et les autres échecs, prises et menaces noirs.","correct":true},{"text":"Continuer automatiquement le développement sans regarder le dernier coup.","correct":false},{"text":"Chercher uniquement une attaque contre le roi noir.","correct":false}],"principle":"Le dernier coup adverse change la position : identifie ce qu’il attaque, ce qu’il prépare et les coups forcing dont il dispose.","transfer":"Après chaque coup adverse, nomme sa menace en une phrase avant de choisir ton plan.","pitfall":"Ne confonds pas un coup qui paraît naturel avec un coup qui répond aux besoins de la position.","hints":["Le cavalier en f6 met le pion e4 sous pression.","Compare Bc2 et un coup qui ignorerait la pression centrale."],"sequence":[{"side":"user","uci":"a4b3","explanation":"Le fou se replie sur une case sûre et continue de soutenir le centre."},{"side":"book","uci":"d7d5","explanation":"Les Noirs cherchent immédiatement la rupture centrale : réévalue la position."}]},{"id":"best-move-method-02-candidates","kind":"method","level":"Débutant","title":"Étape 2 · Former les coups candidats","category":"Méthode de réflexion · calcul avant chaque coup","author":"SupaChess Académie","program":"Méthode · trouver le meilleur coup","book":"Programme original SupaChess · méthode du meilleur coup","reference":"Leçon originale · position et calcul vérifiés","fen":"r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 5","color":"w","question":"Quel ordre aide à ne pas oublier une ressource forcing ?","choices":[{"text":"Lister les échecs, les captures, les menaces, puis les coups de plan.","correct":true},{"text":"Choisir un seul coup et calculer seulement s’il semble brillant.","correct":false},{"text":"Écarter les captures et les échecs avant de regarder la position.","correct":false}],"principle":"CCT signifie Checks, Captures, Threats : examine échecs, prises et menaces, puis ajoute les coups de plan.","transfer":"Écris trois candidats distincts avant de calculer; pour chacun, vérifie les réponses adverses.","pitfall":"CCT est une méthode de recherche, pas une obligation de jouer un échec ou une prise.","hints":["Commence par les coups qui forcent immédiatement une réponse.","Ajoute ensuite les menaces et les coups de développement utiles."],"sequence":[{"side":"user","uci":"d2d4","explanation":"Tu proposes la rupture centrale comme coup candidat."},{"side":"book","uci":"e5d4","explanation":"Les Noirs prennent le pion : il faut calculer la suite, pas arrêter l’analyse."},{"side":"user","uci":"f3d4","explanation":"Tu reprends avec le cavalier et développes une pièce avec tempo."}]},{"id":"best-move-method-03-calculate","kind":"method","level":"Intermédiaire","title":"Étape 3 · Calculer la meilleure défense","category":"Méthode de réflexion · calcul avant chaque coup","author":"SupaChess Académie","program":"Méthode · trouver le meilleur coup","book":"Programme original SupaChess · méthode du meilleur coup","reference":"Leçon originale · position et calcul vérifiés","fen":"r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 5","color":"w","question":"Après 1.d4, quelle suite respecte le mieux la règle de calcul ?","choices":[{"text":"Calculer une réponse active comme ...exd4, puis les reprises et contre-menaces.","correct":true},{"text":"Supposer que les Noirs joueront une réponse passive qui m’arrange.","correct":false},{"text":"S’arrêter dès que mon premier coup paraît logique.","correct":false}],"principle":"Pour chaque candidat, calcule au moins ton coup, la meilleure réponse adverse et ta suite; prolonge jusqu’à ce que la position soit compréhensible.","transfer":"Annonce les coups forcing des deux camps, puis vérifie la position finale et le matériel.","pitfall":"Une variante n’est pas calculée tant que tu as choisi la réponse adverse que tu préfères.","hints":["Après d4, cherche d’abord les prises noires au centre.","Après chaque reprise, vérifie les échecs et les pièces attaquées."],"sequence":[{"side":"user","uci":"d2d4","explanation":"Le coup candidat ouvre le centre."},{"side":"book","uci":"e5d4","explanation":"La réponse la plus directe prend le pion avancé."},{"side":"user","uci":"f3d4","explanation":"Le cavalier reprend; compare maintenant les réponses forcing."},{"side":"book","uci":"f8b4","explanation":"Le fou développe avec échec et modifie le calcul."},{"side":"user","uci":"b1c3","explanation":"Tu interposes le cavalier et développes une pièce."}]},{"id":"best-move-method-04-compare","kind":"method","level":"Intermédiaire","title":"Étape 4 · Comparer les candidats","category":"Méthode de réflexion · calcul avant chaque coup","author":"SupaChess Académie","program":"Méthode · trouver le meilleur coup","book":"Programme original SupaChess · méthode du meilleur coup","reference":"Leçon originale · position et calcul vérifiés","fen":"r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 5","color":"w","question":"Quel critère permet de départager un coup de plan et une rupture immédiate ?","choices":[{"text":"Comparer les positions après les meilleures réponses : sécurité, activité, matériel et initiative.","correct":true},{"text":"Choisir toujours le coup qui avance le plus de pions.","correct":false},{"text":"Choisir le premier candidat parce qu’il est le plus facile à visualiser.","correct":false}],"principle":"Compare les conséquences concrètes de chaque candidat, y compris la meilleure défense adverse et les risques pour ton roi.","transfer":"Pour deux candidats, note une force, un risque et la position obtenue après la réponse adverse.","pitfall":"Un coup qui crée une menace peut aussi laisser une faiblesse ou permettre une contre-menace.","hints":["Compare le contrôle du centre après chaque réponse.","N’oublie pas sécurité du roi et activité des pièces dans le bilan."],"sequence":[{"side":"user","uci":"c2c3","explanation":"Tu prépares le centre et limites certaines cases du fou adverse."},{"side":"book","uci":"d7d6","explanation":"Les Noirs consolident e5 et gardent plusieurs options."},{"side":"user","uci":"d2d4","explanation":"Tu compares maintenant cette préparation à une rupture immédiate."},{"side":"book","uci":"e5d4","explanation":"Les Noirs échangent au centre; calcule la reprise."},{"side":"user","uci":"c3d4","explanation":"La reprise ouvre le centre et permet d’évaluer la structure obtenue."}]},{"id":"best-move-method-05-final-check","kind":"method","level":"Avancé","title":"Étape 5 · Faire le contrôle anti-gaffe","category":"Méthode de réflexion · calcul avant chaque coup","author":"SupaChess Académie","program":"Méthode · trouver le meilleur coup","book":"Programme original SupaChess · méthode du meilleur coup","reference":"Leçon originale · position et calcul vérifiés","fen":"4r1k1/8/8/8/8/8/4Q3/6K1 w - - 0 1","color":"w","question":"Avant de jouer Qxe8+, quel contrôle final est essentiel ?","choices":[{"text":"Vérifier les réponses au check, les cases du roi et les pièces qui resteront en prise.","correct":true},{"text":"Jouer immédiatement parce que la tour est attaquée.","correct":false},{"text":"Vérifier seulement si mon coup donne échec, puis arrêter le calcul.","correct":false}],"principle":"Avant de jouer, relance le calcul adverse : échecs, captures, menaces, sécurité du roi et pièces non défendues.","transfer":"Après ton choix, imagine la meilleure réponse adverse et contrôle la position obtenue avant de déplacer la pièce.","pitfall":"Un échec ou une prise spectaculaire peut être mauvais si la réponse adverse gagne davantage.","hints":["La tour e8 peut être prise, mais la réponse du roi doit être vérifiée.","Après Qxe8+, teste les cases légales du roi noir."],"sequence":[{"side":"user","uci":"e2e8","explanation":"Tu prends la tour avec échec; cherche les cases de fuite légales."},{"side":"book","uci":"g8g7","explanation":"Le roi se déplace; vérifie que ton échec n’a pas laissé une pièce en prise."}]}]);

  // Progressive original path: recognize the signal, name the motif, then verify the concrete position.
  LESSONS.push(...[
  {
    "id": "pattern-signals-edge-knight-basic",
    "program": "Carlsen · reconnaissance des motifs",
    "title": "Lire les sorties d’un cavalier au bord",
    "category": "Signaux · Mobilité et pièces enfermées",
    "level": "Débutant",
    "author": "SupaChess Académie",
    "book": "Parcours original SupaChess",
    "reference": "Leçon originale · Position d’entraînement",
    "fen": "k7/6pb/8/8/7N/5P2/6B1/7K b - - 0 1",
    "color": "b",
    "question": "Avant de jouer …g5 pour attaquer le cavalier h4, comment vérifier s’il peut se sauver ?",
    "choices": [
      {
        "text": "Énumérer f3, f5, g2 et g6, puis vérifier occupation et contrôle de chaque case.",
        "correct": true
      },
      {
        "text": "Conclure qu’un cavalier au bord est toujours piégé.",
        "correct": false
      },
      {
        "text": "Compter seulement le matériel sans regarder les cases de fuite.",
        "correct": false
      }
    ],
    "principle": "Après …g5, f3 et g2 sont occupées par des pièces blanches; f5 et g6 sont contrôlées par le fou h7. Le motif vient de la position concrète, pas de la seule présence du cavalier au bord.",
    "transfer": "Pour chaque pièce attaquée, liste ses cases légales; classe-les selon qu’elles sont occupées, contrôlées ou sûres, puis vérifie si la pièce qui contrôle peut réellement capturer.",
    "pitfall": "Ne traite pas « cavalier au bord » comme une règle automatique.",
    "pitfallReason": "Seules les cases de fuite et les réponses adverses confirment qu’une pièce est réellement enfermée.",
    "hints": [
      "Le cavalier h4 n’a que quatre sauts possibles.",
      "Vérifie f3 et g2, puis trace la diagonale du fou h7."
    ],
    "sequence": [
      {
        "side": "user",
        "uci": "g7g5",
        "explanation": "…g5 attaque le cavalier. La vérification des quatre sorties révèle que chacune est occupée ou contrôlée."
      }
    ]
  },
  {
    "id": "pattern-signals-capture-checker",
    "program": "Carlsen · reconnaissance des motifs",
    "title": "Répondre à l’échec en capturant l’attaquant",
    "category": "Signaux · Échec et pièce en prise",
    "level": "Débutant",
    "author": "SupaChess Académie",
    "book": "Parcours original SupaChess",
    "reference": "Leçon originale · Position d’entraînement",
    "fen": "4k3/8/8/8/8/8/3q4/3RK3 w - - 0 1",
    "color": "w",
    "question": "La dame noire donne échec et se trouve devant ta tour. Quelle réponse légale résout l’échec ?",
    "choices": [
      {
        "text": "Rxd2 : prendre la dame avec la tour.",
        "correct": true
      },
      {
        "text": "Jouer un coup de développement sans traiter l’échec.",
        "correct": false
      },
      {
        "text": "Déplacer une pièce qui ne met pas le roi à l’abri.",
        "correct": false
      }
    ],
    "principle": "L’échec impose une réponse immédiate. Ici, la tour d1 peut capturer la dame d2 et supprimer l’attaquant.",
    "transfer": "Quand ton roi est en échec, vérifie les prises de l’attaquant, les interpositions possibles et les cases de fuite.",
    "pitfall": "Ne poursuis pas ton plan tant que l’échec n’est pas résolu.",
    "pitfallReason": "Un coup qui laisse son roi en échec est illégal.",
    "hints": [
      "Identifie la pièce qui attaque le roi e1.",
      "La tour d1 peut atteindre d2."
    ],
    "sequence": [
      {
        "side": "user",
        "uci": "d1d2",
        "explanation": "Rxd2 capture la dame qui donnait échec."
      }
    ]
  },
  {
    "id": "pattern-signals-isolated-pawn",
    "program": "Carlsen · reconnaissance des motifs",
    "title": "Reconnaître et cibler un pion isolé",
    "category": "Motifs positionnels · Structure de pions",
    "level": "Intermédiaire",
    "author": "SupaChess Académie",
    "book": "Parcours original SupaChess",
    "reference": "Leçon originale · Position d’entraînement",
    "fen": "4k3/8/2p5/8/3P4/8/8/4K3 b - - 0 1",
    "color": "b",
    "question": "Le pion d4 n’a aucun pion blanc sur les colonnes voisines. Quel coup crée une attaque directe contre cette cible ?",
    "choices": [
      {
        "text": "…c5 : le pion c6 avance et attaque d4.",
        "correct": true
      },
      {
        "text": "Déplacer le roi sans améliorer la pression sur d4.",
        "correct": false
      },
      {
        "text": "Pousser un pion de l’aile sans lien avec la cible.",
        "correct": false
      }
    ],
    "principle": "Le pion d4 est isolé : aucun pion voisin ne peut le soutenir. …c5 l’attaque directement, sans garantir à lui seul qu’il sera gagné.",
    "transfer": "Repère les pions isolés, arriérés ou fixés; cherche comment les attaquer, puis vérifie les défenses adverses.",
    "pitfall": "Un pion faible est une cible, pas un gain automatique.",
    "pitfallReason": "Le défenseur peut le protéger par une pièce ou créer du contre-jeu.",
    "hints": [
      "Vérifie quelles cases le pion c6 contrôlera après son avance.",
      "Un pion noir en c5 attaque d4."
    ],
    "sequence": [
      {
        "side": "user",
        "uci": "c6c5",
        "explanation": "…c5 attaque le pion isolé d4; les défenses blanches restent à calculer."
      }
    ]
  },
  {
    "id": "pattern-signals-knight-outpost",
    "program": "Carlsen · reconnaissance des motifs",
    "title": "Installer un cavalier sur un avant-poste",
    "category": "Motifs positionnels · Cases fortes",
    "level": "Intermédiaire",
    "author": "SupaChess Académie",
    "book": "Parcours original SupaChess",
    "reference": "Leçon originale · Position d’entraînement",
    "fen": "4k3/8/3p4/4p3/4PN2/8/8/4K3 w - - 0 1",
    "color": "w",
    "question": "Quelle case centrale ton pion e4 soutient-il, où le cavalier devient difficile à chasser par un pion ?",
    "choices": [
      {
        "text": "Nd5 : le pion e4 soutient le cavalier sur d5.",
        "correct": true
      },
      {
        "text": "Reculer le cavalier sans examiner les cases centrales.",
        "correct": false
      },
      {
        "text": "Échanger le pion e4 sans raison positionnelle.",
        "correct": false
      }
    ],
    "principle": "Nd5 place le cavalier sur une case avancée soutenue par e4. Les pions noirs d6 et e5 ne peuvent pas le chasser directement.",
    "transfer": "Un avant-poste est une case avancée, difficile à contester par un pion et soutenue par ta structure. Vérifie les échanges et les pièces adverses.",
    "pitfall": "Une case centrale n’est pas automatiquement un avant-poste.",
    "pitfallReason": "Si l’adversaire peut chasser ou échanger le cavalier, l’installation peut perdre du temps.",
    "hints": [
      "Le pion e4 contrôle d5.",
      "Depuis f4, le cavalier peut atteindre d5."
    ],
    "sequence": [
      {
        "side": "user",
        "uci": "f4d5",
        "explanation": "Nd5 installe le cavalier sur une case soutenue par e4 et difficile à attaquer avec un pion."
      }
    ]
  },
  {
    "id": "pattern-signals-open-file",
    "program": "Carlsen · reconnaissance des motifs",
    "title": "Envahir par une colonne ouverte",
    "category": "Plans · Colonnes ouvertes",
    "level": "Intermédiaire",
    "author": "SupaChess Académie",
    "book": "Parcours original SupaChess",
    "reference": "Leçon originale · Position d’entraînement",
    "fen": "4k3/8/8/8/8/8/8/R3K3 w - - 0 1",
    "color": "w",
    "question": "La colonne a ne contient aucun pion. Quel coup actif utilise cette colonne pour créer une menace au roi ?",
    "choices": [
      {
        "text": "Ra8+ : la tour entre sur la huitième rangée et donne échec.",
        "correct": true
      },
      {
        "text": "Déplacer le roi alors que la tour peut pénétrer.",
        "correct": false
      },
      {
        "text": "Pousser un pion inexistant sur la colonne a.",
        "correct": false
      }
    ],
    "principle": "Sur une colonne ouverte, Ra8+ active la tour et oblige le roi noir à répondre à l’échec.",
    "transfer": "Sur une colonne ouverte, cherche une entrée sur la rangée adverse, une cible ou une possibilité de doubler les tours; calcule ensuite les réponses forcées.",
    "pitfall": "Une colonne ouverte n’est utile que si la tour peut l’occuper sans être perdue.",
    "pitfallReason": "Évalue les cases contrôlées et les contre-attaques avant de pénétrer.",
    "hints": [
      "La colonne a est entièrement libre.",
      "La tour a1 peut atteindre a8 et attaquer le roi e8 sur la rangée."
    ],
    "sequence": [
      {
        "side": "user",
        "uci": "a1a8",
        "explanation": "Ra8+ exploite la colonne ouverte et donne échec au roi noir."
      }
    ]
  },
  {
    "id": "pattern-signals-absolute-pin",
    "program": "Carlsen · reconnaissance des motifs",
    "title": "Reconnaître et lever un clouage absolu",
    "category": "Motifs tactiques · Clouage",
    "level": "Avancé",
    "author": "SupaChess Académie",
    "book": "Parcours original SupaChess",
    "reference": "Leçon originale · Position d’entraînement",
    "fen": "3qk3/pp6/2n5/1B6/8/8/8/4K3 b - - 0 1",
    "color": "b",
    "question": "Le fou b5 aligne le cavalier c6 et le roi e8. Quel coup sort le roi de la diagonale et libère le cavalier ?",
    "choices": [
      {
        "text": "…Kf8 : le roi quitte la diagonale du fou.",
        "correct": true
      },
      {
        "text": "Déplacer le cavalier cloué comme si le roi n’était pas derrière.",
        "correct": false
      },
      {
        "text": "Pousser un pion sans traiter l’alignement.",
        "correct": false
      }
    ],
    "principle": "Le fou b5, le cavalier c6 et le roi e8 sont alignés : le cavalier est cloué absolument. …Kf8 déplace le roi hors de la diagonale et libère le cavalier.",
    "transfer": "Dans un clouage absolu, la pièce ne peut pas bouger si cela expose son roi. Cherche à déplacer le roi, interposer une pièce ou échanger l’attaquant.",
    "pitfall": "Ne confonds pas clouage absolu au roi et clouage relatif à une dame ou une tour.",
    "pitfallReason": "Une pièce clouée au roi ne peut légalement pas bouger; une pièce clouée à une pièce plus précieuse peut parfois bouger si le calcul le permet.",
    "hints": [
      "Trace la diagonale b5–c6–d7–e8.",
      "Sortir le roi de cette diagonale enlève la contrainte."
    ],
    "sequence": [
      {
        "side": "user",
        "uci": "e8f8",
        "explanation": "…Kf8 quitte la diagonale d’échec et libère le cavalier c6."
      }
    ]
  },
  {
    "id": "pattern-signals-fork-two-targets",
    "program": "Carlsen · reconnaissance des motifs",
    "title": "Repérer une fourchette à deux cibles",
    "category": "Motifs tactiques · Fourchette",
    "level": "Avancé",
    "author": "SupaChess Académie",
    "book": "Parcours original SupaChess",
    "reference": "Leçon originale · Position d’entraînement",
    "fen": "3qk2r/8/8/6N1/8/8/8/4KR2 w - - 0 1",
    "color": "w",
    "question": "Quel saut attaque simultanément la dame d8 et la tour h8, tout en restant protégé par la tour f1 ?",
    "choices": [
      {
        "text": "Nf7 : le cavalier attaque les deux pièces noires.",
        "correct": true
      },
      {
        "text": "Déplacer la tour f1 sans créer de menace.",
        "correct": false
      },
      {
        "text": "Reculer le cavalier en laissant les cibles tranquilles.",
        "correct": false
      }
    ],
    "principle": "Nf7 attaque la dame d8 et la tour h8. La tour blanche f1 protège f7; l’adversaire doit traiter les deux menaces.",
    "transfer": "Pour une fourchette, identifie chaque cible, vérifie la case d’arrivée puis calcule si le roi ou une autre pièce peut prendre le cavalier.",
    "pitfall": "Une double attaque ne gagne rien si la pièce qui la crée peut être capturée sans compensation.",
    "pitfallReason": "Vérifie les défenses de la case d’arrivée et les réponses intermédiaires.",
    "hints": [
      "Le cavalier g5 peut atteindre f7.",
      "Depuis f7, il attaque d8 et h8; vérifie la protection de f7."
    ],
    "sequence": [
      {
        "side": "user",
        "uci": "g5f7",
        "explanation": "Nf7 crée la fourchette; la tour f1 défend le cavalier sur f7."
      }
    ]
  },
  {
    "id": "pattern-signals-back-rank-mate",
    "program": "Carlsen · reconnaissance des motifs",
    "title": "Reconnaître le mat du fond",
    "category": "Signaux tactiques · Sécurité du roi",
    "level": "Expert",
    "author": "SupaChess Académie",
    "book": "Parcours original SupaChess",
    "reference": "Leçon originale · Position d’entraînement",
    "fen": "2k5/8/8/8/8/8/4rPPP/6K1 b - - 0 1",
    "color": "b",
    "question": "Le roi blanc est enfermé derrière ses propres pions. Quel coup de tour donne mat sur la première rangée ?",
    "choices": [
      {
        "text": "…Re1# : la tour couvre les cases de fuite et le roi ne peut ni la prendre ni bloquer.",
        "correct": true
      },
      {
        "text": "Déplacer le roi noir sans exploiter le réseau de mat.",
        "correct": false
      },
      {
        "text": "Pousser un pion alors qu’un mat est disponible.",
        "correct": false
      }
    ],
    "principle": "Re1# donne échec et mat : la tour attaque le roi g1; f1 et h1 sont contrôlées, les pions blancs occupent g2, f2 et h2 et aucune pièce ne peut interposer.",
    "transfer": "Avant de conclure au mat du fond, vérifie toutes les cases de fuite, les captures de la tour et les interpositions légales.",
    "pitfall": "Un roi caché derrière ses pions n’est pas toujours maté.",
    "pitfallReason": "Une case de fuite, une prise ou une pièce interposée peut sauver la partie; seul l’examen des réponses légales confirme le mat.",
    "hints": [
      "La tour e2 peut descendre sur la première rangée.",
      "Après Re1+, vérifie f1, h1, les prises et toutes les interpositions."
    ],
    "sequence": [
      {
        "side": "user",
        "uci": "e2e1",
        "explanation": "Re1# est légal et laisse le roi blanc sans réponse. L’échiquier confirme l’échec et mat."
      }
    ]
  }
]);

  // Additional original weak-signal exercises based on the supplied transcript.
  LESSONS.push(...[
  {
    "id": "pattern-signals-pawn-defense-vacated",
    "program": "Carlsen · reconnaissance des motifs",
    "title": "Recompter les défenseurs après une poussée de pion",
    "category": "Signaux tactiques · Défenseur déplacé",
    "level": "Avancé",
    "author": "SupaChess Académie",
    "book": "Parcours original SupaChess",
    "reference": "Leçon originale · Position d’entraînement",
    "fen": "6k1/5p1p/5bp1/5Q2/8/3B4/8/2K5 w - - 0 1",
    "color": "w",
    "question": "Le pion noir vient d’avancer de g7 à g6. Pourquoi le fou f6 est-il maintenant prenable ?",
    "choices": [
      {
        "text": "Le pion g7 ne défend plus f6 depuis g6; Qxf6 prend le fou sans reprise de pion.",
        "correct": true
      },
      {
        "text": "Un fou devant le roi est toujours sans défense.",
        "correct": false
      },
      {
        "text": "La poussée a ouvert une diagonale du roi blanc vers f6.",
        "correct": false
      }
    ],
    "principle": "Avant l’avance, le pion g7 défendait f6. En g6, il ne protège plus cette case. La dame blanche peut prendre le fou; vérifie ensuite les autres pièces capables de reprendre.",
    "transfer": "Après chaque poussée de pion, recalcule les cases attaquées et défendues : le pion abandonne certaines cases tout en en contrôlant d’autres.",
    "pitfall": "Une pièce précédemment défendue ne le reste pas automatiquement après le mouvement de son défenseur.",
    "pitfallReason": "Un défenseur peut bouger, être échangé, cloué ou devenir incapable de reprendre.",
    "hints": [
      "Compare les cases attaquées par le pion en g7 puis en g6.",
      "La dame f5 peut capturer le fou f6."
    ],
    "sequence": [
      {
        "side": "user",
        "uci": "f5f6",
        "explanation": "Qxf6 prend le fou : après …g6, le pion ne défend plus f6."
      }
    ]
  },
  {
    "id": "pattern-signals-combined-fork",
    "program": "Carlsen · reconnaissance des motifs",
    "title": "Combiner une fourchette et une pièce contrainte",
    "category": "Motifs tactiques · Fourchette et pièces restreintes",
    "level": "Expert",
    "author": "SupaChess Académie",
    "book": "Parcours original SupaChess",
    "reference": "Leçon originale · Position d’entraînement",
    "fen": "8/2r3k1/4b3/8/5N2/8/8/K7 w - - 0 1",
    "color": "w",
    "question": "Le cavalier f4 peut prendre le fou e6 avec échec. Quel motif crée-t-il aussi contre le roi g7 et la tour c7 ?",
    "choices": [
      {
        "text": "Nxe6+ : le cavalier donne échec au roi et attaque la tour.",
        "correct": true
      },
      {
        "text": "Échanger le cavalier contre le fou sans créer de menace supplémentaire.",
        "correct": false
      },
      {
        "text": "Reculer le cavalier sans exploiter les deux cibles.",
        "correct": false
      }
    ],
    "principle": "Nxe6+ combine une prise et une fourchette : le roi doit répondre à l’échec tandis que la tour c7 est attaquée. Vérifie les prises possibles du cavalier et la meilleure réponse adverse.",
    "transfer": "Un signal sert à choisir les candidats. Calcule ensuite les coups forcing et les meilleures réponses; ne balaie pas mécaniquement tous les échecs, prises et menaces à chaque position.",
    "pitfall": "Une fourchette apparente ne garantit pas un gain.",
    "pitfallReason": "L’adversaire peut capturer le cavalier, interposer une pièce ou déplacer une cible avec tempo.",
    "hints": [
      "Depuis e6, le cavalier attaque g7 et c7.",
      "Après l’échec, vérifie aussi la sécurité du cavalier."
    ],
    "sequence": [
      {
        "side": "user",
        "uci": "f4e6",
        "explanation": "Nxe6+ donne échec et attaque simultanément la tour c7; calcule maintenant les réponses légales du roi."
      }
    ]
  }
]);

  // Transfer and counterexample exercises for signal recognition.
  LESSONS.push(...[
  {
    "id": "pattern-signals-edge-knight-variation",
    "program": "Carlsen · reconnaissance des motifs",
    "title": "Confirmer le piège du cavalier dans une autre position",
    "category": "Signaux · Mobilité et pièces enfermées",
    "level": "Intermédiaire",
    "author": "SupaChess Académie",
    "book": "Parcours original SupaChess",
    "reference": "Leçon originale · Position de transfert",
    "fen": "6k1/bp6/8/8/N7/2B5/1P6/7K b - - 0 1",
    "color": "b",
    "question": "Après …b5, comment vérifier que le cavalier a4 n’a aucune retraite sûre ?",
    "choices": [
      {
        "text": "b2 et c3 sont occupées; le fou a7 contrôle b6 et c5.",
        "correct": true
      },
      {
        "text": "Le cavalier est au bord, donc il est forcément perdu.",
        "correct": false
      },
      {
        "text": "Il suffit de compter les pièces sans vérifier les cases de fuite.",
        "correct": false
      }
    ],
    "principle": "Le pion b5 attaque le cavalier a4. Ses quatre destinations sont b2, c3, c5 et b6 : deux sont occupées par les Blancs, les deux autres sont contrôlées par le fou a7.",
    "transfer": "Retrouve le même schéma dans une nouvelle géométrie, puis vérifie les cases et les pièces qui les contrôlent.",
    "pitfall": "Ne mémorise pas le coup g5 du premier exercice comme une recette.",
    "pitfallReason": "Le motif se transfère par la mobilité et les cases contrôlées; le coup concret dépend de la position.",
    "hints": [
      "Écris les quatre sauts possibles depuis a4.",
      "Vérifie l’occupation de b2 et c3, puis la diagonale du fou a7."
    ],
    "sequence": [
      {
        "side": "user",
        "uci": "b7b5",
        "explanation": "…b5 attaque le cavalier; les quatre sorties sont soit occupées, soit contrôlées."
      }
    ]
  },
  {
    "id": "pattern-signals-edge-knight-safe-exit",
    "program": "Carlsen · reconnaissance des motifs",
    "title": "Ne pas confondre cavalier de bord et cavalier piégé",
    "category": "Signaux · Vérifier avant de conclure",
    "level": "Intermédiaire",
    "author": "SupaChess Académie",
    "book": "Parcours original SupaChess",
    "reference": "Leçon originale · Contre-exemple de transfert",
    "fen": "k7/6p1/8/8/7N/8/8/K7 b - - 0 1",
    "color": "b",
    "question": "Après …g5, le cavalier h4 est attaqué. Est-il piégé ?",
    "choices": [
      {
        "text": "Non : f5 et g6 restent des cases de fuite libres et non attaquées.",
        "correct": true
      },
      {
        "text": "Oui : tout cavalier sur la colonne h est piégé.",
        "correct": false
      },
      {
        "text": "On ne peut pas le savoir sans compter le matériel.",
        "correct": false
      }
    ],
    "principle": "…g5 attaque le cavalier, mais celui-ci peut encore aller en f5 ou g6. Le signal « cavalier au bord » invite à vérifier; il ne prouve pas qu’il est piégé.",
    "transfer": "Sépare l’alerte du verdict : énumère les sorties, vérifie qui les contrôle et calcule la réponse adverse avant de conclure.",
    "pitfall": "Ne transforme pas un motif appris en règle automatique.",
    "pitfallReason": "Une sortie sûre suffit à invalider l’idée que la pièce est enfermée.",
    "hints": [
      "Le cavalier h4 a quatre sauts possibles.",
      "f5 et g6 sont libres; vérifie si une pièce noire les attaque."
    ],
    "sequence": [
      {
        "side": "user",
        "uci": "g7g5",
        "explanation": "…g5 attaque le cavalier, mais f5 et g6 restent des sorties sûres : il n’est pas piégé dans cette position."
      }
    ]
  }
]);

  // Generated Stockfish practice entries are stored locally and loaded only in this browser.
  const STOCKFISH_DERIVED_KEY = "supachess-stockfish-derived-lessons-v1";
  try {
    const savedDerived = JSON.parse(localStorage.getItem(STOCKFISH_DERIVED_KEY) || "[]");
    if (Array.isArray(savedDerived)) {
      const knownIds = new Set(LESSONS.map((lesson) => lesson.id));
      savedDerived.filter((lesson) => lesson && typeof lesson.id === "string" &&
        lesson.id.startsWith("engine-derived-") && !knownIds.has(lesson.id) &&
        typeof lesson.fen === "string" && Array.isArray(lesson.sequence) &&
        Array.isArray(lesson.choices)).forEach((lesson) => {
          knownIds.add(lesson.id);
          LESSONS.push(lesson);
        });
    }
  } catch (_) { /* Engine-derived exercises remain optional if browser storage is unavailable. */ }

  const LEVEL_ORDER = { "Débutant": 0, "Intermédiaire": 1, "Avancé": 2, "Expert": 3 };
  function lessonLevelForElo(elo) {
    return elo < 1000 ? "Débutant" : elo < 1600 ? "Intermédiaire" : elo < 2200 ? "Avancé" : "Expert";
  }
  LESSONS.sort((a, b) => (LEVEL_ORDER[a.level] ?? 99) - (LEVEL_ORDER[b.level] ?? 99));

  function methodPathLessonIndices(program) {
    return LESSONS.map((lesson, index) => ({ lesson, index }))
      .filter(({ lesson }) => lesson.program === program)
      .sort((a, b) => (LEVEL_ORDER[a.lesson.level] ?? 99) - (LEVEL_ORDER[b.lesson.level] ?? 99) || a.index - b.index)
      .map(({ index }) => index);
  }

  function methodPathProgramOrder() {
    const ordered = [];
    if (typeof document !== "undefined") {
      for (const card of document.querySelectorAll("[data-method-path]")) {
        const program = card.dataset.methodPath;
        if (program && !ordered.includes(program)) ordered.push(program);
      }
    }
    for (const lesson of LESSONS) {
      if (lesson.program && !ordered.includes(lesson.program)) ordered.push(lesson.program);
    }
    return ordered.filter((program) => methodPathLessonIndices(program).length > 0);
  }

  function lessonRecordIsComplete(record) {
    const savedCount = Number(record && record.completions);
    return Math.max(Number.isFinite(savedCount) ? savedCount : 0, record && record.completed ? 1 : 0) > 0;
  }

  function nextIncompleteMethodPathLessonIndex(currentProgram, completionProgress, orderedPrograms) {
    if (!completionProgress || typeof completionProgress !== "object") return null;
    const programs = Array.isArray(orderedPrograms) ? orderedPrograms : methodPathProgramOrder();
    for (const program of programs) {
      if (!program || program === currentProgram) continue;
      const candidate = methodPathLessonIndices(program)
        .find((index) => !lessonRecordIsComplete(completionProgress[LESSONS[index].id]));
      if (candidate !== undefined) return candidate;
    }
    return null;
  }

  function nextMethodPathLessonIndex(currentIndex, program, completionProgress, orderedPrograms) {
    const path = methodPathLessonIndices(program);
    if (!path.length) return (currentIndex + 1) % LESSONS.length;
    const position = path.indexOf(currentIndex);
    if (position === path.length - 1 && completionProgress &&
        path.every((index) => lessonRecordIsComplete(completionProgress[LESSONS[index].id]))) {
      const nextPathLesson = nextIncompleteMethodPathLessonIndex(program, completionProgress, orderedPrograms);
      if (nextPathLesson !== null) return nextPathLesson;
    }
    return path[position < 0 ? 0 : (position + 1) % path.length];
  }

  root.startSupaChessMethodPath = function (program) {
    const path = methodPathLessonIndices(program);
    if (!path.length) return false;
    $("lesson-search").value = "";
    $("lesson-level-filter").value = "";
    $("lesson-program-filter").value = program;
    $("lesson-program-filter").dispatchEvent(new Event("change", { bubbles: true }));
    renderCatalog();
    loadLesson(path[0]);
    document.querySelector(".lesson-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  };

  root.startSupaChessMethodSurprise = function (program) {
    let candidates = LESSONS.map((lesson, index) => ({ lesson, index }))
      .filter(({ lesson }) => lesson.kind === "anticipation" && lesson.program === program);
    if (!candidates.length) {
      candidates = LESSONS.map((lesson, index) => ({ lesson, index }))
        .filter(({ lesson }) => lesson.kind !== "anticipation" && lesson.program === program);
    }
    if (!candidates.length) return false;
    let choices = candidates.filter(({ lesson }) => !(progress[lesson.id] && progress[lesson.id].completed));
    if (!choices.length) choices = candidates;
    const lastId = sessionStorage.getItem("supachess-last-surprise-" + program);
    const fresh = choices.filter(({ lesson }) => lesson.id !== lastId);
    const pool = fresh.length ? fresh : choices;
    const selected = pool[Math.floor(Math.random() * pool.length)];
    sessionStorage.setItem("supachess-last-surprise-" + program, selected.lesson.id);
    $("lesson-search").value = "";
    $("lesson-level-filter").value = "";
    $("lesson-program-filter").value = program;
    $("lesson-program-filter").dispatchEvent(new Event("change", { bubbles: true }));
    loadLesson(selected.index, { surprise: true });
    document.querySelector(".lesson-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  };

  root.SupaChessLessons = LESSONS;
  root.SupaChessAcademy = Object.assign(root.SupaChessAcademy || {}, {
    buildEngineChoices: function (fen, lines) { return buildEngineChoices(fen, lines, Chess); },
    refreshCatalog: function () { renderCatalog(); },
    openLesson: function (id) {
      const index = LESSONS.findIndex((lesson) => lesson.id === id);
      if (index < 0) return false;
      renderCatalog();
      loadLesson(index);
      document.querySelector(".lesson-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return true;
    },
    addDerivedLesson: function (lesson) {
      return this.addDerivedLessons([lesson], lesson && lesson.id);
    },
    addDerivedLessons: function (lessons, openId) {
      if (!Array.isArray(lessons)) return false;
      const known = new Set(LESSONS.map((item) => item.id));
      let added = 0;
      lessons.forEach((lesson) => {
        if (!lesson || typeof lesson.id !== "string" || !lesson.id.startsWith("engine-derived-") || known.has(lesson.id)) return;
        if (typeof lesson.fen !== "string" || !Array.isArray(lesson.sequence) || !Array.isArray(lesson.choices)) return;
        known.add(lesson.id); LESSONS.push(lesson); added++;
      });
      if (!added && !openId) return false;
      renderCatalog();
      const index = openId ? LESSONS.findIndex((lesson) => lesson.id === openId) : -1;
      if (index >= 0) {
        loadLesson(index);
        document.querySelector(".lesson-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
        return true;
      }
      return added > 0;
    }
  });

  function setupGame(lesson, ChessClass) {
    const game = new ChessClass(lesson.fen);
    for (const san of lesson.setup || []) {
      if (!game.move(san)) throw new Error("Coup de mise en place illégal dans " + lesson.id + ": " + san);
    }
    return game;
  }

  function engineLineValue(line) {
    if (Number.isFinite(line.scoreCp)) return line.scoreCp;
    if (Number.isFinite(line.mate)) return line.mate > 0
      ? 100000 - line.mate * 100 : -100000 - line.mate * 100;
    return null;
  }

  function formatEngineLineScore(line) {
    if (Number.isFinite(line.mate)) return line.mate > 0 ? "#+" + line.mate : "#-" + Math.abs(line.mate);
    if (Number.isFinite(line.scoreCp)) {
      const pawns = line.scoreCp / 100;
      return (pawns > 0 ? "+" : "") + pawns.toFixed(2);
    }
    return "—";
  }

  function engineHintForMove(move, piece) {
    if (move.flags && move.flags.includes("p")) return "La promotion transforme le pion : vérifie aussi les menaces et les échecs immédiats.";
    if (move.flags && move.flags.includes("c")) return "Après cette prise, vérifie les recaptures, les pièces laissées sans défense et ce que la pièce capturée protégeait.";
    if (move.flags && move.flags.includes("k")) return "Le roque met le roi à l’abri et développe une tour : compare la sécurité des deux rois.";
    if (piece === "r") return "Pour une tour, examine les colonnes ouvertes, les rangées actives, les cibles accessibles et la coordination avec l’autre tour.";
    if (piece === "p") return "Après ce coup de pion, repère les cases libérées, les cases affaiblies et les lignes qui peuvent s’ouvrir.";
    return "Compare les cases contrôlées avant et après, les menaces créées, les pièces défendues et les réponses forcées de l’adversaire.";
  }

  function buildEngineChoices(fen, lines, ChessClass) {
    const position = new ChessClass(fen);
    const legalCount = position.moves({ verbose: true }).length;
    const ranked = (lines || []).filter((line) => line && line.pv && line.pv.length)
      .map((line) => ({ line: line, value: engineLineValue(line) }))
      .filter((entry) => entry.value !== null)
      .sort((a, b) => b.value - a.value);
    if (!ranked.length) return { legalCount: legalCount, choices: [] };
    const best = ranked[0].line;
    const choices = ranked.map((entry, index) => {
      const line = entry.line;
      const trial = new ChessClass(fen);
      let firstMove = null;
      const sanLine = [];
      for (const uci of line.pv) {
        const move = trial.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci.slice(4) || "q",
        });
        if (!move) break;
        if (!firstMove) firstMove = move;
        sanLine.push(move.san);
      }
      const movedPiece = firstMove ? position.get(firstMove.from) : null;
      const comparable = Number.isFinite(best.scoreCp) && Number.isFinite(line.scoreCp);
      const deltaCp = comparable ? Math.max(0, best.scoreCp - line.scoreCp) : null;
      return {
        rank: index + 1,
        san: firstMove ? firstMove.san : line.pv[0],
        uci: line.pv[0],
        fen: fen,
        pv: line.pv.slice(),
        sanLine: sanLine,
        score: formatEngineLineScore(line),
        scoreCp: Number.isFinite(line.scoreCp) ? line.scoreCp : null,
        mate: Number.isFinite(line.mate) ? line.mate : null,
        deltaCp: deltaCp,
        depth: line.depth || 0,
        facts: firstMove ? engineHintForMove(firstMove, movedPiece && movedPiece.type) : "",
      };
    });
    return { legalCount: legalCount, choices: choices };
  }

  function createCompletedLessonRecord(previous, attempts, hintsUsed, completedAt) {
    const prior = previous && typeof previous === "object" ? previous : {};
    const savedCount = Number(prior.completions);
    const priorCompletions = Math.max(Number.isFinite(savedCount) ? savedCount : 0, prior.completed ? 1 : 0);
    return {
      ...prior,
      completed: true,
      completions: priorCompletions + 1,
      attempts: attempts,
      hintsUsed: hintsUsed,
      completedAt: completedAt,
      bestAttempts: prior.bestAttempts === undefined ? attempts : Math.min(prior.bestAttempts, attempts),
    };
  }

  function lessonReviewKey(lesson) {
    return String(lesson && lesson.category || "").replace(/^Anticipation\s*·\s*/i, "").trim().toLocaleLowerCase("fr");
  }

  function lessonReviewPositionKey(fen) {
    const value = typeof fen === "string" ? fen : fen && fen.fen;
    return String(value || "").trim().split(/\s+/).slice(0, 4).join(" ");
  }

  function lessonReviewPartnerIndices(targetIndex, lessons = LESSONS) {
    const target = lessons[targetIndex];
    const key = lessonReviewKey(target);
    const position = lessonReviewPositionKey(target);
    if (!target || !key || !position) return [];
    return lessons.map((lesson, index) => ({ lesson, index })).filter(({ lesson, index }) =>
      index !== targetIndex && lessonReviewKey(lesson) === key &&
      lessonReviewPositionKey(lesson) && lessonReviewPositionKey(lesson) !== position
    ).map(({ index }) => index);
  }

  const LESSON_COMPETENCIES = [
    { id: "openings", label: "Ouvertures", pattern: /ouverture|roque|développ|développement|préparation d'ouverture/i },
    { id: "tactics", label: "Tactiques", pattern: /tactique|fourchette|clouage|enfilade|rayon x|attaque découverte|double échec|sacrifice|combinaison|mat en|mat élémentaire|pièce[s]? en prise/i },
    { id: "strategyPlans", label: "Stratégies et plans", pattern: /plan|stratég|structure de pion|rupture|positionnel|case forte|case faible|colonne|diagonale|conversion|amélior|échange|simplification|mobilisation|centre/i },
    { id: "calculation", label: "Calcul et anticipation", pattern: /calcul|anticip|variante|coups candidats|meilleure réponse|réponse adverse|forcing|profondeur/i },
    { id: "endgames", label: "Finales", pattern: /finale|roi et pion|opposition|promotion|tablebase|syzygy/i },
    { id: "precision", label: "Précision et prévention des erreurs", pattern: /anti-erreur|précision|erreur|gaffe|imprécision|vérifi|défendre|défense|sécurité du roi|pièce.*prise|protéger|routine|réflexe|menace adverse/i },
    { id: "engineAnalysis", label: "Analyse critique du moteur", pattern: /stockfish|moteur|évaluation.*moteur|tcec|lc0|lczero/i },
  ];

  const REVIEW_COMPLEXITY_LEVELS = ["Débutant", "Intermédiaire", "Avancé", "Expert"];

  function lessonReviewDifficultyOptions(targetIndex, reviewStreak = 0, previousFen = "", lessons = LESSONS) {
    const target = lessons[targetIndex];
    const partners = lessonReviewPartnerIndices(targetIndex, lessons);
    if (!target || !partners.length) return { desiredLevel: target && target.level || "", candidateIndices: [] };
    const targetRank = Math.max(0, REVIEW_COMPLEXITY_LEVELS.indexOf(target.level));
    const desiredRank = Math.min(REVIEW_COMPLEXITY_LEVELS.length - 1, targetRank + Math.min(3, Math.max(0, Number(reviewStreak) || 0)));
    let available = partners;
    const unusedPositions = available.filter((index) => String(lessons[index].fen || "") !== String(previousFen || ""));
    if (unusedPositions.length) available = unusedPositions;
    const distances = available.map((index) => Math.abs(REVIEW_COMPLEXITY_LEVELS.indexOf(lessons[index].level) - desiredRank));
    const bestDistance = Math.min(...distances);
    let candidates = available.filter((index) => Math.abs(REVIEW_COMPLEXITY_LEVELS.indexOf(lessons[index].level) - desiredRank) === bestDistance);
    const harder = candidates.filter((index) => REVIEW_COMPLEXITY_LEVELS.indexOf(lessons[index].level) >= desiredRank);
    if (harder.length) candidates = harder;
    return { desiredLevel: REVIEW_COMPLEXITY_LEVELS[desiredRank], candidateIndices: candidates };
  }

  function lessonCompetencyKeys(lesson) {
    const text = [lesson && lesson.category, lesson && lesson.title, lesson && lesson.program,
      lesson && lesson.question, lesson && lesson.principle, lesson && lesson.transfer]
      .filter(Boolean).join(" ").toLocaleLowerCase("fr");
    return LESSON_COMPETENCIES.filter((competency) => competency.pattern.test(text)).map((competency) => competency.id);
  }

  function lessonCompetencySummary(lessons, progress, nowValue = Date.now()) {
    const now = typeof nowValue === "number" ? nowValue : Date.parse(nowValue);
    return LESSON_COMPETENCIES.map((competency) => {
      const entries = lessons.filter((lesson) => lessonCompetencyKeys(lesson).includes(competency.id));
      const passed = entries.filter((lesson) => {
        const record = progress && progress[lesson.id];
        return Boolean(record && (record.completed || Number(record.completions) > 0));
      });
      const reviewable = passed.filter((lesson) => lessonReviewPartnerIndices(lessons.indexOf(lesson), lessons).length > 0);
      const mastered = passed.filter((lesson) => Number(progress[lesson.id] && progress[lesson.id].review && progress[lesson.id].review.streak) >= 3);
      const due = reviewable.filter((lesson) => {
        const dueAt = Date.parse(progress[lesson.id] && progress[lesson.id].review && progress[lesson.id].review.dueAt || "");
        return !Number.isFinite(dueAt) || dueAt <= now;
      });
      return { ...competency, total: entries.length, passed: passed.length, reviewable: reviewable.length, mastered: mastered.length, due: due.length };
    }).filter((competency) => competency.total > 0);
  }

  function lessonReviewProgressSummary(lessons, progress, nowValue = Date.now()) {
    const now = typeof nowValue === "number" ? nowValue : Date.parse(nowValue);
    const passed = lessons.filter((lesson) => {
      const record = progress && progress[lesson.id];
      return Boolean(record && (record.completed || Number(record.completions) > 0));
    });
    const reviewable = passed.filter((lesson) => lessonReviewPartnerIndices(lessons.indexOf(lesson), lessons).length > 0);
    const due = reviewable.filter((lesson) => {
      const dueAt = Date.parse(progress[lesson.id] && progress[lesson.id].review && progress[lesson.id].review.dueAt || "");
      return !Number.isFinite(dueAt) || dueAt <= now;
    });
    const integrated = reviewable.filter((lesson) => Number(progress[lesson.id] && progress[lesson.id].review && progress[lesson.id].review.streak) >= 3);
    const differentComplexity = reviewable.filter((lesson) =>
      lessonReviewPartnerIndices(lessons.indexOf(lesson), lessons).some((index) => lessons[index].level !== lesson.level));
    return {
      passed: passed.length, reviewable: reviewable.length, due: due.length,
      integrated: integrated.length, withoutPartner: passed.length - reviewable.length,
      differentComplexity: differentComplexity.length,
    };
  }

  function createLessonReviewRecord(previous, attempt) {
    const prior = previous && typeof previous === "object" ? previous : {};
    const reviewedAt = attempt && attempt.reviewedAt || new Date().toISOString();
    const now = Date.parse(reviewedAt);
    const priorDue = Date.parse(prior.dueAt || "");
    const due = !Number.isFinite(priorDue) || now >= priorDue;
    const positionFen = String(attempt && attempt.positionFen || "").trim();
    const targetFen = String(attempt && attempt.targetFen || "").trim();
    const differentPosition = Boolean(positionFen && targetFen &&
      lessonReviewPositionKey(positionFen) !== lessonReviewPositionKey(targetFen));
    const unassisted = Number(attempt && attempt.attempts || 0) === 0 && Number(attempt && attempt.hintsUsed || 0) === 0;
    const success = Boolean(attempt && attempt.solved && unassisted && differentPosition);
    let streak = Math.max(0, Math.min(3, Number(prior.streak) || 0));
    let dueAt = prior.dueAt || "";
    let lastOutcome = "needs-work";
    let advanced = false;
    if (!success) {
      streak = 0;
      dueAt = new Date(now + 60 * 60 * 1000).toISOString();
    } else if (!due) {
      lastOutcome = "too-soon";
    } else {
      streak = Math.min(3, streak + 1);
      const days = streak === 1 ? 1 : streak === 2 ? 3 : 7;
      dueAt = new Date(now + days * 86400000).toISOString();
      lastOutcome = "passed";
      advanced = true;
    }
    return {
      ...prior, streak, mastered: streak >= 3,
      reviews: (Number(prior.reviews) || 0) + 1,
      successfulReviews: (Number(prior.successfulReviews) || 0) + (advanced ? 1 : 0),
      failedReviews: (Number(prior.failedReviews) || 0) + (success ? 0 : 1),
      lastReviewAt: reviewedAt, lastPositionFen: positionFen || prior.lastPositionFen || "",
      lastLevel: attempt && attempt.exerciseLevel || prior.lastLevel || "",
      dueAt, lastOutcome,
    };
  }

  function lessonHeadingText(number, title, completed, surpriseMode) {
    if (surpriseMode) return "Exercice au hasard";
    return (completed ? "✓ " : "") + number + ". " + title;
  }

  // Original path on mental representation: see geometry, imagine changes,
  // form a plan, then keep alternative continuations separate.
  LESSONS.push(
    {
      id: "imagination-01-visualiser-piece",
      kind: "method",
      level: "Débutant",
      title: "Visualiser une pièce sans la déplacer",
      category: "Représentation · image mentale et trajectoires",
      program: "SupaChess · représenter les possibilités",
      author: "SupaChess Académie",
      book: "Parcours original SupaChess",
      reference: "Leçon originale · géométrie et représentation mentale",
      setup: ["e4", "e5"],
      color: "w",
      question: "Avant de jouer Cf3, quelle image mentale est la plus utile ?",
      choices: [
        { text: "Imaginer le cavalier g1 sur f3, les cases qu’il contrôle et les pièces que ce déplacement laisse derrière.", correct: true },
        { text: "Imaginer seulement le coup adverse que je préfère voir.", correct: false },
        { text: "Croire que toutes les cases atteignables par le cavalier sont forcément sûres.", correct: false }
      ],
      principle: "La représentation commence par la géométrie : imagine la pièce sur sa case d’arrivée, ses nouvelles attaques, ses cases de retour et les lignes que le déplacement libère ou bloque. Une case atteignable n’est pas automatiquement sûre.",
      transfer: "Sans déplacer la pièce, annonce ses cases d’arrivée et les changements d’attaque. Puis joue le coup et compare l’image prévue à la position réelle.",
      pitfall: "Ne confonds pas la case imaginée avec la position actuelle et ne conclus pas qu’une pièce est en sécurité simplement parce que son déplacement est légal.",
      hints: ["Le cavalier g1 peut aller en f3 ou h3; e2 est occupée par un pion blanc.", "Compare l’activité centrale de f3 à celle de h3, puis vérifie les réponses noires."],
      sequence: [
        { side: "user", uci: "g1f3", explanation: "Cf3 place le cavalier au centre et attaque d4 et e5. Vérifie aussi les cases laissées par son départ." },
        { side: "book", uci: "b8c6", explanation: "…Cc6 développe une pièce et défend e5; actualise la position mentale plutôt que de garder l’ancienne image." },
        { side: "user", uci: "f3g5", explanation: "Cg5 change les cases attaquées et expose le cavalier à d’autres réponses. Une nouvelle image doit remplacer la précédente." }
      ]
    },
    {
      id: "imagination-02-transformer-centre",
      kind: "method",
      level: "Intermédiaire",
      title: "Imaginer le centre après un échange",
      category: "Représentation · transformation de position",
      program: "SupaChess · représenter les possibilités",
      author: "SupaChess Académie",
      book: "Parcours original SupaChess",
      reference: "Leçon originale · structure centrale et lignes libérées",
      setup: ["e4", "e5", "Nf3", "Nc6"],
      color: "w",
      question: "Avant d4, que faut-il imaginer après …exd4 et Cxd4 ?",
      choices: [
        { text: "Le pion e noir et le pion d blanc disparaissent, le cavalier blanc arrive en d4 et la diagonale du fou c1 se libère.", correct: true },
        { text: "La position reste identique, car les deux camps ont échangé un pion.", correct: false },
        { text: "Le cavalier f3 reste en f3 après avoir repris en d4.", correct: false }
      ],
      principle: "Une transformation change plusieurs éléments à la fois : matériel, structure de pions, cases occupées, lignes ouvertes, pièces déplacées et nouvelles cibles. Après 1.d4 exd4 2.Cxd4, le cavalier se trouve en d4 et le départ du pion d2 libère la diagonale du fou c1.",
      transfer: "Avant une poussée ou un échange, visualise au moins la position après les reprises probables. Recompte les pièces et retrace les lignes qui s’ouvrent ou se ferment.",
      pitfall: "Ne juge pas un échange au seul nombre de pions : la structure et l’activité des pièces peuvent changer même si le matériel reste égal.",
      hints: ["Après d4, les Noirs peuvent prendre le pion avec le pion e5.", "Après Cxd4, repère le cavalier qui a quitté f3 et la case d2 libérée."],
      sequence: [
        { side: "user", uci: "d2d4", explanation: "d4 propose une transformation du centre; imagine les reprises avant de toucher le pion." },
        { side: "book", uci: "e5d4", explanation: "…exd4 retire le pion e5 et place le pion noir sur d4." },
        { side: "user", uci: "f3d4", explanation: "Cxd4 retire le pion noir et déplace le cavalier en d4. La diagonale c1–d2 s’est libérée." },
        { side: "book", uci: "g8f6", explanation: "…Cf6 est une réponse possible de développement; ce scénario n’est pas la seule suite légale." }
      ]
    },
    {
      id: "imagination-03-projeter-plan",
      kind: "method",
      level: "Avancé",
      title: "Projeter un plan à partir des pièces",
      category: "Représentation · plan et manœuvre",
      program: "SupaChess · représenter les possibilités",
      author: "SupaChess Académie",
      book: "Parcours original SupaChess",
      reference: "Leçon originale · scénario de manœuvre",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "d3", "Bc5", "O-O", "O-O", "c3", "d6", "Re1", "a6"],
      color: "w",
      question: "Quel projet peut-on imaginer ici sans prétendre connaître la réponse noire ?",
      choices: [
        { text: "Préparer une route de manœuvre pour le cavalier b1, puis réévaluer selon les réponses noires.", correct: true },
        { text: "Supposer que les Noirs joueront toujours les coups exacts prévus et ne plus réexaminer la position.", correct: false },
        { text: "Déclarer qu’un plan est mauvais avant d’avoir considéré la structure et les pièces concernées.", correct: false }
      ],
      principle: "Un plan est une hypothèse organisée : une pièce, une destination, un itinéraire et un but. La manœuvre Cb1–d2–f1–g3 est un scénario à tester dans cette position, pas une suite forcée ni une prédiction de l’adversaire.",
      transfer: "Écris la destination de la pièce et le changement recherché. Après chaque réponse adverse, vérifie si l’itinéraire reste sûr et utile ou si le plan doit changer.",
      pitfall: "Ne confonds pas plan et automatisme. Si l’adversaire crée une menace ou modifie la structure, reprends l’évaluation depuis la nouvelle position.",
      hints: ["Le cavalier b1 peut rejoindre d2 puis f1; imagine sa destination avant le premier déplacement.", "Le trajet n’est utile que si les réponses adverses ne le rendent pas trop lent ou dangereux."],
      sequence: [
        { side: "user", uci: "h2h3", explanation: "h3 est un coup d’attente utile dans ce scénario; il ne force pas les Noirs à répondre d’une seule manière." },
        { side: "book", uci: "c5a7", explanation: "…Fa7 est une réponse illustrative. Observe ce qu’elle change, sans la prendre pour une réponse obligatoire." },
        { side: "user", uci: "b1d2", explanation: "Le cavalier commence la route imaginée vers f1 et g3; vérifie si cette destination reste pertinente." },
        { side: "book", uci: "f8e8", explanation: "…Te8 est une autre étape possible du scénario. Les Noirs gardent d’autres choix; chaque branche doit être évaluée séparément." },
        { side: "user", uci: "d2f1", explanation: "Le cavalier poursuit sa manœuvre. Compare la position obtenue avec le plan initial et réévalue les deux camps." },
        { side: "book", uci: "h7h6", explanation: "…h6 est une nouvelle réponse possible. Contrôle à nouveau si la case g3 et le trajet du cavalier restent utiles." },
        { side: "user", uci: "f1g3", explanation: "Cg3 atteint la destination imaginée. Le parcours illustre un plan complet; il ne prouve pas que cette manœuvre est toujours le meilleur choix." }
      ]
    },
    {
      id: "imagination-04-branches-et-reevaluation",
      kind: "method",
      level: "Expert",
      title: "Ouvrir plusieurs branches et réévaluer",
      category: "Représentation · variantes et scénarios",
      program: "SupaChess · représenter les possibilités",
      author: "SupaChess Académie",
      book: "Parcours original SupaChess",
      reference: "Leçon originale · comparaison de scénarios",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6"],
      color: "w",
      question: "Tu compares d3 et d4. Comment représenter correctement les réponses adverses possibles ?",
      choices: [
        { text: "Garder une branche distincte pour chaque réponse importante, calculer sa meilleure suite, puis réévaluer chaque position finale.", correct: true },
        { text: "Mélanger les pièces de deux variantes dans une seule position mentale.", correct: false },
        { text: "Choisir la réponse noire la plus facile et supposer qu’elle sera jouée.", correct: false }
      ],
      principle: "Les variantes sont des scénarios séparés. Après chaque réponse, reconstruis le plateau de cette branche, cherche les meilleures réponses des deux camps, puis compare les positions obtenues. L’analyse Stockfish peut proposer plusieurs lignes, mais sa recherche reste limitée par le temps et la profondeur.",
      transfer: "Pour un candidat critique, note au moins deux réponses adverses plausibles. Ne fusionne jamais les positions; compare matériel, sécurité des rois, activité, structure et menaces dans chaque branche.",
      pitfall: "Ne traite pas une variante affichée comme une prédiction ou comme une preuve que les autres coups n’existent pas. Une ligne explorée n’est qu’un scénario parmi les possibilités.",
      hints: ["Après d4, imagine séparément la prise …exd4 et une réponse qui ne prend pas le pion.", "Reviens à la position de départ avant de calculer la seconde branche."],
      sequence: [
        { side: "user", uci: "d2d3", explanation: "d3 est une branche de comparaison; note l’image de cette position avant d’analyser une autre candidate." },
        { side: "book", uci: "d7d6", explanation: "…d6 illustre une réponse calme. Elle n’exclut pas d’autres défenses." },
        { side: "user", uci: "b1c3", explanation: "Cc3 développe une pièce dans cette branche. Compare cette structure à la branche d4 séparément." }
      ]
    },
    {
      id: "imagination-05-suivre-branche-d4",
      kind: "method",
      level: "Expert",
      title: "Rejouer la branche d4 séparément",
      category: "Représentation · comparaison de branches",
      program: "SupaChess · représenter les possibilités",
      author: "SupaChess Académie",
      book: "Parcours original SupaChess",
      reference: "Leçon originale · branche d’ouverture à comparer",
      setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6"],
      color: "w",
      question: "Tu as déjà imaginé 1.d3. Quelle démarche garde la branche 1.d4 distincte ?",
      choices: [
        { text: "Repartir de la position avant le coup, jouer d4, calculer les réponses séparément et comparer les positions obtenues.", correct: true },
        { text: "Conserver le pion en d3 tout en ajoutant mentalement le pion en d4.", correct: false },
        { text: "Supposer que …exd4 est obligatoire puis arrêter l’analyse après la reprise.", correct: false }
      ],
      principle: "Pour comparer deux candidats, chaque branche repart de la même position de départ. 1.d4 exd4 2.Cxd4 est un scénario concret; il faut aussi examiner les réponses noires qui ne prennent pas le pion et réévaluer après chacune.",
      transfer: "Reviens à la position racine, joue le second candidat, puis compare les réponses adverses et les structures. Ne mélange jamais une pièce issue de la première variante avec cette branche.",
      pitfall: "Ne traite pas la prise …exd4 comme la seule réponse légale ni comme une prédiction. La ligne jouée sert d’exemple de calcul, pas d’affirmation sur la meilleure recherche Stockfish.",
      hints: ["La position racine est la même que dans la leçon sur d3.", "Après d4, teste …exd4 puis Cxd4; reconstruis le plateau après chaque demi-coup."],
      sequence: [
        { side: "user", uci: "d2d4", explanation: "Cette leçon joue la seconde candidate depuis la position racine, sans conserver le coup d3 de l’autre branche." },
        { side: "book", uci: "e5d4", explanation: "…exd4 est une réponse possible qui transforme le centre; d’autres réponses noires doivent aussi être envisagées." },
        { side: "user", uci: "f3d4", explanation: "Cxd4 donne la position de comparaison. Évalue les lignes, les pièces déplacées et le centre après les reprises." },
        { side: "book", uci: "d7d6", explanation: "…d6 illustre une continuation légale de développement; réévalue sans considérer cette suite comme forcée." }
      ]
    }
  );

  // Advanced replay drills start later in already validated master-game lines.
  // They train long-variation visualization while explicitly separating the
  // historical move from a Stockfish best-move claim.
  function buildAdvancedReplayLessons() {
    if (!ChessClass) return [];
    const sources = LESSONS.filter((lesson) => lesson.program === "Calcul profond · parties maîtresses" &&
      lesson.fen && lesson.sequence && lesson.sequence.length >= 7 && lesson.sourceGame && lesson.sourceUrl);
    const knownPositions = new Set(LESSONS.filter((lesson) => lesson.fen)
      .map((lesson) => lesson.fen.split(" ").slice(0, 4).join(" ")));
    const drills = [];
    for (const source of sources) {
      for (let offset = 1; offset <= source.sequence.length - 6; offset++) {
        const position = setupGame(source, ChessClass);
        let legalPrefix = true;
        for (let index = 0; index < offset; index++) {
          if (!playUci(position, source.sequence[index].uci)) { legalPrefix = false; break; }
        }
        if (!legalPrefix) continue;
        const fen = position.fen();
        const positionKey = fen.split(" ").slice(0, 4).join(" ");
        if (knownPositions.has(positionKey)) continue;
        knownPositions.add(positionKey);

        const historicalLine = source.sequence.slice(offset);
        const sequence = historicalLine.map((action, index) => {
          const replayPosition = new ChessClass(position.fen());
          for (let prior = 0; prior < index; prior++) playUci(replayPosition, historicalLine[prior].uci);
          const move = playUci(replayPosition, action.uci);
          const san = move ? move.san : action.uci;
          return {
            side: index % 2 === 0 ? "user" : "book",
            uci: action.uci,
            explanation: "Dans la suite historique, " + san + " a été joué. Repère l’effet concret du demi-coup, puis compare les réponses possibles avec Stockfish.",
          };
        });
        if (sequence.length < 6 || !sequence[0] || !sequence[0].uci) continue;
        const sideName = position.turn() === "w" ? "aux Blancs" : "aux Noirs";
        const offsetSlug = String(offset).padStart(2, "0");
        let positionHash = 2166136261;
        for (const character of positionKey) positionHash = Math.imul(positionHash ^ character.charCodeAt(0), 16777619);
        drills.push({
          id: "grand-calcul-" + source.sourceGame.replace(/[^a-z0-9]+/gi, "-").toLowerCase() + "-ply-" + offsetSlug + "-" + (positionHash >>> 0).toString(36),
          kind: "method",
          level: "Expert",
          title: "Calculer une longue suite · " + source.title + " · position " + (offset + 1),
          category: "Calcul profond · variantes longues",
          author: source.author || "SupaChess Académie",
          program: "Calcul avancé · lignes de grands maîtres",
          book: "Reconstitution pédagogique originale d’une partie historique",
          reference: source.reference + " · position ultérieure; le coup historique n’est pas présenté comme un verdict Stockfish.",
          sourceGame: source.sourceGame,
          sourceLabel: source.sourceLabel || "Voir la partie source",
          sourceUrl: source.sourceUrl,
          fen,
          color: position.turn(),
          movePrompt: "Reconstitue le coup de la partie depuis le trait " + sideName + "; calcule aussi la meilleure défense avant de poursuivre.",
          question: "Quelle démarche permet de calculer cette suite sans confondre le coup historique avec le meilleur coup moteur ?",
          choices: [
            { text: "Noter plusieurs candidats, calculer pour chacun la réponse adverse la plus forte, puis comparer à la partie et à Stockfish.", correct: true },
            { text: "Mémoriser la suite historique et la déclarer meilleure sans comparer les défenses.", correct: false },
            { text: "S’arrêter après le premier coup plausible et supposer que l’adversaire répond comme prévu.", correct: false },
          ],
          principle: "Une partie maîtresse fournit une suite concrète à étudier, pas la preuve que chaque coup est le meilleur. Pour progresser, calcule plusieurs candidats, cherche la défense la plus résistante et compare les positions finales.",
          transfer: "Rejoue d’abord sans aide en annonçant les coups candidats et les réponses adverses. Ensuite, compare la suite historique et les variantes Stockfish; note à quel demi-coup ta représentation ou ton évaluation change.",
          pitfall: "Ne valide pas une variante parce qu’elle a été jouée dans une partie célèbre : le coup historique n’est pas automatiquement le meilleur coup. Le résultat et la profondeur moteur ne remplacent pas l’analyse des alternatives.",
          hints: [
            "Avant de déplacer, repère les échecs, prises, menaces et pièces qui changent de défense.",
            "Visualise toute la ligne sans déplacer les pièces et vérifie la position obtenue après chaque réponse adverse.",
          ],
          sequence,
          historicalLine: true,
        });
      }
    }
    drills.sort((a, b) => b.sequence.length - a.sequence.length || a.sourceGame.localeCompare(b.sourceGame) || a.id.localeCompare(b.id));

    // Turn verified historical positions into three increasingly demanding
    // reasoning tasks. Historical moves stay labelled as study material, never
    // as engine-best claims; engine comparison is withheld until the learner
    // has recorded a candidate and an adverse reply, then attempted a move.
    const tiers = [
      {
        minPlies: 6,
        slug: "super-gm",
        program: "Calcul avancé · palier super-GM",
        label: "Défi super-GM · repère 2700+ (indicatif)",
        question: "Quelle démarche répond le mieux aux signaux de cette position avant de suivre la partie ?",
        choices: [
          { text: "Nommer les changements et menaces, proposer un candidat, puis calculer la réponse la plus gênante.", correct: true },
          { text: "Copier le coup historique sans vérifier les menaces ni les autres candidats.", correct: false },
          { text: "Demander le top 1 avant d’avoir formulé une idée ou une réponse adverse.", correct: false },
        ],
        principle: "Le niveau de travail vient de la qualité du diagnostic : repérer les signaux, relier menace et plan, puis calculer la défense adverse. Le coup historique est un scénario d’étude, pas une preuve qu’il soit le meilleur.",
        reflectionMode: "threat",
        reflectionLabels: ["Signaux observés et coup candidat (pourquoi ?)", "Menace adverse la plus forte, ma réponse et la suite prévue"],
      },
      {
        minPlies: 8,
        slug: "2800-plus",
        program: "Calcul avancé · palier 2800+",
        label: "Défi 2800+ · complexité exceptionnelle",
        question: "Comment départager deux candidats quand chacun autorise plusieurs défenses actives ?",
        choices: [
          { text: "Comparer les meilleures défenses de chaque branche, les ressources tactiques et les positions obtenues.", correct: true },
          { text: "Calculer seulement la réponse la plus naturelle à mon candidat favori.", correct: false },
          { text: "Choisir le candidat qui ressemble au coup joué dans la partie, sans tester les alternatives.", correct: false },
        ],
        principle: "Dans une position complexe, un candidat ne se juge pas contre une réponse arrangeante. Il faut le confronter à sa défense la plus résistante, comparer les branches et vérifier les ressources intermédiaires.",
        reflectionMode: "candidates",
        reflectionLabels: ["Deux candidats et le but concret de chacun", "Pour chaque candidat : meilleure défense adverse et ma suite"],
      },
      {
        minPlies: 10,
        slug: "engine-level",
        program: "Calcul avancé · palier moteur",
        label: "Étude moteur · arbre de variantes approfondi",
        question: "Quelle méthode permet d’utiliser une recherche moteur sans confondre classement, preuve et explication ?",
        choices: [
          { text: "Construire plusieurs branches légales, suivre les meilleures réponses des deux camps, puis expliquer les différences observables.", correct: true },
          { text: "Traiter la première variante affichée comme la seule suite possible et comme une explication complète.", correct: false },
          { text: "Comparer seulement le premier coup sans regarder les réponses adverses ni la position finale.", correct: false },
        ],
        principle: "Le moteur classe des coups selon une recherche donnée. Le travail consiste à examiner les branches, les réponses fortes, les ressources et les évaluations dans leur contexte; aucun score seul ne remplace l’explication de la position.",
        reflectionMode: "branches",
        reflectionLabels: ["Branches candidates : idée et signal de chaque branche", "Réponse adverse critique, contre-ressource et position finale à comparer"],
      },
    ];
    const advanced = [];
    for (const drill of drills) {
      for (const tier of tiers) {
        if (drill.sequence.length < tier.minPlies) continue;
        advanced.push({
          ...drill,
          id: drill.id + "-" + tier.slug,
          program: tier.program,
          difficultyTrack: tier.label,
          title: tier.label + " · " + drill.title.replace(/^Calculer une longue suite · /, ""),
          question: tier.question,
          choices: tier.choices.map((choice) => ({ ...choice })),
          principle: tier.principle,
          reflectionMode: tier.reflectionMode,
          reflectionLabels: tier.reflectionLabels.slice(),
          coachBeforeMove: true,
          movePrompt: "Avant de jouer, consigne tes candidats et la meilleure réponse adverse que tu crains. La suite historique est un objet d’étude; Stockfish ne montrera sa comparaison qu’après ton essai.",
          hints: drill.hints.concat("La ligne historique n’est pas forcément le meilleur coup moteur : formule ton idée et réfute-la avant de comparer."),
        });
      }
    }
    return drills.concat(advanced);
  }
  const advancedReplayLessons = buildAdvancedReplayLessons();
  LESSONS.push(...advancedReplayLessons);


  if (typeof module !== "undefined" && module.exports) {
    module.exports = { LESSONS, setupGame, buildEngineChoices, engineHintForMove, methodPathLessonIndices, nextMethodPathLessonIndex, createCompletedLessonRecord, lessonReviewKey, lessonReviewPositionKey, lessonReviewPartnerIndices, lessonCompetencyKeys, lessonCompetencySummary, lessonReviewDifficultyOptions, lessonReviewProgressSummary, createLessonReviewRecord, lessonHeadingText };
  }

  if (typeof document === "undefined") return;

  const $ = (id) => document.getElementById(id);
  const STORE_KEY = "supachess-book-lessons-v1";
  const boardUI = new BoardUI($("lesson-board"), onSquareClick);
  let lessonIndex = 0;
  let lessonLoadGeneration = 0;
  let game = null;
  let sequenceIndex = 0;
  let lessonFinished = false;
  let selectedSquare = null;
  let attempts = 0;
  let hintsUsed = 0;
  let principleAnswered = false;
  let waitingForBook = false;
  let anticipationPractice = false;
  let anticipatingBook = false;
  let surpriseMode = false;
  let stockfishCoachMode = false;
  let stockfishReflection = null;
  let flipped = false;
  let bookReplyTimer = null;
  const embeddedRoutine = document.documentElement.classList.contains("lesson-embedded") && root.parent !== root;
  const routineCheckpointKey = "supachess.routine-lesson-checkpoint.v1";
  function routineMessage(type, extra = {}) {
    if (embeddedRoutine) root.parent.postMessage({ type, ...extra }, root.location.origin);
  }
  function clearRoutineCheckpoint() {
    if (embeddedRoutine) try { localStorage.removeItem(routineCheckpointKey); } catch (_) {}
  }
  function saveRoutineCheckpoint() {
    if (!embeddedRoutine || !principleAnswered || reviewSession || surpriseMode) return;
    try {
      localStorage.setItem(routineCheckpointKey, JSON.stringify({
        id: LESSONS[lessonIndex].id, count: sequenceIndex, attempts, hintsUsed,
        engineSequence, engineSequenceMaxPlies, principleAnswered: true
      }));
    } catch (_) {}
  }
  function restoreRoutineCheckpoint() {
    if (!embeddedRoutine) return;
    let saved;
    try { saved = JSON.parse(localStorage.getItem(routineCheckpointKey) || "null"); } catch (_) { return; }
    const lesson = LESSONS[lessonIndex];
    if (!saved || saved.id !== lesson.id || saved.principleAnswered === false) {
      try {
        localStorage.setItem(routineCheckpointKey, JSON.stringify({ id: lesson.id, count: 0, principleAnswered: false }));
      } catch (_) {}
      return;
    }
    if (!saved || saved.id !== lesson.id || !Number.isInteger(saved.count)) return;
    const savedEngine = Array.isArray(saved.engineSequence) && saved.engineSequence.length <= 64 &&
      saved.engineSequence.every(action => action && ["user", "book"].includes(action.side) &&
        typeof action.uci === "string" && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(action.uci))
      ? saved.engineSequence : null;
    const sequence = savedEngine || lesson.sequence;
    if (saved.count < 0 || saved.count >= sequence.length) return;
    const correct = lesson.choices.find(choice => choice.correct);
    if (!correct) return;
    const probe = setupGame(lesson, Chess);
    for (const action of sequence.slice(0, saved.count)) {
      if (!probe.move({ from: action.uci.slice(0, 2), to: action.uci.slice(2, 4), promotion: action.uci.slice(4) || "q" })) return;
    }
    const button = [...$("lesson-choices").querySelectorAll("button")].find(item => item.textContent === correct.text);
    if (!button) return;
    button.click();
    if (savedEngine) {
      engineSequence = savedEngine;
      engineSequenceMaxPlies = Number.isInteger(saved.engineSequenceMaxPlies) ? saved.engineSequenceMaxPlies : null;
    }
    for (const action of sequence.slice(0, saved.count)) {
      const move = game.move({ from: action.uci.slice(0, 2), to: action.uci.slice(2, 4), promotion: action.uci.slice(4) || "q" });
      sequenceIndex++;
      boardUI.lastMove = { from: move.from, to: move.to, san: move.san };
      appendMove(move.san, action.side === "user" ? "Toi" : "Ligne pédagogique", action.explanation);
    }
    attempts = Math.max(0, Number(saved.attempts) || 0);
    hintsUsed = Math.max(0, Number(saved.hintsUsed) || 0);
    saveRoutineCheckpoint();
    renderBoard();
    updateProgressLabel();
    if (sequenceIndex) advanceSequence();
  }
  let progress = readProgress();
  function learningPhaseForLesson(lesson) {
    const label = String(lesson && (lesson.phaseLabel || lesson.program || lesson.category) || "");
    if (/ouverture/i.test(label)) return "opening";
    if (/milieu de jeu/i.test(label)) return "middlegame";
    if (/finale/i.test(label)) return "endgame";
    return null;
  }
  function migrateLearningProgressMetadata() {
    let changed = false;
    for (const lesson of LESSONS) {
      const record = progress[lesson.id];
      const phase = learningPhaseForLesson(lesson);
      if (!phase || !record || !record.completed || !record.completedAt || record.learningPhase) continue;
      progress[lesson.id] = { ...record, learningPhase: phase };
      changed = true;
    }
    if (changed) saveProgress();
  }
  let reviewSession = null;
  let lessonCompetencyFilter = "";
  let reviewJustFinished = false;
  let lessonEngine = null;
  let enginePreview = null;
  let engineAnalysisFen = null;
  let engineSequence = null;
  let engineSequenceMaxPlies = null;
  let analysisToken = 0;
  const engineCache = new Map();
  const engineFailureFens = new Set();
  let showEvalBar = false;
  let lessonEvalTimer = null;

  function clearEvalBar() {
    const bar = $("lesson-evalbar");
    const fill = $("lesson-evalbar-white");
    const label = $("lesson-eval-label");
    if (!bar || !fill || !label) return;
    const pending = showEvalBar && Boolean(game) && !reviewSession && !enginePreview;
    fill.style.height = "50%";
    bar.setAttribute("aria-valuenow", "50");
    bar.setAttribute("aria-valuetext", pending ? "Évaluation Stockfish en cours" : "Évaluation non calculée");
    label.textContent = pending ? "Calcul Stockfish…" : "À analyser";
  }

  function markEvalBarUnavailable(message) {
    const bar = $("lesson-evalbar");
    const label = $("lesson-eval-label");
    if (bar) {
      bar.setAttribute("aria-valuenow", "50");
      bar.setAttribute("aria-valuetext", "Évaluation Stockfish indisponible");
    }
    if (label) label.textContent = "Indisponible";
    const status = $("lesson-engine-status");
    if (status) status.textContent = message;
  }

  function scheduleLessonEvaluation(delay = 420) {
    if (lessonEvalTimer !== null) {
      root.clearTimeout(lessonEvalTimer);
      lessonEvalTimer = null;
    }
    if (!game || reviewSession || enginePreview) return;
    if (stockfishCoachMode && (!stockfishReflection || (LESSONS[lessonIndex] && LESSONS[lessonIndex].coachBeforeMove && sequenceIndex === 0))) {
      if (showEvalBar) {
        const waitingForAttempt = Boolean(LESSONS[lessonIndex] && LESSONS[lessonIndex].coachBeforeMove && stockfishReflection && sequenceIndex === 0);
        $("lesson-eval-label").textContent = waitingForAttempt ? "Après ton essai" : "Après réflexion";
        $("lesson-evalbar").setAttribute("aria-valuetext", waitingForAttempt ? "L’évaluation sera disponible après ton premier essai." : "L’évaluation sera disponible après ta réflexion.");
      }
      return;
    }
    const fen = game.fen();
    const cached = engineCache.get(fen);
    if (cached && cached.choices && cached.choices.length) {
      if (showEvalBar) renderEvalBar(cached);
      return;
    }
    if (showEvalBar) {
      $("lesson-eval-label").textContent = "Calcul Stockfish…";
      $("lesson-evalbar").setAttribute("aria-valuetext", "Évaluation Stockfish en cours");
    }
    lessonEvalTimer = root.setTimeout(() => {
      lessonEvalTimer = null;
      if (game && game.fen() === fen && !enginePreview) runEngineComparison(true);
    }, delay);
  }

  function renderEvalBar(result) {
    const best = result && result.choices && result.choices[0];
    if (!best || !game) { clearEvalBar(); return; }
    const sideToMoveSign = game.turn() === "w" ? 1 : -1;
    let whitePercent = 50;
    let text = "Évaluation indisponible";
    let aria = text;
    if (Number.isFinite(best.mate)) {
      const whiteMate = best.mate * sideToMoveSign;
      whitePercent = whiteMate > 0 ? 96 : 4;
      text = whiteMate > 0 ? "Mat Blancs +" + whiteMate : "Mat Noirs #" + Math.abs(whiteMate);
      aria = "Stockfish annonce " + text;
    } else if (Number.isFinite(best.scoreCp)) {
      const whiteCp = best.scoreCp * sideToMoveSign;
      whitePercent = 50 + 45 * Math.tanh(whiteCp / 500);
      const pawns = whiteCp / 100;
      text = (pawns > 0 ? "+" : "") + pawns.toFixed(2);
      aria = "Évaluation Stockfish, avantage des Blancs " + text + " pion(s)";
    }
    const bar = $("lesson-evalbar");
    $("lesson-evalbar-white").style.height = Math.max(4, Math.min(96, whitePercent)) + "%";
    bar.setAttribute("aria-valuenow", String(Math.round(whitePercent)));
    bar.setAttribute("aria-valuetext", aria);
    $("lesson-eval-label").textContent = text;
  }

  function readProgress() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); }
    catch (_) { return {}; }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(progress));
      return true;
    } catch (_) {
      return false;
    }
  }
  migrateLearningProgressMetadata();

  function completionCount(record) {
    const savedCount = Number(record && record.completions);
    return Math.max(Number.isFinite(savedCount) ? savedCount : 0, record && record.completed ? 1 : 0);
  }

  function renderLessonCompetencyCards() {
    const container = $("lesson-review-competencies");
    if (!container) return;
    container.replaceChildren();
    const domains = lessonCompetencySummary(LESSONS, progress);
    for (const domain of domains) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "lesson-review-domain" + (lessonCompetencyFilter === domain.id ? " is-active" : "");
      card.setAttribute("aria-pressed", String(lessonCompetencyFilter === domain.id));
      card.disabled = domain.total === 0;
      const heading = document.createElement("span");
      heading.className = "lesson-review-domain-title";
      heading.textContent = domain.label;
      const mastered = document.createElement("strong");
      mastered.className = "lesson-review-domain-mastered";
      mastered.textContent = "Maîtrises confirmées : " + domain.mastered;
      const details = document.createElement("small");
      details.textContent = domain.passed + "/" + domain.total + " terminée(s) · " + domain.due + " à réviser";
      card.append(heading, mastered, details);
      card.addEventListener("click", () => {
        lessonCompetencyFilter = lessonCompetencyFilter === domain.id ? "" : domain.id;
        $("lesson-search").value = "";
        $("lesson-level-filter").value = "";
        $("lesson-program-filter").value = "";
        renderCatalog();
        $("lesson-review-domain-filter-status").textContent = lessonCompetencyFilter
          ? "Filtre actif : " + domain.label + ". Clique de nouveau pour l’enlever."
          : "Tous les domaines sont affichés.";
        $("lesson-catalog").scrollIntoView({ behavior: "smooth", block: "start" });
      });
      container.append(card);
    }
    const active = domains.find((domain) => domain.id === lessonCompetencyFilter);
    const status = $("lesson-review-domain-filter-status");
    if (status) status.textContent = active
      ? "Filtre actif : " + active.label + ". Clique de nouveau sur sa carte pour l’enlever."
      : "Les domaines se chevauchent : une leçon peut entraîner plusieurs compétences.";
  }

  function renderReviewDashboard() {
    const summaryNode = $("lesson-review-summary");
    const button = $("lesson-review-start");
    if (!summaryNode || !button) return;
    const summary = lessonReviewProgressSummary(LESSONS, progress);
    summaryNode.textContent = summary.passed === 0
      ? "Passe au moins une leçon pour commencer les tests de rétention."
      : summary.reviewable + " leçon(s) passée(s) testable(s) sur une position différente du même thème · " +
        summary.due + " à réviser maintenant · " + summary.integrated + " maîtrise(s) confirmée(s) sur 3 réussites sans aide · " +
        summary.differentComplexity + " avec variantes à complexité différente · " +
        summary.withoutPartner + " leçon(s) passée(s) sans position sœur liée pour l’instant.";
    button.disabled = summary.reviewable === 0;
    button.title = summary.reviewable === 0 ? "Il faut une leçon passée avec une autre position du même thème." :
      "Tester un acquis sur une position différente, sans afficher le thème avant ta résolution.";
    renderLessonCompetencyCards();
  }

  function renderCatalog() {
    const catalog = $("lesson-catalog");
    const search = ($("lesson-search").value || "").trim().toLocaleLowerCase("fr");
    const level = $("lesson-level-filter").value;
    const program = $("lesson-program-filter").value;
    catalog.replaceChildren();
    const visibleLessons = LESSONS.map((lesson, index) => ({ lesson, index })).filter(({ lesson }) => {
      const matchesSearch = !search || [lesson.title, lesson.category, lesson.program, lesson.question, lesson.level]
        .some((value) => String(value || "").toLocaleLowerCase("fr").includes(search));
      return matchesSearch && (!level || lesson.level === level) && (!program || lesson.program === program) &&
        (!lessonCompetencyFilter || lessonCompetencyKeys(lesson).includes(lessonCompetencyFilter));
    });
    if (program) {
      visibleLessons.sort((a, b) => (LEVEL_ORDER[a.lesson.level] ?? 99) - (LEVEL_ORDER[b.lesson.level] ?? 99) || a.index - b.index);
    }
    const originalLessonCount = LESSONS.filter((lesson) => lesson.kind !== "anticipation").length;
    const anticipationCount = LESSONS.length - originalLessonCount;
    const completedOriginal = LESSONS.filter((lesson) => lesson.kind !== "anticipation" && completionCount(progress[lesson.id]) > 0).length;
    const completedAnticipation = LESSONS.filter((lesson) => lesson.kind === "anticipation" && completionCount(progress[lesson.id]) > 0).length;
    const completedEntries = LESSONS.filter((lesson) => completionCount(progress[lesson.id]) > 0).length;
    const principleLabels = [...new Set(LESSONS.map((lesson) => String(lesson.principle || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("fr")).filter(Boolean))];
    const masteredLessons = LESSONS.filter((lesson) => lesson.kind !== "anticipation" && Number(progress[lesson.id] && progress[lesson.id].review && progress[lesson.id].review.streak) >= 3).length;
    const competencySummary = lessonCompetencySummary(LESSONS, progress);
    const academyCounts = {
      lessons: originalLessonCount,
      completedLessons: completedOriginal,
      anticipation: anticipationCount,
      completedAnticipation,
      totalEntries: LESSONS.length,
      principleCount: principleLabels.length,
      masteredLessons,
      competencies: competencySummary.length,
      masteredCompetencies: competencySummary.filter((item) => item.mastered > 0).length,
      complexPositions: LESSONS.filter((lesson) => /complex|très complexe|calcul profond/i.test([lesson.title, lesson.category, lesson.program].join(" "))).length
    };
    root.SupaChessAcademyLessonCounts = academyCounts;
    root.dispatchEvent(new CustomEvent("supachess:academy-lessons-counts", { detail: academyCounts }));
    $("lesson-catalog-count").textContent = visibleLessons.length + " affiché(s) · " + originalLessonCount +
      " leçons originales + " + anticipationCount + " exercices d’anticipation · " + LESSONS.length +
      " entrées au total · " + completedEntries + " terminés. · Leçons terminées : " + completedOriginal + "/" + originalLessonCount +
      " · Exercices terminés : " + completedAnticipation + "/" + anticipationCount + ".";
    renderReviewDashboard();
    if (!visibleLessons.length) {
      const empty = document.createElement("p");
      empty.className = "lesson-catalog-empty";
      empty.textContent = "Aucun exercice ne correspond à ces filtres.";
      catalog.appendChild(empty);
      return;
    }
    for (const [visibleIndex, { lesson, index }] of visibleLessons.entries()) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "lesson-catalog-button" + (lesson.kind === "anticipation" ? " anticipation-exercise" : "");
      button.dataset.program = lesson.program || "";
      button.setAttribute("aria-current", index === lessonIndex ? "true" : "false");
      const title = document.createElement("span");
      title.className = "lesson-catalog-title";
      title.textContent = (visibleIndex + 1) + ". " + lesson.title;
      const meta = document.createElement("span");
      meta.className = "lesson-catalog-meta";
      meta.textContent = lesson.level + (lesson.difficultyTrack ? " · " + lesson.difficultyTrack : "") + " · " + lesson.program + " · " + lesson.author;
      const state = document.createElement("span");
      const timesCompleted = completionCount(progress[lesson.id]);
      state.className = "lesson-catalog-state" + (timesCompleted ? " is-completed" : "");
      const reviewRecord = progress[lesson.id] && progress[lesson.id].review;
      const reviewStreak = Math.max(0, Math.min(3, Number(reviewRecord && reviewRecord.streak) || 0));
      state.textContent = timesCompleted
        ? reviewStreak >= 3
          ? "✓ Passée · maîtrise vérifiée par 3 révisions sans aide · faite " + timesCompleted + " fois"
          : "✓ Passée · intégration " + reviewStreak + "/3 · faite " + timesCompleted + " fois"
        : lesson.kind === "anticipation" ? "Défi de réponse adverse" : "À découvrir";
      button.append(title, meta, state);
      button.addEventListener("click", () => {
        loadLesson(index);
        document.querySelector(".lesson-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      catalog.appendChild(button);
    }
  }

  function renderSource(lesson) {
    const source = $("lesson-source");
    source.textContent = lesson.author + " · " + lesson.book + " · " + lesson.reference;
    if (lesson.url) {
      const link = document.createElement("a");
      link.href = lesson.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = " Ouvrir le livre";
      source.appendChild(link);
    }
    if (lesson.sourceUrl) {
      const link = document.createElement("a");
      link.href = lesson.sourceUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = " · " + (lesson.sourceLabel || "Consulter la source");
      source.appendChild(link);
    }
  }

  function nextLessonIndex(currentIndex) {
    const program = $("lesson-program-filter").value;
    if (program && LESSONS[currentIndex]?.program === program) return nextMethodPathLessonIndex(currentIndex, program, progress);
    return (currentIndex + 1) % LESSONS.length;
  }

  function previousLessonIndex(currentIndex) {
    const program = $("lesson-program-filter").value;
    if (program && LESSONS[currentIndex]?.program === program) {
      const path = methodPathLessonIndices(program);
      const position = path.indexOf(currentIndex);
      return position > 0 ? path[position - 1] : null;
    }
    return currentIndex > 0 ? currentIndex - 1 : null;
  }

  function syncPreviousLessonButton() {
    const button = $("lesson-previous");
    if (!button) return;
    const previous = previousLessonIndex(lessonIndex);
    button.hidden = false;
    button.disabled = previous === null;
    button.textContent = "← Leçon précédente";
    button.title = previous === null ? "Tu es au début de ce parcours." : "Revenir à la leçon précédente";
    button.setAttribute("aria-disabled", String(previous === null));
  }

  function lessonNumberForTitle(index) {
    const lesson = LESSONS[index];
    const selectedProgram = $("lesson-program-filter").value;
    if (selectedProgram && lesson && lesson.program === selectedProgram) {
      const path = methodPathLessonIndices(selectedProgram);
      const position = path.indexOf(index);
      if (position >= 0) return position + 1;
    }
    return index + 1;
  }

  function shortMethodProgramName(program) {
    return String(program || "nouveau parcours").split(" · ")[0];
  }

  function renderNextLessonPrompt() {
    syncPreviousLessonButton();
    const currentLesson = LESSONS[lessonIndex];
    if (!completionCount(progress[currentLesson.id])) {
      $("lesson-next-preview").textContent =
        "Cette leçon ne sera validée qu’après la bonne réponse et tous les coups demandés. Tu peux passer, mais elle restera à découvrir.";
      $("lesson-next-preview").hidden = false;
      $("lesson-next").textContent = "Passer sans valider";
      $("lesson-next").setAttribute("aria-label", "Passer sans valider : " + currentLesson.title);
      $("lesson-next").hidden = false;
      return;
    }
    const nextIndex = nextLessonIndex(lessonIndex);
    const nextLesson = LESSONS[nextIndex];
    const selectedProgram = $("lesson-program-filter").value;
    const followsPath = Boolean(selectedProgram && LESSONS[lessonIndex].program === selectedProgram);
    const switchesPath = Boolean(followsPath && nextLesson.program && nextLesson.program !== selectedProgram);
    $("lesson-next-preview").textContent = switchesPath
      ? "Parcours terminé. Prochain parcours à découvrir : " + shortMethodProgramName(nextLesson.program) +
        " · première étape : " + nextLesson.title + " (" + nextLesson.level + ")."
      : (followsPath ? "Étape suivante du parcours : " : "À découvrir ensuite : ") +
        nextLesson.title + " — " + nextLesson.category + ".";
    $("lesson-next-preview").hidden = false;
    $("lesson-next").textContent = switchesPath
      ? "Commencer le parcours " + shortMethodProgramName(nextLesson.program)
      : followsPath ? "Étape suivante du parcours" : "Leçon suivante";
    $("lesson-next").hidden = false;
  }

  function loadLesson(index, options = {}) {
    lessonLoadGeneration++;
    if (bookReplyTimer !== null) {
      root.clearTimeout(bookReplyTimer);
      bookReplyTimer = null;
    }
    if (lessonEvalTimer !== null) {
      root.clearTimeout(lessonEvalTimer);
      lessonEvalTimer = null;
    }
    analysisToken++;
    enginePreview = null;
    $("lesson-engine-analysis").hidden = true;
    $("lesson-engine-analysis").open = false;
    $("lesson-engine-return").hidden = true;
    const isSelfEvaluationLesson = Boolean(LESSONS[index] && LESSONS[index].program === SELF_EVALUATION_PROGRAM);
    stockfishCoachMode = Boolean(options.coach || (LESSONS[index] && (LESSONS[index].coachBeforeMove || [SELF_REFUTATION_PROGRAM, SELF_EVALUATION_PROGRAM].includes(LESSONS[index].program))));
    const reflectionTitle = $("lesson-reflection-title");
    const reflectionDescription = $("lesson-reflection-description");
    const reflectionLabels = $("lesson-reflection").querySelectorAll("label");
    if (reflectionTitle && reflectionDescription && reflectionLabels.length >= 2) {
      const lesson = LESSONS[index];
      reflectionTitle.textContent = isSelfEvaluationLesson ? "Avant Stockfish : juge ton demi-coup" : lesson.coachBeforeMove ? "Avant les variantes : construis ton analyse" : "Avant Stockfish : calcule ta propre variante";
      reflectionDescription.textContent = lesson.coachBeforeMove
        ? "Aucune ligne moteur n’est affichée avant ton essai. Note les signaux, tes candidats et la meilleure réponse adverse possible. La partie historique sert de comparaison, pas de vérité moteur ni de prédiction de l’adversaire."
        : isSelfEvaluationLesson
        ? "Écris ton coup et l’idée visée, puis nomme une faiblesse possible. Tu n’as pas à deviner le choix adverse : les variantes servent ensuite à éprouver ton diagnostic."
        : "Écris ton candidat, puis le meilleur demi-coup adverse que tu crains et ta réponse prévue. Stockfish vérifiera ensuite les lignes ; il ne devinera pas ton raisonnement.";
      reflectionLabels[0].textContent = lesson.reflectionLabels?.[0] || (isSelfEvaluationLesson ? "Mon demi-coup candidat et son idée" : "Mon coup candidat et son idée");
      reflectionLabels[1].textContent = lesson.reflectionLabels?.[1] || (isSelfEvaluationLesson ? "Pourquoi mon demi-coup pourrait-il être mauvais ?" : "La réponse adverse la plus gênante, puis ma suite");
    }
    stockfishReflection = null;
    $("lesson-reflection").hidden = !stockfishCoachMode;
    $("lesson-reflection-candidate").value = "";
    $("lesson-reflection-reply").value = "";
    $("lesson-reflection-submit").disabled = false;
    $("lesson-reflection-submit").textContent = isSelfEvaluationLesson ? "Valider mon auto-évaluation et afficher Stockfish" :
      LESSONS[index].coachBeforeMove ? "Consigner mes notes et tenter la ligne" : "Valider mon calcul et afficher Stockfish";
    $("lesson-reflection-status").textContent = "";
    $("lesson-reflection-review").hidden = true;
    $("lesson-review-status").textContent = "";
    $("lesson-engine-analyze").hidden = stockfishCoachMode;
    $("lesson-engine-analyze").disabled = false;
    $("lesson-engine-analyze").textContent = "Analyser la position avec Stockfish";
    $("lesson-engine-status").textContent = "";
    $("lesson-engine-lines").textContent = "";
    lessonIndex = index;
    lessonFinished = false;
    engineSequence = null;
    engineSequenceMaxPlies = null;
    $("lesson-status").removeAttribute("data-stockfish-uci");
    reviewSession = options.review && options.reviewTargetId
      ? { targetId: options.reviewTargetId, exerciseId: LESSONS[index].id, exerciseLevel: LESSONS[index].level }
      : null;
    $("lesson-engine-analyze").hidden = stockfishCoachMode || Boolean(reviewSession);
    reviewJustFinished = false;
    syncPreviousLessonButton();
    clearEvalBar();
    surpriseMode = Boolean(options.surprise);
    anticipationPractice = Boolean(options.anticipate);
    anticipatingBook = false;
    $("lesson-anticipate").setAttribute("aria-pressed", String(anticipationPractice));
    const lesson = LESSONS[lessonIndex];
    game = setupGame(lesson, Chess);
    sequenceIndex = 0;
    engineAnalysisFen = null;
    selectedSquare = null;
    attempts = 0;
    hintsUsed = 0;
    principleAnswered = false;
    lockLessonBoard(true);
    waitingForBook = false;
    flipped = lesson.color === "b";
    boardUI.setFlipped(flipped);
    boardUI.flipped = flipped;
    boardUI.selected = null;
    boardUI.legalTargets = [];
    boardUI.lastMove = null;
    const titleCompleted = !surpriseMode && completionCount(progress[lesson.id]) > 0;
    $("lesson-title").textContent = reviewSession
      ? "Révision · Position différente"
      : lessonHeadingText(lessonNumberForTitle(lessonIndex), lesson.title, titleCompleted, surpriseMode);
    $("lesson-title").classList.toggle("is-completed", titleCompleted);
    $("lesson-goal").textContent = surpriseMode
      ? "Analyse la position sans regarder le thème. Choisis un coup, puis vérifie la réponse adverse sur l’échiquier."
      : lesson.movePrompt || "Observe la position. Choisis d’abord le principe qui s’applique, puis joue les coups sur l’échiquier.";
    $("lesson-question").textContent = lesson.question;
    $("lesson-principle").disabled = false;
    $("lesson-feedback").textContent = "";
    $("lesson-explanation").hidden = true;
    $("lesson-explanation").textContent = "";
    $("lesson-move-list").textContent = "";
    $("lesson-next").hidden = false;
    $("lesson-next-preview").textContent = "";
    $("lesson-hint").disabled = false;
    $("lesson-hint").hidden = Boolean(reviewSession);
    $("lesson-flip").setAttribute("aria-pressed", String(flipped));
    renderSource(lesson);
    if (reviewSession) $("lesson-source").textContent = "Test de rétention · position différente · complexité " + reviewSession.exerciseLevel + " · thème révélé après la résolution";
    else if (surpriseMode) $("lesson-source").textContent = "Exercice au hasard · thème révélé après la résolution";
    renderChoices(lesson);
    if (!lesson.choices || !lesson.choices.length) {
      principleAnswered = true;
      lockLessonBoard(false);
    }
    renderCatalog();
    renderNextLessonPrompt();
    renderBoard();
    updateProgressLabel();
    $("lesson-status").textContent = "À toi de jouer les " + (lesson.color === "w" ? "Blancs" : "Noirs") + ".";
    scheduleLessonEvaluation();
  }

  function renderChoices(lesson) {
    const wrap = $("lesson-choices");
    wrap.textContent = "";
    const choices = lesson.choices.slice();
    for (let i = choices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [choices[i], choices[j]] = [choices[j], choices[i]];
    }
    choices.forEach((choice) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "lesson-choice";
      button.textContent = choice.text;
      button.addEventListener("click", () => answerPrinciple(button, choice));
      wrap.appendChild(button);
    });
  }

  function lockLessonBoard(locked) {
    const hint = $("lesson-board-hint");
    if (hint) hint.hidden = !locked;
    if (!boardUI || typeof boardUI.setLocked !== "function") return;
    boardUI.setLocked(locked);
    const stage = $("lesson-board-stage") || $("lesson-board");
    if (stage && stage.classList) stage.classList.toggle("is-locked", Boolean(locked));
  }

  function answerPrinciple(button, choice) {
    if (principleAnswered) return;
    const lesson = LESSONS[lessonIndex];
    if (!choice.correct) {
      if (root.SupaChessAudio) root.SupaChessAudio.play("incorrect");
      attempts++;
      button.classList.add("incorrect");
      $("lesson-feedback").textContent = "Pas encore. Regarde les pièces actives et ce que l’adversaire menace.";
      updateProgressLabel();
      return;
    }
    principleAnswered = true;
    saveRoutineCheckpoint();
    lockLessonBoard(false);
    if (root.SupaChessAudio) root.SupaChessAudio.play("correct");
    button.classList.add("correct");
    for (const option of $("lesson-choices").querySelectorAll("button")) option.disabled = true;
    $("lesson-feedback").textContent = "Oui. Maintenant, trouve le coup qui met ce principe en pratique.";
    $("lesson-goal").textContent = lesson.movePrompt || "Joue le meilleur coup de la leçon sur l’échiquier.";
    $("lesson-status").textContent = "Principe trouvé : joue un coup.";
  }

  function currentLessonSequence() {
    return engineSequence || LESSONS[lessonIndex].sequence;
  }

  function selectedStockfishSequenceLength() {
    const requestedPlies = Number($("lesson-line-length") && $("lesson-line-length").value);
    return Number.isInteger(requestedPlies) && requestedPlies >= 2 && requestedPlies <= 24
      ? requestedPlies : 6;
  }

  async function buildStockfishSequence(fen, choice, lessonColor, pliesRemaining) {
    const replay = new Chess(fen);
    const sequence = [];
    const maxPlies = Number.isInteger(pliesRemaining) && pliesRemaining >= 0
      ? pliesRemaining : selectedStockfishSequenceLength();
    const appendPv = (pv) => {
      let added = 0;
      for (const uci of (pv || []).slice(0, maxPlies - sequence.length)) {
        const piece = replay.get(uci.slice(0, 2));
        const side = replay.turn() === lessonColor ? "user" : "book";
        const move = replay.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci.slice(4) || "q",
        });
        if (!move) break;
        sequence.push({
          side: side,
          uci: uci,
          explanation: "Suite calculée par Stockfish. " + engineHintForMove(move, piece && piece.type),
        });
        added++;
      }
      return added;
    };

    appendPv(choice.pv);
    // Some Stockfish builds end a PV early. Re-analyze its endpoint so the
    // requested training length remains playable instead of ending the lesson.
    while (sequence.length < maxPlies && replay.moves().length) {
      try {
        if (!lessonEngine) lessonEngine = new StockfishEngine("vendor/stockfish-19-lite-single.js");
        await lessonEngine.ready;
        const response = await lessonEngine.analyze({ fen: replay.fen(), multipv: 1, movetime: 700, elo: 0 });
        const continuation = buildEngineChoices(replay.fen(), response.lines, Chess).choices[0];
        const added = continuation ? appendPv(continuation.pv) : 0;
        if (!added) break;
      } catch (_) {
        break;
      }
    }
    return sequence;
  }

  async function onSquareClick(square) {
    const lesson = LESSONS[lessonIndex];
    const sequence = currentLessonSequence();
    if (!game || enginePreview || !principleAnswered || waitingForBook || sequenceIndex >= sequence.length) return;
    if (lesson.coachBeforeMove && !stockfishReflection) {
      $("lesson-feedback").textContent = "Avant de jouer, écris les signaux observés, ton candidat et la meilleure réponse adverse que tu envisages.";
      $("lesson-reflection-candidate").focus();
      return;
    }
    const positionFen = game.fen();
    const cached = engineCache.get(positionFen);
    const engineBest = cached && cached.choices && cached.choices[0];
    const inputColor = anticipatingBook ? (lesson.color === "w" ? "b" : "w") : lesson.color;
    if (game.turn() !== inputColor) return;
    const piece = game.get(square);
    if (!selectedSquare) {
      if (piece && piece.color === inputColor) {
        selectedSquare = square;
        boardUI.selected = square;
        boardUI.legalTargets = game.moves({ square, verbose: true }).map((move) => move.to);
        renderBoard();
      }
      return;
    }
    if (selectedSquare === square) {
      clearSelection();
      renderBoard();
      return;
    }
    const move = game.move({ from: selectedSquare, to: square, promotion: "q" });
    if (!move) {
      if (piece && piece.color === inputColor) {
        selectedSquare = square;
        boardUI.selected = square;
        boardUI.legalTargets = game.moves({ square, verbose: true }).map((candidate) => candidate.to);
      } else clearSelection();
      renderBoard();
      return;
    }
    const uci = move.from + move.to + (move.promotion || "");
    const expectedSide = anticipatingBook ? "book" : "user";
    let expected = sequence[sequenceIndex];
    const engineIsAuthoritative = Boolean(!reviewSession && engineBest);
    const isStockfishTopMove = Boolean(engineIsAuthoritative && engineBest.uci === uci);
    let switchedToEngineLine = false;
    if (isStockfishTopMove) {
      const prefix = sequence.slice(0, sequenceIndex);
      if (engineSequenceMaxPlies === null) engineSequenceMaxPlies = selectedStockfishSequenceLength();
      const pliesRemaining = engineSequenceMaxPlies - prefix.length;
      const generationAtStart = lessonLoadGeneration;
      const gameAtStart = game;
      const lessonIndexAtStart = lessonIndex;
      waitingForBook = true;
      const generatedContinuation = await buildStockfishSequence(positionFen, engineBest, lesson.color, pliesRemaining);
      if (lessonLoadGeneration !== generationAtStart || game !== gameAtStart || lessonIndex !== lessonIndexAtStart) return;
      engineSequence = prefix.concat(generatedContinuation);
      waitingForBook = false;
      sequenceIndex = prefix.length;
      expected = engineSequence[sequenceIndex];
      switchedToEngineLine = true;
    }
    const accepted = isStockfishTopMove || Boolean(expected && expected.side === expectedSide && expected.uci === uci);
    if (!accepted) {
      if (root.SupaChessAudio) root.SupaChessAudio.play("incorrect");
      game.undo();
      attempts++;
      clearSelection();
      renderBoard();
      $("lesson-feedback").textContent = engineBest && engineIsAuthoritative
        ? "Stockfish recommande " + engineBest.san + " comme coup prioritaire. Cette réponse ou la ligne pédagogique prévue permettent de continuer; compare leurs conséquences."
        : engineFailureFens.has(positionFen)
          ? "Stockfish est indisponible pour cette position; la ligne pédagogique sert de secours."
          : "Cette réponse ne suit pas la séquence pédagogique. Stockfish calcule encore la position; compare les variantes puis réessaie.";
      if (lesson.coachBeforeMove) {
        $("lesson-engine-analyze").hidden = false;
        $("lesson-engine-analyze").textContent = "Comparer ma tentative avec Stockfish";
      }
      updateProgressLabel();
      if (!cached) runEngineComparison(false);
      return;
    }
    if (root.SupaChessAudio) root.SupaChessAudio.play(game.in_check() ? "check" : (move.flags && (move.flags.includes("c") || move.flags.includes("e")) ? "capture" : "move"));
    sequenceIndex++;
    saveRoutineCheckpoint();
    if (lesson.coachBeforeMove && sequenceIndex === 1) {
      $("lesson-engine-analyze").hidden = false;
      $("lesson-engine-analyze").textContent = "Comparer ma tentative avec Stockfish";
    }
    invalidateLessonEngineLines();
    clearEvalBar();
    const anticipated = anticipatingBook;
    anticipatingBook = false;
    clearSelection();
    boardUI.lastMove = { from: move.from, to: move.to, san: move.san };
    appendMove(move.san, anticipated ? "Réponse adverse anticipée" : (engineSequence ? "Toi · ligne Stockfish" : "Toi"), expected && expected.explanation);
    $("lesson-feedback").textContent = switchedToEngineLine
      ? "Bien joué : top 1 Stockfish. Pourquoi cette ligne ? " + expected.explanation
      : (engineIsAuthoritative && !isStockfishTopMove
        ? "La ligne pédagogique est acceptée comme variante secondaire. Stockfish préfère " + engineBest.san + ". "
        : engineIsAuthoritative
          ? "Stockfish confirme le coup prioritaire de cette recherche. "
          : engineFailureFens.has(positionFen)
            ? "Stockfish indisponible : ligne pédagogique de secours. "
            : "Ligne pédagogique acceptée pendant le calcul Stockfish. ") + expected.explanation;
    renderBoard();
    updateProgressLabel();
    advanceSequence();
    scheduleLessonEvaluation();
  }

  function advanceSequence() {
    if (lessonFinished) return;
    const sequence = currentLessonSequence();
    if (sequenceIndex >= sequence.length) {
      finishLesson();
      return;
    }
    const action = sequence[sequenceIndex];
    if (action.side === "book" && anticipationPractice) {
      anticipatingBook = true;
      $("lesson-goal").textContent = "Le camp adverse vient de jouer. À toi de prévoir sa réponse la plus gênante dans la ligne étudiée.";
      $("lesson-status").textContent = "À toi : joue la réponse adverse que tu veux anticiper.";
      return;
    }
    if (action.side === "book") {
      waitingForBook = true;
      $("lesson-status").textContent = "Réponse de la ligne du livre…";
      bookReplyTimer = root.setTimeout(() => {
        bookReplyTimer = null;
        if (!waitingForBook || !game) return;
        const move = game.move({ from: action.uci.slice(0, 2), to: action.uci.slice(2, 4), promotion: action.uci.slice(4) || "q" });
        if (!move) {
          waitingForBook = false;
          $("lesson-status").textContent = "La séquence s’est arrêtée : le demi-coup adverse prévu n’est pas légal dans cette position. La leçon n’est pas validée. Recommence la leçon pour rétablir sa position de départ.";
          $("lesson-feedback").textContent = "Séquence interrompue avant la validation; ta progression n’a pas été marquée comme terminée.";
          $("lesson-restart").focus();
          return;
        }
        if (root.SupaChessAudio) root.SupaChessAudio.play(game.in_check() ? "check" : (move.flags && (move.flags.includes("c") || move.flags.includes("e")) ? "capture" : "move"));
        sequenceIndex++;
        saveRoutineCheckpoint();
        invalidateLessonEngineLines();
        clearEvalBar();
        boardUI.lastMove = { from: move.from, to: move.to, san: move.san };
        appendMove(move.san, engineSequence ? "Stockfish" : "Ligne pédagogique", action.explanation);
        $("lesson-status").textContent = "À toi. Pourquoi Stockfish a-t-il joué " + move.san + " ? " + action.explanation;
        waitingForBook = false;
        renderBoard();
        advanceSequence();
        scheduleLessonEvaluation();
      }, 420);
      return;
    }
    $("lesson-status").textContent = "À toi : continue la ligne.";
  }

  function appendMove(san, who, explanation) {
    const item = document.createElement("li");
    const main = document.createElement("span");
    main.className = "lesson-move-main";
    main.textContent = who + " : " + san;
    item.appendChild(main);
    if (explanation) {
      const detail = document.createElement("small");
      detail.className = "lesson-move-explanation";
      detail.textContent = explanation;
      item.appendChild(detail);
    }
    $("lesson-move-list").appendChild(item);
  }

  function finishLesson() {
    if (lessonFinished) return;
    lessonFinished = true;
    clearRoutineCheckpoint();
    if (root.SupaChessAudio) root.SupaChessAudio.play("complete");
    const lesson = LESSONS[lessonIndex];
    const reviewAttempt = reviewSession;
    let reviewResult = null;
    let saveSucceeded;
    if (reviewAttempt) {
      const targetIndex = LESSONS.findIndex((item) => item.id === reviewAttempt.targetId);
      const target = LESSONS[targetIndex];
      const priorTarget = progress[reviewAttempt.targetId] || {};
      reviewResult = createLessonReviewRecord(priorTarget.review, {
        solved: true, attempts, hintsUsed, positionFen: lesson.fen, targetFen: target && target.fen,
        exerciseLevel: lesson.level, reviewedAt: new Date().toISOString(),
      });
      progress[reviewAttempt.targetId] = { ...priorTarget, review: reviewResult };
      reviewSession = null;
      reviewJustFinished = true;
      saveSucceeded = saveProgress();
    } else {
      const previous = progress[lesson.id] || {};
      progress[lesson.id] = {
        ...createCompletedLessonRecord(previous, attempts, hintsUsed, new Date().toISOString()),
        learningPhase: learningPhaseForLesson(lesson) || previous.learningPhase || null,
      };
      reviewJustFinished = false;
      saveSucceeded = saveProgress();
    }
    renderCatalog();
    if (saveSucceeded && !reviewAttempt) routineMessage("supachess:routine-lesson-complete");

    surpriseMode = false;
    anticipatingBook = false;
    $("lesson-title").textContent = reviewAttempt
      ? "Révision · " + lesson.title
      : lessonHeadingText(lessonNumberForTitle(lessonIndex), lesson.title, true, false);
    $("lesson-title").classList.toggle("is-completed", !reviewAttempt);
    renderSource(lesson);
    if (reviewAttempt) {
      const dueDate = reviewResult.dueAt ? new Date(reviewResult.dueAt).toLocaleDateString("fr-FR") : "";
      if (reviewResult.lastOutcome === "passed") {
        $("lesson-status").textContent = reviewResult.mastered
          ? "Maîtrise démontrée : 3 révisions espacées réussies sans erreur ni indice sur des positions différentes. Dernier niveau : " +
            (reviewResult.lastLevel || lesson.level) + ". Prochaine révision prévue le " + dueDate + "."
          : "Révision " + reviewResult.streak + "/3 validée sans erreur ni indice · complexité " + lesson.level + " · position différente. Prochaine révision prévue le " + dueDate + ".";
      } else if (reviewResult.lastOutcome === "too-soon") {
        $("lesson-status").textContent = "Bonne résolution sans aide, mais le rappel était trop rapproché pour valider une nouvelle étape. Reviens après la date prévue : " + dueDate + ".";
      } else {
        $("lesson-status").textContent = "Position résolue, mais une erreur, un indice ou l’absence de position différente empêche de confirmer l’intégration. La série repart à zéro; nouvel essai possible après " + dueDate + ".";
      }
      if (!saveSucceeded) $("lesson-status").textContent += " La progression n’a pas pu être sauvegardée dans ce navigateur.";
    } else {
      $("lesson-status").textContent = saveSucceeded
        ? "✓ Leçon validée : " + lesson.title + ". Réussir cette étape la marque comme passée; la maîtrise sera confirmée par des révisions sans aide."
        : "✓ Leçon réussie, mais la progression n’a pas pu être sauvegardée dans ce navigateur.";
    }
    const explanation = $("lesson-explanation");
    explanation.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = "Ce que tu viens d’apprendre";
    const principle = document.createElement("p");
    principle.textContent = lesson.principle;
    explanation.append(heading, principle);
    const pitfallHeading = document.createElement("h4");
    pitfallHeading.textContent = "Ce qu’il ne fallait pas faire — et pourquoi";
    const avoidedChoices = lesson.choices.filter((choice) => !choice.correct).map((choice) => choice.text);
    const pitfall = document.createElement("p");
    pitfall.textContent = "À éviter : " + (lesson.pitfall || avoidedChoices.join(" · ") || "jouer sans vérifier la position.");
    const pitfallReason = document.createElement("p");
    pitfallReason.textContent = "Pourquoi : " + (lesson.pitfallReason ||
      "ces choix ne répondent pas au but de la position. " + (lesson.transfer || lesson.principle));
    explanation.append(pitfallHeading, pitfall, pitfallReason);

    const moveHeading = document.createElement("h4");
    moveHeading.textContent = "Explication de chaque demi-coup";
    const moveList = document.createElement("ul");
    const replay = setupGame(lesson, Chess);
    const completedSequence = engineSequence || lesson.sequence;
    for (const action of completedSequence) {
      const move = replay.move({
        from: action.uci.slice(0, 2),
        to: action.uci.slice(2, 4),
        promotion: action.uci.slice(4) || "q",
      });
      if (!move) continue;
      const item = document.createElement("li");
      item.textContent = (action.side === "user" ? "Ton coup : " : "Réponse : ") + move.san + " — " + action.explanation;
      moveList.appendChild(item);
    }
    explanation.append(moveHeading, moveList);

    const transferHeading = document.createElement("h4");
    transferHeading.textContent = "À réutiliser dans tes parties";
    const transfer = document.createElement("p");
    transfer.textContent = lesson.transfer || lesson.principle;
    explanation.append(transferHeading, transfer);

    if (reviewAttempt) {
      $("lesson-next-preview").textContent = "Un autre test peut vérifier un autre acquis sur une position différente.";
      $("lesson-next").textContent = "Réviser un autre acquis";
      updateProgressLabel();
      explanation.hidden = false;
      return;
    }
    const nextIndex = recommendedNextLessonIndex();
    const nextLesson = LESSONS[nextIndex];
    $("lesson-next-preview").hidden = false;
    $("lesson-next").hidden = false;
    const pathProgram = $("lesson-program-filter").value;
    const followsPath = Boolean(pathProgram && LESSONS[lessonIndex].program === pathProgram);
    const switchesPath = Boolean(followsPath && nextLesson.program && nextLesson.program !== pathProgram);
    if (switchesPath) {
      $("lesson-next-preview").textContent = "Parcours terminé. Prochain parcours à découvrir : " +
        shortMethodProgramName(nextLesson.program) + " · première étape : " + nextLesson.title +
        " (" + nextLesson.level + ") — " + nextLesson.category + ".";
      $("lesson-next").textContent = "Commencer le parcours " + shortMethodProgramName(nextLesson.program);
    } else {
      $("lesson-next-preview").textContent = followsPath
        ? "Prochaine étape du parcours " + pathProgram + " : " + nextLesson.title + " (" + nextLesson.level + ") — " + nextLesson.category + "."
        : (nextIndex === (lessonIndex + 1) % LESSONS.length ? "Leçon suivante : " : "Leçon recommandée : ") +
          nextLesson.title + " — " + nextLesson.category + ".";
      $("lesson-next").textContent = followsPath ? "Étape suivante du parcours" :
        (nextIndex === (lessonIndex + 1) % LESSONS.length ? "Leçon suivante" : "Leçon recommandée");
    }
    updateProgressLabel();
    updateProgressLabel();
    explanation.hidden = false;
  }

  function recommendedNextLessonIndex() {
    const sequential = nextLessonIndex(lessonIndex);
    const pathProgram = $("lesson-program-filter").value;
    if (pathProgram && LESSONS[lessonIndex].program === pathProgram) return sequential;
    if (attempts < 3 && hintsUsed < 2) return sequential;
    const level = LEVEL_ORDER[LESSONS[lessonIndex].level] ?? 0;
    for (let i = 0; i < LESSONS.length; i++) {
      if (i === lessonIndex || (LEVEL_ORDER[LESSONS[i].level] ?? 0) > level) continue;
      if (!(progress[LESSONS[i].id] && progress[LESSONS[i].id].completed)) return i;
    }
    return sequential;
  }

  function showHint() {
    if (!game || reviewSession) return;
    const lesson = LESSONS[lessonIndex];
    let hint = lesson.hints[Math.min(hintsUsed, lesson.hints.length - 1)];
    const planned = getPlannedLessonMove(game.fen());
    const analysis = engineCache.get(game.fen());
    const engineBest = analysis && analysis.choices && analysis.choices[0];
    if (planned && engineBest && planned.uci !== engineBest.uci) {
      hint += " Stockfish top 1 (" + engineBest.san + ") est le coup prioritaire. La ligne pédagogique (" +
        planned.san + ") reste une variante secondaire acceptée; compare les conséquences.";
    }
    hintsUsed++;
    attempts++;
    $("lesson-feedback").textContent = "Indice : " + hint;
    updateProgressLabel();
  }

  function getPlannedLessonMove(fen) {
    const lesson = LESSONS[lessonIndex];
    const sequence = lesson ? (engineSequence || lesson.sequence) : [];
    const action = sequence[sequenceIndex];
    if (!game || !action || !fen) return null;
    const position = new Chess(fen);
    const move = position.move({
      from: action.uci.slice(0, 2),
      to: action.uci.slice(2, 4),
      promotion: action.uci.slice(4) || "q",
    });
    return move ? { action: action, uci: action.uci, san: move.san } : null;
  }

  function invalidateLessonEngineLines() {
    const panel = $("lesson-engine-analysis");
    engineAnalysisFen = null;
    $("lesson-status").removeAttribute("data-stockfish-uci");
    if (!panel || panel.hidden) return;
    $("lesson-engine-lines").replaceChildren();
    $("lesson-engine-status").textContent =
      "La position a changé. Les anciennes variantes ont été retirées; actualise la comparaison pour analyser cette position.";
  }

  function updateProgressLabel() {
    const lesson = LESSONS[lessonIndex];
    const selectedProgram = $("lesson-program-filter").value;
    const path = selectedProgram && lesson && lesson.program === selectedProgram
      ? methodPathLessonIndices(selectedProgram) : [];
    const position = path.indexOf(lessonIndex);
    const step = position >= 0 ? "Étape " + (position + 1) + "/" + path.length + " · " : "";
    const timesCompleted = completionCount(progress[lesson.id]);
    $("lesson-progress").textContent = step + "Leçons terminées : " +
      LESSONS.filter((item) => item.kind !== "anticipation" && completionCount(progress[item.id]) > 0).length +
      "/" + LESSONS.filter((item) => item.kind !== "anticipation").length +
      " · Cet exercice terminé " + timesCompleted + " fois · Essais cette séance : " + attempts +
      " · Indices utilisés : " + hintsUsed;
  }

  function clearSelection() {
    selectedSquare = null;
    boardUI.selected = null;
    boardUI.legalTargets = [];
  }

  function renderBoard() {
    const position = enginePreview || game;
    if (!position) return;
    boardUI.render(position);
    const indicator = $("lesson-turn-indicator");
    if (!indicator) return;
    if (position.in_checkmate()) {
      const mated = position.turn() === "w" ? "Blancs" : "Noirs";
      indicator.textContent = "Échec et mat — les " + mated + " sont matés.";
      indicator.dataset.side = position.turn();
    } else if (position.in_stalemate()) {
      indicator.textContent = "Pat — partie nulle.";
      indicator.dataset.side = position.turn();
    } else {
      const side = position.turn() === "w" ? "Blancs" : "Noirs";
      indicator.textContent = "Trait aux " + side + " — c’est aux " + side + " de jouer.";
      indicator.dataset.side = position.turn();
    }
  }

  function previewEngineLine(choice) {
    if (!choice || !choice.fen || engineAnalysisFen !== choice.fen) return;
    const preview = new Chess(choice.fen);
    let last = null;
    for (const uci of choice.pv.slice(0, 5)) {
      last = preview.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4) || "q" });
      if (!last) break;
    }
    if (!last) return;
    enginePreview = preview;
    clearEvalBar();
    boardUI.lastMove = { from: last.from, to: last.to, san: last.san };
    $("lesson-engine-return").hidden = false;
    $("lesson-status").textContent = "Aperçu Stockfish : " + choice.sanLine.slice(0, 5).join(" ") + ". Clique sur « Continuer la leçon » sous les variantes pour reprendre la séquence.";
    renderBoard();
  }

  function renderEngineChoices(result, fen) {
    const list = $("lesson-engine-lines");
    list.textContent = "";
    engineAnalysisFen = fen;
    const settings = window.SupaAnalysisSettings;
    const maxLines = settings ? settings.getMultiPv() : result.choices.length;
    result.choices.slice(0, maxLines).forEach((choice) => {
      const item = document.createElement("li");
      item.className = "lesson-engine-line" + (choice.rank === 1 ? " best" : "");
      const heading = document.createElement("div");
      heading.className = "lesson-engine-line-head";
      const move = document.createElement("span");
      move.textContent = choice.rank + ". " + choice.san + (choice.rank === 1 ? " · meilleur de cette recherche" : "");
      const evaluation = document.createElement("span");
      evaluation.textContent = "Éval. côté au trait : " + choice.score;
      const delta = document.createElement("span");
      delta.className = "lesson-engine-delta";
      delta.textContent = choice.deltaCp === null ? "Écart : mat ou score incomparable" : "Écart avec le premier : " + (choice.deltaCp / 100).toFixed(2) + " pion(s)";
      heading.append(move, evaluation, delta);
      const facts = document.createElement("p");
      facts.className = "lesson-engine-facts";
      facts.textContent = "À examiner : " + choice.facts;
      const pv = document.createElement("p");
      pv.className = "lesson-engine-pv";
      pv.textContent = "Suite calculée : " + (choice.sanLine.length ? choice.sanLine.join(" ") : "non disponible");
      const preview = document.createElement("button");
      preview.type = "button";
      preview.className = "lesson-engine-preview";
      preview.textContent = "Voir cette suite sur l’échiquier";
      preview.addEventListener("click", () => previewEngineLine(choice));
      const pruningNote = document.createElement("p");
      pruningNote.className = "lesson-branch-refutation";
      pruningNote.textContent = "Meilleure réfutation adverse trouvée avant de garder ou écarter cette branche";
      const refutation = document.createElement("textarea");
      refutation.rows = 2;
      refutation.maxLength = 280;
      refutation.placeholder = "Ex. …Cxd4! puis ma suite envisagée…";
      refutation.setAttribute("aria-label", "Meilleure réfutation de la variante " + choice.san);
      const keep = document.createElement("button");
      keep.type = "button";
      keep.className = "btn lesson-branch-decision";
      keep.textContent = "Garder pour approfondir";
      const discard = document.createElement("button");
      discard.type = "button";
      discard.className = "btn lesson-branch-decision";
      discard.textContent = "Écarter après réfutation";
      const decision = document.createElement("p");
      decision.className = "lesson-branch-decision-status";
      decision.setAttribute("role", "status");
      keep.addEventListener("click", () => {
        item.dataset.branchDecision = "keep";
        decision.textContent = "Candidate conservée pour approfondissement.";
      });
      discard.addEventListener("click", () => {
        if (!refutation.value.trim()) {
          decision.textContent = "Écris d’abord la meilleure réfutation que tu as trouvée.";
          refutation.focus();
          return;
        }
        item.dataset.branchDecision = "discard";
        decision.textContent = "Branche écartée par ton analyse. Vérifie que ta réfutation est légale et que l’adversaire ne dispose pas d’une meilleure suite.";
      });
      item.append(heading, facts, pv, preview, pruningNote, refutation, keep, discard, decision);
      list.appendChild(item);
    });
    const depth = result.choices.reduce((max, choice) => Math.max(max, choice.depth), 0);
    const planned = getPlannedLessonMove(fen);
    const best = result.choices[0];
    let alignment = "";
    if (planned && best) {
      if (planned.uci === best.uci) {
        alignment = "Concordance : la séquence pédagogique et le top 1 de cette recherche proposent " + planned.san + ". ";
      } else {
        const plannedRank = result.choices.findIndex((choice) => choice.uci === planned.uci);
        alignment = "Priorité : Stockfish top 1 (" + best.san + "). La ligne pédagogique source prévoit " +
          planned.san + (plannedRank >= 0 ? " (rang " + (plannedRank + 1) + " dans les lignes affichées)" : " hors des lignes affichées") +
          "; elle reste acceptée comme variante secondaire. ";
      }
    }
    $("lesson-engine-status").textContent = alignment + "Stockfish a évalué " + result.choices.length + " ligne(s); " + Math.min(result.choices.length, maxLines) + " affichée(s) selon le réglage Multi‑PV, sur " + result.legalCount + " coups légaux. Profondeur maximale " + depth + ". L’évaluation dépend de la recherche et ne constitue pas seule une explication humaine.";
    $("lesson-engine-analysis").hidden = false;
    $("lesson-engine-analysis").open = true;
  }

  window.SupaChessReanalyze = function () {
    if (!game || reviewSession || !$("lesson-engine-analysis") || $("lesson-engine-analysis").hidden) return;
    engineCache.delete(game.fen());
    runEngineComparison(false);
  };

  async function runEngineComparison(automatic) {
    if (!game || reviewSession || (automatic && stockfishCoachMode && !stockfishReflection)) return;
    const fen = game.fen();
    const token = ++analysisToken;
    const panel = $("lesson-engine-analysis");
    const button = $("lesson-engine-analyze");
    if (!automatic) {
      if (lessonEvalTimer !== null) {
        root.clearTimeout(lessonEvalTimer);
        lessonEvalTimer = null;
      }
      panel.hidden = false;
      panel.open = true;
      button.disabled = true;
      button.textContent = "Stockfish analyse…";
      $("lesson-engine-status").textContent = "Analyse des coups légaux avec Stockfish 19…";
    } else if (showEvalBar) {
      $("lesson-eval-label").textContent = "Calcul Stockfish…";
      $("lesson-evalbar").setAttribute("aria-valuetext", "Évaluation Stockfish en cours");
    }
    try {
      let result = engineCache.get(fen);
      const legalCount = game.moves({ verbose: true }).length;
      if (legalCount === 0) {
        result = {
          legalCount: 0,
          choices: [{ scoreCp: game.in_checkmate() ? -100000 : 0, mate: game.in_checkmate() ? -1 : null }]
        };
      } else {
        const configuredLines = window.SupaAnalysisSettings ? Number(window.SupaAnalysisSettings.getMultiPv()) : legalCount;
        const requestedLines = Math.max(1, Math.min(legalCount, Number.isFinite(configuredLines) ? configuredLines : legalCount));
        if (!result || !result.choices || !result.choices.length || (!automatic && result.choices.length < requestedLines)) {
          if (!lessonEngine) lessonEngine = new StockfishEngine("vendor/stockfish-19-lite-single.js");
          await lessonEngine.ready;
          if (token !== analysisToken || !game || game.fen() !== fen) return;
          const response = await lessonEngine.analyze({
            fen: fen,
            multipv: automatic ? 1 : requestedLines,
            movetime: automatic ? 900 : 1800,
            elo: 0
          });
          result = buildEngineChoices(fen, response.lines, Chess);
          if (!result.choices.length) throw new Error("Stockfish n’a fourni aucune variante exploitable.");
          engineCache.set(fen, result);
        }
      }
      if (token !== analysisToken || !game || game.fen() !== fen) return;
      engineFailureFens.delete(fen);
      if (!automatic) renderEngineChoices(result, fen);
      if (showEvalBar) renderEvalBar(result);
      $("lesson-engine-status").setAttribute("data-source", "stockfish-19");
      // C9 : l'attribut d'identification du top 1 n'est publié que sur demande explicite
      // (panneau « Comparer avec Stockfish »), jamais dans le flux automatique de l'exercice.
      if (!automatic) $("lesson-status").setAttribute("data-stockfish-uci", result.choices[0].uci);
      else $("lesson-status").removeAttribute("data-stockfish-uci");
      if (automatic && game && game.fen() === fen && !enginePreview &&
          sequenceIndex < currentLessonSequence().length) {
        // C9 : le top 1 de Stockfish reste masqué tant que l'exercice n'est pas résolu.
        $("lesson-status").textContent = "Stockfish a calculé la position ; le coup prioritaire reste masqué jusqu’à ta résolution. Joue ton coup, puis compare les variantes.";
      }
      if (!automatic && stockfishCoachMode && stockfishReflection) {
        const bestLine = result.choices[0] ? result.choices[0].sanLine.join(" ") : "aucune variante disponible";
        $("lesson-reflection-review").hidden = false;
        $("lesson-reflection-summary").textContent = LESSONS[lessonIndex] && LESSONS[lessonIndex].program === SELF_EVALUATION_PROGRAM
          ? "Ton coup et ton idée : " + stockfishReflection.candidate + " | Défaut envisagé dans ton propre coup : " + stockfishReflection.reply + " | Première ligne Stockfish : " + bestLine + ". Utilise la variante pour tester ton diagnostic, sans prétendre connaître le choix adverse."
          : "Ton candidat : " + stockfishReflection.candidate + " | Réponse adverse prévue : " + stockfishReflection.reply + " | Première ligne Stockfish : " + bestLine + ". Compare les menaces et chaque demi-coup avant de décider quoi revoir.";
        $("lesson-review-save").disabled = false;
        renderStockfishReviewQueue();
      }
    } catch (error) {
      if (token === analysisToken) {
        const message = "Évaluation Stockfish indisponible : " + (error && error.message ? error.message : "le moteur n’a pas répondu.");
        engineFailureFens.add(fen);
        if (game && game.fen() === fen) $("lesson-status").removeAttribute("data-stockfish-uci");
        if (automatic && showEvalBar) markEvalBarUnavailable(message);
        else $("lesson-engine-status").textContent = message;
        if (automatic && game && game.fen() === fen) {
          $("lesson-status").textContent = "Stockfish indisponible pour cette position; la ligne pédagogique sert de secours.";
        }
      }
    } finally {
      if (token === analysisToken && !automatic) {
        button.disabled = false;
        button.textContent = "Actualiser la comparaison Stockfish";
      }
    }
  }

  $("lesson-search").addEventListener("input", renderCatalog);
  $("lesson-level-filter").addEventListener("change", renderCatalog);
  $("lesson-program-filter").addEventListener("change", renderCatalog);
  $("lesson-anticipate").addEventListener("click", () => {
    anticipationPractice = !anticipationPractice;
    $("lesson-anticipate").setAttribute("aria-pressed", String(anticipationPractice));
    $("lesson-status").textContent = anticipationPractice
      ? "Mode anticipation actif : tu joueras chaque réponse de la ligne adverse."
      : "Mode anticipation désactivé : les réponses de la ligne seront jouées automatiquement.";
  });
  function startLessonReview() {
    const summary = lessonReviewProgressSummary(LESSONS, progress);
    if (!summary.reviewable) {
      $("lesson-review-summary").textContent = summary.passed
        ? "Tes leçons terminées n’ont pas encore de position sœur liée. Continue les parcours pour débloquer ces tests de transfert."
        : "Termine une leçon; elle apparaîtra ensuite ici pour un test sur une position sœur.";
      return;
    }
    const now = Date.now();
    let targets = LESSONS.map((lesson, index) => ({ lesson, index, record: progress[lesson.id] || {} }))
      .filter(({ record, index }) => completionCount(record) > 0 && lessonReviewPartnerIndices(index).length > 0);
    const dueTargets = targets.filter(({ record }) => {
      const dueAt = Date.parse(record.review && record.review.dueAt || "");
      return !Number.isFinite(dueAt) || dueAt <= now;
    });
    if (dueTargets.length) targets = dueTargets;
    targets.sort((a, b) =>
      (Number(a.record.review && a.record.review.streak) || 0) - (Number(b.record.review && b.record.review.streak) || 0) ||
      (Date.parse(a.record.review && a.record.review.dueAt || "") || 0) - (Date.parse(b.record.review && b.record.review.dueAt || "") || 0));
    const lowest = Number(targets[0].record.review && targets[0].record.review.streak) || 0;
    const priority = targets.filter(({ record }) => (Number(record.review && record.review.streak) || 0) === lowest);
    const target = priority[Math.floor(Math.random() * priority.length)];
    const reviewStreak = Number(target.record.review && target.record.review.streak) || 0;
    const difficulty = lessonReviewDifficultyOptions(target.index, reviewStreak,
      target.record.review && target.record.review.lastPositionFen);
    const choices = difficulty.candidateIndices;
    if (!choices.length) {
      $("lesson-review-summary").textContent = "Aucune position différente disponible pour ce thème.";
      return;
    }
    const exerciseIndex = choices[Math.floor(Math.random() * choices.length)];
    $("lesson-search").value = "";
    $("lesson-level-filter").value = "";
    $("lesson-program-filter").value = "";
    loadLesson(exerciseIndex, { surprise: true, review: true, reviewTargetId: target.lesson.id });
    $("lesson-goal").textContent = "Montre que tu as retenu l’idée : joue la ligne sans indice. Complexité de cette position : " +
      LESSONS[exerciseIndex].level + ". Le thème sera révélé après la résolution.";
    document.querySelector(".lesson-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("lesson-review-start").addEventListener("click", startLessonReview);
  $("lesson-surprise").addEventListener("click", () => {
    const candidates = LESSONS.map((lesson, index) => ({ lesson, index }))
      .filter(({ lesson }) => lesson.kind === "anticipation");
    if (!candidates.length) return;
    let choices = candidates.filter(({ lesson }) => !(progress[lesson.id] && progress[lesson.id].completed));
    if (!choices.length) choices = candidates;
    const lastId = sessionStorage.getItem("supachess-last-surprise");
    const fresh = choices.filter(({ lesson }) => lesson.id !== lastId);
    const selected = (fresh.length ? fresh : choices)[Math.floor(Math.random() * (fresh.length || choices.length))];
    sessionStorage.setItem("supachess-last-surprise", selected.lesson.id);
    $("lesson-search").value = "";
    $("lesson-level-filter").value = "";
    $("lesson-program-filter").value = "";
    loadLesson(selected.index, { surprise: true, anticipate: false });
    document.querySelector(".lesson-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("lesson-reflection-submit").addEventListener("click", () => {
    const candidate = $("lesson-reflection-candidate").value.trim();
    const reply = $("lesson-reflection-reply").value.trim();
    const coachBeforeMove = Boolean(LESSONS[lessonIndex] && LESSONS[lessonIndex].coachBeforeMove);
    if (!candidate || !reply || (coachBeforeMove && (candidate.length < 20 || reply.length < 20))) {
      $("lesson-reflection-status").textContent = coachBeforeMove
        ? "Écris une note développée dans chaque champ (20 caractères minimum). Ces notes ne sont pas évaluées automatiquement."
        : LESSONS[lessonIndex] && LESSONS[lessonIndex].program === SELF_EVALUATION_PROGRAM ? "Note ton demi-coup candidat et une faiblesse possible de ce coup avant de regarder Stockfish." : "Note ton coup candidat et au moins une réponse adverse avant de regarder Stockfish.";
      return;
    }
    stockfishReflection = { candidate: candidate, reply: reply };
    $("lesson-reflection-submit").disabled = true;
    $("lesson-reflection-submit").textContent = coachBeforeMove ? "Notes consignées" : "Calcul enregistré";
    $("lesson-reflection-status").textContent = coachBeforeMove
      ? "Notes consignées sur cet appareil; leur contenu n’est pas noté automatiquement. Essaie maintenant ton candidat sur l’échiquier; la comparaison Stockfish sera accessible après ce premier essai."
      : LESSONS[lessonIndex] && LESSONS[lessonIndex].program === SELF_EVALUATION_PROGRAM ? "Ton auto-évaluation est gardée dans cette page. Lance maintenant la comparaison Stockfish." : "Ta prévision est gardée dans cette page. Lance maintenant la comparaison Stockfish.";
    if (!coachBeforeMove) {
      $("lesson-engine-analyze").hidden = false;
      $("lesson-engine-analyze").focus();
    } else {
      $("lesson-board").focus?.();
    }
  });
  $("lesson-eval-toggle").addEventListener("click", () => {
    showEvalBar = !showEvalBar;
    $("lesson-eval-widget").hidden = !showEvalBar;
    $("lesson-eval-toggle").setAttribute("aria-pressed", String(showEvalBar));
    $("lesson-eval-toggle").textContent = "Barre d’évaluation : " + (showEvalBar ? "On" : "Off");
    if (showEvalBar && game) scheduleLessonEvaluation(0);
  });
    $("lesson-engine-analyze").addEventListener("click", () => runEngineComparison(false));
  $("lesson-review-save").addEventListener("click", () => {
    if (!stockfishCoachMode || !stockfishReflection || !game) return;
    const result = engineCache.get(game.fen());
    const record = {
      id: game.fen() + "|" + Date.now(),
      title: LESSONS[lessonIndex].title,
      fen: game.fen(),
      candidate: stockfishReflection.candidate,
      reply: stockfishReflection.reply,
      engineMove: result && result.choices[0] ? result.choices[0].sanLine.join(" ") : "",
      savedAt: new Date().toISOString(),
    };
    let queue = [];
    try { queue = JSON.parse(localStorage.getItem("supachess_stockfish_review") || "[]"); } catch (_) {}
    if (!Array.isArray(queue)) queue = [];
    queue.unshift(record);
    try {
      localStorage.setItem("supachess_stockfish_review", JSON.stringify(queue.slice(0, 100)));
      $("lesson-review-save").disabled = true;
      $("lesson-review-status").textContent = "Position ajoutée à ta liste locale de révision.";
      renderStockfishReviewQueue();
    } catch (_) {
      $("lesson-review-status").textContent = "Impossible d’enregistrer dans ce navigateur.";
    }
  });
  $("lesson-engine-return").addEventListener("click", () => {
    enginePreview = null;
    boardUI.lastMove = null;
    $("lesson-engine-return").hidden = true;
    $("lesson-status").textContent = "Leçon reprise à la position de l’exercice. Continue la séquence.";
    renderBoard();
    scheduleLessonEvaluation(0);
  });
  $("lesson-flip").addEventListener("click", () => {
    flipped = !flipped;
    boardUI.setFlipped(flipped);
    boardUI.flipped = flipped;
    $("lesson-flip").setAttribute("aria-pressed", String(flipped));
    renderBoard();
  });
  $("lesson-hint").addEventListener("click", showHint);
  $("lesson-restart").addEventListener("click", () => {
    clearRoutineCheckpoint();
    if (!reviewSession) {
      loadLesson(lessonIndex);
      return;
    }
    loadLesson(lessonIndex, { surprise: true, review: true, reviewTargetId: reviewSession.targetId });
  });
  $("lesson-previous").addEventListener("click", () => {
    const previous = previousLessonIndex(lessonIndex);
    if (previous !== null) loadLesson(previous);
  });
    $("lesson-next").addEventListener("click", () => {
      if (reviewSession) {
        $("lesson-status").textContent = "Termine cette position pour enregistrer la révision.";
        return;
      }
      if (reviewJustFinished) {
        startLessonReview();
        return;
      }
      const nextIndex = nextLessonIndex(lessonIndex);
      const currentProgram = $("lesson-program-filter").value;
      const nextProgram = LESSONS[nextIndex] && LESSONS[nextIndex].program;
      if (currentProgram && LESSONS[lessonIndex].program === currentProgram && nextProgram && nextProgram !== currentProgram) {
        $("lesson-program-filter").value = nextProgram;
        $("lesson-program-filter").dispatchEvent(new Event("change", { bubbles: true }));
      }
      loadLesson(nextIndex);
    });
  function renderStockfishReviewQueue() {
    const target = $("lesson-review-queue");
    if (!target) return;
    let queue = [];
    try { queue = JSON.parse(localStorage.getItem("supachess_stockfish_review") || "[]"); } catch (_) {}
    if (!Array.isArray(queue) || !queue.length) {
      target.textContent = "Aucune position enregistrée pour le moment.";
      return;
    }
    const heading = document.createElement("p");
    heading.textContent = "Positions à revoir : " + queue.length;
    const list = document.createElement("ol");
    queue.slice(0, 5).forEach((item) => {
      const row = document.createElement("li");
      row.textContent = item.title + " · ton candidat : " + item.candidate + " · première ligne Stockfish : " + (item.engineMove || "indisponible");
      list.appendChild(row);
    });
    target.replaceChildren(heading, list);
  }

  function renderPersonalizedPgnPath() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem("supachess_personalized_path") || "null"); } catch (_) {}
    const recommendations = saved && Array.isArray(saved.recommendations) ? saved.recommendations : [];
    const tools = document.querySelector(".lesson-tools");
    if (!tools || !recommendations.length || document.getElementById("personalized-pgn-path")) return;
    const section = document.createElement("section");
    section.id = "personalized-pgn-path";
    section.className = "method-paths";
    section.setAttribute("aria-labelledby", "personalized-pgn-path-title");
    const heading = document.createElement("div");
    heading.className = "method-paths-heading";
    const title = document.createElement("h2");
    title.id = "personalized-pgn-path-title";
    title.textContent = "Ton parcours après l’analyse de tes PGN";
    const summary = document.createElement("p");
    summary.textContent = "Profil : " + (saved.player || "joueur") + " · " +
      (saved.gameCount || 0) + " partie(s) analysée(s). Chaque étape vient des points observés dans cet échantillon.";
    heading.append(title, summary);
    section.appendChild(heading);
    const list = document.createElement("ol");
    list.className = "method-path-grid";
    recommendations.forEach((step, index) => {
      const item = document.createElement("li");
      item.className = "method-path";
      const label = document.createElement("div");
      label.className = "method-path-kicker";
      label.textContent = "Étape " + (index + 1) + " · " + step.confidence;
      const skill = document.createElement("h3");
      skill.textContent = step.skill + " · " + step.program;
      const evidence = document.createElement("p");
      evidence.textContent = "Observation : " + step.evidence + ".";
      const practice = document.createElement("p");
      practice.textContent = step.practice;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn method-path-action";
      button.textContent = "Commencer cette étape";
      button.addEventListener("click", () => {
        const program = step.program;
        let index = LESSONS.findIndex((lesson) => lesson.program === program);
        if (index < 0 && program === "Stockfish · comparer et vérifier") {
          index = LESSONS.findIndex((lesson) => lesson.kind !== "anticipation");
        }
        if (index < 0) {
          $("lesson-status").textContent = "Aucune leçon n’est encore reliée à ce parcours.";
          return;
        }
        $("lesson-program-filter").value = program;
        $("lesson-search").value = "";
        renderCatalog();
        loadLesson(index, { coach: program === "Stockfish · comparer et vérifier" });
        document.querySelector(".lesson-workspace").scrollIntoView({ behavior: "smooth", block: "start" });
      });
      item.append(label, skill, evidence, practice, button);
      list.appendChild(item);
    });
    section.appendChild(list);
    tools.parentNode.insertBefore(section, tools);
    if (location.hash === "#parcours-pgn") section.scrollIntoView({ block: "start" });
  }

  root.startSupaChessStockfishCoach = function () {
    const path = methodPathLessonIndices("Stockfish · comparer et vérifier");
    const evaluationBasics = LESSONS.findIndex((lesson) => lesson.id === "stockfish-evaluation-context");
    const index = path.includes(evaluationBasics)
      ? evaluationBasics
      : path.find((lessonIndex) => LESSONS[lessonIndex].kind === "method");
    if (index === undefined) return false;
    $("lesson-program-filter").value = "";
    $("lesson-search").value = "";
    renderCatalog();
    loadLesson(index, { coach: true });
    return true;
  };

  LESSONS.push(
    {
      id: "weak-signal-knight-h5",
      kind: "method",
      level: "Intermédiaire",
      title: "Lire un signal faible : le cavalier h5",
      category: "Stratégie · mobilité et cases de fuite",
      program: "SupaChess · lire les signaux faibles",
      author: "SupaChess Académie",
      book: "Leçon originale SupaChess",
      fen: "k7/8/7P/7n/7B/4P3/6P1/K5R1 w - - 0 1",
      color: "w",
      question: "Quel indice justifie de chercher un plan de restriction avant de conclure à un gain ?",
      choices: [
        { text: "Le cavalier h5 n’a que quatre cases de saut; il faut vérifier si chacune offre une retraite sûre après g4.", correct: true },
        { text: "Tout cavalier au bord est automatiquement perdu, quelle que soit la position.", correct: false },
        { text: "Comme il n’y a pas d’échec, il suffit d’avancer un pion sans calculer la réponse.", correct: false }
      ],
      principle: "Un cavalier au bord est un signal, pas une conclusion. Ici, g4 attaque le cavalier h5; ses quatre sorties f4, f6, g3 et g7 doivent être examinées séparément.",
      transfer: "Repère une pièce à mobilité réduite, énumère ses cases légales, puis note lesquelles sont contrôlées, occupées ou protégées. Vérifie aussi si la poussée qui ferme une sortie affaiblit ton roi ou une autre case.",
      pitfall: "Ne joue pas g4 uniquement parce que le cavalier est sur le bord. Le plan ne fonctionne que si la meilleure réponse adverse laisse une cible réellement gagnable.",
      hints: [
        "Le cavalier h5 peut sauter en f4, f6, g3 ou g7.",
        "Après g4, compare chaque sortie avec les pièces et pions blancs qui la contrôlent."
      ],
      sequence: [
        { side: "user", uci: "g2g4", explanation: "g4 attaque le cavalier et teste ses sorties; ce coup de pion ne prouve pas encore que le cavalier est perdu." },
        { side: "book", uci: "h5f4", explanation: "Le cavalier choisit f4. La case est contrôlée par le pion blanc e3." },
        { side: "user", uci: "e3f4", explanation: "exf4 capture le cavalier parce que la case de retraite était contrôlée." }
      ]
    },
    {
      id: "weak-signal-knight-f6",
      kind: "method",
      level: "Avancé",
      title: "Calculer la sortie f6",
      category: "Stratégie · restriction et vérification",
      program: "SupaChess · lire les signaux faibles",
      author: "SupaChess Académie",
      book: "Exercice original SupaChess",
      fen: "k7/8/7P/7n/7B/4P3/6P1/K5R1 w - - 0 1",
      color: "w",
      question: "Après g4 et …Cf6, comment vérifier si la retraite du cavalier est sûre ?",
      choices: [
        { text: "Regarder si le fou h4 peut prendre en f6 et comparer cette réponse aux autres sorties.", correct: true },
        { text: "Considérer f6 comme sûre parce que le cavalier a quitté le bord.", correct: false },
        { text: "Prendre le pion h5 immédiatement, même si le cavalier n’y est plus.", correct: false }
      ],
      principle: "Une case de fuite doit être évaluée après le coup adverse. Le fou h4 contrôle la diagonale g5–f6 et peut capturer le cavalier.",
      transfer: "Pour chaque retraite candidate, visualise la position après la réponse adverse et cherche les captures simples, les pièces qui la contrôlent et les éventuels contre-jeux.",
      pitfall: "Ne compte pas une case comme sûre parce qu’elle est légale : une pièce peut légalement entrer sur une case contrôlée et y être prise.",
      hints: [
        "Trace la diagonale du fou depuis h4.",
        "Après …Cf6, teste Fxf6 avant de choisir une autre réponse."
      ],
      sequence: [
        { side: "user", uci: "g2g4", explanation: "La poussée attaque le cavalier et force l’examen de ses retraites." },
        { side: "book", uci: "h5f6", explanation: "…Cf6 est une sortie légale, mais elle arrive sur une case contrôlée par le fou h4." },
        { side: "user", uci: "h4f6", explanation: "Fxf6 capture le cavalier. Le contrôle d’une case de fuite transforme le signal en plan concret." }
      ]
    },
    {
      id: "weak-signal-knight-g3",
      kind: "method",
      level: "Avancé",
      title: "Voir la tour derrière le pion",
      category: "Stratégie · coordination et mobilité",
      program: "SupaChess · lire les signaux faibles",
      author: "SupaChess Académie",
      book: "Exercice original SupaChess",
      fen: "k7/8/7P/7n/7B/4P3/6P1/K5R1 w - - 0 1",
      color: "w",
      question: "Après g4 et …Cg3, quelle pièce rend cette case de fuite vulnérable ?",
      choices: [
        { text: "La tour g1, dont la colonne est libérée quand le pion quitte g2.", correct: true },
        { text: "Le roi a1, qui peut capturer un cavalier en g3 en un seul coup.", correct: false },
        { text: "Le pion h6, qui attaque directement g3.", correct: false }
      ],
      principle: "La poussée g2–g4 a aussi une conséquence moins visible : elle dégage la colonne g et révèle le contrôle de la tour sur g3.",
      transfer: "Quand tu avances un pion, observe les lignes et diagonales qui s’ouvrent derrière lui. Le coup peut créer une menace indirecte ou libérer une pièce déjà en batterie.",
      pitfall: "Ne regarde pas seulement la pièce qui avance; vérifie les lignes révélées, les cases laissées libres et les pièces qui défendent à distance.",
      hints: [
        "Le pion blanc vient de quitter g2.",
        "Depuis g1, la tour peut atteindre g3 si le chemin est libre."
      ],
      sequence: [
        { side: "user", uci: "g2g4", explanation: "En plus d’attaquer le cavalier, le pion libère la colonne g." },
        { side: "book", uci: "h5g3", explanation: "…Cg3 entre sur une case contrôlée par la tour g1." },
        { side: "user", uci: "g1g3", explanation: "Txg3 capture le cavalier grâce à la ligne libérée par le pion." }
      ]
    },
    {
      id: "weak-signal-knight-g7",
      kind: "method",
      level: "Expert",
      title: "Compter la prise du pion h6",
      category: "Stratégie · cases de fuite",
      program: "SupaChess · lire les signaux faibles",
      author: "SupaChess Académie",
      book: "Exercice original SupaChess",
      fen: "k7/8/7P/7n/7B/4P3/6P1/K5R1 w - - 0 1",
      color: "w",
      question: "Après g4 et …Cg7, quel pion contrôle la dernière sortie du cavalier ?",
      choices: [
        { text: "Le pion h6 peut capturer en g7 : hxg7.", correct: true },
        { text: "Le pion e3 peut capturer en g7.", correct: false },
        { text: "Le cavalier n’a aucune sortie légale vers g7.", correct: false }
      ],
      principle: "Une bonne carte des sorties suit les contrôles de toutes les pièces, pas seulement celles qui viennent de bouger.",
      transfer: "Pour chaque case de fuite, nomme la pièce qui pourrait capturer ou repousser le cavalier et vérifie que cette réponse est légale.",
      pitfall: "N’annonce pas un piège tant qu’une case de retraite n’a pas été examinée avec toutes les défenses et contre-menaces.",
      hints: [
        "Le pion blanc h6 attaque g7.",
        "Après …Cg7, vérifie la capture du pion de la colonne h."
      ],
      sequence: [
        { side: "user", uci: "g2g4", explanation: "La poussée attaque le cavalier et révèle les options dont il dispose." },
        { side: "book", uci: "h5g7", explanation: "…Cg7 est légal, mais la case est contrôlée par le pion h6." },
        { side: "user", uci: "h6g7", explanation: "hxg7 prend le cavalier sur sa case de retraite." }
      ]
    },
    {
      id: "weak-signal-not-proof",
      kind: "method",
      level: "Avancé",
      title: "Un signal n’est pas encore une preuve",
      category: "Stratégie · restriction et contre-exemple",
      program: "SupaChess · lire les signaux faibles",
      author: "SupaChess Académie",
      book: "Exercice original SupaChess",
      fen: "k7/8/7P/7n/8/4P3/6P1/K7 w - - 0 1",
      color: "w",
      question: "Que peut-on conclure avant d’avoir calculé les cases de fuite ?",
      choices: [
        { text: "Le cavalier est excentré, mais g4 ne l’enferme pas automatiquement : certaines cases de fuite ne sont pas contrôlées.", correct: true },
        { text: "Le cavalier est perdu parce qu’un cavalier au bord n’a que quatre cases.", correct: false },
        { text: "Il faut capturer le cavalier en h5 avec le pion g4.", correct: false }
      ],
      principle: "Un indice positionnel produit une hypothèse; le calcul la confirme ou la réfute. Sans le fou h4 et la tour g1, …Cf6 et …Cg3 offrent ici des retraites non contrôlées.",
      transfer: "Teste aussi les contre-exemples : retire mentalement un défenseur, change une case occupée, puis vérifie si ton plan tient encore.",
      pitfall: "Ne transforme jamais « cavalier au bord » en règle automatique. La mobilité réelle dépend de la position complète et des réponses adverses.",
      hints: [
        "Dans cette position, le fou h4 et la tour g1 ne sont pas présents.",
        "Après g4, vérifie si …Cf6 peut réellement être capturé."
      ],
      sequence: [
        { side: "user", uci: "g2g4", explanation: "g4 attaque h5, mais il faut maintenant trouver une sortie sûre au cavalier." },
        { side: "book", uci: "h5f6", explanation: "…Cf6 est légal et n’est contrôlé ni par un fou en h4 ni par une tour en g1. Le signal ne suffit donc pas à prouver un piège." }
      ]
    }
  );

  LESSONS.push({
    id: "weak-signal-rim-knight-g5",
    kind: "method",
    level: "Avancé",
    title: "Reconnaître le motif : cavalier de bord sans retraite",
    category: "Stratégie · mobilité, cases de fuite et piège",
    program: "SupaChess · lire les signaux faibles",
    author: "SupaChess Académie",
    book: "Leçon originale inspirée de la position fournie",
    fen: "1k1r3r/bp4p1/2n2p1n/p6p/N3p3/1PP2N1P/PB3PP1/1K1R3R b - - 0 1",
    color: "b",
    question: "Après f3, quel coup exploite concrètement le manque de retraites du cavalier h4 ?",
    choices: [
      { text: "…g5 : le pion attaque le cavalier; ses quatre sorties sont occupées ou contrôlées.", correct: true },
      { text: "…a4 : pousser le pion de l’aile sans s’occuper du cavalier attaqué.", correct: false },
      { text: "Déplacer une tour sans créer de menace ni améliorer la sécurité du roi.", correct: false }
    ],
    principle: "Après …g5, le cavalier h4 a quatre sauts : f3 et g2 sont occupées par des pièces blanches; f5 et g6 sont contrôlées par le fou noir h7. Le pion g5 menace directement le cavalier.",
    transfer: "Énumère les cases de retraite d’une pièce attaquée. Pour chacune, vérifie si elle est occupée, contrôlée, défendue ou tactiquement sûre; ensuite seulement conclus qu’elle est enfermée.",
    pitfall: "Une case contrôlée n’implique pas automatiquement qu’on peut gagner la pièce : la défense peut être clouée ou surchargée. Recalcule la meilleure réponse adverse.",
    hints: [
      "Le cavalier h4 ne peut sauter qu’en f3, f5, g2 ou g6.",
      "Les cases f3 et g2 sont occupées; trace les diagonales du fou h7 vers f5 et g6."
    ],
    sequence: [
      { side: "user", uci: "g7g5", explanation: "…g5 attaque le cavalier h4. Vérifie ses quatre cases de fuite avant de conclure qu’il est piégé." }
    ]
  });

  // Original motif lessons: discovered attack, pawn fork, and aligned king/queen.
  LESSONS.push(...[
    {
      id: "pattern-signals-discovered-attack",
      program: "Carlsen · reconnaissance des motifs",
      title: "Voir l’attaque révélée",
      category: "Tactique · Attaque à la découverte",
      level: "Intermédiaire",
      author: "SupaChess Académie",
      book: "Parcours original SupaChess",
      reference: "Leçon originale · Position vérifiée",
      fen: "q7/7k/8/8/N7/8/1B6/R6K w - - 0 1",
      color: "w",
      question: "Quel coup dégage la tour a1 et révèle une attaque contre la dame a8 ?",
      choices: [
        { text: "Déplacer le cavalier a4 en c5", correct: true },
        { text: "Déplacer le fou b2 sans libérer la colonne a", correct: false },
        { text: "Jouer un coup de roi sans examiner la dame", correct: false }
      ],
      principle: "Le cavalier masque la tour sur la colonne a. En le déplaçant avec tempo, la tour attaque la dame a8. La dame peut prendre la tour en a1, mais le fou b2 la reprend.",
      transfer: "Repère les pièces alignées derrière une pièce écran. Après le coup de dégagement, vérifie la pièce révélée et la meilleure capture adverse.",
      pitfall: "Une attaque révélée n’est pas automatiquement gagnante : calcule si la pièce attaquée peut capturer, fuir ou créer une menace plus forte.",
      hints: ["Trace la colonne a entre la tour et la dame.", "Déplace le cavalier sans obstruer la colonne; le coup attendu est Cc5."],
      sequence: [
        { side: "user", uci: "a4c5", explanation: "Le cavalier libère la colonne a et la tour attaque la dame a8." },
        { side: "book", uci: "a8a1", explanation: "La dame peut capturer la tour; vérifie la pièce qui défend a1." },
        { side: "user", uci: "b2a1", explanation: "Le fou reprend la dame en a1. La séquence confirme que la tour n’était pas sans défense." }
      ]
    },
    {
      id: "pattern-signals-pawn-fork",
      program: "Carlsen · reconnaissance des motifs",
      title: "Fourchette de pion : vérifier la case d’arrivée",
      category: "Tactique · Fourchette de pion",
      level: "Intermédiaire",
      author: "SupaChess Académie",
      book: "Parcours original SupaChess",
      reference: "Leçon originale · Position vérifiée",
      fen: "7k/8/3q1r2/8/4P3/8/8/K3R3 w - - 0 1",
      color: "w",
      question: "Quel coup attaque simultanément la dame d6 et la tour f6, tout en restant défendu ?",
      choices: [
        { text: "Avancer le pion e4 en e5", correct: true },
        { text: "Pousser le pion a sans créer de menace", correct: false },
        { text: "Échanger la tour e1 contre un pion", correct: false }
      ],
      principle: "e5 attaque la dame d6 et la tour f6. Le pion n’est pas gratuit : la tour e1 le défend sur la colonne e; si la dame prend en e5, Txe5 la capture.",
      transfer: "Pour une fourchette, vérifie les deux cibles, les cases de fuite et si l’adversaire peut prendre le pion. Compte les défenseurs de la case d’arrivée avant de jouer.",
      pitfall: "Ne confonds pas deux pièces attaquées avec un gain automatique : calcule chaque prise et la réponse qui suit.",
      hints: ["Le pion e4 peut attaquer d5 et f5 après une avancée.", "Après e5, la tour e1 protège le pion sur la colonne."],
      sequence: [
        { side: "user", uci: "e4e5", explanation: "Le pion attaque la dame d6 et la tour f6, et la tour e1 protège e5." },
        { side: "book", uci: "d6e5", explanation: "La dame peut prendre le pion; il faut avoir calculé cette réponse." },
        { side: "user", uci: "e1e5", explanation: "La tour reprend la dame en e5 : la case d’arrivée était défendue." }
      ]
    },
    {
      id: "pattern-signals-king-queen-alignment",
      program: "Carlsen · reconnaissance des motifs",
      title: "Profiter de l’alignement roi-dame",
      category: "Tactique · Alignement et pièce défendue",
      level: "Avancé",
      author: "SupaChess Académie",
      book: "Parcours original SupaChess",
      reference: "Leçon originale · Position vérifiée",
      fen: "k7/8/8/1B6/q7/8/8/R6K w - - 0 1",
      color: "w",
      question: "Comment capturer la dame a4 en donnant échec, sans permettre au roi de reprendre la tour ?",
      choices: [
        { text: "Prendre la dame avec la tour a1; le fou b5 protège a4 et la tour donne échec au roi a8", correct: true },
        { text: "Prendre un pion éloigné sans examiner l’alignement", correct: false },
        { text: "Déplacer le fou et laisser la dame sans réponse", correct: false }
      ],
      principle: "La tour prend la dame sur a4 et découvre la colonne vers le roi a8. Le fou b5 protège la case a4, donc le roi ne peut pas reprendre la tour.",
      transfer: "Repère les alignements entre pièces lourdes et roi. Vérifie que la case de capture est défendue et que le roi est réellement en échec après la prise.",
      pitfall: "Un alignement ne suffit pas : contrôle les cases intermédiaires, la légalité de la prise et les défenses de la pièce qui capture.",
      hints: ["La dame a4 est sur la colonne de la tour a1; le roi noir est au bout de cette colonne.", "Le fou b5 défend la case a4; joue Txa4+."],
      sequence: [
        { side: "user", uci: "a1a4", explanation: "La tour capture la dame et donne échec sur la colonne a." },
        { side: "book", uci: "a8b8", explanation: "Le roi doit sortir de l’échec; il ne peut pas prendre la tour protégée par le fou b5." },
        { side: "user", uci: "a4b4", explanation: "La tour quitte la colonne et reste en jeu après avoir gagné la dame." }
      ]
    }
  ]);

  // A checked knight fork whose only legal reply leaves the queen capturable.
  LESSONS.push(...[
    {
      id: "pattern-signals-knight-fork-king-queen",
      program: "Carlsen · reconnaissance des motifs",
      title: "Fourchette de cavalier avec échec",
      category: "Tactique · Fourchette et réponse forcée",
      level: "Intermédiaire",
      author: "SupaChess Académie",
      book: "Parcours original SupaChess",
      reference: "Leçon originale · Position vérifiée",
      fen: "4kb2/3ppq2/8/1N6/8/8/8/K3R3 w - - 0 1",
      color: "w",
      question: "Quel échec de cavalier attaque aussi la dame f7, et pourquoi le pion e7 ne peut-il pas le prendre ?",
      choices: [
        { text: "Jouer Cd6+ : le cavalier attaque roi et dame; le pion e7 est cloué par la tour e1", correct: true },
        { text: "Déplacer le roi blanc sans attaquer de pièce", correct: false },
        { text: "Prendre un pion éloigné sans vérifier les réponses", correct: false }
      ],
      principle: "Cd6+ attaque le roi e8 et la dame f7. La prise …exd6 est illégale, car le pion e7 quitterait la colonne et exposerait son roi à la tour e1. Après …Rd8, Cxf7+ prend la dame.",
      transfer: "Une fourchette fonctionne grâce à la réponse adverse réelle. Cherche les pièces qui peuvent capturer ton cavalier et vérifie si elles sont clouées ou empêchées par une autre menace.",
      pitfall: "Ne conclus pas qu’une pièce est clouée sans tracer la ligne jusqu’au roi ou à une pièce plus importante; vérifie aussi toutes les réponses légales à l’échec.",
      hints: ["Le cavalier b5 peut donner échec en d6 et attaquer f7.", "Si le pion e7 prend le cavalier, la tour e1 attaquera le roi e8; joue Cd6+."],
      sequence: [
        { side: "user", uci: "b5d6", explanation: "Cd6+ donne échec au roi e8 et attaque simultanément la dame f7." },
        { side: "book", uci: "e8d8", explanation: "La seule réponse légale vérifiée est …Rd8; …exd6 laisserait le roi en échec sur la colonne e." },
        { side: "user", uci: "d6f7", explanation: "Cxf7+ capture la dame. La tour e1 empêchait le pion e7 de prendre le cavalier." }
      ]
    }
  ]);

  // Positional pattern: a pawn-supported outpost that cannot be challenged by pawns.
  LESSONS.push(...[
    {
      id: "pattern-signals-protected-outpost",
      program: "Carlsen · reconnaissance des motifs",
      title: "Installer un avant-poste protégé",
      category: "Stratégie · Cases fortes et avant-postes",
      level: "Intermédiaire",
      author: "SupaChess Académie",
      book: "Parcours original SupaChess",
      reference: "Leçon originale · Position vérifiée",
      fen: "7k/5ppp/8/8/1N2P3/8/8/K7 w - - 0 1",
      color: "w",
      question: "Quelle case centrale offre au cavalier un avant-poste protégé que les pions noirs ne peuvent pas chasser ?",
      choices: [
        { text: "Jouer Cd5 : le pion e4 protège le cavalier et aucun pion noir ne peut l’attaquer", correct: true },
        { text: "Reculer le cavalier vers le bord sans raison", correct: false },
        { text: "Pousser un pion de l’aile sans améliorer une pièce", correct: false }
      ],
      principle: "Cd5 installe le cavalier sur une case protégée par le pion e4. Les Noirs n’ont pas de pion c ou e capable de le chasser; le cavalier dispose donc d’un avant-poste stable.",
      transfer: "Pour repérer un avant-poste, vérifie qui contrôle la case, quel pion le défend et si les pions adverses peuvent échanger ou chasser la pièce.",
      pitfall: "Une case centrale n’est pas forcément un avant-poste : si un pion adverse peut la contester, la pièce risque d’être échangée ou repoussée.",
      hints: ["Le pion e4 contrôle d5.", "Le cavalier b4 peut atteindre d5; vérifie les pions noirs capables de l’attaquer."],
      sequence: [
        { side: "user", uci: "b4d5", explanation: "Cd5 pose le cavalier sur une case protégée par e4 et impossible à contester par les pions noirs de cette position." }
      ]
    }
  ]);

  const phaseStudyBlueprints = [{"program":"Étude des ouvertures","phase":"Ouverture","lessons":[["phase-opening-01-center","develop-before-attack","Contrôler le centre","Quel principe guide le choix entre développer une pièce et jouer un coup périphérique ?","Développer une pièce vers le centre tout en préparant le roque","Avancer un pion de l’aile sans objectif","Sortir la dame pour attaquer un pion","L’ouverture vise le contrôle du centre, le développement et la sécurité du roi. Ces objectifs doivent se soutenir mutuellement."],["phase-opening-02-king-safety","castle-safely","Mettre le roi en sécurité","Que faut-il préparer avant que l’adversaire ouvre le centre ?","Développer puis roquer quand les conditions légales sont réunies","Retarder le développement et pousser les pions du roi","Déplacer plusieurs fois la dame","La sécurité du roi se construit avec le développement et un roque effectué au bon moment."],["phase-opening-03-pawn-structure","central-recapture","Comprendre la structure de pions","Après un échange au centre, que faut-il examiner avant de reprendre ?","La structure créée et le contrôle des cases centrales","Seulement la possibilité de gagner un pion immédiatement","La pièce la plus éloignée de l’action","Une reprise peut modifier les pions centraux et les cases disponibles. Compare la structure avant et après."],["phase-opening-04-develop-efficiently","bishop-retreat","Développer sans perdre de temps","Comment choisir une retraite de pièce attaquée ?","La replacer sur une case utile qui contribue encore au développement","La déplacer au hasard pour éviter l’échange","Rejouer un pion déjà avancé","Les tempos comptent en ouverture : une pièce repoussée peut rejoindre une case utile et soutenir le plan."],["phase-opening-05-transition","trade-not-retreat","Passer de l’ouverture au milieu de jeu","À la fin du développement, que faut-il faire avant de lancer une attaque ?","Évaluer la structure, les pièces actives et les ruptures possibles","Attaquer automatiquement avec la dame","Pousser tous les pions du roque","La transition commence par un bilan de position : centre, développement, sécurité des rois et plans disponibles."]]},{"program":"Étude du milieu de jeu","phase":"Milieu de jeu","lessons":[["phase-middlegame-01-plan","improve-piece","Choisir un plan d’amélioration","Quel point de départ aide à construire un plan positionnel ?","Identifier la pièce la moins active et lui chercher une meilleure case","Pousser un pion sans examiner la position","Échanger la pièce la mieux placée","Un plan utile améliore la coordination sans créer de faiblesse évitable."],["phase-middlegame-02-break","central-break","Préparer une rupture de pions","Avant une rupture centrale, que faut-il calculer ?","Les prises, les pièces qui s’ouvrent et les cases laissées faibles","Seulement le nombre de pions avancés","La prochaine sortie de la dame","Une rupture transforme la position : vérifie les lignes ouvertes et les conséquences pour les deux camps."],["phase-middlegame-03-coordination","rook-file","Coordonner les pièces","Comment choisir une colonne pour une tour ?","Repérer une colonne ouverte ou susceptible de s’ouvrir et les cibles qui s’y trouvent","Placer la tour sur la première colonne disponible","Échanger la tour sans comparer son activité","La tour est plus efficace quand elle agit sur une colonne utile et coopère avec les autres pièces."],["phase-middlegame-04-tactical-pattern","intermezzo-check","Insérer un coup intermédiaire","Avant une reprise automatique, quel motif tactique rechercher ?","Un échec, une attaque de dame ou une menace plus urgente","Un coup de pion sans lien avec l’échange","Une répétition de coup déjà joué","Un coup intermédiaire peut changer l’ordre des échanges; calcule la suite avant de le jouer."],["phase-middlegame-05-defender","remove-defender","Repérer le défenseur clé","Avant d’échanger une pièce défensive, quelle question poser ?","Quelle cible cette pièce protège-t-elle et que devient-elle si elle disparaît ?","Combien de coups reste-t-il dans l’ouverture","Si un pion de l’aile peut avancer","Identifier le défenseur révèle parfois une tactique ou un plan d’attaque sur la cible qu’il protégeait."]]},{"program":"Étude des finales","phase":"Finale","lessons":[["phase-endgame-01-king","king-pawn-endgame","Activer le roi","Pourquoi activer le roi avant certaines poussées de pion ?","Le roi devient une pièce active et peut soutenir le pion","Le roi ne participe plus au jeu en finale","Le pion peut toujours avancer seul","En finale, l’activité du roi décide souvent de l’accès au centre et du soutien des pions."],["phase-endgame-02-opposition","pawn-opposition","Utiliser l’opposition","Que faut-il vérifier avant d’avancer le roi dans une finale de pions ?","Le trait, la distance entre les rois et l’accès aux cases clés","Seulement la distance de son propre pion","Si le roi peut s’éloigner du pion","L’opposition dépend de la position exacte et du trait; calcule les cases plutôt que d’appliquer une règle aveuglément."],["phase-endgame-03-passer","passed-pawn-support","Soutenir le pion passé","Comment augmenter les chances de promotion d’un pion passé ?","Approcher le roi et calculer l’escorte jusqu’à la promotion","Pousser sans compter les tempos","Éloigner son roi pour courir plus vite","Un pion passé a besoin d’un soutien adapté; compare l’activité des rois et les cases de contrôle."],["phase-endgame-04-rook","rook-behind-passer","Placer la tour derrière le pion passé","Où la tour peut-elle soutenir efficacement un pion passé ?","Derrière le pion, sur sa colonne, selon la position","Sur une colonne sans rapport avec les pions","Devant son propre pion en bloquant sa marche","La tour derrière le pion peut soutenir son avance ou freiner le pion adverse; compare toujours son activité."],["phase-endgame-05-rook-king","rook-cutoff","Coordonner roi et tour","Dans une finale de tour, quelle priorité aide à convertir un avantage ?","Coordonner l’activité du roi et de la tour avant de pousser les pions","Échanger automatiquement les tours","Éloigner le roi des pions pour éviter les échecs","Une finale de tour exige coordination, activité et calcul des échecs; la poussée de pion doit être préparée."],["phase-endgame-06-pawn-race","passed-pawn-race","Calculer la course de pions","Avant de lancer une course de pions, que faut-il comparer ?","Le trait, les tempos jusqu’à promotion et les cases contrôlées par les rois","La distance visuelle des pions au bord seulement","Le nombre de pions sans compter les coups","Compte les coups jusqu’à promotion et intègre les déplacements des rois, les cases contrôlées et les échecs disponibles."],["phase-endgame-07-promotion-check","capablanca-promote-with-check","Promouvoir avec tempo","Quel détail peut rendre une promotion immédiatement plus forte ?","Promouvoir en donnant échec pour gagner un tempo","Choisir systématiquement une promotion en cavalier","Éloigner le roi du pion avant sa promotion","Après la promotion, recalcule les menaces : une promotion avec échec peut empêcher la réponse adverse prévue."],["phase-endgame-08-elementary-mate","capablanca-simple-queen-mate","Conclure avec roi et dame","Comment éviter le pat ou une fuite dans un mat élémentaire ?","Faire coopérer le roi et la dame et contrôler les cases de fuite","Donner des échecs sans rapprocher le roi","Pousser un pion avant de mater","Le roi aide la dame à limiter les cases de fuite; vérifie aussi que la dame est protégée et que le roi adverse est bien mat."]]}];
  for (const pathway of phaseStudyBlueprints) {
    for (const [id, baseId, title, question, correct, wrongOne, wrongTwo, principle] of pathway.lessons) {
      const base = LESSONS.find((lesson) => lesson.id === baseId);
      if (!base || !Array.isArray(base.sequence) || !base.sequence.length) {
        throw new Error("Position source indisponible pour " + pathway.phase + " : " + baseId);
      }
      LESSONS.push({
        ...base,
        id,
        kind: "method",
        title,
        level: base.level,
        category: pathway.phase + " · étude guidée",
        program: pathway.program,
        phaseLabel: pathway.phase,
        author: "SupaChess Académie",
        book: "Parcours original d’étude par phase",
        reference: "Leçon pédagogique originale utilisant une position existante vérifiée",
        question,
        choices: [
          { text: correct, correct: true },
          { text: wrongOne, correct: false },
          { text: wrongTwo, correct: false },
        ],
        principle,
        transfer: "Rejoue la ligne, arrête-toi aux positions clés et formule le plan ou le principe avant de consulter l’explication.",
        pitfall: "Ne mémorise pas seulement les coups : comprends pourquoi ils conviennent à cette position précise.",
        hints: ["Observe les pièces, les pions, le roi et les cases avant de choisir un plan.", "Compare la position après le coup avec celle d’avant."],
      });
    }
  }


  const eloTarget = $("lesson-elo-target");
  const eloStatus = $("lesson-elo-status");
  function updateEloTarget() {
    const elo = Number(eloTarget.value);
    if (eloTarget.value === "" || !Number.isFinite(elo) || elo < 0 || elo > 3000) {
      eloStatus.textContent = "Choisis un Elo entre 0 et 3000.";
      return false;
    }
    const level = lessonLevelForElo(elo);
    eloStatus.textContent = "Palier indicatif : " + level + " · les paliers ne garantissent pas un classement.";
    try { localStorage.setItem("supachess.lessonEloTarget.v1", String(elo)); } catch (_) {}
    return level;
  }
  try { eloTarget.value = localStorage.getItem("supachess.lessonEloTarget.v1") || ""; } catch (_) {}
  if (eloTarget.value) updateEloTarget();
  eloTarget.addEventListener("change", updateEloTarget);
  $("lesson-elo-next").addEventListener("click", () => {
    const level = updateEloTarget();
    if (!level) return;
    const program = $("lesson-program-filter").value;
    const candidates = LESSONS.map((lesson, index) => ({ lesson, index }))
      .filter(({ lesson }) => (!program || lesson.program === program) &&
        !(progress[lesson.id] && progress[lesson.id].completed));
    const next = candidates.find(({ lesson }) => (LEVEL_ORDER[lesson.level] ?? 99) <= LEVEL_ORDER[level]) || candidates[0];
    if (!next) { eloStatus.textContent += " Toutes les leçons de ce parcours sont terminées."; return; }
    $("lesson-level-filter").value = "";
    $("lesson-search").value = "";
    renderCatalog();
    loadLesson(next.index);
    document.querySelector(".lesson-workspace")?.scrollIntoView({ block: "start" });
  });
  renderCatalog();
  const searchParams = new URLSearchParams(location.search);
  const requestedLesson = searchParams.get("lesson");
  const requestedLessonIndex = requestedLesson ? LESSONS.findIndex((lesson) => lesson.id === requestedLesson) : -1;
  const requestedNext = searchParams.get("next") === "1";
  const firstIncomplete = LESSONS.findIndex((lesson) => !(progress[lesson.id] && progress[lesson.id].completed));
  loadLesson(requestedLessonIndex >= 0 ? requestedLessonIndex : (requestedNext && firstIncomplete >= 0 ? firstIncomplete : 0));
  if (embeddedRoutine) {
    const back = $("embedded-lesson-return");
    back.hidden = false;
    back.addEventListener("click", () => routineMessage("supachess:routine-lesson-close"));
    $("lesson-next").hidden = true;
    $("lesson-previous").hidden = true;
    restoreRoutineCheckpoint();
    const main = $("book-lessons");
    const reportSize = () => routineMessage("supachess:routine-lesson-size", { height: main.getBoundingClientRect().height });
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(reportSize).observe(main);
    root.addEventListener("load", reportSize);
    reportSize();
  }
  if (requestedLessonIndex >= 0) {
    document.querySelector(".lesson-workspace")?.scrollIntoView({ behavior: "auto", block: "start" });
  }
  renderPersonalizedPgnPath();
})(typeof window !== "undefined" ? window : globalThis);

