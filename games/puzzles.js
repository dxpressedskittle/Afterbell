"use strict";
factories.cubes = () => {
  const colors=["#ff6453","#ffb729","#22d2aa","#957aff","#30a1ff"];
  const cells=Array.from({length:80},()=>pick(colors));
  let turns=25, message="", time=0;
  function group(start){
    const found=new Set([start]);
    for(const i of found){
      for(const n of [i+10,i-10,i%10!==9?i+1:-1,i%10?i-1:-1])
        if(cells[n]===cells[start]) found.add(n);
    }
    return found;
  }
  function playable(){
    if(!cells.some((_,i)=>group(i).size>=2))cells[1]=cells[0];
  }
  playable();
  return {
    down(x,y){
      const col=Math.floor((x-140)/52),row=Math.floor((y-48)/52);
      if(col<0 || col>=10 || row<0 || row>=8)return;
      const cluster=group(row*10+col);
      time=.8;
      if(cluster.size===1){message="Find a group";return;}
      const earned=cluster.size**2;
      points(score+earned);
      message="+"+earned;
      beep(350+cluster.size*42);
      for(let i=0;i<10;i++){
        const keep=[];
        for(let j=7;j>=0;j--) if(!cluster.has(j*10+i))keep.push(cells[j*10+i]);
        for(let j=7;j>=0;j--) cells[j*10+i]=keep[7-j]||pick(colors);
      }
      playable();
      if(--turns===0)finish("Board complete");
    },
    update(dt){time-=dt;},
    draw(){
      sky("#361532","#130e25");
      label(turns+" moves left",400,25);
      if(time>0)label(message,70,240,17,"#ffd655");
      cells.forEach((color,i)=>{
        const x=142+i%10*52, y=50+Math.floor(i/10)*52;
        box(x,y,48,48,color,9);
        box(x+4,y+3,40,6,"#ffffff65",3);
        box(x,y+38,48,10,"#22032850",5);
      });
    }
  };
};

factories.pairs = () => {
  const faces=["★","◆","♥","✿","☀","▲","♣","●"];
  const colors=["#ffca39","#7bdfff","#ff719e","#aaa2ff","#ff8b41","#67f2cc","#99f155","#fb98ff"];
  const deck=Array.from({length:16},(_,i)=>i%8);
  for(let i=15;i>0;i--){
    const j=Math.floor(rand(0,i+1));
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  const matched=new Set();
  let flipped=[], wait=0, misses=0;
  return {
    down(x,y){
      const col=Math.floor((x-176)/112), row=Math.floor((y-32)/110);
      if(col<0||col>=4||row<0||row>=4||wait>0)return;
      const i=col+4*row;
      if(matched.has(i)||flipped.includes(i))return;
      flipped.push(i);
      beep(430);
      if(flipped.length===2){
        if(deck[flipped[0]]===deck[flipped[1]]){
          flipped.forEach(n=>matched.add(n));
          flipped=[];
          beep(830);
          points(Math.max(0,matched.size*50-Math.min(300,misses*10)));
          if(matched.size===16)finish("All pairs found!");
        }else{wait=.82;misses++;}
      }
    },
    update(dt){
      if(wait>0 && (wait-=dt)<=0)flipped=[];
    },
    draw(){
      sky("#301450","#15112b");
      label("Misses "+misses,400,20,18);
      deck.forEach((face,i)=>{
        const x=182+i%4*112,y=38+Math.floor(i/4)*110;
        const open=matched.has(i)||flipped.includes(i);
        box(x,y,100,98,open?colors[face]:"#9166eb",14);
        box(x+4,y+4,92,90,open?"#241641":"#6334b5",10);
        if(open)label(faces[face],x+50,y+50,54,colors[face]);
        else label("?",x+50,y+50,40,"#d6acff");
      });
    }
  };
};
