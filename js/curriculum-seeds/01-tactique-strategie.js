(function (root) {
  "use strict";

  const seeds = [
    {
      node: "tactique-fourchette",
      level: "Intermédiaire",
      title: "La fourchette : deux pieces visees par un seul coup",
      question: "Quel coup cree une menace double contre le roi et la tour noirs ?",
      principle: "Une fourchette est une attaque double : la meme piece vise deux cibles et ne peut en toucher qu'une seule. Le materiel que la victime abandonne est la preuve du gain.",
      transfer: "Avant de conclure, verifie toujours si la piece qui attaque la deuxieme cible peut etre capturee par la defense : une fourchette dont la seconde cible est sauvee par la recapture n'est pas une vraie fourchette.",
      pitfall: "Croire qu'une double menace suffit : si la defense peut reprendre la piece qui attaque la seconde cible, le gain n'est pas reel. Calcule toujours la recapture.",
      hints: ["Le cavalier qui saute en d5 touche e7 (le roi) et f6 (la tour) en meme temps.", "Apres le coup, la defense doit d'abord parer l'echec, la tour reste en prise."],
      positions: [
        {
          fen: "8/4k2p/5r2/8/8/2N5/8/4K3 w - - 0 1",
          answer: "Jouer Nd5+ : le cavalier attaque le roi e7 et la tour f6 dans la meme position, la defense ne peut sauver qu'une des deux pieces.",
          distractors: ["Jouer Nc4 : le cavalier ne menace qu'une seule piece a la fois, ce n'est pas une menace double.", "Jouer Nc5 : le cavalier ne touche ni le roi ni la tour, on perd un tempo sans menace."],
          sequence: [
            { side: "user", san: "Nd5+", explanation: "Le cavalier c3 saute en d5 : il touche la case e7, ou se trouve le roi, et la case f6, ou se trouve la tour. La menace double est nee." },
            { side: "book", san: "Kd7", explanation: "Le roi noir doit quitter la colonne e : c'est la seule facon de parer l'echec, et le cavalier reste intouchable." },
            { side: "user", san: "Nxf6+", explanation: "Le cavalier prend la tour : le roi en d7 est trop loin pour la reprendre, la tour est definitivement perdue." }
          ]
        }
      ]
    },
    {
      node: "tactique-clouage",
      level: "Intermédiaire",
      title: "Le clouage : une piece qui ne peut pas s'echapper",
      question: "La tour a2 peut-elle quitter la colonne a ?",
      principle: "Une piece clouee est une piece qui ne peut pas bouger sans exposer son propre roi : elle reste donc limitee a la ligne de clouage, meme si elle a l'air libre.",
      transfer: "Quand tu vois une piece adverse contre une piece qui bloque une ligne sur ton roi, verifie si cette piece est clouee : elle ne defend alors plus ce qu'elle protege ailleurs.",
      pitfall: "Croire qu'une piece clouee est completement neutralisee : elle peut souvent se deplacer le long de la ligne de clouage, et elle peut meme interposer ou capturer.",
      hints: ["La tour a8 tire toute la colonne a jusqu'au roi a1.", "La tour a2 bloque la colonne : tant qu'elle y reste, le roi est en surete."],
      positions: [
        {
          fen: "r6k/8/8/8/8/8/R7/K7 w - - 0 1",
          answer: "Non : la tour a2 est clouee sur la colonne a par la tour a8, tout depart hors de la colonne exposerait immediatement le roi a1.",
          distractors: ["Oui : la tour peut capturer une piece adverse sans jamais decouvrir le roi.", "Oui : elle peut rejoindre la rangee 2, puisque rien ne la vise de biais."],
          sequence: [
            { side: "user", san: "Ra5", explanation: "La tour glisse de a2 a a5 : le coup est legal car la tour reste sur la colonne de clouage." },
            { side: "book", san: "Rxa5+", explanation: "La tour adverse capture sur la meme colonne : le clouage oblige la defense a repondre exactement sur la ligne, ce qui confirme la contrainte." },
            { side: "user", san: "Kb1", explanation: "Le roi sort de la colonne : c'est la seule facon de se liberer du clouage, la tour n'ayant pas le droit de bouger seule." }
          ]
        }
      ]
    },
    {
      node: "tactique-enfilade",
      level: "Intermédiaire",
      title: "L'enfilade : la piece devant et la piece derriere",
      question: "Pourquoi la capture Rxa4 suffit-elle a gagner la tour ?",
      principle: "Une enfilade est une attaque sur deux pieces alignees : l'adversaire doitiala defender la piece du premier rang, ce qui laisse l'autre exposee a la suite.",
      transfer: "Cherche les doubles lignes : quand deux pieces adverses sont sur la meme rangee, colonne ou diagonale, capture celle qui est devant pour menacer celle qui est derriere.",
      pitfall: "Oublier de verifier si la piece capturee est defendee : une enfilade qui se fait reprendre ne rapporte rien.",
      hints: ["La tour a1 voit la tour a4, puis le fou a6, puis le roi a8.", "Le fou a6 ne peut pas bouger : le quitter exposerait le roi."],
      positions: [
        {
          fen: "k7/8/b7/8/r7/8/8/R6K w - - 0 1",
          answer: "Jouer Rxa4 : la tour capture la piece de devant et menace le fou a6 qui se trouve dans la meme colonne, une enfilade classique.",
          distractors: ["Jouer Rb1 : on laisse la tour adverse en place alors qu'elle bloque toute notre colonne.", "Jouer Rh1 : on echange la tour blanche contre la tour noire sans aucun gain de materiel."],
          sequence: [
            { side: "user", san: "Rxa4", explanation: "La tour prend la tour adverse : la colonne est degagee jusqu'au fou a6." },
            { side: "book", san: "Kb8", explanation: "Le roi doit bouger car le fou a6 ne peut pas quitter la colonne sans exposer le roi a la tour : la defense ne peut sauver que le roi, pas le fou." },
            { side: "user", san: "Rxa6", explanation: "Le fou tombe : la tour avait deux cibles alignees, la premiere a ouvert la seconde." }
          ]
        }
      ]
    },
    {
      node: "tactique-decouverte",
      level: "Intermédiaire",
      title: "L'attaque a decouvert : la piece qui part, la ligne qui s'ouvre",
      question: "Comment le coup Nc6+ met-il le roi noir en echec ?",
      principle: "Une attaque a decouvert libere une ligne en eloignant une piece qui la bloquait : la piece qui s'eloigne ne joue plus pour elle-meme, elle ouvre l'arme de l'autre camp.",
      transfer: "Quand une piece adverse bloque une ligne sur ton roi, regarde ou elle va : chaque case de retraite possible peut etre une decouverte.",
      pitfall: "Jouer la piece bloquee sans calculer ce qu'elle ouvre : la piece qui part peut livrer un roi qu'on ne voyait pas.",
      hints: ["La tour e1 attend derriere le cavalier e5.", "Des que le cavalier quitte la colonne e, la tour attaque le roi."],
      positions: [
        {
          fen: "4k3/8/8/4N3/8/8/8/4R1K1 w - - 0 1",
          answer: "Jouer Nc6+ : le cavalier quitte la colonne e et decouvre la tour e1, qui donne alors l'echec au roi noir.",
          distractors: ["Jouer Nc4 : le cavalier reste sur la colonne e et la tour reste cachee derriere lui.", "Jouer Re7 : la tour avance sans deplacement de bloqueur, aucun echec n'apparait."],
          sequence: [
            { side: "user", san: "Nc6+", explanation: "Le cavalier e5 saute en c6 : la colonne e se libere et la tour e1 attaque directement le roi noir." },
            { side: "book", san: "Kf7", explanation: "Le roi noir doit quitter la colonne e : la decouverte est complete, aucun autre coup ne peut bloquer la tour." }
          ]
        }
      ]
    },
    {
      node: "tactique-double",
      level: "Intermédiaire",
      title: "Double menace et double echec",
      question: "Que gagne exactement le coup Nc7+ ?",
      principle: "Une double menace combine deux exigences incompatibles pour l'adversaire : quand l'une est un echec, la defense est forcee et l'autre devient gratuite.",
      transfer: "Quand tu as un echec, cherche systematiquement une seconde cible touchee par le meme coup : c'est la que se cache le vrai gain.",
      pitfall: "S'arreter a l'echec et oublier la seconde cible : l'adversaire defend l'echec et tu rates la capture.",
      hints: ["Le cavalier en c7 touche e8 et a8 en meme temps.", "Le roi doit bouger, donc la tour reste en prise."],
      positions: [
        {
          fen: "r3k3/8/8/3N4/7q/8/8/4K3 w - - 0 1",
          answer: "Jouer Nc7+ : le cavalier donne l'echec au roi e8 tout en attaquant la tour a8, la defense du roi livre la tour.",
          distractors: ["Jouer Nb3 : le cavalier se retire et la tour a8 n'est plus menacee du tout.", "Jouer Nc3 : le cavalier recule, aucune double menace ne se forme."],
          sequence: [
            { side: "user", san: "Nc7+", explanation: "Le cavalier d5 saute en c7 : il touche le roi e8 et la tour a8, deux cibles sur la meme ligne de cases." },
            { side: "book", san: "Kd7", explanation: "Le roi noir bouge pour repondre a l'echec : la tour a8, elle, n'est plus defendue." },
            { side: "user", san: "Nxa8", explanation: "Le cavalier prend la tour : la double menace a paye, on a gagne une piece complete." }
          ]
        }
      ]
    },
    {
      node: "tactique-deviation",
      level: "Intermédiaire",
      title: "Deviation : detourner le defenseur de sa mission",
      question: "Pourquoi l'echec Qa8+ est-il plus fort que la prise directe du pion h7 ?",
      principle: "La deviation attire une piece hors de sa fonction : en obligant la dame noire a bloquer l'echec, on l'eloigne de la defense du pion h7, qui devient alors prenable.",
      transfer: "Avant de prendre une piece, regarde qui la defend : si ce defenseur a une autre obligation (garder le roi, bloquer une ligne), trouve le coup qui le detourne de cette obligation.",
      pitfall: "Attaquer une piece defendue sans avoir elimine ou detourne le defenseur : l'echange obtenu sera mauvais ou nul.",
      hints: ["La dame e7 defend le pion h7 sur la 7e rangee.", "Qa8+ oblige la dame a se poser sur d8, elle ne defend plus h7."],
      positions: [
        {
          fen: "4k3/4q2p/8/Q7/8/8/8/K6R w - - 0 1",
          answer: "Jouer Qa8+ : l'echec force la dame e7 a bloquer en d8, la ligne de defense du pion h7 est rompue et Rxh7 devient possible.",
          distractors: ["Jouer Rxh7 : le pion est bien pris, mais la dame e7 le recapture immediatement.", "Jouer Qa7 : la dame se contente de se poser sans forcer la defense adverse."],
          sequence: [
            { side: "user", san: "Qa8+", explanation: "La dame a5 monte en a8 : l'echec part sur la 8e rangee et le roi noir est oblige de repondre." },
            { side: "book", san: "Qd8", explanation: "La dame noire interpose sur d8 : elle a quitte la 7e rangee, sa mission de defender h7 est terminee." },
            { side: "user", san: "Rxh7", explanation: "La tour prend le pion h7 : la deviation a fonctionne, la dame ne peut plus revenir a temps." }
          ]
        }
      ]
    },
    {
      node: "tactique-defenseur",
      level: "Avancé",
      title: "Retrait du defenseur : la prise qui force la prise",
      question: "Pourquoi la capture Rxd5 est-elle le debut d'une sequence gagnante ?",
      principle: "Retirer un defenseur consiste a l'obliger a se retirer sur une case ou il sera lui-meme capture : on sacrifie une tempo pour supprimer la seule piece qui protege la cible.",
      transfer: "Repere les defenseurs surdiens avant de prendre : si le defenseur peut etre force a recapturer, prevois qui le prendra ensuite.",
      pitfall: "Capturer une piece sans avoir regarde qui la defend : on offre un echec gratuit, le defenseur recapture et le gain disparait.",
      hints: ["La tour d1 peut prendre le pion d5 grace a la colonne libre.", "La recapture de la dame noire va se faire sur d5, ou le fou blanc attend."],
      positions: [
        {
          fen: "4k3/3q4/8/3p4/8/5B2/8/K2R4 w - - 0 1",
          answer: "Jouer Rxd5 : la tour prend le pion et oblige la dame a recapturer sur d5, ou elle sera elle-meme capturee par le fou.",
          distractors: ["Jouer Bxd5 : le fou capture directement mais la dame recapture quand meme : le defenseur n'a pas ete retire.", "Jouer Rd7 : on occupe la colonne sans forcer aucune recapture, la dame garde la defense du pion."],
          sequence: [
            { side: "user", san: "Rxd5", explanation: "La tour d1 prend le pion d5 : elle est protegee par le fou f3, donc la dame ne peut pas la prendre sans reprises." },
            { side: "book", san: "Qxd5", explanation: "La dame recapture sur d5 : elle fait son travail de defenseur, mais elle se place sur une case attaquee par le fou." },
            { side: "user", san: "Bxd5", explanation: "Le fou f3 prend la dame : le defenseur a ete retire, le pion et la dame sont perdus pour les Noirs." }
          ]
        }
      ]
    },
    {
      node: "tactique-sacrifice",
      level: "Avancé",
      title: "Sacrifice : donner une piece pour un gain superieur",
      question: "Pourquoi Nxe5 est-il appele un sacrifice dans cette position ?",
      principle: "Un sacrifice est un coup qui livre une piece a une prise assuree : il n'a de valeur que si le gain obtenu (materiel, forcing, mat) depasse clairement ce que l'on sacrifie.",
      transfer: "Avant de sacrifier, demande-toi ce que la piece adverse va faire apres la prise : si elle bloque une ligne, si elle ouvre une diagonale ou si elle rend un roi fragile, le sacrifice est justifie.",
      pitfall: "Sacrifier par principe ou parenthese : une piece sacrifiee sans gain concret est simplement une piece perdue.",
      hints: ["Le cavalier se sacrifie pour attirer le fou hors de la diagonale.", "La dame est ensuite perdue elle aussi, mais la finale compense largement."],
      positions: [
        {
          setup: ["e4", "e5", "Nf3", "d6", "Bc4", "Bg4", "Nc3", "g6"],
          answer: "Jouer Nxe5 : le cavalier se sacrifie sur le pion e5 pour attirer le fou et ouvrir la diagonale du fou c4 vers f7.",
          distractors: ["Jouer Bxf7 : la prise est tentee trop tot, le fou adverse n'a pas encore ete detourne.", "Jouer Ng5 : on cherche un developpement mais on renonce a la sequence tactique immediate."],
          sequence: [
            { side: "user", san: "Nxe5", explanation: "Le cavalier f3 prend le pion e5 : il offre la piece pour obliger le fou adverse a capturer la dame." },
            { side: "book", san: "Bxd1", explanation: "Le fou g4 capture la dame en d1 : la diagonale h5-g4-f3-e2-d1 est degagee par le depart du cavalier." },
            { side: "user", san: "Bxf7+", explanation: "Le fou c4 prend le pion f7 : la dame sacrifiee a fait son travail, la porte du roi est ouverte." },
            { side: "book", san: "Ke7", explanation: "Le roi noir se retire sur e7 : c'est la seule case de repli, mais elle prepare le mat." },
            { side: "user", san: "Nd5#", explanation: "Le cavalier c3 saute en d5 : echec et mat, le roi n'a plus aucune case de fuite." }
          ]
        }
      ]
    },
    {
      node: "tactique-piege-mats",
      level: "Intermédiaire",
      title: "Les mats nommes : couloir, diagonale, mur de pions",
      question: "Pourquoi le mat du couloir est-il si frequent en fin de partie ?",
      principle: "Un mat nomme correspond a une configuration geometrique repetable : le mur de pions au 7e rangee pour le couloir, la diagonale pour le mat en diagonale, la case entouree pour le mat du berger.",
      transfer: "Quand l'adversaire est Crystal et bloque par ses propres pions, cherche systematiquement la rangee ou la diagonale de son roi : le mat y attend presque toujours.",
      pitfall: "Chercher le mat avant d'avoir verifie que le roi adverse n'a aucune case de fuite : un coup d'echec apparent peut laisser une sortie de secours.",
      hints: ["Les pions f7, g7 et h7 ferment les lignes de fuite du roi.", "La tour sur la 8e rangee donne l'echec et le mat dans le couloir."],
      positions: [
        {
          fen: "r5k1/5ppp/8/8/8/8/8/4R1K1 b - - 0 1",
          answer: "Preparer Re8# : le mur de pions f7-g7-h7 ferme toute sortie, la tour sur la 8e rangee mate par le couloir.",
          distractors: ["Preparer Rg8+ : la tour sur g8 serait capturee par le roi ou le pion, la ligne est bloquee.", "Preparer Rh8+ : la tour sur h8 touche le mur de pions sans toucher le roi en g8."],
          sequence: [
            { side: "book", san: "Ra5", explanation: "La tour noire joue un coup de temporisation : elle s'eloigne de la 8e rangee, ou le mat blanc est deja decide." },
            { side: "user", san: "Re8#", explanation: "La tour e1 file en e8 : elle controle toute la rangee, le roi g8 est mate dans le couloir forme par ses propres pions." }
          ]
        },
        {
          fen: "7k/6pp/5B2/4B3/8/8/8/4K1R1 b - - 0 1",
          answer: "Jouer Bxg7# : le fou capture le pion g7 en diagonale, la tour defends g7 et l'autre fou couvre h7, le roi h8 est mate en diagonale.",
          distractors: ["Jouer Bxc2 : le fou sort de la diagonale sans menacer le roi, la position reste nulle.", "Jouer Rg8+ : la tour ne peut pas arriver sur g8, le roi y est deja de son cote."],
          sequence: [
            { side: "book", san: "h6", explanation: "Le pion h7 avance en h6 : le roi h8 se prepare a fuiter par h7, mais la case reste couverte par le fou e4." },
            { side: "user", san: "Bxg7#", explanation: "Le fou f6 prend le pion g7 : il donne l'echec au roi h8, la tour g1 defend le fou et le fou e4 couvre la case h7." }
          ]
        }
      ]
    },
    {
      node: "tactique-mat-2-3",
      level: "Avancé",
      title: "Calculer un mat force en deux ou trois coups",
      question: "Comment se construit le mat en deux coups de cette position ?",
      principle: "Un mat force se calcule coup par coup jusqu'a la finale : on verifie que chaque defense adverse est elle-meme forcee, sinon il n'y a pas de mat force mais seulement une menace.",
      transfer: "Quand tu vois un echec qui semble mortel, ne t'arrete pas la : ecris toute la variante, defense par defense, jusqu'a la position finale.",
      pitfall: "Annoncer un mat en deux sur la seule intuition de la premiere reponse : il suffit qu'une defense existe pour que le mat ne soit pas force.",
      hints: ["La tour de la 8e rangee est detournee par la dame.", "La tour sacrifiee sur e8 est reprise par l'autre tour, qui mate sur la meme rangee."],
      positions: [
        {
          fen: "1r5k/R5pp/8/8/8/8/8/4R2K w - - 0 1",
          answer: "Jouer Re8+ : la tour est sacrificee pour degager la 8e rangee, la reprise de la tour adverse se fait par l'autre tour qui mate.",
          distractors: ["Jouer Rh1 : la tour va se poser sur la 1re rangee, le mur de pions adverse n'est pas attaque.", "Jouer Rb7 : la tour se pose sur la 7e rangee sans menacer le roi, aucun echec ne suit."],
          sequence: [
            { side: "user", san: "Re8+", explanation: "La tour e1 joue sur la 8e rangee : elle donne l'echec au roi h8 et se sacrifie, car la tour adverse peut la reprendre." },
            { side: "book", san: "Rxe8", explanation: "La tour b8 reprend la tour blanche : c'est exactement le but du sacrifice, le defenseur est attire sur e8." },
            { side: "user", san: "Rxe8#", explanation: "La tour a7 prend la tour sur e8 : elle controle la 8e rangee, le roi h8 est mate car ses propres pions ferment g7 et h7." }
          ]
        }
      ]
    },
    {
      node: "strategie-centre-structure",
      level: "Intermédiaire",
      title: "Lire la structure : le centre et ses points faibles",
      question: "Quel est le point faible structurel de cette position ?",
      principle: "La structure de pions dicte le plan : un pion isole doit etre soutenu par les pieces, une case vide au centre doit etre occupee, un pion recule doit etre rejoue.",
      transfer: "Avant de choisir un plan, regarde quel pion est isole ou en retard : ce pion-la te donne presque toujours la premiere action a faire.",
      pitfall: "Jouer des coups generiques sans rapport avec la structure : on developpe pour developper et on laisse l'adversaire installer son plan.",
      hints: ["La rupture c5 a supprime le pion d4 blanc.", "Le pion d4 des Blancs est now isole, il a besoin de soutien."],
      positions: [
        {
          setup: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6"],
          answer: "Le pion d4 est isole : le plan blanc est de le soutenir (Be3, Qd2, Ne5) plutot que d'echanger les pieces.",
          distractors: ["Le centre est deja occupe : il suffit de developper les tours et d'attendre.", "Le point faible est le pion e4 : il doit etre avance pour MSM."],
          sequence: [
            { side: "user", san: "Be3", explanation: "Le fou se developpe sur une case qui soutient directement le pion d4 : le developpement fait ici oeuvre de structure." },
            { side: "book", san: "e5", explanation: "Les Noirs cassent dans le centre : ils Hollandent le pion d4 et obligent les Blancs a le soutenir reellement." }
          ]
        }
      ]
    },
    {
      node: "strategie-cases",
      level: "Intermédiaire",
      title: "Cases fortes et faibles : l'avant-poste",
      question: "Pourquoi le cavalier d5 ne pourra-t-il plus etre chasse ?",
      principle: "Une case forte est une case que l'adversaire ne peut pas reconquerir sans fight pour elle : un avant-poste est une case faible occupee de facon definitive, car le pion qui la defend est bloque et l'adversaire n'a plus de pion pour la contester.",
      transfer: "Cherche l'avant-poste : une case que tu controles et que l'adversaire doit attaquer avec une piece, souvent en perte de temps, c'est la base d'un plan solide.",
      pitfall: "Installer une piece sur une case forte avant d'avoir un pion qui la defend : l'adversaire l'echangera sans effort.",
      hints: ["Le pion c4 protege d5.", "Le cavalier c6 ne peut pas attaquer d5 : il n'a pas de case de prise."],
      positions: [
        {
          fen: "rnbq1bkr/ppp1pppp/2np4/2p5/2P1P3/2N2N2/PP3PPP/R1Q1B1KR w - - 0 1",
          answer: "Jouer Nfd5 : le cavalier s'installe sur la case forte d5, protege par le pion c4 et que l'adversaire ne peut plus attaquer avec un pion.",
          distractors: ["Jouer d5 : le pion avance sur une case ou il sera bloque et expose, sans proteger aucune piece.", "Jouer Ne5 : le cavalier s'ecarte de la zone de combat pour une case ou il sera facilement exchange."],
          sequence: [
            { side: "user", san: "Nfd5", explanation: "Le cavalier f3 s'installe en d5 : il occupe une case que le pion c4 defend et que le pion adverse c5, bloque par le pion c4, ne peut plus contester." },
            { side: "book", san: "b6", explanation: "Les Noirs jouent un coup de developments : ils ne peuvent pas chasser le cavalier sans echange, l'avant-poste est acquis." }
          ]
        }
      ]
    },
    {
      node: "strategie-majorite",
      level: "Avancé",
      title: "Minorite : un pion de moins, une pression de plus",
      question: "Quel est l'objet de l'attaque b4 ?",
      principle: "L'attaque de minorite consiste a engager un pion de moins sur une aile pour echanger les pions de l'adversaire et ouvrir un passage, notamment sur la colonne ou se trouve la structure rochoise.",
      transfer: "Compte les pions de chaque camp sur l'aile ou tu veux jouer : si tu as moins de pions mais une meilleure structure, l'attaque de minorite est le bon plan.",
      pitfall: "Attaquer avec sa majorite sans raison : on offre des pions sur une aile ou l'adversaire est deja plus solide.",
      hints: ["Les Blancs ont un pion de moins sur l'aile dame.", "Le pion c5 adverse est le pion a chasser."],
      positions: [
        {
          setup: ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4", "e3", "O-O", "Bd3", "d5", "Nf3", "c5", "O-O", "Nc6", "a3"],
          answer: "Jouer b4 : c'est l'attaque de minorite, un pion de moins pour attaquer le pion c5 et ouvrir la colonne c.",
          distractors: ["Jouer b3 : on prepare b4 sans contrainte, l'adversaire a encore le temps de defender.", "Jouer Bb2 : on developpe le fou mais on laisse le plan de minorite sans execution."],
          sequence: [
            { side: "user", san: "b4", explanation: "Le pion b2 avance en b4 : il attaque le pion c5, la minorite s engage sur l'aile dame." },
            { side: "book", san: "cxb4", explanation: "Le pion c5 prend le pion b4 : l'echange cree un pion c4 mais ouvre la colonne c, le plan continue." }
          ]
        }
      ]
    },
    {
      node: "strategie-plan",
      level: "Intermédiaire",
      title: "Nommer un plan : une phrase, une sequence",
      question: "Quel est le plan qui se cache derriere le coup Bf4 ?",
      principle: "Un plan est une suite d'actions concrete liee a la position : developper, occuper un point fort, puis frapper ; il doit pouvoir etre dit en une phrase et preveru coup par coup.",
      transfer: "Quand tu hesites entre deux coups, formule le plan que chacun annonce : le coup qui sert le plan que tu veux est presque toujours le bon.",
      pitfall: "Enoncer un plan sans sequence : attaquer n'est pas un plan, il faut dire comment, avec quelles pieces et sur quelle case.",
      hints: ["Le fou veut la diagonale c1-h6 et la case f4.", "La dame doit pouvoir suivre en f3 pour attaquer g7."],
      positions: [
        {
          setup: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "d3", "d6", "O-O", "Bg5", "h6", "Bh4", "Nc3", "O-O"],
          answer: "Jouer Bf4 : le plan en une phrase est de deplacer le fou en f4 pour preparer Qf3 puis l'attaque du pion g7 et du mat.",
          distractors: ["Jouer Bd3 : le fou reste passif, il n'annonce aucune preparation d'attaque.", "Jouer Bg5 : la diagonale se referme, la tour e1 n'a toujours pas de cible."],
          sequence: [
            { side: "user", san: "Bf4", explanation: "Le fou c4 se replace en f4 : ce n'est pas un coup de placement, c'est la premiere etape du plan d'attaque." },
            { side: "book", san: "g6", explanation: "Les Noirs protegent g7 : le plan blanc s'execute plus lentement, il faut donc le mener vite." }
          ]
        }
      ]
    },
    {
      node: "strategie-prophylaxie",
      level: "Avancé",
      title: "Prophylaxie : empecher le plan adverse",
      question: "A quoi sert le coup h3 dans cette position ?",
      principle: "La prophylaxie consiste a jouer un coup qui gene le plan adverse avant qu'il ne soit joue : on refuse une case, une ligne ou une structure a l'adversaire.",
      transfer: "Cherche le coup qui retire a l'adversaire sa meilleure case : meme sans gain immediat, il gagne un temps et evite une catastrophe.",
      pitfall: "Jouer la prophylaxie trop tot ou sans but : un coup neutre qui ne gene rien ne fait que perdre un tempo.",
      hints: ["Le fou adverse pourrait venir en g4 depuis c8.", "En h3, le pion attaque g4 et la diagonale e1-h4 est surveillee."],
      positions: [
        {
          setup: ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4", "Nf3", "O-O", "e3", "d5", "Bd3", "c5", "O-O", "Nc6", "a3"],
          answer: "Jouer h3 : c'est une prophylaxis, elle refuse au fou adverse la case g4 d'ou il menacerait la diagonale et la dame.",
          distractors: ["Jouer h4 : le pion avance de deux cases et laisse la case g4 libre, la prophylaxis rate sa cible.", "Jouer Bd3 : le fou se developpe sans EMPECHER quoi que ce soit, le plan adverse reste intact."],
          sequence: [
            { side: "user", san: "h3", explanation: "Le pion h2 avance en h3 : la case g4 devient inconfortable pour le fou adverse, la diagonale est surveillee." },
            { side: "book", san: "Bxc3", explanation: "Les Noirs capturent le cavalier : ils疼entent leur plan d'attaque sur la grande diagonale, la prophylaxis a force ce choix." }
          ]
        }
      ]
    },
    {
      node: "strategie-simplification",
      level: "Intermédiaire",
      title: "Simplification : echanger pour alleger la position",
      question: "Pourquoi Bxc6 est-il un bon echange dans cette position ?",
      principle: "Simplifier, c'est echanger des pieces egales pour supprimer des activites adverses : dans une position ou l'adversaire est plus actif, l'echange est souvent le meilleur coup.",
      transfer: "Avant de chercher une complication, verifie si un echange ne te rend pas la partie plus simple et plus favorable.",
      pitfall: "Echanger pour echange sans raison : tu perds tes propres activites et tu laisses l'adversaire simplifier ta position a son avantage.",
      hints: ["Le cavalier c6 est la seule piece active des Noirs.", "L'echange ouvre la colonne d pour le pion central."],
      positions: [
        {
          setup: ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6"],
          answer: "Jouer Bxc6 : l'echange supprime la seule piece active du camp noir et ouvre la colonne d, c'est le premier pas de la simplification.",
          distractors: ["Jouer Ba4 : le fou recule sans echange, l'adversaire garde son cavalier actif.", "Jouer d4 : on avance le pion sans alleger la position, on laisse plus de pieces en jeu."],
          sequence: [
            { side: "user", san: "Bxc6", explanation: "Le fou b5 prend le cavalier c6 : la piece la plus active du camp noir disparait, la colonne d est degagee." },
            { side: "book", san: "dxc6", explanation: "Le pion d7 recapture le fou : l'echange se fait, les Noirs obtiennent un pion de plus mais perdent leur cavalier bien place." },
            { side: "user", san: "d4", explanation: "Le pion d2 avance : l'ouverture de la colonne permet de disputer le centre avec le pion central." },
            { side: "book", san: "exd4", explanation: "Le pion e5 prend le pion d4 : le centre seSimplifie, l'echange favorable se poursuit sans complication." },
            { side: "user", san: "Qxd4", explanation: "La dame reprend le pion : la position est plus ouverte mais l'adversaire a perdu sa piece active, le bilan est favorable." }
          ]
        }
      ]
    },
    {
      node: "strategie-conversion",
      level: "Avancé",
      title: "Conversion : transformer un avantage en victoire",
      question: "Que faut-il faire quand on a un pion de plus et que rien ne se joue ?",
      principle: "Convertir, c'est transformer un avantage statique en victoire concrete : avancer les pions passes, activer le roi, echanger les pieces inutiles et eviter les coups speculatifs.",
      transfer: "Quand tu as l'avantage, fais une liste de ce qui te manque pour gagner : un pion avance, un roi actif, une tour sur la bonne colonne. Agis sur cette liste.",
      pitfall: "Chercher un mat spectacular quand un pion suffit : les coups brillants mais inutiles font perdre des avantages deja acquis.",
      hints: ["Le pion d4 avance vers la promotion.", "La dame est deja active, il n'y a rien a speculer."],
      positions: [
        {
          fen: "4k3/p7/8/8/3P4/8/8/3QK3 w - - 0 1",
          answer: "Jouer d5 : on convertit l'avantage en，推进 le pion vers la promotion pendant que la dame surveille les cases de fuite.",
          distractors: ["Jouer Qb8+ : on tente un echec gratuit qui ne change rien au fond de la position.", "Jouer Qd6 : on immobilise la dame au lieu d'avancer le pion qui doit promote."],
          sequence: [
            { side: "user", san: "d5", explanation: "Le pion d4 avance en d5 : chaque pas rapproche la promotion, c'est la conversion concrete de l'avantage." },
            { side: "book", san: "Kd7", explanation: "Le roi noir s'approche du pion pour tenter de le rattraper : la conversion demande de compter les tempi." }
          ]
        }
      ]
    },
    {
      node: "strategie-mobilite",
      level: "Intermédiaire",
      title: "Mobilite : liberer les pieces bloquees",
      question: "Quel coup libere le fou c1 et pourquoi est-il important ?",
      principle: "La mobilite compte autant que le materiel : une piece bloquee ne participe pas au jeu, et un developpement qui degage une piece vaut souvent un demi-pion.",
      transfer: "Compte tes pieces沼 inactives : a chaque tour, demande-toi quelle piece est encore prisonniere de son propre camp et comment la liberer.",
      pitfall: "Accumuler les coups de pion sans developper : la position se fige et l'adversaire joue seul pendant que tu remues tes pions.",
      hints: ["Le pion d2 bloque la diagonale c1-h6.", "En e3, le fou se developpe et vise la diagonale qui va vers a7."],
      positions: [
        {
          setup: ["e4", "e6", "d4", "d5", "Nc3", "Nf6", "e5", "Nfd7", "f4", "c5", "Nf3", "Nc6"],
          answer: "Jouer Be3 : le fou c1 etait bloque par le pion d2, ce developpement le libere et double la pression sur a7 et h7.",
          distractors: ["Jouer g3 : on libere le fou c1 mais on perd un tempo et on ne prepare pas la pression sur le roi adverse.", "Jouer Bd3 : le fou se developpe aussi, mais il ne vise pas la diagonale qui attaque a7."],
          sequence: [
            { side: "user", san: "Be3", explanation: "Le fou c1 sort enfin : le pion d2 a libere la diagonale et le fou peut maintenant attaquer la case a7." },
            { side: "book", san: "cxd4", explanation: "Le pion c5 prend le pion d4 : les Noirs ouvrent le centre, la mobilite des Blancs devient encore plus precieuse." }
          ]
        }
      ]
    }
  ];

  root.SupaChessCurriculumSeeds = (root.SupaChessCurriculumSeeds || []).concat(seeds);
  if (typeof module !== "undefined" && module.exports) module.exports = seeds;
})(typeof globalThis !== "undefined" ? globalThis : this);
