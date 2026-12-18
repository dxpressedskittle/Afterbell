"use strict";
const $ = id => document.getElementById(id);
const icons = {
  star:"M12 2 15 8.5 22 9.5 17 14.5 18 22 12 18.4 6 22 7 14.5 2 9.5 9 8.5Z",
  heart:"M12 21 3.7 13C-2 6.5 6.7-.4 12 6 17.3-.4 26 6.5 20.3 13Z",
  pad:"M8 5h8q4 0 5 6l1 6q0 4-4 2l-3-3H9l-3 3q-4 2-4-2l1-6q1-6 5-6ZM6 11h4m-2-2v4m7-1h.1M18 10h.1",
  search:"M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z",
  dice:"M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM7.5 7.5h.3m8.4 0h.3M12 12h.3m-4.8 4.5h.3m8.4 0h.3",
  right:"m9 5 7 7-7 7",left:"m15 5-7 7 7 7",play:"M5 3v18l15-9Z",
  pause:"M6 4h4v16H6zm9 0h4v16h-4z",restart:"M3 4v6h6M3 10a9 9 0 1 1 2 8",
  expand:"M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",close:"M5 5l14 14M5 19 19 5",
  sound:"M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14",mute:"M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6"
};
function icon(name) {
  const solid = ["star","play","pause"].includes(name);
  return `<svg aria-hidden="true" class="ico-${name}" viewBox="0 0 24 24" stroke="currentColor" fill="${solid?"currentColor":"none"}" stroke-width="${name==="dice"?2.4:1.9}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
}
document.querySelectorAll("[data-icon]").forEach(el => el.outerHTML = icon(el.dataset.icon));

const games = [
  ...guestGames,
  {id:"snake", name:"Jungle Snake", type:"Arcade", tile:0, help:"Swipe or use the arrow keys to eat apples. Avoid the edges and your tail."},
  {id:"space", name:"Star Strike", type:"Action", tile:1, help:"Drag or steer with arrows to dodge meteors. Your ship fires automatically.", tagline:"Blast your way through an asteroid field."},
  {id:"cubes", name:"Cube Crush", type:"Puzzle", tile:2, help:"Tap groups of matching cubes. Bigger groups earn more points in 25 moves."},
  {id:"moon", name:"Moon Hop", type:"Arcade", tile:3, help:"Hold left or right, or touch either side to steer. Bounce up through the clouds."},
  {id:"bricks", name:"Prism Break", type:"Arcade", tile:4, help:"Move the paddle with your mouse, touch or arrows. Clear every brick."},
  {id:"pairs", name:"Star Pairs", type:"Puzzle", tile:5, help:"Flip two cards at a time. Match all eight pairs with as few misses as possible."},
  {id:"hoops", name:"Sunset Hoops", type:"Sports", tile:6, help:"Tap or press Space to shoot as the moving guide passes through the hoop. You get ten shots.",tagline:"Time your shot and sink ten baskets at sunset."},
  {id:"duel", name:"Pulse Duel", type:"Sports", tile:7, help:"Move with W/S or drag your paddle. Player 2 uses ↑/↓ or the right side. First to 7 wins.",duo:true},
  {id:"bee", name:"Honey Rush", type:"Action", tile:8, help:"Drag or use arrows to gather flowers. Dodge the wasps and beat the 45-second clock."},
  {id:"drift", name:"Neon Drift", type:"Action", help:"Use ← and → or touch either half to switch lanes. Dodge the traffic.",tagline:"Dodge traffic and race into the neon sunset."}
];
const features = ["drift","space-huggers","pool","emojiSurvivors"].map(id => games.find(g=>g.id===id));
let featured = 0, category = "All", favoritesOnly = false;
let prefs = {};
try { prefs = JSON.parse(localStorage.getItem("afterbell-v1")) || {}; } catch {}
function save() {
  try {
    localStorage.setItem("afterbell-v1",JSON.stringify(prefs));
    $("storage").textContent = "Scores and favorites saved on this device";
  } catch { $("storage").textContent = "Scores and favorites last for this session"; }
}
save();
const favorites = new Set(prefs.favorites);
function favoriteButton(btn,g) {
  const selected = favorites.has(g.id);
  btn.setAttribute("aria-pressed",selected);
  btn.title = (selected?"Remove from favorites":"Add to favorites")+" · "+g.name;
  btn.setAttribute("aria-label",btn.title);
  btn.onclick = () => {
    if (selected) favorites.delete(g.id);
    else favorites.add(g.id);
    prefs.favorites = [...favorites];
    save();
    banner();
    if (favoritesOnly) render();
    else favoriteButton($("fav-"+g.id),g);
  };
}
function art(g) {
  const tile = document.createElement("span");
  tile.className = "tile";
  if (g.cover !== undefined) {
    tile.classList.add("guest");
    if (g.cover<48) {
      tile.style.backgroundImage = "url(assets/arcade-"+(1+Math.floor(g.cover/12))+".webp)";
      tile.style.setProperty("--x",g.cover%4*100/3+"%");
      tile.style.setProperty("--y",Math.floor(g.cover%12/4)*50+"%");
    } else tile.classList.add(g.id);
  } else if (g.tile !== undefined) {
    tile.style.setProperty("--x",g.tile%3*50+"%");
    tile.style.setProperty("--y",Math.floor(g.tile/3)*50+"%");
  }
  return tile;
}
function banner(){
  const g = features[featured];
  $("banner").className = g.id;
  $("banner").replaceChildren(...(g.id==="drift"?[]:[art(g)]));
  $("headline").textContent = g.name;
  $("teaser").textContent = g.tagline || ({
    "space-huggers":"Blast through alien outposts in a destructible world.",
    pool:"Line up a bank shot and clear the table.",
    emojiSurvivors:"Build your arsenal and survive the horde."
  })[g.id];
  $("play").onclick = () => play(g);
  favoriteButton($("favorite"),g);
  [...$("dots").children].forEach((btn,i)=>btn.setAttribute("aria-pressed",i===featured));
}
function feature(i) {
  featured = (i+features.length)%features.length;
  banner();
}
features.forEach((g,i)=>{
  const btn = document.createElement("button");
  btn.setAttribute("aria-label","Feature "+g.name);
  btn.onclick = () => feature(i);
  $("dots").append(btn);
});
$("prev").onclick = () => feature(featured-1);
$("next").onclick = () => feature(featured+1);

for (const label of ["All","Action","Arcade","Racing","Sports","Puzzle","Strategy","2 Player","Originals"]) {
  const btn = document.createElement("button");
  btn.textContent = label;
  btn.onclick = () => { category=label; render(); };
  $("filters").append(btn);
}
function render(){
  const query = $("search").value.toLowerCase().trim();
  document.querySelector(".hero").hidden = favoritesOnly || !!query;
  $("heading").textContent = query?"Search results":favoritesOnly?"Favorites":"Game library";
  $("saved").setAttribute("aria-pressed", favoritesOnly);
  $("browse").setAttribute("aria-pressed", !favoritesOnly);
  for(const btn of $("filters").children) btn.setAttribute("aria-pressed", btn.textContent===category);
  const visible = games.filter(g=>(!favoritesOnly || favorites.has(g.id)) &&
    (category==="All" || g.type===category || category==="2 Player" && g.duo || category==="Originals" && !g.src) &&
    (g.name+" "+g.type+" "+(g.author||"")).toLowerCase().includes(query));
  $("heading").dataset.count = visible.length;
  $("empty").hidden = !!visible.length;
  $("empty").querySelector("h3").textContent = favoritesOnly && !favorites.size?
    "Tap the heart on a game to save it here.":"No games match your search or filters.";
  $("library").replaceChildren(...visible.map(g=>{
    const card = document.createElement("article");
    card.innerHTML = `<button class="launch"><span class="cover ${g.id}"></span>
      <span class="name">${g.name}</span><span class="detail">${g.type}${g.duo?" · 1–2 players":""}</span></button>
      <button class="save" id="fav-${g.id}">${icon("heart")}</button>`;
    card.querySelector(".cover").append(art(g));
    card.querySelector(".launch").onclick = () => play(g);
    favoriteButton(card.querySelector(".save"),g);
    return card;
  }));
}
function library(saved){
  favoritesOnly = saved;
  category = "All";
  $("search").value = "";
  render();
}
$("browse").onclick = $("reset").onclick = () => library(false);
$("saved").onclick = () => library(true);
$("search").oninput = render;
$("random").onclick = () => play(games[Math.floor(Math.random()*games.length)]);
document.addEventListener("keydown", e=>{
  if (e.key==="/" && !$("player").open && document.activeElement!==$("search")) {
    e.preventDefault(); $("search").focus();
  }
});
banner();
render();
if("serviceWorker" in navigator && window.isSecureContext && location.protocol!=="file:"){
  navigator.serviceWorker.register("./sw.js").catch(()=>console.warn("Offline cache unavailable"));
}
