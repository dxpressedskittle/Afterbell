"use strict";
factories.duel = duo => {
  let a=240,b=240,x=400,y=240,dx=0,dy=0,cpu=0,delay=.85;
  const touches = new Map();
  const limit = p=>clamp(p,55,425);
  function steer(px,py,id){
    if(touches.get(id)==="left")a=limit(py);
    if(touches.get(id)==="right")b=limit(py);
  }
  function serve(d){
    dx=d*345;dy=pick([1,-1])*rand(115,240);delay=.7;x=400;y=240;
  }
  serve(-1);
  return {
    down(px,py,id){touches.set(id,duo && px>=400?"right":"left");steer(px,py,id);},
    move(px,py,id,buttons){if(!duo && !buttons)a=limit(py);else steer(px,py,id);},
    up(px,py,id){touches.delete(id);},release(){touches.clear();},
    update(dt){
      a=limit(a+(held("KeyS")-held("KeyW"))*dt*475);
      const keys=held("ArrowDown")-held("ArrowUp");
      if(duo)b=limit(b+keys*dt*475);
      else{
        a=limit(a+keys*dt*475);
        const aim=dx>0?y:240;
        b=limit(b+clamp(aim-b,-dt*265,dt*265));
      }
      if((delay-=dt)>0)return;
      const old=x;
      x+=dx*dt;y+=dy*dt;
      if(y<11 || y>469){y=clamp(y,11,469);dy=-dy;}
      const left=dx<0, plane=left?48:752,offset=y-(left?a:b);
      if((left?old>=plane && x<plane:old<=plane && x>plane) && Math.abs(offset)<62){
        x=plane;dx=-Math.sign(dx)*Math.min(770,Math.abs(dx)+24);dy=offset*7;beep(430);
      }
      if(x< -10 || x>810){
        if(x<0)cpu++;else points(score+1);
        if(Math.max(score,cpu)>=7)return finish(score===7?(duo?"Player 1 wins":"You win!"):(duo?"Player 2 wins":"CPU wins"));
        serve(x<0?-1:1);
      }
    },
    draw(){
      sky("#0a0e25","#211536");
      for(let i=0;i<25;i++)box(398,i*20,4,10,"#ffffff3b");
      label(score,310,58,47,"#37d9ff");label(cpu,490,58,47,"#ff46af");
      label(duo?"P1":"YOU",310,105,16);label(duo?"P2":"CPU",490,105,16);
      c.shadowBlur=18;c.shadowColor="#00bfff";box(23,a-54,14,108,"#52e5ff",7);
      c.shadowColor="#f12d8e";box(763,b-54,14,108,"#ff4ea7",7);
      c.shadowColor="white";disc(x,y,11,"#fff");
    }
  };
};

factories.hoops = () => {
  let basket=625,phase=0,shots=10,goal=0,flight=0,result="";
  const aim=()=>565+170*Math.sin(phase);
  const ballY=t=>373-146*t-690*t*(1-t);
  function shoot(){
    if(flight || !shots)return;
    goal=aim();flight=.001;shots--;result="";beep(390);
  }
  return {
    key(k){if(k==="Space")shoot();},down:shoot,
    update(dt){
      phase+=dt*(1.55+(10-shots)*.13);
      if(!flight)return;
      flight+=dt*1.35;
      if(flight>=1 && !result){
        result=Math.abs(goal-basket)<38?"Swish!":"Miss";
        if(result==="Swish!"){points(score+1);beep(870);}else beep(160);
      }
      if(flight>1.34){
        if(shots===0)return finish(score+" of 10 baskets");
        flight=0;basket=rand(470,680);
      }
    },
    draw(){
      sky("#df5b84","#ffd770",380);disc(258,213,80,"#ffebae");
      for(let i=0;i<32;i++){
        const h=30+i*71%134;
        box(25*i,390-h,25,h,"#5e3458");
        for(let j=12;j<h;j+=17)box(i*25+6,390-h+j,6,6,"#ffaa5a");
      }
      box(0,385,800,95,"#ac4d44");box(0,402,800,5,"#ffc79d");
      box(basket+58,145,13,262,"#352640");box(basket+51,115,15,127,"#ffecdd");
      for(let i=0;i<7;i++)box(basket-39+i*13,230,3,54,"#fff9cf");
      for(let i=0;i<3;i++)box(basket-39,243+i*19,81,3,"#fff9cf");
      if(!flight){
        for(let i=1;i<=24;i++){
          const f=i/24;
          disc(106+(aim()-106)*f,ballY(f),4,"#fff9dccc");
        }
      }
      const x=106+(goal-106)*flight,y=ballY(flight);
      disc(x,y,23,"#42243a");disc(x,y,20,"#ff7a26");
      box(x-21,y-2,42,4,"#572f39");box(x-2,y-21,4,42,"#572f39");
      box(basket-53,223,110,9,"#d93424",3);
      label(shots+" shots left",125,38,24);
      label(result,400,445,27,"#fff7b7");
    }
  };
};
