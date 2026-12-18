"use strict";
factories.snake = () => {
  const body=[[12,7],[11,7],[10,7],[9,7]], queue=[];
  let dx=1,dy=0,t=0,food=[17,7],swipe,started=false;
  function steer(x,y){
    const [a,b]=queue.at(-1)||[dx,dy];
    if(x===-a && y===-b)return;
    started=true;
    if(queue.length<2 && (x!==a || y!==b))queue.push([x,y]);
  }
  return {
    key(k){
      if(["ArrowUp","KeyW"].includes(k))steer(0,-1);
      if(["ArrowDown","KeyS"].includes(k))steer(0,1);
      if(["ArrowRight","KeyD"].includes(k))steer(1,0);
      if(["ArrowLeft","KeyA"].includes(k))steer(-1,0);
    },
    down(x,y){swipe=[x,y];},
    move(x,y){
      if(!swipe)return;
      const a=x-swipe[0],b=y-swipe[1];
      if(Math.max(Math.abs(a),Math.abs(b))<24)return;
      if(Math.abs(a)>Math.abs(b))steer(Math.sign(a),0);
      else steer(0,Math.sign(b));
      swipe=[x,y];
    },
    up(){swipe=null;},release(){swipe=null;},
    update(dt){
      const interval=Math.max(.073,.18-score*.003);
      if(!started || (t+=dt)<interval)return;
      t-=interval;
      [dx,dy]=queue.shift()||[dx,dy];
      const x=body[0][0]+dx,y=body[0][1]+dy;
      const eat=x===food[0] && y===food[1];
      if(!eat)body.pop();
      if(x<0||x>24||y<0||y>14||body.some(([a,b])=>a===x && b===y))return finish();
      body.unshift([x,y]);
      if(eat){
        points(score+1);beep(700);
        if(body.length===375)return finish("Jungle conquered!");
        do {food=[Math.floor(rand(0,25)),Math.floor(rand(0,15))];}
        while(body.some(([a,b])=>a===food[0] && b===food[1]));
      }
    },
    draw(){
      for(let i=0;i<375;i++)box(i%25*32,Math.floor(i/25)*32,32,32,i%2?"#12362d":"#133e32");
      const fx=food[0]*32+16,fy=food[1]*32+17;
      disc(fx,fy,13,"#ff4053");disc(fx-5,fy-5,3,"#ffc1bf");box(fx,fy-16,10,5,"#9edd47",3);
      body.forEach(([a,b],i)=>box(32*a+1,32*b+1,30,30,i===0?"#ceff5c":i%2?"#7fdf39":"#85f142",8));
      for(const side of [-1,1])disc(body[0][0]*32+16+dx*6+dy*6*side,body[0][1]*32+16+dy*6+dx*6*side,3.5,"#0b1625");
      if(!started)label("Swipe or use arrow keys to start",400,345,23,"#d1ffac");
    }
  };
};

