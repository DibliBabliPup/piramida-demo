/* Пирамида · Style 2 · физика и эффекты (canvas, без библиотек). ?cap=1 — режим съёмки: шаги вручную. */
(function(){
var Q=location.search, CAP=/[?&]cap=1/.test(Q), PI2=Math.PI*2;
var cv=document.getElementById('fx'), ctx=cv.getContext('2d'), CFG=window.SCENE||{};
function rng(seed){var s=seed>>>0;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
var R=rng(CFG.seed||7); function rr(a,b){return a+(b-a)*R();}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
/* ---------- спрайты ---------- */
function mk(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function puffy(size,seed){            // пухлая попкорнина: неровная кучка «облачков» с объёмом
  var r=rng(seed),S=size*2.6,c=mk(S,S),x=c.getContext('2d'),n=8+Math.floor(r()*3),i,P=[];
  for(i=0;i<n;i++){var a=r()*PI2,d=Math.pow(r(),0.7)*size*0.5;P.push([S/2+Math.cos(a)*d,S/2+Math.sin(a)*d*0.8,size*(0.2+r()*0.22)]);}
  P.sort(function(p,q){return p[1]-q[1];});
  x.shadowColor='rgba(80,30,0,.4)';x.shadowBlur=size*0.14;x.shadowOffsetY=size*0.05;
  for(i=0;i<n;i++){var p=P[i],g=x.createRadialGradient(p[0]-p[2]*.3,p[1]-p[2]*.35,p[2]*.1,p[0],p[1],p[2]);
    g.addColorStop(0,'#fff6cf');g.addColorStop(.4,'#fceaa3');g.addColorStop(.78,'#f5c869');g.addColorStop(1,'#e49c2c');
    x.fillStyle=g;x.beginPath();x.arc(p[0],p[1],p[2],0,PI2);x.fill();
    x.shadowColor='transparent';x.strokeStyle='rgba(200,115,13,.35)';x.lineWidth=size*0.02;x.stroke();
    x.shadowColor='rgba(80,30,0,.4)';}
  x.shadowColor='transparent';
  x.fillStyle='#954202';x.beginPath();x.ellipse(S/2-size*.08,S/2+size*.16,size*.06,size*.04,.6,0,PI2);x.fill();
  x.fillStyle='rgba(255,255,255,.5)';for(i=0;i<3;i++){x.beginPath();x.arc(P[n-1-i][0]-P[n-1-i][2]*.3,P[n-1-i][1]-P[n-1-i][2]*.35,size*.04,0,PI2);x.fill();}
  c.dsz=size;return c;}
function chip(size,seed){              // треугольный чипс/начос
  var r=rng(seed),S=size*2.4,c=mk(S,S),x=c.getContext('2d'),k=size;
  x.translate(S/2,S/2);x.rotate(r()*PI2);x.shadowColor='rgba(50,15,0,.5)';x.shadowBlur=k*.15;x.shadowOffsetY=k*.06;
  var g=x.createLinearGradient(-k,-k,k,k);g.addColorStop(0,'#ffd35a');g.addColorStop(1,'#e8981c');x.fillStyle=g;
  x.beginPath();x.moveTo(-k*.8,k*.55);x.lineTo(k*.85,k*.45);x.lineTo(k*.05,-k*.8);x.closePath();x.lineJoin='round';x.lineWidth=k*.14;x.strokeStyle='#e9a22a';x.stroke();x.fill();
  x.shadowColor='transparent';x.fillStyle='rgba(150,70,0,.4)';for(var i=0;i<9;i++){x.beginPath();x.arc((r()-.5)*k,(r()-.3)*k,k*.03,0,PI2);x.fill();}
  return c;}
function nut(size,seed){var S=size*2.2,c=mk(S,S),x=c.getContext('2d');x.translate(S/2,S/2);x.rotate(seed);
  var g=x.createRadialGradient(-size*.2,-size*.2,2,0,0,size);g.addColorStop(0,'#f0c27a');g.addColorStop(1,'#a8641c');x.fillStyle=g;x.shadowColor='rgba(40,10,0,.5)';x.shadowBlur=size*.2;
  x.beginPath();x.ellipse(0,0,size*.8,size*.55,0,0,PI2);x.fill();return c;}
var SOFT=(function(){var c=mk(128,128),x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.5,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return c;})();
function tinted(col){var c=mk(128,128),x=c.getContext('2d');x.drawImage(SOFT,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,128,128);return c;}
/* ---------- физика предметов (попкорн, крошки, орехи, капли) ---------- */
function Popper(o){
  this.o=o;this.list=[];this.flash=[];this.t=0;this.nextBurst=o.firstBurst||0.2;this.left=0;
}
Popper.prototype.pick=function(r){var L=this.o.sprites,i,best=[],bd=1e9;for(i=0;i<L.length;i++){var d=Math.abs((L[i].dsz||r*2)-r*2);if(d<bd-0.5){bd=d;best=[L[i]];}else if(Math.abs(d-bd)<=0.5){best.push(L[i]);}}return best[Math.floor(R()*best.length)];};
Popper.prototype.spawn=function(){
  var o=this.o,s=o.spawn(R),k={x:s.x,y:s.y,vx:s.vx,vy:s.vy,r:o.rMin+(o.rMax-o.rMin)*Math.pow(R(),o.sizeBias||1),rot:rr(0,PI2),vr:rr(-11,11),bn:0,st:0,fade:1,rest:0,spr:null};k.spr=this.pick(k.r);
  this.list.push(k);this.flash.push({x:s.x,y:s.y,a:1});
};
Popper.prototype.step=function(dt){
  var o=this.o,L=this.list,i,j,k;this.t+=dt;
  this.nextBurst-=dt;
  if(this.nextBurst<=0){this.left=o.burstMin+Math.floor(R()*(o.burstMax-o.burstMin+1));this.nextBurst=rr(o.gapMin,o.gapMax);this.tickGap=0;}
  if(this.left>0){this.tickGap-=dt;while(this.tickGap<=0&&this.left>0){this.spawn();this.left--;this.tickGap+=rr(0.025,0.09);}}
  for(i=0;i<L.length;i++){k=L[i];
    if(k.st===1){k.fade-=dt*4.5;continue;}
    if(k.st===2){k.fade-=dt*1.6;continue;}
    k.vy+=o.g*dt;k.x+=k.vx*dt;k.y+=k.vy*dt;k.rot+=k.vr*dt;
    if(k.x>o.wallX-k.r){k.x=o.wallX-k.r;k.vx=-Math.abs(k.vx)*0.5;}
    if(k.x<k.r){k.x=k.r;k.vx=Math.abs(k.vx)*0.5;}
    if(o.surface&&k.x>o.inX0&&k.x<o.inX1){var s=o.surface(k.x);
      if(k.y+k.r*0.5>s){if(k.vy>0&&k.y<s+60&&k.bn<2){k.y=s-k.r*0.5;k.vy=-k.vy*0.42;k.vx*=0.8;k.vr*=0.6;k.bn++;if(Math.abs(k.vy)<170){k.st=1;}}else{k.st=1;}}}
    if(o.rims){for(j=0;j<o.rims.length;j++){var m=o.rims[j],dx=k.x-m[0],dy=k.y-m[1],d=Math.sqrt(dx*dx+dy*dy),rad=k.r*0.8+o.rimR;
      if(d<rad&&d>0.01){var nx=dx/d,ny=dy/d,vn=k.vx*nx+k.vy*ny;k.x=m[0]+nx*rad;k.y=m[1]+ny*rad;
        if(vn<0){k.vx-=1.65*vn*nx;k.vy-=1.65*vn*ny;k.vr=rr(-14,14);}}}}
    if(k.y+k.r>o.floorY&&!(o.surface&&k.x>o.inX0&&k.x<o.inX1&&k.y<o.floorY-40)){
      k.y=o.floorY-k.r;if(k.vy>0){k.vy=-k.vy*o.floorE;}k.vx*=0.84;k.vr*=0.82;
      if(Math.abs(k.vy)<90){k.vy=0;k.rest+=dt;k.vx*=0.9;if(k.rest>0.9){k.st=2;}}}
  }
  for(i=0;i<L.length;i++){var a=L[i];if(a.st)continue;
    for(j=i+1;j<L.length;j++){var b=L[j];if(b.st)continue;
      var dx2=b.x-a.x,dy2=b.y-a.y,rs=(a.r+b.r)*0.82,d2=dx2*dx2+dy2*dy2;
      if(d2<rs*rs&&d2>0.01){var d3=Math.sqrt(d2),nx2=dx2/d3,ny2=dy2/d3,ov=(rs-d3)/2;a.x-=nx2*ov;a.y-=ny2*ov;b.x+=nx2*ov;b.y+=ny2*ov;
        var rv=(b.vx-a.vx)*nx2+(b.vy-a.vy)*ny2;if(rv<0){var im=-(1.5)*rv/2;a.vx-=im*nx2;a.vy-=im*ny2;b.vx+=im*nx2;b.vy+=im*ny2;a.vr+=rr(-3,3);b.vr+=rr(-3,3);}}}}
  this.list=L.filter(function(q){return q.fade>0;});
  for(i=0;i<this.flash.length;i++){this.flash[i].a-=dt*4;}
  this.flash=this.flash.filter(function(f){return f.a>0;});
};
Popper.prototype.draw=function(){
  var i,k,o=this.o;
  for(i=0;i<this.flash.length;i++){var f=this.flash[i];ctx.globalCompositeOperation='lighter';ctx.globalAlpha=f.a*0.8;
    var sc=(70+60*(1-f.a))/128;ctx.drawImage(o.flashSpr||GOLD,f.x-64*sc,f.y-64*sc,128*sc,128*sc);}
  ctx.globalCompositeOperation='source-over';
  for(i=0;i<this.list.length;i++){k=this.list[i];ctx.globalAlpha=clamp(k.fade,0,1);
    var sp=k.spr,sc2=k.r*2/(sp.dsz||(sp.width/2.6));ctx.save();ctx.translate(k.x,k.y);ctx.rotate(k.rot);ctx.scale(sc2*(k.st===1?clamp(k.fade,.4,1):1),sc2*(k.st===1?clamp(k.fade,.4,1):1));ctx.drawImage(sp,-sp.width/2,-sp.height/2);ctx.restore();}
  ctx.globalAlpha=1;
};
var GOLD=tinted('rgb(255,200,60)'),WHITE=tinted('rgb(235,225,255)'),CYAN=tinted('rgb(120,225,255)'),AMBER=tinted('rgb(255,190,70)');
/* ---------- пузырьки ---------- */
function Bubbles(o){this.o=o;this.b=[];for(var i=0;i<o.n;i++)this.b.push(this.make(true));}
Bubbles.prototype.make=function(init){var o=this.o,r=rr(o.rMin,o.rMax);
  return {x:rr(o.x0,o.x1),y:init?rr(o.yTop,o.yBot):o.yBot+r,r:r,v:rr(o.vMin,o.vMax),ph:rr(0,PI2),sw:rr(o.sw*.5,o.sw),f:rr(1.2,2.8),t:0,a:rr(.5,1)};};
Bubbles.prototype.step=function(dt){var o=this.o,i,b;for(i=0;i<this.b.length;i++){b=this.b[i];b.t+=dt;b.y-=b.v*dt*(1+0.25*(b.r/o.rMax));b.x+=Math.cos(b.t*b.f+b.ph)*b.sw*dt;if(b.y<o.yTop-20){this.b[i]=this.make(false);}}};
Bubbles.prototype.draw=function(){var o=this.o,i,b;for(i=0;i<this.b.length;i++){b=this.b[i];
  var fade=clamp((o.yBot-b.y)/60,0,1)*clamp((b.y-o.yTop)/120,0,1);ctx.globalAlpha=fade*b.a*o.alpha;
  var g=ctx.createRadialGradient(b.x-b.r*.3,b.y-b.r*.3,b.r*.05,b.x,b.y,b.r);g.addColorStop(0,o.c0);g.addColorStop(.7,o.c1);g.addColorStop(1,o.c2);
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,PI2);ctx.fill();ctx.strokeStyle=o.rim;ctx.lineWidth=1.2;ctx.stroke();}ctx.globalAlpha=1;};
/* ---------- блики, пылинки, дым, искры ---------- */
function Glints(pts,col){this.p=pts;this.t=0;this.col=col||'255,255,255';}
Glints.prototype.step=function(dt){this.t+=dt;};
Glints.prototype.draw=function(){var i,p,u,v;ctx.globalCompositeOperation='lighter';
  for(i=0;i<this.p.length;i++){p=this.p[i];u=((this.t*0.55+p[2])%1);v=Math.sin(Math.PI*Math.min(1,u/0.35));if(u>0.35)v=0;if(v<=0.02)continue;
    var s=p[3]*(0.5+0.7*v);ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(0.6*u);ctx.globalAlpha=v;ctx.fillStyle='rgb('+this.col+')';
    ctx.beginPath();for(var k=0;k<8;k++){var a=k*Math.PI/4-Math.PI/2,r=(k%2)?s*0.13:s;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();
    ctx.globalAlpha=v*.5;ctx.drawImage(GOLD,-s,-s,s*2,s*2);ctx.restore();}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;};
function Motes(o){this.o=o;this.m=[];this.t=0;for(var i=0;i<o.n;i++){this.m.push({x:rr(o.x0,o.x1),y:rr(o.y0,o.y1),r:rr(o.rMin,o.rMax),ph:rr(0,PI2),v:rr(o.vMin,o.vMax),f:rr(.4,1.1),a:rr(.4,1)});}}
Motes.prototype.step=function(dt){var o=this.o,i,m;this.t+=dt;for(i=0;i<this.m.length;i++){m=this.m[i];m.y-=m.v*dt;m.x+=Math.sin(this.t*m.f+m.ph)*14*dt;if(m.y<o.y0-10){m.y=o.y1+10;m.x=rr(o.x0,o.x1);}}};
Motes.prototype.draw=function(){var o=this.o,i,m;ctx.globalCompositeOperation='lighter';
  for(i=0;i<this.m.length;i++){m=this.m[i];var tw=0.55+0.45*Math.sin(this.t*2.2*m.f+m.ph),fe=clamp((m.y-o.y0)/80,0,1)*clamp((o.y1-m.y)/80,0,1);ctx.globalAlpha=m.a*tw*fe*(o.alpha||1);
    ctx.drawImage(o.spr,m.x-m.r,m.y-m.r,m.r*2,m.r*2);}ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;};
function Steam(o){this.o=o;this.p=[];this.t=0;this.acc=0;}
Steam.prototype.step=function(dt){var o=this.o,i,p;this.t+=dt;this.acc+=dt*o.rate;
  while(this.acc>=1){this.acc-=1;this.p.push({x:rr(o.x0,o.x1),y:o.y,age:0,life:rr(3.2,5),r:rr(40,70),ph:rr(0,PI2),dx:rr(-14,14)});}
  for(i=0;i<this.p.length;i++){p=this.p[i];p.age+=dt;p.y-=o.v*dt;p.x+=(p.dx+Math.sin(p.age*1.3+p.ph)*26)*dt;}
  this.p=this.p.filter(function(q){return q.age<q.life;});};
Steam.prototype.draw=function(){var i,p;for(i=0;i<this.p.length;i++){p=this.p[i];var u=p.age/p.life,a=Math.sin(Math.PI*u)*this.o.alpha,s=p.r*(1+1.8*u);
  ctx.globalAlpha=a;ctx.drawImage(WHITE,p.x-s,p.y-s,s*2,s*2);}ctx.globalAlpha=1;};
function Bolts(o){this.o=o;this.t=0;this.next=o.first||1.0;this.cur=null;}
Bolts.prototype.step=function(dt){this.t+=dt;if(this.cur){this.cur.age+=dt;if(this.cur.age>0.34)this.cur=null;}
  this.next-=dt;if(this.next<=0){this.next=rr(1.1,2.4);var o=this.o,pts=[],x=rr(o.x0,o.x1),y=rr(o.y0,o.y1),n=7,i,dir=R()<.5?-1:1;pts.push([x,y]);
    for(i=1;i<n;i++){x+=dir*rr(14,34)*(R()<.5?-1:1);y+=rr(16,34);pts.push([x,y]);}this.cur={p:pts,age:0};}};
Bolts.prototype.draw=function(){var c=this.cur;if(!c)return;var v=(c.age<0.06?1:(c.age<0.12?0.3:(c.age<0.2?0.9:Math.max(0,1-(c.age-0.2)/0.14))));
  ctx.globalCompositeOperation='lighter';ctx.lineJoin='round';ctx.lineCap='round';
  [[14,'rgba(90,170,255,.22)'],[6,'rgba(160,215,255,.55)'],[2.2,'rgba(255,255,255,1)']].forEach(function(s){ctx.globalAlpha=v;ctx.strokeStyle=s[1];ctx.lineWidth=s[0];ctx.beginPath();c.p.forEach(function(p,i){if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);});ctx.stroke();});
  var p=c.p[0];ctx.globalAlpha=v*.8;ctx.drawImage(CYAN,p[0]-40,p[1]-40,80,80);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;};
/* ---------- сцены ---------- */
var parts=[];
function build(){
  var S=CFG.name,i;
  if(S==='popcorn'){
    var sp=[];[26,36,46,58,68].forEach(function(z,zi){for(i=0;i<4;i++)sp.push(puffy(z,100+zi*10+i));});
    var B=CFG.bucket,cx=B.cx,hw=B.hw,rimY=B.rimY,HA=B.heap;
    parts.push(new Steam({x0:cx-hw*.55,x1:cx+hw*.55,y:rimY-HA,rate:1.6,v:34,alpha:.16}));
    var P=new Popper({sprites:sp,g:2700,rMin:13,rMax:32,sizeBias:1.15,wallX:CFG.wallX,floorY:B.floorY,floorE:0.5,rimR:13,
      rims:[[cx-hw,rimY],[cx+hw,rimY]],inX0:cx-hw,inX1:cx+hw,surface:function(x){var u=(x-cx)/hw;return rimY-HA*Math.pow(Math.max(0,1-u*u),0.75)+14;},
      burstMin:9,burstMax:15,gapMin:0.32,gapMax:0.6,firstBurst:0.1,
      spawn:function(r){var x=cx+(r()-.5)*hw*1.7,u=(x-cx)/hw,side=r()<.35?1.9:1;return {x:x,y:rimY-HA*Math.pow(Math.max(0,1-u*u),0.75)+10,vx:((r()-.5)*520+u*320)*side,vy:-(760+r()*560)};}});
    parts.push(P);
    parts.push(new Motes({n:46,x0:B.cx-420,x1:B.cx+420,y0:60,y1:980,rMin:6,rMax:14,vMin:18,vMax:50,spr:GOLD,alpha:.9}));
    parts.push(new Glints([[cx-210,300,0.1,34],[cx+250,250,0.4,28],[cx-60,200,0.7,22],[cx+120,330,0.25,26],[cx-330,470,0.55,24],[cx+345,470,0.85,24]],'255,235,150'));
  }
  if(S==='napitki'){
    parts.push(new Bubbles({n:40,x0:60,x1:930,yTop:230,yBot:900,rMin:3,rMax:9,vMin:40,vMax:110,sw:26,alpha:.8,c0:'rgba(255,255,255,.9)',c1:'rgba(255,255,255,.12)',c2:'rgba(255,255,255,.04)',rim:'rgba(255,255,255,.7)'}));
    parts.push(new Glints(CFG.glints,'255,255,255'));
    parts.push(new Motes({n:16,x0:40,x1:940,y0:120,y1:960,rMin:8,rMax:16,vMin:10,vMax:30,spr:WHITE,alpha:.45}));
  }
  if(S==='nachos'){
    var cs=[];for(i=0;i<8;i++)cs.push(chip(13+(i%3)*3,300+i));for(i=0;i<3;i++)cs.push(nut(10,i));
    parts.push(new Popper({sprites:cs,g:1900,rMin:9,rMax:14,wallX:950,floorY:CFG.plateY,floorE:0.38,rimR:1,rims:null,surface:null,
      burstMin:1,burstMax:2,gapMin:1.4,gapMax:2.4,firstBurst:0.3,
      spawn:function(r){return {x:260+r()*480,y:CFG.plateY-170+r()*40,vx:(r()-.5)*380,vy:-(380+r()*320)};}}));
    parts.push(new Motes({n:44,x0:30,x1:940,y0:100,y1:980,rMin:6,rMax:15,vMin:14,vMax:42,spr:AMBER,alpha:.8}));
    parts.push(new Glints(CFG.glints,'255,215,120'));
  }
  if(S==='beer'){
    parts.push(new Bubbles({n:70,x0:50,x1:950,yTop:240,yBot:930,rMin:2.5,rMax:7,vMin:50,vMax:140,sw:12,alpha:.75,c0:'rgba(255,248,220,.95)',c1:'rgba(255,205,100,.22)',c2:'rgba(255,190,60,.05)',rim:'rgba(255,235,170,.75)'}));
    parts.push(new Motes({n:26,x0:30,x1:950,y0:120,y1:980,rMin:7,rMax:15,vMin:12,vMax:36,spr:AMBER,alpha:.7}));
    parts.push(new Glints(CFG.glints,'255,225,140'));
  }
  if(S==='water'){
    var dr=[];for(i=0;i<8;i++){var c=mk(40,40),x=c.getContext('2d'),g=x.createRadialGradient(14,13,1,20,20,15);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(150,215,255,.5)');g.addColorStop(1,'rgba(90,160,255,.25)');x.fillStyle=g;x.beginPath();x.arc(20,20,14,0,PI2);x.fill();x.strokeStyle='rgba(220,245,255,.9)';x.lineWidth=1.5;x.stroke();dr.push(c);}
    parts.push(new Popper({sprites:dr,g:2200,rMin:7,rMax:12,wallX:600,floorY:CFG.floorY,floorE:0.55,rimR:1,rims:null,surface:null,flashSpr:CYAN,
      burstMin:2,burstMax:4,gapMin:0.9,gapMax:1.6,firstBurst:0.2,
      spawn:function(r){return {x:60+r()*500,y:CFG.floorY-30,vx:(r()-.5)*260,vy:-(520+r()*380)};}}));
    parts.push(new Bubbles({n:30,x0:40,x1:600,yTop:260,yBot:880,rMin:2.5,rMax:6,vMin:40,vMax:100,sw:14,alpha:.7,c0:'rgba(220,245,255,.95)',c1:'rgba(130,200,255,.2)',c2:'rgba(120,190,255,.05)',rim:'rgba(200,238,255,.7)'}));
    parts.push(new Bolts({x0:CFG.bolt[0],x1:CFG.bolt[1],y0:CFG.bolt[2],y1:CFG.bolt[3],first:0.9}));
    parts.push(new Glints(CFG.glints,'180,230,255'));
  }
}
function size(){cv.width=1920;cv.height=1080;}
size();build();
function step(dt){for(var i=0;i<parts.length;i++)parts[i].step(dt);}
function draw(){ctx.clearRect(0,0,1920,1080);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';for(var i=0;i<parts.length;i++)parts[i].draw();}
window.__sim=function(sec){var n=Math.round(sec*60);for(var i=0;i<n;i++)step(1/60);draw();};
window.__frame=function(dt,ms){step(dt/2);step(dt/2);draw();var A=document.getAnimations?document.getAnimations():[];for(var i=0;i<A.length;i++){try{A[i].pause();A[i].currentTime=ms;}catch(e){}}};
if(!CAP){var last=0,acc=0;(function loop(ts){if(!last)last=ts;acc+=Math.min(0.1,(ts-last)/1000);last=ts;while(acc>=1/60){step(1/60);acc-=1/60;}draw();requestAnimationFrame(loop);})(0);}
})();
