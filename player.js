"use strict";
const factories = {};
const dialog = $("player"), canvas = dialog.querySelector("canvas"), c = canvas.getContext("2d");
const W=800, H=480;
const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
const rand = (a,b) => a+(b-a)*Math.random();
const pick = a => a[Math.floor(Math.random()*a.length)];
function box(x,y,w,h,color,r=0){
  c.fillStyle=color;
  if(!r) c.fillRect(x,y,w,h);
  else { c.beginPath(); c.roundRect(x,y,w,h,r); c.fill(); }
}
function disc(x,y,r,color){
  c.fillStyle=color; c.beginPath(); c.arc(x,y,r,0,2*Math.PI); c.fill();
}
function label(text,x,y,size=22,color="#fff"){
  c.fillStyle=color; c.font="700 "+size+"px Outfit, sans-serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(text,x,y);
}
function sky(a,b,h=H){
  const grad=c.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,a);grad.addColorStop(1,b);box(0,0,W,h,grad);
}
function stars(t) {
  for(let i=0;i<85;i++) disc((i*391)%W,(i*137+t*(20+i%7*12))%H,1+i%3/2,"#ffffff88");
}
let audio;
function beep(freq=560,duration=.07){
  if (!prefs.sound || !audio) return;
  const osc=audio.createOscillator(), v=audio.createGain();
  osc.frequency.value=freq; osc.type="triangle";
  v.gain.setValueAtTime(.09,audio.currentTime);
  v.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+duration);
  osc.connect(v).connect(audio.destination);osc.start();osc.stop(audio.currentTime+duration);
}
let current, level, score, previous, frame, duo=false, state="closed";
const keys = new Set();
const held = (...codes) => codes.some(code=>keys.has(code));
const axis = () => Number(held("ArrowRight","KeyD"))-Number(held("ArrowLeft","KeyA"));
function tool(id,name,title){
  $(id).innerHTML = icon(name);$(id).title=title;$(id).setAttribute("aria-label",title);
}
function points(n){
  score=Math.floor(n);
  $("score").textContent="Score "+score;
}
function finish(message="Game over"){
  if (state!=="playing") return;
  beep(160,.28);
  prefs.records ||= {};
  const record=score>(prefs.records[current.id]||0);
  if(record && !duo){
    prefs.records[current.id]=score;
    save();
    $("best").textContent="Best "+score;
  }
  overlay("finished",message,(record&&!duo?"New best · ":"")+"Score "+score,"Play again");
}
function overlay(status,title,detail,button){
  state=status;
  keys.clear();
  level.release?.();
  $("overlay").hidden=false;
  $("overlay").querySelector("h2").textContent=title;
  $("overlay").querySelector("p").textContent=detail;
  $("overlay").querySelector("button").textContent=button;
  tool("pause","play",button);
  cancelAnimationFrame(frame);
}
function pause(){
  if(state==="playing") overlay("paused","Paused",current.name,"Resume");
  else if(state==="paused") run();
  else if(state==="finished") restart();
}
function tick(now){
  const dt=clamp((now-previous)/1000,0,.05);
  previous=now;
  level.update?.(dt);
  c.save();level.draw();c.restore();
  if(state==="playing") frame=requestAnimationFrame(tick);
}
function run(){
  state="playing";
  $("overlay").hidden=true;
  tool("pause","pause","Pause");
  canvas.focus({preventScroll:true});
  previous=performance.now();
  frame=requestAnimationFrame(tick);
}
function restart(){
  cancelAnimationFrame(frame);
  keys.clear();
  points(0);
  $("best").textContent=duo?"":"Best "+(prefs.records?.[current.id]||0);
  $("mode").textContent=duo?"Play CPU":"2 players";
  level=factories[current.id](duo);
  run();
}
function play(g){
  current=g;duo=false;
  $("title").textContent=g.name;
  $("instructions").textContent=g.help;
  $("mode").hidden=!g.duo;
  $("expand").hidden=!document.fullscreenEnabled;
  dialog.showModal();
  if(prefs.sound && window.AudioContext) audio ||= new AudioContext();
  restart();
}
function soundButton(){
  tool("sound",prefs.sound?"sound":"mute",prefs.sound?"Mute":"Enable sound");
}
soundButton();
$("sound").onclick=()=>{
  prefs.sound=!prefs.sound;
  if(prefs.sound && window.AudioContext) audio ||= new AudioContext();
  save();soundButton();beep();canvas.focus();
};
$("mode").onclick=()=>{duo=!duo;restart();};
$("overlay").querySelector("button").onclick=$("pause").onclick=pause;
$("again").onclick=restart;
$("expand").onclick=async()=>{
  try{
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { $("expand").hidden=true; }
};
$("close").onclick=()=>dialog.close();
dialog.onclose=()=>{
  state="closed";cancelAnimationFrame(frame);keys.clear();
  if(document.fullscreenElement===document.documentElement) document.exitFullscreen();
};
document.addEventListener("keydown",e=>{
  if (!dialog.open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.code==="KeyP" && !e.repeat) return pause();
  if (state!=="playing" || !["ArrowUp","ArrowDown","ArrowRight","ArrowLeft","KeyW","KeyA","KeyS","KeyD","Space"].includes(e.code)) return;
  if(e.code==="Space" && e.target.tagName==="BUTTON") return;
  e.preventDefault();
  keys.add(e.code);
  if(!e.repeat) level.key?.(e.code);
});
window.addEventListener("keyup",e=>keys.delete(e.code));
window.addEventListener("blur",()=>{if(state==="playing")pause();});
document.addEventListener("visibilitychange",()=>{if(document.hidden && state==="playing")pause();});
for(const [event,method] of Object.entries({pointerdown:"down",pointermove:"move",pointerup:"up",pointercancel:"up"})){
  canvas.addEventListener(event,e=>{
    if(state!=="playing")return;
    if(method==="down"){canvas.focus();canvas.setPointerCapture(e.pointerId);}
    const r=canvas.getBoundingClientRect();
    level[method]?.((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height,e.pointerId,e.buttons);
  });
}
