"use strict";
// Perspective is shared by the road markings, lane centers and traffic.
factories.drift = () => {
  let lane=1, x=1, distance=0, next=0, speed=.26;
  const traffic=[];
  function steer(dir){lane=clamp(lane+dir,0,2);}
  function quad(a,b,d,e,fill){
    c.fillStyle=fill;
    c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.lineTo(...e); c.fill();
  }
  function center(z){return 400 + Math.sin(distance*.009)*85*(1-z)**2;}
  function road(l,z){return [center(z)+(l-1)*(28+205*z),155+325*z];}
  function stripe(l,r,z1,z2,color){
    quad(road(l,z1),road(r,z1),road(r,z2),road(l,z2),color);
  }
  function car(l,z,color){
    c.save();
    c.translate(...road(l,z));
    const s=.14+z;
    c.scale(s,s);
    box(-75,-15,150,21,"#130928",10);
    box(-65,-24,23,26,"#0b0721",5);box(42,-24,23,26,"#0b0721",5);
    quad([-63,-28],[-43,-65],[43,-65],[63,-28],color);
    quad([-54,-32],[-39,-61],[39,-61],[54,-32],"#191131");
    for(let i=0;i<4;i++)box(-39-i*3,-57+i*6,78+i*6,2,"#5b386b");
    box(-68,-39,136,32,color,6);
    box(-68,-36,136,5,"#fff5af");
    box(-61,-29,122,16,"#2b123c",4);
    for(const m of [-59,21]){
      box(m,-27,38,10,"#ff2052");box(m+2,-25,34,4,"#fff8dc");
    }
    box(-13,-23,26,9,"#eee1fe");
    if(color==="#fb284e"){
      box(-68,-53,136,6,"#1b0e2d");box(-68,-54,136,2,"#ff5b73");
      for (const p of [-50,44]) box(p,-49,6,11,"#0b0a1d");
    }
    c.restore();
  }
  return {
    key(k){
      if(["KeyA","ArrowLeft"].includes(k)) steer(-1);
      if(["KeyD","ArrowRight"].includes(k)) steer(1);
    },
    down(px){steer(px<400?-1:1);},
    update(dt){
      x+=clamp(lane-x,-dt*5,dt*5);
      speed=Math.min(.69,.26+distance/4800);
      distance+=dt*speed*110;
      points(distance);
      if(distance>=next){
        const first=pick([0,1,2]);
        traffic.push({l:first,d:0,color:pick(["#19e4fc","#ffe442","#8e83ff"])});
        if(distance>280 && Math.random()<.36) traffic.push({l:(first+1)%3,d:0,color:"#eb83ff"});
        next=distance+49;
      }
      for(const t of traffic){
        t.d+=dt*speed;
        if(t.d>.85 && t.d<1 && Math.abs(x-t.l)<.64)return finish("Wipeout!");
      }
      while(traffic[0]?.d>1.15)traffic.shift();
    },
    draw(){
      sky("#34115a","#ff6957",165);
      const horizon=center(0);
      disc(horizon,100,70,"#ffd24a");
      for(let j=0;j<6;j++)box(horizon-70,88+j*12,140,2+j,"#fc6166");
      for(let i=0;i<50;i++){
        const h=10+(i*29%65)*Math.min(1,Math.abs(i-25)/12);
        const bx=horizon+(i-25)*22;
        box(bx,155-h,24,h,"#411a53");
        for(let j=9;j<h;j+=10)box(bx+4,155-h+j,9,3,"#ed6597");
      }
      box(0,155,W,325,"#461d60");
      stripe(-.5,2.5,0,1,"#211932");
      for(const start of [-.5,2.5])stripe(start-.03,start+.03,0,1,"#f454b6");
      for(let i=0;i<14;i++){
        const z=(i+(distance/14)%1)/14;
        for(const divider of [.5,1.5])stripe(divider-.02,divider+.02,z*z,(z+.032)**2,"#ffd9ee");
        const y=155+325*z*z;
        box(0,y,road(-.55,z*z)[0],2,"#da51bb");
        const edge=road(2.55,z*z)[0];box(edge,y,W-edge,2,"#da51bb");
      }
      for(const t of [...traffic].reverse())car(t.l,t.d**2,t.color);
      car(x,.87,"#fb284e");
      label(Math.floor(distance)+" m",70,35,25);
      label(Math.floor(speed*385)+" km/h",713,35,22);
    }
  };
};