factories.space = () => {
  let time=0,fire=0,spawn=0,x=400,y=415,lives=3,shield=0,target;
  const rocks=[],bullets=[];
  function aim(a,b){target=[clamp(a,25,775),clamp(b,80,444)];}
  return {
    down:aim, move(a,b,id,buttons){if(buttons)aim(a,b);},
    key(){target=null;},
    update(dt){
      time+=dt;shield-=dt;
      if(target){
        x+=clamp(target[0]-x,-dt*690,dt*690);
        y+=clamp(target[1]-y,-dt*690,dt*690);
      } else {
        x=clamp(x+axis()*dt*440,25,775);
        y=clamp(y+(held("ArrowDown","KeyS")-held("ArrowUp","KeyW"))*dt*360,80,444);
      }
      if((fire-=dt)<=0){bullets.push({x,y:y-26});fire=.18;}
      if((spawn-=dt)<=0){
        rocks.push({x:rand(28,772),y:-24,r:rand(16,28),v:rand(105,175)+Math.min(time*3,230)});
        spawn=Math.max(.19,.65-time*.009);
      }
      for(let i=bullets.length-1;i>=0;i--)if((bullets[i].y-=dt*670)<-14)bullets.splice(i,1);
      for(let i=rocks.length-1;i>=0;i--){
        const r=rocks[i];r.y+=dt*r.v;
        const hit=bullets.findIndex(b=>Math.hypot(b.x-r.x,b.y-r.y)<r.r+6);
        if(hit!==-1){
          bullets.splice(hit,1);rocks.splice(i,1);points(score+10);beep(240);continue;
        }
        if(Math.hypot(r.x-x,r.y-y)<r.r+17){
          rocks.splice(i,1);
          if(shield<=0){shield=1.4;beep(125);if(!--lives)return finish();}
        }else if(r.y>510)rocks.splice(i,1);
      }
    },
    draw(){
      sky("#0c0b2c","#491369");stars(time);
      for(const r of rocks){
        disc(r.x,r.y,r.r,"#b28ac0");disc(r.x+1,r.y+4,r.r-2,"#64437e");
        disc(r.x-r.r/3,r.y-3,r.r*.32,"#442c60");disc(r.x+6,r.y+9,4,"#442c60");
      }
      for(const b of bullets)box(b.x-3,b.y,6,17,"#5ffffc",3);
      if(shield<=0 || Math.floor(time*10)%2){
        box(x-6,y+11,12,17+6*Math.sin(time*40),"#ffac39",5);
        c.beginPath();c.moveTo(x,y-32);c.lineTo(x-27,y+22);c.lineTo(x,y+12);c.lineTo(x+27,y+22);c.fillStyle="#fff5e8";c.fill();
        box(x-6,y-10,12,21,"#14a3f2",6);box(x-24,y+10,8,13,"#ff3153");box(x+16,y+10,8,13,"#ff3153");
      }
      label("♥ ".repeat(lives),70,30,27,"#ff689d");
    }
  };
};

factories.moon = () => {
  let x=400,y=389,v=-560,dir=0,height=0;
  const pads=[{x:400,y:405}];
  function extend(){
    while(pads.at(-1).y>0){
      const last=pads.at(-1);
      pads.push({x:clamp(last.x+rand(-172,172),65,735), y:last.y-rand(82,112)});
    }
  }
  extend();
  return {
    down(a){dir=a<400?-1:1;},
    move(a,b,id,buttons){if(buttons)dir=a<400?-1:1;},
    up(){dir=0;},release(){dir=0;},
    update(dt){
      x=clamp(x+dt*356*(dir||axis()),17,783);
      const old=y;
      v+=1050*dt;y+=v*dt;
      for(const p of pads){
        if(v>0 && old+16<=p.y && y+16>=p.y && Math.abs(x-p.x)<72){
          v=-560;y=p.y-16;beep(520);break;
        }
      }
      if(y<173){
        const rise=173-y;
        height+=rise;y=173;points(height/10);
        pads.forEach(p=>p.y+=rise);
        while(pads[0].y>510)pads.shift();
        extend();
      }
      if(y>505)finish("Lost in space");
    },
    draw(){
      sky("#071343","#3943a3");stars(height/280);
      disc(657,88,52,"#fff8c6");disc(637,70,48,"#111c56");
      for(const p of pads){
        box(p.x-57,p.y,114,19,"#342f89",8);box(p.x-61,p.y,122,8,"#5cffee",5);
      }
      disc(x,y,17,"#fff");disc(x-6,y-3,3,"#152137");disc(x+6,y-3,3,"#152137");
      box(x-10,y+5,5,3,"#ffa3bb");box(x+5,y+5,5,3,"#ffa3bb");
    }
  };
};

