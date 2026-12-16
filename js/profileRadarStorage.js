(function (global) {
  "use strict";
  const KEY = "supachess_player_radar_v1";
  const AXES = ["safety", "tactics", "structure", "initiative", "endgame"];
  const LABELS = ["Sécurité", "Tactique", "Structure", "Initiative", "Finales"];
  const defaults = () => ({ gamesAnalyzed: 0, radar: { safety: 60, tactics: 60, structure: 60, initiative: 60, endgame: 60 }, unlockedBadges: [], history: [] });
  function valid(p) { return p && Number.isInteger(p.gamesAnalyzed) && p.gamesAnalyzed >= 0 && p.radar && AXES.every(k => Number.isFinite(p.radar[k]) && p.radar[k] >= 0 && p.radar[k] <= 100) && Array.isArray(p.unlockedBadges) && Array.isArray(p.history); }
  class PlayerProfileTracker {
    constructor() { let saved = null; try { saved = JSON.parse(global.localStorage.getItem(KEY) || "null"); } catch (_) {} this.profile = valid(saved) ? saved : defaults(); }
    updateAfterGame(metrics) {
      if (!metrics || typeof metrics !== "object") return this.profile;
      const alpha = .25; this.profile.gamesAnalyzed++;
      AXES.forEach(axis => { const n = Number(metrics[axis]); if (Number.isFinite(n)) this.profile.radar[axis] = Math.max(0, Math.min(100, Math.round(this.profile.radar[axis] * (1-alpha) + n * alpha))); });
      this.checkMilestones();
      this.profile.history.push({ date: Date.now(), ...this.profile.radar }); this.profile.history = this.profile.history.slice(-50);
      this.save(); this.render(); return this.profile;
    }
    checkMilestones() {
      const r=this.profile.radar, rules=[["iron_shield","Bouclier d’acier",r.safety>=85],["tactical_vision","Œil de lynx",r.tactics>=85],["pawn_architect","Architecte de structure",r.structure>=85],["initiative_master","Maître de l’initiative",r.initiative>=85],["endgame_master","Maître des finales",r.endgame>=85]];
      rules.forEach(([id,label,ok])=>{if(ok&&!this.profile.unlockedBadges.some(b=>b.id===id))this.profile.unlockedBadges.push({id,label,date:Date.now()});});
    }
    render() {
      const box=global.document?.getElementById("supa-skill-radar-box"); if(!box)return;
      const r=this.profile.radar, cx=120, cy=112, radius=78;
      const point=(i,value)=>{const a=-Math.PI/2+i*2*Math.PI/5,rr=radius*value/100;return [cx+Math.cos(a)*rr,cy+Math.sin(a)*rr];};
      const polygon=AXES.map((a,i)=>point(i,r[a]).join(",")).join(" ");
      const rings=[25,50,75,100].map(v=>'<polygon points="'+AXES.map((a,i)=>point(i,v).join(",")).join(" ")+'" fill="none" stroke="#2563eb" stroke-opacity=".55"/>').join("");
      const labels=LABELS.map((l,i)=>{const [x,y]=point(i,118);return '<text x="'+x+'" y="'+y+'" fill="#c4e7ff" font-size="9" text-anchor="middle">'+l+'</text>';}).join("");
      box.innerHTML='<div class="supa-radar-visual"><svg viewBox="0 0 240 230" role="img" aria-label="Radar de compétences sur cinq axes">'+rings+'<polygon points="'+polygon+'" fill="url(#radarFill)" stroke="#67e8f9" stroke-width="2"/><defs><linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#06b6d4" stop-opacity=".58"/><stop offset="1" stop-color="#a21caf" stop-opacity=".48"/></linearGradient></defs>'+labels+'</svg><div class="supa-radar-values">'+AXES.map((a,i)=>'<span>'+LABELS[i]+' : <strong>'+r[a]+'/100</strong></span>').join("")+'</div></div><p>'+this.profile.gamesAnalyzed+' partie(s) analysée(s). Indicateurs pédagogiques estimatifs, pas une mesure Elo.</p>';
      const badges=global.document.getElementById("supa-unlocked-badges");
      if(badges)badges.innerHTML=this.profile.unlockedBadges.map(b=>'<span class="supa-radar-badge">'+String(b.label).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))+'</span>').join("")||'<span>Aucun badge débloqué pour le moment.</span>';
    }
    exportProfileJson() {
      const blob=new Blob([JSON.stringify(this.profile,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=global.document.createElement("a");
      a.href=url;a.download="supachess-profil-"+new Date().toISOString().slice(0,10)+".json";a.click();URL.revokeObjectURL(url);
    }
    importProfileJson(file) {
      return file.text().then(text=>{const parsed=JSON.parse(text);if(!valid(parsed))throw new Error("Fichier de profil SupaChess invalide.");this.profile=parsed;this.save();this.render();return this.profile;});
    }
    save(){try{global.localStorage.setItem(KEY,JSON.stringify(this.profile));}catch(_){}}
  }
  const tracker=new PlayerProfileTracker();
  global.SupaChessUpgrade=global.SupaChessUpgrade||{};
  global.SupaChessUpgrade.PlayerProfileTracker=PlayerProfileTracker;
  global.SupaChessPlayerProfile=tracker;
  global.addEventListener("supachess:game-over",()=> {
    const games=(()=>{try{return JSON.parse(global.localStorage.getItem("supachess_games")||"[]");}catch(_){return [];}})();
    const g=games[games.length-1]; if(!g||g.profileRadarProcessed||g.manualMode||g.selfPlayMode||(g.engineName&&!/Stockfish/i.test(g.engineName))||g.abandoned||g.stopped||g.termination||g.result==="*")return;
    const grades=Array.isArray(g.moveGrades)?g.moveGrades:[];
    const side=g.userColor||"w", mine=grades.filter(x=>x.color===side), total=Math.max(1,mine.length);
    const good=mine.filter(x=>["brilliant","best","very-good","good"].includes(x.category)).length;
    const errors=mine.filter(x=>["inaccuracy","error","blunder"].includes(x.category)).length;
    const accuracy=Number(side==="w"?g.accuracyW:g.accuracyB);
    const acc=Number.isFinite(accuracy)?accuracy:60;
    const metrics={safety:Math.max(5,100-errors/total*100),tactics:Math.max(5,Math.min(100,good/total*100)),structure:Math.max(5,Math.min(100,acc*.75+25)),initiative:Math.max(5,Math.min(100,good/total*85+15)),endgame:Math.max(5,Math.min(100,acc))};
    tracker.updateAfterGame(metrics);g.profileRadarProcessed=true;try{global.localStorage.setItem("supachess_games",JSON.stringify(games));}catch(_){}
  });
  global.document?.addEventListener("DOMContentLoaded",()=>{
    tracker.render();
    global.document.getElementById("btn-export-profile")?.addEventListener("click",()=>tracker.exportProfileJson());
    global.document.getElementById("input-import-profile")?.addEventListener("change",async e=>{
      const file=e.target.files&&e.target.files[0]; if(!file)return;
      const status=global.document.getElementById("supa-profile-status");
      try{await tracker.importProfileJson(file);if(status)status.textContent="Profil importé et vérifié localement.";}catch(err){if(status)status.textContent=err.message||"Fichier de profil invalide.";}finally{e.target.value="";}
    });
  },{once:true});
})(window);
