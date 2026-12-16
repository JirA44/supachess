/* SupaCoach quality gates: tests, validation, verification and evidence-based certification. */
(function(root){
 "use strict";
 function validateGameStore(games){const issues=[];if(!Array.isArray(games))return {ok:false,issues:["Le stockage des parties n'est pas un tableau."]};const ids=new Set();for(const [i,g] of games.entries()){if(!g||typeof g!=="object"){issues.push("Entrée invalide #"+i);continue;}if(g.id&&ids.has(String(g.id)))issues.push("Identifiant de partie dupliqué : "+g.id);if(g.id)ids.add(String(g.id));if(g.result&&!["1-0","0-1","1/2-1/2","*"].includes(g.result))issues.push("Résultat invalide : "+g.id);if(g.pgn&&typeof g.pgn!=="string")issues.push("PGN invalide : "+g.id);}return {ok:issues.length===0,issues};}
 function runChecks(){const checks=[];function check(name,fn){try{const detail=fn();checks.push({name,ok:detail===true||!!(detail&&detail.ok),detail:detail===true?"OK":detail});}catch(e){checks.push({name,ok:false,detail:String(e&&e.message||e)});}}
 check("API SupaCoachLearning",()=>!!(root.SupaCoachLearning&&root.SupaCoachLearning.getProfile));
 check("Mémoire longitudinale",()=>!!(root.SupaCoachLongitudinal&&root.SupaCoachLongitudinal.getReport));
 check("Moteur symbolique",()=>!!(root.SupaCoachBrain));
 check("chess.js",()=>{if(!root.Chess)return false;const c=new root.Chess();return c.moves().includes("e4");});
 check("Stockage local",()=>{const k="supa_quality_probe";root.localStorage.setItem(k,"ok");const ok=root.localStorage.getItem(k)==="ok";root.localStorage.removeItem(k);return ok;});
 check("Intégrité des parties",()=>{let games=[];try{games=JSON.parse(root.localStorage.getItem("supachess_games")||"[]");}catch(_){return {ok:false,issues:["JSON des parties illisible"]};}return validateGameStore(games);});
 check("Historique 100 parties",()=>{const r=root.SupaCoachLongitudinal.getReport();return r&&r.games>=0&&r.games<=100;});
 return {checks,passed:checks.filter(x=>x.ok).length,failed:checks.filter(x=>!x.ok).length,ok:checks.every(x=>x.ok),timestamp:new Date().toISOString()};}
 function certify(){const audit=runChecks();const certificate={schema:"supachess-quality-certificate-v1",status:audit.ok?"CERTIFIÉ":"NON CERTIFIÉ",issuedAt:audit.timestamp,passed:audit.passed,failed:audit.failed,checks:audit.checks,scope:"Contrôles exécutés dans cet environnement navigateur; ne certifie ni la force échiquéenne absolue ni les services externes."};try{root.localStorage.setItem("supachess_quality_certificate_v1",JSON.stringify(certificate));}catch(_){}return certificate;}
 function render(){const doc=root.document;if(!doc)return;let host=doc.getElementById("supa-coach-quality");if(!host){const anchor=doc.getElementById("supa-coach-100-report")||doc.getElementById("supa-learning-profile");if(!anchor)return;host=doc.createElement("section");host.id="supa-coach-quality";host.className="supa-coach-quality";anchor.insertAdjacentElement("afterend",host);}const cert=certify();host.innerHTML="<strong>Autotests · autovalidation · autovérification · autocertification</strong><p>"+cert.passed+" contrôles réussis / "+(cert.passed+cert.failed)+" · "+cert.status+"</p><ul>"+cert.checks.map(x=>"<li>"+(x.ok?"✓ ":"✗ ")+escapeHtml(x.name)+"</li>").join("")+"</ul><small>Rapport local : supachess_quality_certificate_v1 · "+escapeHtml(cert.issuedAt)+"</small>";}
 function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
 root.SupaCoachQuality=Object.freeze({validateGameStore,runChecks,certify,render});
 if(root.document){const init=()=>render();if(root.document.readyState==="loading")root.document.addEventListener("DOMContentLoaded",init,{once:true});else init();}
})(typeof globalThis!=="undefined"?globalThis:window);