factories.bricks = () => {
  const blocks=Array.from({length:50},(_,i)=>({x:22+76*(i%10),y:40+30*Math.floor(i/10),row:Math.floor(i/10)}));
  let x=400,y=380,vx=185,vy=-310,p=400,lives=3;
  function move(a){p=clamp(a,65,735);}
  return {
    move,down:move,
    update(dt){
      move(p+axis()*540*dt);
      const old=y;
      x+=vx*dt;y+=vy*dt;
      if(x<9||x>791){x=clamp(x,9,791);vx=-vx;}
      if(y<9){y=9;vy=Math.abs(vy);}
      if(old<=432 && y>=432 && Math.abs(x-p)<72){
        vx=(x-p)*5;vy=-Math.sqrt(430**2-vx**2);y=431;beep(260);
      }
      for(const [i,b] of blocks.entries()){
        if(x>b.x-8 && x<b.x+78 && y>b.y-8 && y<b.y+32){
          if(old<=b.y-8 || old>=b.y+32)vy=-vy; else vx=-vx;
          blocks.splice(i,1);points(score+10);beep(800-b.row*85);
          if(!blocks.length)finish("All clear!");
          break;
        }
      }
      if(y>494){
        if(!--lives)return finish();
        x=p;y=388;vy=-310;vx=pick([-170,170]);beep(130);
      }
    },
    draw(){
      sky("#101332","#130c24");
      label("♥ ".repeat(lives),400,19,21,"#ff6aa4");
      for(const b of blocks){
        box(b.x,b.y,70,24,["#ff3482","#ff8434","#ffe44e","#28e1ba","#428cff"][b.row],5);
        box(b.x+5,b.y+3,60,4,"#ffffff77",2);
      }
      box(p-65,440,130,15,"#92ffed",8);disc(x,y,9,"white");
    }
  };
};

factories.bee = () => {
  let x=400,y=240,time=45,target=null;
  const flower=()=>({x:rand(30,770),y:rand(55,455)});
  const flowers=Array.from({length:6},flower);
  const wasps=[];
  function aim(a,b){target=[clamp(a,20,780),clamp(b,20,460)];}
  return {
    down:aim,move(a,b,id,buttons){if(buttons)aim(a,b);},key(){target=null;},
    update(dt){
      time-=dt;
      if(time<=0)return finish("Time’s up!");
      if(target){
        const dx=target[0]-x,dy=target[1]-y,k=Math.min(1,dt*400/Math.hypot(dx,dy));
        x+=k*dx;y+=k*dy;
      }else{
        x=clamp(x+axis()*320*dt,20,780);
        y=clamp(y+(held("KeyS","ArrowDown")-held("KeyW","ArrowUp"))*dt*320,20,460);
      }
      flowers.forEach((f,i)=>{
        if(Math.hypot(x-f.x,y-f.y)<32){flowers[i]=flower();points(score+10);beep(790);}
      });
      if(wasps.length<2+Math.floor((45-time)/7)){
        const d=pick([1,-1]);
        wasps.push({x:d===1?-25:825,y:rand(60,445),dx:d*rand(125,255)});
      }
      for(const w of wasps){
        w.x+=w.dx*dt;
        if(w.x>830||w.x< -30){w.y=rand(50,430);w.dx*=-1;}
        if(Math.hypot(w.x-x,w.y-y)<29)return finish("Stung!");
      }
    },
    draw(){
      sky("#186459","#478536");
      for(const f of flowers){
        for(let i=0;i<6;i++)disc(f.x+Math.cos(i*1.047)*11,f.y+Math.sin(i*1.047)*11,8,"#fff7db");
        disc(f.x,f.y,8,"#ffaf1c");
      }
      for(const w of wasps){
        disc(w.x,w.y-12,9,"#ffbcd3");box(w.x-19,w.y-12,38,24,"#260b2d",10);
        box(w.x-7,w.y-12,11,24,"#ef3654");disc(w.x+Math.sign(w.dx)*12,w.y-3,3,"#ff7745");
      }
      disc(x-6,y-13+Math.sin(time*40)*5,11,"#a8f3ff");box(x-20,y-13,40,26,"#ffca29",12);
      box(x-9,y-13,7,26,"#331f29");disc(x+11,y-3,3,"#1a1628");
      label(Math.ceil(time)+" s",400,23);
    }
  };
};
