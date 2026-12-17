/* sounds.js — effets sonores courts de SupaChess.
   Le contexte audio n'est créé qu'au premier geste de l'utilisateur
   (pointerdown / click / keydown / touchstart) : aucun son ne tente de démarrer
   avant une interaction réelle, conformément aux politiques navigateur. */
(function(root){
  "use strict";
  var STORAGE_KEY="supachess-sounds-enabled-v1";
  var GESTURE_EVENTS=["pointerdown","click","keydown","touchstart"];
  var context=null;
  var unlocked=false;
  var patterns={
    move:[520],
    capture:[420,620],
    check:[740,590],
    correct:[660,880],
    incorrect:[250,190],
    blunder:[330,240,170],
    complete:[523,659,784]
  };
  function isEnabled(){try{return root.localStorage.getItem(STORAGE_KEY)==="true";}catch(_error){return false;}}
  function setEnabled(value){try{root.localStorage.setItem(STORAGE_KEY,value?"true":"false");}catch(_error){}return isEnabled();}
  function isUnlocked(){return unlocked;}
  function unlock(){
    if(unlocked)return true;
    var AudioContextCtor=root.AudioContext||root.webkitAudioContext;
    if(typeof AudioContextCtor!=="function")return false;
    try{
      if(!context)context=new AudioContextCtor();
      if(context.state==="suspended"&&typeof context.resume==="function")context.resume().catch(function(){});
      unlocked=true;
      return true;
    }catch(_error){return false;}
  }
  function installGestureUnlock(){
    if(!root||typeof root.addEventListener!=="function")return false;
    GESTURE_EVENTS.forEach(function(type){
      try{root.addEventListener(type,function(){unlock();},{once:true,passive:true});}catch(_error){}
    });
    return true;
  }
  function play(kind){
    if(!isEnabled())return false;
    if(!context)return false;
    var notes=patterns[kind];if(!notes)return false;
    try{
      if(context.state==="suspended"&&typeof context.resume==="function")context.resume().catch(function(){});
      var start=context.currentTime;
      notes.forEach(function(frequency,index){
        var oscillator=context.createOscillator(),gain=context.createGain(),when=start+index*0.11;
        oscillator.type="triangle";
        oscillator.frequency.setValueAtTime(frequency,when);
        gain.gain.setValueAtTime(0.0001,when);
        gain.gain.exponentialRampToValueAtTime(0.055,when+0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001,when+0.095);
        oscillator.connect(gain);gain.connect(context.destination);oscillator.start(when);oscillator.stop(when+0.1);
      });
      return true;
    }catch(_error){return false;}
  }
  function renderSoundButton(){
    if(!root||!root.document||typeof root.document.getElementById!=="function")return;
    var button=root.document.getElementById("btn-sounds");
    if(!button)return;
    var enabled=isEnabled();
    button.textContent="Son : "+(enabled?"ON":"OFF");
    button.setAttribute("aria-pressed",String(enabled));
    button.setAttribute("aria-label",enabled?"Couper les effets sonores":"Activer les effets sonores");
  }
  function initUi(){
    if(!root||!root.document)return;
    var button=root.document.getElementById("btn-sounds");
    if(button){
      button.addEventListener("click",function(){
        setEnabled(!isEnabled());
        unlock();
        renderSoundButton();
      });
    }
    renderSoundButton();
  }
  installGestureUnlock();
  initUi();
  root.SupaChessAudio={
    isEnabled:isEnabled,
    setEnabled:setEnabled,
    isUnlocked:isUnlocked,
    unlock:unlock,
    installGestureUnlock:installGestureUnlock,
    play:play,
    renderSoundButton:renderSoundButton
  };
})(typeof window!=="undefined"?window:globalThis);
