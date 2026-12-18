(() => {
  const panel = document.getElementById("atelier");
  if (!panel) return;
  const key = "supachess_atelier_v1";
  const controls = [...panel.querySelectorAll("select,input")];
  const defaults = controls.map(el=>el.value);
  const root = document.documentElement;
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  controls.forEach(el=>{
    if (el.id in stored) {
      const fallback = el.value;
      el.value = stored[el.id];
      if (!el.value) el.value = fallback;
    }
  });
  const options = {};
  function apply(save) {
    for (const el of controls) options[el.id] = el.value;
    root.dataset.material = options.material;
    root.style.setProperty("--mark-size",options.marks+"%");
    if (save) {
      try { localStorage.setItem(key,JSON.stringify(options)); } catch {}
    }
  }
  apply(false);
  panel.addEventListener("input",()=>apply(true));
  document.getElementById("appearance-reset")?.addEventListener("click",()=>{
    controls.forEach((el,i)=>el.value=defaults[i]);
    apply(true);
  });
  window.SupaCapture = (square,preview=false) => {
    if (!/^[a-h][1-8]$/.test(square) || (!preview && options.capture==="off")) return;
    const cell = document.querySelector('#board [data-square="'+square+'"]');
    if (!cell) return;
    const fx = document.createElement("i");
    fx.className = "capture-fx " + (options.capture==="ring" ? "ring" : "bolt");
    fx.setAttribute("aria-hidden","true");
    fx.style.opacity = Number(options.strength)/100;
    const duration = Number(options.duration);
    cell.append(fx);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches && fx.animate) {
      fx.animate([{transform:"scale(.6)"},{transform:"scale(1)",offset:.35},{transform:"scale(1.2)",opacity:0}],{duration,fill:"forwards"});
    } else fx.className="capture-fx ring";
    setTimeout(()=>fx.remove(),duration+30);
  };
  document.getElementById("test-capture").onclick=()=>window.SupaCapture("e4",true);
})();
