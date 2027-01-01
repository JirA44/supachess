"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const el = (tag,text,cls) => {
    const n=document.createElement(tag);
    if(text!=null)n.textContent=text;
    if(cls)n.className=cls;
    return n;
  };
  const labels = {
    brilliant:["!!","Brillant","Moins de 30 cp de perte et motif remarquable détecté."],
    best:["★","Meilleur","Premier choix enregistré par le moteur."],
    "very-good":["!","Très bon","De 0 à 10 cp de perte."],
    good:["✓","Bon","Plus de 10 et moins de 20 cp de perte."],
    ok:["=","Correct","De 20 à moins de 30 cp de perte."],
    inaccuracy:["?!","Imprécision","De 30 à moins de 60 cp de perte."],
    error:["?","Erreur","De 60 à moins de 200 cp de perte."],
    blunder:["??","Gaffe","Au moins 200 cp de perte."],
    unrated:["…","Non évalué","Aucune note exploitable enregistrée."]
  };
  const pieces={p:"pion",n:"cavalier",b:"fou",r:"tour",q:"dame",k:"roi"};
  const amount=(n,noun)=>n+" "+noun+(n===1?"":"s");
  const list=a=>Array.isArray(a)?a:[];
  let unreadable=0;
  function read(key){
    try{return JSON.parse(localStorage.getItem(key)||"null");}
    catch {unreadable++;return null;}
  }
  const sources=[
    ["Parties",list(read("supachess_games"))],
    ["Ancien historique",list(read("chessnova_pro_data")?.allGamesHistory)],
    ["PGN analysés",list(read("supachess_reviewed_pgns"))]
  ];
  const games=[], byId=new Map(), byPgn=new Map();
  for(const [source,records] of sources){
    for(const raw of records){
      if(!raw||typeof raw!=="object"){unreadable++;continue;}
      const pgn=String(raw.pgn||raw.PGN||"").trim();
      const key=pgn.replace(/\s+/g," ");
      const id=raw.id==null?"":String(raw.id);
      let game=(id && byId.get(id)) || (key && byPgn.get(key));
      if(game && game.source===source && id && game.id!==id)game=null;
      if(game && game.pgn && pgn && game.pgn.replace(/\s+/g," ")!==key && game.source!==source)game=null;
      if(!game){
        const tags=Object.fromEntries(Array.from(pgn.matchAll(/^\[(\w+)\s+"(.*)"\]/gm),m=>[m[1],m[2]]));
        const number=raw.gameNumber||tags.SupaChessGameNumber;
        const level=raw.stockfishSettingElo??tags.SupaChessEngineSetting;
        let name=raw.engineName||tags.SupaChessOpponent||raw.opponent||[tags.White,tags.Black].filter(Boolean).join(" – ")||"Partie locale";
        if(/^Stockfish(?: 19\b|$)/i.test(name)&&/^\d+$/.test(String(level)))name="Stockfish 19 "+(Number(level)?level+" Elo":"· pleine puissance");
        const mine=raw.selfPlayMode?null:(raw.userColor||tags.SupaChessUserColor);
        game={id,source,pgn,tags,name,number,mine,date:raw.date||raw.analyzedAt||tags.Date||"",result:raw.result||tags.Result||"*",
          title:number?"Partie n°"+number:source+" · "+(games.length+1),grades:new Map(),rows:[]};
        games.push(game);
        if(key)byPgn.set(key,game);
      }
      if(id)byId.set(id,game);
      for(const [i,m] of list(raw.moveGrades).entries()){
        if(!m)continue;
        const ply=Number(m.ply??i+1);
        if(!Number.isSafeInteger(ply)||ply<1)continue;
        const prior=game.grades.get(ply);
        game.grades.set(ply,prior?.category&&prior.category!=="unrated"?{...m,...prior}:{...prior,...m});
      }
    }
  }
  games.sort((a,b)=>String(b.date).localeCompare(String(a.date))||Number(b.number||0)-Number(a.number||0));
  const motifs=new Map();
  function build(game){
    const body=game.pgn.replace(/^\s*\[\w+\s+".*"\]\s*$/gm,"").replace(/\{[^}]*\}|;[^\n]*/g," ");
    let text=body;
    while(/\([^()]*\)/.test(text))text=text.replace(/\([^()]*\)/g," ");
    const moves=text.replace(/\d+\.(?:\.\.)?|\$\d+/g," ").split(/\s+/).filter(v=>/^(?:[KQRBN]?[a-h1-8]*x?[a-h][1-8]|[O0]-[O0])/.test(v));
    const plies=new Set([...moves.map((_,i)=>i+1),...game.grades.keys()]);
    const startsBlack=game.tags.FEN?.split(" ")[1]==="b";
    for(const ply of [...plies].sort((a,b)=>a-b)){
      const m=game.grades.get(ply)||{};
      const side=m.color||((ply%2===1)!==startsBlack?"w":"b");
      const category=m.category==="mistake"?"error":Object.hasOwn(labels,m.category)?m.category:"unrated";
      const san=m.san||moves[ply-1]||m.playedUci||"—";
      const best=m.bestSan&&m.bestSan!=="—"?m.bestSan:m.bestUci;
      const reply=moves[ply]||game.grades.get(ply+1)?.san||"";
      const tags=list(m.pedagogyTags).filter(Boolean);
      const reasons=new Set(tags.map(t=>t.label||t.type).filter(Boolean));
      if(san.includes("x"))reasons.add("Prise");
      if(san.includes("#"))reasons.add("Mat donné");
      else if(san.includes("+"))reasons.add("Échec donné");
      if(/^[O0]-/.test(san))reasons.add("Roque");
      if(san.includes("="))reasons.add("Promotion");
      if(reply.includes("#"))reasons.add("Mat subi au coup suivant");
      else if(reply.includes("+"))reasons.add("Échec subi au coup suivant");
      const target=san.match(/([a-h][1-8])[+#?!]*$/)?.[1];
      if(reply.includes("x")){
        reasons.add("Prise adverse au coup suivant");
        if(target&&reply.includes("x"+target))reasons.add("Reprise sur la case jouée");
      }
      if (m.fenBefore && reply.includes("x")) {
        const square=reply.match(/x([a-h][1-8])/i)?.[1];
        const rank=square&&m.fenBefore.split(" ")[0].split("/")[8-Number(square[1])];
        const victim=square===target ? (/^[KQRBN]/.test(san)?san[0]:"p") :
          rank?.replace(/[1-8]/g,n=>".".repeat(Number(n)))[square.charCodeAt(0)-97];
        if(pieces[victim?.toLowerCase()])reasons.add("Prise adverse · "+pieces[victim.toLowerCase()]);
      }
      if(best?.includes("#")&&!san.includes("#"))reasons.add("Mat en un manqué");
      if(!reasons.size)reasons.add("Sans motif identifié");
      const loss=Number.isFinite(m.lossCp)?m.lossCp:null;
      const info=[loss!==null?"Perte de "+loss+" cp.":"",best?"Choix du moteur : "+best+".":"",reply?"Réponse jouée : "+reply+".":""].filter(Boolean).join(" ");
      const detail=tags.map(t=>t.detail).filter(Boolean).join(" ");
      for(const t of reasons)motifs.set(t,(motifs.get(t)||0)+1);
      const row={ply,m,side,san,category,best,reply,reasons,loss,info,detail};
      row.key=[game.title,game.name,game.date,san,best,labels[category][1],...reasons,detail].join(" ").toLowerCase();
      game.rows.push(row);
    }
  }
  for(const game of games)build(game);
  const sequence=Number(read("supachess_game_sequence_v1"))||0;
  const total=games.reduce((n,g)=>n+g.rows.length,0);
  $("summary").textContent=amount(games.length,"partie")+(games.length===1?" retrouvée · ":" retrouvées · ")+amount(total,"demi-coup")+(sequence?" · dernier numéro attribué : "+sequence:"");
  $("sources").textContent=sources.map(([k,a])=>k+" : "+a.length).join(" · ")+" avant rapprochement des doublons."+(unreadable?" Données illisibles : "+unreadable:"");
  const option=(id,title,value)=>$(id).add(new Option(title,value));
  option("game","Toutes les parties","");
  games.forEach((g,i)=>option("game",g.title+" · "+g.name,i));
  option("motif","Tous les motifs","");
  for(const [name,count] of [...motifs].sort((a,b)=>b[1]-a[1]))option("motif",name+" ("+count+")",name);
  for(const [sign,name,rule] of Object.values(labels))$("definitions").append(el("li",sign+" "+name+" · "+rule));
  function replay(game,row,host){
    const chess=new Chess();
    try{
      const fen=row.m.fenBefore||game.tags.FEN;
      if(fen && !chess.load(fen))throw Error();
      if(!row.m.fenBefore){
        for(let i=0;i<row.ply-1;i++){
          const earlier=game.rows[i];
          if(earlier?.ply!==i+1||!chess.move(earlier.san,{sloppy:true}))throw Error();
        }
      }
      const before=chess.fen();
      const makeMove=san=>/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(san)?chess.move({from:san.slice(0,2),to:san.slice(2,4),promotion:san[4]}):chess.move(san,{sloppy:true});
      const move=makeMove(row.san);
      if(!move)throw Error();
      const after=chess.fen();
      const reply=row.reply&&makeMove(row.reply);
      if(reply?.captured)host.append(el("p","Après "+move.san+", la réponse "+reply.san+" capture "+({q:"la dame",r:"la tour",p:"le pion",b:"le fou",n:"le cavalier"})[reply.captured]+" en "+reply.to+"."));
      if (reply?.san.includes("#")) host.append(el("p","Après "+move.san+", "+reply.san+" donne échec et mat. Le roi ne dispose d’aucune réponse légale."));
      const pv=list(row.m.replyPv||row.m.opponentBestReplyLine);
      if(pv.length){
        chess.load(after);
        const line=[];
        for(const uci of pv.slice(0,6)){
          const next=makeMove(uci);
          if(!next)break;
          line.push(next.san);
        }
        if(line.length)host.append(el("p","Variante calculée après "+move.san+" · "+line.join(" ")));
      }
      function show(fen,title,mv){
        chess.load(fen);
        const box=el("div"),board=el("div",null,"diagram");
        box.append(el("small",title),board);
        chess.board().flat().forEach((piece,i)=>{
          const sq="abcdefgh"[i%8]+(8-Math.floor(i/8));
          const cell=el("i",null,(i+Math.floor(i/8))%2?"dark":"light");
          if(mv&&(sq===mv.from||sq===mv.to))cell.classList.add("mark");
          if(piece)cell.style.backgroundImage="url(assets/pieces/"+piece.color+piece.type.toUpperCase()+".svg?v=3)";
          board.append(cell);
        });
        host.append(box);
      }
      show(before,"Avant",null);
      show(after,"Coup joué · "+move.san,move);
      chess.load(before);
      const alt=row.best&&makeMove(row.best);
      if(alt&&alt.san!==move.san){
        const better=chess.fen();
        if(reply){
          const counter=chess.move({from:reply.from,to:reply.to,promotion:reply.promotion});
          if(!counter) host.append(el("p","Avec "+alt.san+", la réponse "+reply.san+" depuis "+reply.from+" n’aurait plus été légale."));
          else if(reply.san.includes("#")&&!counter.san.includes("#"))host.append(el("p","Avec "+alt.san+", la même réponse n’aurait pas fait mat."));
          else if(reply.captured&&!counter.captured)host.append(el("p","Avec "+alt.san+", la même réponse ne capturait plus de pièce."));
        }
        show(better,"Choix du moteur · "+alt.san,alt);
      }
    }catch{host.append(el("p","Position non reconstituable avec les données enregistrées."));}
  }
  function renderMove(game,row){
    const node=el("div",null,"row"), who=el("div"), note=el("div"), why=el("div");
    const [sign,name,rule]=labels[row.category];
    who.append(el("small","Demi-coup "+row.ply+" · "+(row.side==="w"?"Blancs":"Noirs")),el("b",row.san));
    note.className="grade "+row.category;
    note.append(el("b",sign+" "+name),el("small",rule));
    why.append(el("strong",[...row.reasons].join(" · ")),el("p",row.info||"Aucune comparaison moteur enregistrée."));
    if(row.detail)why.append(el("p",row.detail));

    const details=el("details"),position=el("div",null,"position");
    details.append(el("summary","Comparer les positions"),position);
    details.ontoggle=()=>{if(details.open&&!position.childNodes.length)replay(game,row,position);};
    why.append(details);
    node.append(who,note,why);
    return node;
  }
  let category="", page=0, selected=[];
  const size=12;
  function render(){
    const filter=$("query").value.toLowerCase().trim(), side=$("side").value, motif=$("motif").value;
    selected=[];
    const stats={all:0};
    for(const [i,g] of games.entries()){
      if($("game").value && Number($("game").value)!==i)continue;
      const rows=g.rows.filter(row=>(!side||(side==="me"?row.side===g.mine:row.side===side))&&
        (!motif||row.reasons.has(motif))&&row.key.includes(filter));
      for(const row of rows){stats.all++;stats[row.category]=(stats[row.category]||0)+1;}
      const matches=rows.filter(row=>!category||row.category===category);
      if(matches.length||(!g.rows.length&&!category&&!side&&!motif&&(g.title+" "+g.name).toLowerCase().includes(filter)))selected.push([g,matches]);
    }
    $("grades").replaceChildren();
    for(const [key,[sign,name]] of Object.entries({"":["","Tous"],...labels})){
      const button=el("button");
      button.append(el("b",sign),name+" · "+(stats[key||"all"]||0));
      button.setAttribute("aria-pressed",String(key===category));
      button.onclick=()=>{category=key;page=0;render();};
      $("grades").append(button);
    }
    $("count").textContent=amount(selected.length,"partie")+" · "+amount(stats[category||"all"]||0,"demi-coup");
    $("results").replaceChildren();
    if(!selected.length)$("results").append(el("p",games.length?"Aucun résultat pour ces filtres.":"Aucune partie sur cet appareil. Joue une partie ou importe un PGN dans le coach."));
    for(const [g,rows] of selected.slice(page*size,(page+1)*size)){
      const article=el("article"), box=el("details"), head=el("summary"), desc=el("span",g.title);
      desc.append(el("small",g.name));
      const date=el("span",String(g.date).slice(0,10)||"Date inconnue");
      date.append(el("small",g.source+" · "+(g.result==="*"?"Sans résultat":g.result)));
      const n=el("span",rows.length+" / "+g.rows.length+" demi-coups");
      n.append(el("small",amount(rows.filter(r=>r.category==="blunder").length,"gaffe")+" dans la sélection"));
      head.append(desc,date,n);
      box.append(head);
      box.ontoggle=()=>{
        if(!box.open||box.children.length>1)return;
        if(!rows.length)box.append(el("p","Aucun demi-coup exploitable dans cet enregistrement."));
        for(const row of rows)box.append(renderMove(g,row));
      };
      box.open=selected.length===1;
      article.append(box);
      $("results").append(article);
    }
    $("page").textContent=(page+1)+" / "+Math.max(1,Math.ceil(selected.length/size));
    $("prev").disabled=!page;$("next").disabled=(page+1)*size>=selected.length;
    $("export").disabled=!selected.length;
  }
  for(const id of ["game","side","motif","query"])$(id).oninput=()=>{page=0;render();};
  $("clear").onclick=()=>{for(const id of ["game","side","motif","query"])$(id).value="";category="";page=0;render();};
  for(const id of ["prev","next"])$(id).onclick=()=>{page+=id==="next"?1:-1;render();$("count").scrollIntoView();};
  $("export").onclick=()=>{
    const lines=[["Partie","Date","Adversaire","Demi-coup","Camp","Coup","Note","Perte cp","Meilleur","Réponse","Motifs","Détail"]];
    for(const [g,rows] of selected)for(const r of rows)lines.push([g.title,g.date,g.name,r.ply,r.side,r.san,labels[r.category][1],r.loss,r.best,r.reply,[...r.reasons].join(" / "),r.detail]);
    const cell=value=>'"'+String(value??"").replace(/^\s*[=+@-]/,"'$&").replace(/"/g,'""')+'"';
    const url=URL.createObjectURL(new Blob(["\ufeff"+lines.map(line=>line.map(cell).join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"}));
    const a=el("a");a.href=url;a.download="supachess-demi-coups.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  };
  render();
})();
