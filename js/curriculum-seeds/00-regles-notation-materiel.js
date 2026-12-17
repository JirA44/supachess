(function (root) {
  "use strict";

  const seeds = [
    {
      node: "regles-coups-speciaux",
      level: "D\u00e9butant",
      title: "Les trois coups sp\u00e9ciaux : roque, en passant, promotion",
      question: "Dans cette position, quel coup sp\u00e9cial lib\u00e8re la tour h1 tout en putting le roi blanc \u00e0 l'abri ?",
      principle: "Le roque compte comme un seul coup et r\u00e9unit roi et tour : il d\u00e9place les deux pi\u00e8ces en un temps, ce qui est souvent le meilleur coup du d\u00e9but.",
      transfer: "V\u00e9rifie toujours les quatre conditions du roque : roi et tour non d\u00e9plac\u00e9s, case entre eux vide, roi ni en \u00e9chec ni en travers d'une case contr\u00f4l\u00e9e, droits de roque conserv\u00e9s.",
      pitfall: "Le roque est interdit si le roi passe par une case attaqu\u00e9e, m\u00eame si la case d'origine est s\u00f9re : c'est le trajet complet du roi qui compte.",
      hints: ["La tour h1 peut rejoindre f1 en passant par g1.", "Le roi e1 doit pouvoir se rendre en g1 sans traverser une case controlee."],
      positions: [
        {
          setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5"],
          answer: "Jouer O-O : le roi part en g1 et la tour h1 devient active en f1.",
          distractors: ["Jouer O-O-O : il faudrait d'abord lib\u00e9rer la case c1 et la case b1.", "Jouer f4 pour ouvrir la diagonale du fou."],
          sequence: [
            { side: "user", san: "O-O", explanation: "Le roque termine le developpement du roi et de la tour en un seul coup." },
            { side: "book", san: "d6", explanation: "Les Noirs preparent le developpement du fou et la case d5 pour leurs pions." }
          ]
        },
        {
          fen: "7k/P7/8/8/8/8/8/K7 w - - 0 1",
          answer: "Jouer a8=Q : le pion promeut en dame et donne \u00e9chec au roi noir.",
          distractors: ["Jouer a8=N : la promotion en cavalier ne donne pas d'\u00e9chec.", "Jouer Ka2 : retarder la promotion perd le tempo de la promotion avec \u00e9chec."],
          sequence: [
            { side: "user", san: "a8=Q", explanation: "La dame apparait en a8 et attaque la huitieme rangee ou se trouve le roi noir." },
            { side: "book", san: "Kh7", explanation: "Le roi noir doit quitter la rangee de l'\u00e9chec ; c'est une defense legale unique." }
          ]
        }
      ]
    },
    {
      node: "regles-fin-de-partie",
      level: "D\u00e9butant",
      title: "Mat, pat, nulit\u00e9 : savoir quand la partie est finie",
      question: "Quelle est la diff\u00e9rence entre le mat et le pat ?",
      principle: "Au mat, le roi est en \u00e9chec et aucune parade n'existe : la partie est gagnee. Au pat, le roi n'est pas en \u00e9chec mais aucun coup n'est legal : la partie est nulle.",
      transfer: "Avant d'annoncer une nulle, verifie systematiquement qu'il n'y a ni \u00e9chec, ni prise possible, ni mat dans une seule variante.",
      pitfall: "Croire qu'une position est nulle parce que les camps sont egaux : une position peut etre nulle par pat, repetition, regle des cinquante coups ou materiel insuffisant.",
      hints: ["Mat = roi en \u00e9chec et aucune parade.", "Pat = roi en s\u00f4ret\u00e9 mais aucun coup l\u00e9gal."],
      positions: [
        {
          fen: "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1",
          answer: "Jouer Ra8# : la tour controle la huiti\u00e8me rangee et le roi noir n'a plus aucune case de fuite.",
          distractors: ["Jouer Ra7 : la tour ne donnerait pas \u00e9chec et le roi noir garderait des cases de fuite.", "Jouer Kf2 : c'est un coup de roi sans rapport avec la fin de partie."],
          sequence: [
            { side: "user", san: "Ra8#", explanation: "La tour file jusqu'en a8 et donne un mat : la rangee est controlee et les pions noirs bloquent les pions du roi." }
          ]
        },
        {
          fen: "7k/8/8/3q4/8/8/8/3RK3 w - - 0 1",
          answer: "Jouer Rxd5 : la tour capture la dame non d\u00e9fendue et la partie devient nulle par mat\u00e9riel insuffisant.",
          distractors: ["Jouer Rd1 : la dame resterait en place et la partie continuerait avec un gros avantage.", "Jouer Ke2 : on laisserait la dame vivante sans aucun gain de mat\u00e9riel."],
          sequence: [
            { side: "user", san: "Rxd5", explanation: "La tour d1 prend la dame en d5, qui n'\u00e9tait prot\u00e9g\u00e9e par aucune pi\u00e8ce." },
            { side: "book", san: "Kg7", explanation: "Les Noirs d\u00e9placent leur roi ; il ne reste qu'une tour contre un roi, donc une nulle par mat\u00e9riel insuffisant." }
          ]
        }
      ]
    },
    {
      node: "regles-legalite",
      level: "D\u00e9butant",
      title: "Reconna\u00eetre un coup illegal",
      question: "Pourquoi le cavalier e2 ne peut-il pas bouger ?",
      principle: "Une pi\u00e8ce ne peut pas se d\u00e9placer si elle laisse son roi en \u00e9chec : le cavalier e2 est clou\u00e9 par la tour e8 contre le roi e1.",
      transfer: "Avant chaque coup, demande-toi si la pi\u00e8ce que tu bouges est sur la ligne de tir d'une pi\u00e8ce adverse entre elle et ton roi.",
      pitfall: "Croire qu'une pi\u00e8ce clou\u00e9e est compl\u00e8tement paralys\u00e9e : elle peut souvent interposer ou capturer l'adversaire qui la cloue.",
      hints: ["La tour e8 attaque toute la colonne e jusqu'au roi e1.", "Un cavalier sort de la colonne e : son coup exposerait le roi."],
      positions: [
        {
          fen: "4r2k/8/8/8/8/8/4N3/4K3 w - - 0 1",
          answer: "D\u00e9gager le roi : Kd2, car tout coup de cavalier exposerait le roi sur la colonne e.",
          distractors: ["Jouer Nf4 : le cavalier quitterait la colonne e et le roi e1 serait en prise.", "Jouer Nd4 pour developper : le meme probleme de clouage apparait."],
          sequence: [
            { side: "user", san: "Kd2", explanation: "Le roi quitte la colonne e : le clouage du cavalier disparait et la position devient jouable." },
            { side: "book", san: "Kg7", explanation: "Les Noirs developpent leur roi en toute s\u00e9curit\u00e9, la tour e8 n'\u00e9tant plus clou\u00e9e." }
          ]
        }
      ]
    },
    {
      node: "regles-arbitrage",
      level: "Interm\u00e9diaire",
      title: "Ce que l'arbitre v\u00e9rifie pendant la partie",
      question: "Que doit faire un joueur avant de poser sa pi\u00e8ce, et pourquoi ?",
      principle: "Le coup doit \u00eatre annonc\u00e9 et inscrit sur la feuille de score avant de jouer la pi\u00e8ce ; c'est ce qui permet \u00e0 l'arbitre de reconstituer la partie en cas de contestation.",
      transfer: "En competition, annonce le coup, \u00e9cris-le, puis pose la pi\u00e8ce : l'ordre compte, un coup jou\u00e9 puis non annonc\u00e9 est plus difficile \u00e0 faire valoir.",
      pitfall: "Corriger sa notation apr\u00e8s coup sans en informer l'arbitre : la partie peut \u00eatre perdue sur une erreur de proc\u00e9dure.",
      hints: ["La feuille de score est la source de v\u00e9rit\u00e9 de l'arbitre.", "Un coup non annonc\u00e9 ou non inscrit peut \u00eatre annul\u00e9."],
      positions: [
        {
          setup: ["e4", "e5", "Nf3", "Nc6"],
          answer: "Annoncer puis inscrire Bc4 sur la feuille de score avant de poser le fou.",
          distractors: ["Poser le fou d'abord et compl\u00e9ter la notation plus tard.", "Inscrire Bc4+ : aucun \u00e9chec n'existe dans cette position."],
          sequence: [
            { side: "user", san: "Bc4", explanation: "Le fou se d\u00e9veloppe sur la diagonale c4-f7 et vise une case faible de la position adverse." },
            { side: "book", san: "Nf6", explanation: "Les Noirs d\u00e9ploient leur cavalier et sollicitent le fou c4." }
          ]
        }
      ]
    },
    {
      node: "regles-formats",
      level: "D\u00e9butant",
      title: "Choisir un format : blitz, rapide, classique",
      question: "Une partie de 10 minutes avec 30 secondes d'incr\u00e9ment par coup, quel est le format ?",
      principle: "Le blitz se joue en quelques minutes par partie, le rapide demande environ 10 a 25 minutes et le classique 40 minutes ou plus : le format d\u00e9termine la place de l'horloge dans la partie.",
      transfer: "Choisis le format selon ton objectif : s'entra\u00eener sur la technique demande du classique, s'entra\u00eener a la d\u00e9cision sous contrainte demande du blitz.",
      pitfall: "Se mesurer en blitz et en tirer des conclusions sur sa technique : les erreurs de temps y sont pr\u00e9pond\u00e9rantes.",
      hints: ["Le crit\u00e8re principal est la dur\u00e9e totale de la partie.", "L'incr\u00e9ment par coup transforme la gestion du temps en �l\u00e9ment tactique."],
      positions: [
        {
          setup: ["e4", "e5"],
          answer: "C'est du blitz : la partie dure dix minutes, donc l'horloge prime sur le calcul long.",
          distractors: ["C'est du classique : le classique commence a 40 minutes.", "C'est du rapide avec un format de 15 minutes sans incr\u00e9ment."],
          sequence: [
            { side: "user", san: "Nf3", explanation: "Un coup de developpement simple, adapt\u00e9 a une partie ou l'horloge compte." },
            { side: "book", san: "Nc6", explanation: "Les Noirs repondent de la m\u00eame mani\u00e8re : developper avant de reflector longuement." }
          ]
        }
      ]
    },
    {
      node: "notation-san",
      level: "D\u00e9butant",
      title: "\u00c9crire la notation alg\u00e9brique",
      question: "Comment note-t-on la prise du pion d5 par le pion e4 ?",
      principle: "La notation alg\u00e9brique indique la pi\u00e8ce qui joue (l), la prise (x), la case d'arriv\u00e9e et, si n\u00e9cessaire, l'\u00e9chec (+) ou le mat (#).",
      transfer: "Relis une partie en SAN : tu dois pouvoir rejouer chaque coup sans image, uniquement avec la notation.",
      pitfall: "Omettre la lettre de la pi\u00e8ce quand la prise est possible, ou ecrire exd5 quand le pion de la case e ne capture pas.",
      hints: ["La lettre de la pi\u00e8ce vient en premier, puis x, puis la case.", "Les pieces sont d\u00e9sign\u00e9es par leur initiale : C, F, D, R, T."],
      positions: [
        {
          setup: ["e4", "d5"],
          answer: "exd5 : la notation indique que le pion e4 prend la pi\u00e8ce en d5.",
          distractors: ["e5 : la prise doit s'\u00e9crire avec la lettre x.", "ed5 : c'est la pi\u00e8ce qui capture qui doit \u00eatre d\u00e9sign\u00e9e en premier."],
          sequence: [
            { side: "user", san: "exd5", explanation: "Le pion e4 capture le pion d5 et lib\u00e8re la case e4." },
            { side: "book", san: "Nf6", explanation: "Les Noirs d\u00e9veloppent un cavalier et pr\u00e9parent une contre-attaque sur e4." }
          ]
        },
        {
          fen: "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1",
          answer: "Ra8# : le signe # signale le mat, il ne s'agit pas d'un simple \u00e9chec.",
          distractors: ["Ra8 : la notation doit signaler le mat par #.", "Rxa8 : aucune pi\u00e8ce n'est capturee en a8."],
          sequence: [
            { side: "user", san: "Ra8#", explanation: "La tour termine la partie et la notation le confirme par le signe #." }
          ]
        }
      ]
    },
    {
      node: "notation-pgn",
      level: "Interm\u00e9diaire",
      title: "Lire un fichier PGN",
      question: "Quelle est la structure minimale d'un fichier PGN lisible par un logiciel ?",
      principle: "Un PGN commence par un bloc de tags entre crochets (Event, Site, Date, White, Black, Result), puis contient les coups en notation alg\u00e9brique.",
      transfer: "Quand tu analyses une partie, verifie d'abord les tags : ils donnent le contexte, et les commentaires se placent entre crochets ou apres un coup.",
      pitfall: "Coller plusieurs parties sans separateur : le lecteur risque de fusionner les parties et d'attribuer les coups a la mauvaise partie.",
      hints: ["Les tags sont entre crochets, un par ligne.", "Le tag Result indique le resultat : 1-0, 0-1 ou 1/2-1/2."],
      positions: [
        {
          setup: ["e4", "e5"],
          answer: "Un bloc de tags entre crochets suivi des coups : Event, Site, Date, White, Black, Result, puis les demi-coups.",
          distractors: ["Une suite de pieces alignees, chaque piece decrivant un coup.", "Un tableau HTML des coups, une ligne par tour."],
          sequence: [
            { side: "user", san: "Nf3", explanation: "Les Blancs developpent un cavalier ; ce coup se retrouvera dans la partie exportee en PGN." },
            { side: "book", san: "Nc6", explanation: "Les Noirs repondent de la m\u00eame facon : le PGN conserve l'ordre exact des demi-coups." }
          ]
        }
      ]
    },
    {
      node: "notation-fen-uci",
      level: "Interm\u00e9diaire",
      title: "FEN et UCI : la langue des machines",
      question: "Comment un moteur ecrit-il le coup e4 ?",
      principle: "En notation UCI, un coup est ecrit avec la case de d\u00e9part puis la case d'arriv\u00e9e : e2e4, eventuellement suivie de la piece de promotion. Le FEN d\u00e9crit l'\u00e9tat complet de la partie.",
      transfer: "Quand tu ecris un script ou un filtre de coups, utilise UCI pour le coup et FEN pour la position : ce sont les formats stables pour l'automatisation.",
      pitfall: "Utiliser la notation alg\u00e9brique dans un moteur : un moteur attend e2e4, et les deux formats se confondent au moment de l'analyse.",
      hints: ["UCI = quatre cases, plus une cinqui\u00e8me pour une promotion.", "Un FEN comporte six champs : pieces, trait, roque, case en passant, demi-coups et num\u00e9ro de tour."],
      positions: [
        {
          setup: ["e4", "e5"],
          answer: "e2e4 : la case de d\u00e9part puis la case d'arriv\u00e9e, sans aucun autre symbole.",
          distractors: ["e4 : c'est de la notation alg\u00e9brique, pas de l'UCI.", "e2-e4 : le tiret n'appartient pas au format UCI."],
          sequence: [
            { side: "user", san: "Nf3", explanation: "En UCI ce coup s'ecrirait g1f3 : la notation machine est plus explicite que la notation lisible." },
            { side: "book", san: "Nc6", explanation: "Les Noirs jouent b8c6 en UCI : le moteur peut ainsi rejouer la partie sans ambiguite." }
          ]
        }
      ]
    },
    {
      node: "notation-lecture",
      level: "Interm\u00e9diaire",
      title: "Rejouer mentalement une partie",
      question: "Quelle discipline permet de suivre une partie ecrite sans rejouer chaque coup sur l'\u00e9chiquier ?",
      principle: "Pour lire une partie, il faut reconstruire la position apres chaque demi-coup : la notation ne suffit pas si l'on ne visualise ni les pi\u00e8ces ni leurs possibilit\u00e9s.",
      transfer: "Quand tu analyses un PGN, dessine ou genere la position a intervalle regulier : c'est le seul moyen de voir les details que la notation cache.",
      pitfall: "Lire la partie en-zigzag sans reconstruire la position : on passe a cote de la logique de la partie et des erreurs de chacun.",
      hints: ["Regroupe les coups par demi-coup et note la piece qui joue.", "Note mentalement la case visee et la menace qui apparait."],
      positions: [
        {
          setup: ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6"],
          answer: "Reconstruire la position \u00e0 chaque demi-coup : ici, le fou b5 est attaqu\u00e9 par le pion a6, il faut donc le faire retraite.",
          distractors: ["Suivre seulement les coups du fou, plus int\u00e9ressant pour l'adversaire.", "Compter les pi\u00e8ces capturees sans reconstruire les positions."],
          sequence: [
            { side: "user", san: "Ba4", explanation: "Le fou se retire sur la diagonale a4-e8 et reste actif : c'est la sanction logique de l'attaque du pion a6." },
            { side: "book", san: "Nf6", explanation: "Les Noirs developpent leur cavalier ; la position continue, il faut donc reconstruire l'\u00e9chiquier a chaque demi-coup." }
          ]
        }
      ]
    },
    {
      node: "materiel-valeurs",
      level: "D\u00e9butant",
      title: "Comparer la valeur des pi\u00e8ces",
      question: "L'\u00e9change d'une tour contre une tour est-il correct ?",
      principle: "Les pi\u00e8ces ont une valeur relative approximative : un pion vaut environ une unit\u00e9, un cavalier ou un fou environ trois, une tour environ cinq et une dame environ neuf ; \u00e9changer des pi\u00e8ces de m\u00eame valeur ne change pas le bilan.",
      transfer: "Avant un echange, compare la valeur ET la position : un echange de valeur egale libere souvent une piece ou ameliore l'activit\u00e9.",
      pitfall: "Echanger une tour pour un pion sous pretexte que la tour est 'enferm\u00e9e' : si la tour est bloquee par un pion qui peut \u00eatre pris, l'echange est souvent une faute.",
      hints: ["La tour vaut environ cinq pions.", "Un echange de pieces egales se justifie par la position, pas par le calcul."],
      positions: [
        {
          fen: "rk6/8/8/8/8/8/8/RK6 w - - 0 1",
          answer: "Jouer Rxa8+ : l'\u00e9change de tours est neutre en materiel et le roi adverse doit reprendre.",
          distractors: ["Eviter l'\u00e9change : la tour serait plus precieuse que le pion adverse, mais ici il n'y a pas de pion.", "Jouer Rd1 pour garder les tours : cela perdait un tempo sans raison."],
          sequence: [
            { side: "user", san: "Rxa8+", explanation: "La tour capture la tour adverse sur la premiere rangee." },
            { side: "book", san: "Kxa8", explanation: "Le roi noir reprend : les deux camps ont echange leur tour, le materiel reste equilibre." }
          ]
        }
      ]
    },
    {
      node: "materiel-echanges",
      level: "Interm\u00e9diaire",
      title: "Calculer un \u00e9change",
      question: "Que gagne l'\u00e9change des fous dans cette position ?",
      principle: "Un \u00e9change de pieces de m\u00eame valeur est neutre en materiel : son inter\u00eat est positionnel, par exemple lib\u00e9rer la diagonale ou d\u00e9gager une piece.",
      transfer: "Dans chaque \u00e9change, compte le bilan en points puis demande ce que la position gagne en activit\u00e9, en cases et en initiative.",
      pitfall: "\u00c9changer sans regarder la defense adverse : un \u00e9change qui perd un pion en consequence n'est pas neutre.",
      hints: ["Les fous valent environ trois points chacun.", "Compte les pi\u00e8ces qui restent actives apres l'\u00e9change."],
      positions: [
        {
          fen: "4k3/8/8/4b3/8/2B5/8/4K3 w - - 0 1",
          answer: "Jouer Bxe5 : l'\u00e9change de fous est neutre en materiel et lib\u00e8re la diagonale c3-h8.",
          distractors: ["Jouer Bc4 : on laisse l'adversaire garder un fou qui bloque la diagonale.", "Jouer Bd4 : on \u00e9change un fou contre un fou mais sans gain de temps ni d'espace."],
          sequence: [
            { side: "user", san: "Bxe5", explanation: "Le fou prend l'autre fou : m\u00eame valeur, mais la diagonale est degagee." },
            { side: "book", san: "Kd7", explanation: "Les Noirs doivent ajuster la position de leur roi ; l'\u00e9change n'a rien chang\u00e9 au bilan." }
          ]
        }
      ]
    },
    {
      node: "materiel-initiative-tempo",
      level: "Interm\u00e9diaire",
      title: "Mesurer le gain d'un tempo",
      question: "Pourquoi Ba4 est-il souvent preferable a un coup de pion dans cette position ?",
      principle: "Un tempo est un demi-point : un coup qui oblige l'adversaire a repondre conserve l'initiative et ameliore la position sans material.",
      transfer: "Compte les tempi avant une action : un plan qui demande trois tempi pendant que l'adversaire n'en demande aucun doit \u00eatre reconsider\u00e9.",
      pitfall: "Croiser le gain d'un tempo avec celui d'un pion : un pion vaut plus qu'un tempo, mais il faut savoir lequel est sacrifiable.",
      hints: ["Ba4 conserve le fou sur une diagonale active.", "La case a4 n'est pas perdue pour l'adversaire et le fou reste pret a attaquer e8."],
      positions: [
        {
          setup: ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6"],
          answer: "Jouer Ba4 : le coup conserve le fou actif et prepares la suite de l'ouverture.",
          distractors: ["Jouer Bxc6 : on sacrifie un pion pour un fou mais on perd la structure et le tempo.", "Jouer d3 : on d\u00e9place un pion sans gagner de tempo sur l'adversaire."],
          sequence: [
            { side: "user", san: "Ba4", explanation: "Le fou se retire en conservant la diagonale : le developpement continue sans perdre de tempo." },
            { side: "book", san: "Nf6", explanation: "Les Noirs developpent leur cavalier ; l'initiale reste partagee." }
          ]
        }
      ]
    }
  ];

  root.SupaChessCurriculumSeeds = (root.SupaChessCurriculumSeeds || []).concat(seeds);
  if (typeof module !== "undefined" && module.exports) module.exports = seeds;
})(typeof globalThis !== "undefined" ? globalThis : this);
