/* SupaCoach longitudinal — apprentissage sur les 100 dernières parties terminées.
   Stockage local uniquement. Les parties self-play, manuelles, abandonnées et non-Stockfish sont exclues. */
(function(root){
  "use strict";
  const KEY="supachess_supa_coach_100_games_v1", LIMIT=100;
  function load(){try{const x=JSON.parse(root.localStorage.getItem(KEY)||"{}");return {games:Array.isArray(x.games)?x.games.slice(-LIMIT):[]};}catch(_){return {games:[]};}}
  function save(data){try{root.localStorage.setItem(KEY,JSON.stringify({games:data.games.slice(-LIMIT)}));return true;}catch(_){return false;}}
  function eligible(g){
    return !!(g&&g.id&&g.pgn&&["1-0","0-1","1/2-1/2"].includes(g.result)&&!g.abandoned&&!g.stopped&&!g.manualMode&&!g.selfPlayMode&&!g.selfPlayMode&&/stockfish/i.test(String(g.engineName||"")));
  }
  function num(v){const n=Number(v);return Number.isFinite(n)?n:null;}
  function summarize(g){
    const userColor=g.userColor==="b"?"b":"w";
    const accuracy=num(userColor==="w"?g.accuracyW:g.accuracyB);
    const grades=Array.isArray(g.moveGrades)?g.moveGrades:[];
    const themes={};
    for(const x of grades){if(!x||typeof x!=="object")continue;const raw=x.category||x.grade||x.label||x.type;if(!raw)continue;const k=String(raw).toLowerCase().trim().slice(0,48);themes[k]=(themes[k]||0)+1;}
    return {id:String(g.id),date:g.date||new Date().toISOString(),result:g.result,accuracy,acpl:num(g.stats&&g.stats.acpl),moves:num(g.stats&&g.stats.moves),top1:num(g.stats&&g.stats.top1),top3:num(g.stats&&g.stats.top3),forced:num(g.stats&&g.stats.forced),assisted:!!g.trainingAidsUsed,themes};
  }
  function mean(items,key){const a=items.map(x=>num(x[key])).filter(x=>x!==null);return a.length?Math.round(a.reduce((s,n)=>s+n,0)/a.length*10)/10:null;}
  function analyze(games){
    const list=games.slice(-LIMIT), first=list.slice(0,20), last=list.slice(-20);
    const themeCounts={};for(const g of list)for(const [k,v] of Object.entries(g.themes||{}))themeCounts[k]=(themeCounts[k]||0)+v;
    const recurring=Object.entries(themeCounts).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([theme,count])=>({theme,count}));
    const before=mean(first,"accuracy"), recent=mean(last,"accuracy");
    return {games:list.length,target:LIMIT,progress:Math.round(list.length/LIMIT*100),accuracyAverage:mean(list,"accuracy"),recentAccuracy:recent,baselineAccuracy:before,accuracyDelta:before===null||recent===null?null:Math.round((recent-before)*10)/10,acplAverage:mean(list,"acpl"),top1Average:mean(list,"top1"),assistedGames:list.filter(g=>g.assisted).length,recurringThemes:recurring,confidence:list.length<10?"faible":list.length<30?"en construction":list.length<60?"intermédiaire":"plus robuste",recommendation:recurring.length?"Priorité de travail : "+recurring[0].theme+". Vérifie ce thème sur plusieurs positions avant d'en faire une conclusion.":"Continue à jouer : Supa n'a pas encore assez de données thématiques."};
  }
  function recordGame(game){
    if(!eligible(game))return {recorded:false,reason:"Partie non éligible"};
    const data=load();if(data.games.some(x=>x.id===String(game.id)))return {recorded:false,reason:"Partie déjà enregistrée",report:analyze(data.games)};
    data.games.push(summarize(game));data.games=data.games.slice(-LIMIT);save(data);
    const report=analyze(data.games);render(report);return {recorded:true,report};
  }
  function getReport(){return analyze(load().games);}
  function getGames(){return load().games.slice();}
  function syncFromLocalGames(){
    let games=[];try{games=JSON.parse(root.localStorage.getItem("supachess_games")||"[]");}catch(_){}
    if(!Array.isArray(games))return getReport();
    for(const game of games)recordGame(game);
    const report=getReport();render(report);return report;
  }
  function render(report){
    const doc=root.document;if(!doc)return;
    let host=doc.getElementById("supa-coach-100-report");
    if(!host){const anchor=doc.getElementById("supa-learning-profile");if(!anchor)return;host=doc.createElement("section");host.id="supa-coach-100-report";host.className="supa-coach-longitudinal";anchor.insertAdjacentElement("afterend",host);}
    const themes=report.recurringThemes.map(x=>"<li>"+escapeHtml(x.theme)+" · "+x.count+"</li>").join("")||"<li>Pas encore assez de données.</li>";
    host.innerHTML="<strong>Apprentissage sur 100 parties</strong><p>"+report.games+"/"+LIMIT+" parties · "+report.progress+" % · confiance : "+escapeHtml(report.confidence)+"</p><p>Précision moyenne : "+(report.accuracyAverage===null?"—":report.accuracyAverage+" %")+" · récente : "+(report.recentAccuracy===null?"—":report.recentAccuracy+" %")+" · évolution : "+(report.accuracyDelta===null?"—":(report.accuracyDelta>0?"+":"")+report.accuracyDelta+" pts")+"</p><p>ACPL moyen : "+(report.acplAverage===null?"—":report.acplAverage)+" · parties avec aides : "+report.assistedGames+"</p><strong>Thèmes récurrents</strong><ul>"+themes+"</ul><p>"+escapeHtml(report.recommendation)+"</p>";
  }
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  root.SupaCoachLongitudinal=Object.freeze({recordGame,getReport,getGames,syncFromLocalGames,analyze,eligible});
  if(root.document){const init=()=>syncFromLocalGames();if(root.document.readyState==="loading")root.document.addEventListener("DOMContentLoaded",init,{once:true});else init();}
})(typeof globalThis!=="undefined"?globalThis:window);
