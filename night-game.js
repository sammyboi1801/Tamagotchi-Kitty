'use strict';{
const M=NMAP,A=NART,{F,N,inF,inside,roomAt,clear,under,edges,openLine,flood,nearest,S,SE,CE}=M,W=240,H=320,DT=1/30;
const raw=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return T?new T(u.buffer):u};
const PAL=new Uint8Array(A.pal.flat()),SI=raw(A.si),SD=raw(A.sd,Int8Array),ROOM={};for(const n in A.rooms){const q=A.rooms[n];ROOM[n]={w:q.w,h:q.h,ox:q.ox,oy:q.oy,ix:raw(q.ix),d:raw(q.d,Uint16Array),l:raw(q.l),m:raw(q.m),c:M.cam(M.AZ[n])}}
const clamp=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
let name='Sesame';try{name=JSON.parse(localStorage.getItem('kitten-world')||'{}').name||name}catch{}

const bI=new Uint8Array(W*H),bD=new Uint16Array(W*H),bL=new Uint8Array(W*H),bM=new Uint8Array(W*H),out=new Uint8ClampedArray(W*H*4).fill(255);
const SQ=new Float32Array(16);for(let i=0;i<16;i++)SQ[i]=(i/15)**2;const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const DIM=new Uint8Array(256);for(let i=0;i<256;i++){let m=1e9;for(let k=0;k<244;k++){let e=0;for(let c=0;c<3;c++)e+=(PAL[k*3+c]-PAL[i*3+c]*.45)**2;if(e<m){m=e;DIM[i]=k}}}
let vx=0,vy=0,room='main',R=ROOM.main;
function backdrop(){for(let y=0;y<H;y++){const ry=y+vy-R.oy,o=y*W;if(ry<0||ry>=R.h){bD.fill(0,o,o+W);continue}const a=Math.max(0,R.ox-vx),b=Math.min(W,R.ox+R.w-vx);if(a>0)bD.fill(0,o,o+Math.min(W,a));if(b<W)bD.fill(0,o+Math.max(0,b),o+W);if(b<=a)continue;const s=ry*R.w+a+vx-R.ox,n=b-a;bI.set(R.ix.subarray(s,s+n),o+a);bD.set(R.d.subarray(s,s+n),o+a);bL.set(R.l.subarray(s,s+n),o+a);bM.set(R.m.subarray(s,s+n),o+a)}}
function sprite(id,x,y,z,rim,lift=0){const[w,h,ox,oy,off]=A.spr[id],p=M.proj(R.c,x,y,z),X=Math.round(p[0])+ox-vx,Y=Math.round(p[1])+oy-vy,base=((p[2]+20)*64|0)-lift;
 let L=0,C=0;{const g=M.proj(R.c,x,y,z),i=Math.round(g[0])-R.ox,j=Math.round(g[1])-R.oy;if(i>=0&&j>=0&&i<R.w&&j<R.h){L=R.l[j*R.w+i];C=R.m[j*R.w+i]&15}}
 for(let j=-1;j<=h;j++){const sy=Y+j;if(sy<0||sy>=H)continue;for(let i=-1;i<=w;i++){const sx=X+i;if(sx<0||sx>=W)continue;const o=sy*W+sx,q=off+j*w+i,inS=i>=0&&j>=0&&i<w&&j<h&&SD[q]!=-128;
  if(inS){const d=base+SD[q]*4;if(!bD[o]||d<=bD[o]+5){bI[o]=SI[q];bD[o]=Math.max(1,d);bL[o]=L;bM[o]=C|80|(SI[q]>=244?128:0)}else if(rim){if(SI[q]==244){bI[o]=244;bM[o]=128}else if((sx&1)==0&&(sy&1)==0){bI[o]=rim;bM[o]=128}}}
  else if(rim){const f=(a,b)=>a>=0&&b>=0&&a<w&&b<h&&SD[off+b*w+a]!=-128;if(f(i-1,j)||f(i+1,j)||f(i,j-1)||f(i,j+1)){const e=!bD[o]||base<=bD[o]+24;if(e||(sx+sy&1)){bI[o]=rim;bM[o]=128;if(e)bD[o]=Math.max(1,base)}}}}}}

function shadow(x,y,z,r){const g=under(x,y,z),p=M.proj(R.c,x,y,g),X=Math.round(p[0])-vx,Y=Math.round(p[1])-vy,a=r*S*1.1,b=a*.6,q=(p[2]+20)*64;for(let j=-b|0;j<=b;j++)for(let i=-a|0;i<=a;i++){const sx=X+i,sy=Y+j;if(sx<0||sy<0||sx>=W||sy>=H||(i/a)**2+(j/b)**2>1)continue;const o=sy*W+sx;if(bD[o]&&Math.abs(bD[o]-(q-j/S/SE*CE*64))<26)bI[o]=DIM[bI[o]]}}

const HC=.2,HX=-7,HY=-.4,HW=140,HH=104,HG=new Float32Array(HW*HH);for(let j=0;j<HH;j++)for(let i=0;i<HW;i++){const x=HX+(i+.5)*HC,y=HY+(j+.5)*HC;let h=inside(x,y)?0:99;if(!h)for(const f of F)if(f.z0<3.4&&f.z1>h&&inF(f,x,y))h=f.z1;HG[j*HW+i]=h}
const tall=(x,y)=>{const i=(x-HX)/HC|0,j=(y-HY)/HC|0;return i<0||j<0||i>=HW||j>=HH?99:HG[j*HW+i]};
const RAYS=65,STEPS=60,RS=.25,SPAN=.58,TZ=3.4,hz=new Float32Array(RAYS*STEPS),T={on:false};
function aimTorch(){T.on=G.man!='sleep'&&G.man!='wake'&&G.mode=='play';if(!T.on)return;const ax=Math.cos(G.ma),ay=Math.sin(G.ma);T.ax=ax;T.ay=ay;T.x=G.mx+ax*.9+ay*.3;T.y=G.my+ay*.9-ax*.3;for(let k=0;k<RAYS;k++){const t=(k/(RAYS-1)*2-1)*SPAN,l=Math.hypot(1,t),dx=(ax-ay*t)/l,dy=(ay+ax*t)/l;let m=-99,m1=-99,m2=-99;for(let s=0;s<STEPS;s++){const r=(s+1)*RS,h=tall(T.x+dx*r,T.y+dy*r),v=h>=99?99:h>0?(h-TZ)/r:-99;hz[k*STEPS+s]=m;m=Math.max(m,m1);m1=m2;m2=v}}}
let day=0,fade=0;
function shade(){const C=R.c,cp=.9,sp=.436,wob=calm?1:1-.05*(Math.sin(clock*31)>.93?1:0);const bg=day>0?[12+day*131,13+day*198,30+day*170]:[12,13,30],dn=1-day;let p=0;
 const fxu=C.rx/S,fyu=C.ry/S,face=[[0,0,1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,0]];
 for(let y=0,o=0;y<H;y++){const v=-(y+vy+.5)/S;for(let x=0;x<W;x++,o++,p+=4){const d=bD[o];if(!d){out[p]=bg[0];out[p+1]=bg[1];out[p+2]=bg[2];continue}
  const c=bI[o]*3,m=bM[o];if(m&128){out[p]=PAL[c];out[p+1]=PAL[c+1];out[p+2]=PAL[c+2];continue}
  const l=bL[o],mo=SQ[l&15],wa=SQ[l>>4],co=SQ[m&15];let t=0;
  if(T.on){const D=d/64-20,g=v*SE+D*CE,z=v*CE-D*SE,u=(x+vx+.5)/S,X=u*C.rx+g*C.fx-T.x,Y=u*C.ry+g*C.fy-T.y,f=X*T.ax+Y*T.ay;
   if(f>.15){const s=Y*T.ax-X*T.ay,k=s/f,dz=TZ-z,al=f*cp+dz*sp,r3=f*f+s*s+dz*dz,e=(r3-al*al)/(al*al);
    if(e<.3&&k>-SPAN&&k<SPAN){const r=Math.sqrt(f*f+s*s),st=r/RS-1|0;if(st<STEPS&&(z-TZ)/r>=hz[((k/SPAN+1)*.5*(RAYS-1)+.5|0)*STEPS+(st<0?0:st)]-.05){const n=face[m>>4&7],nl=(m>>4&7)==5?.8:Math.max(.12,(-X*n[0]-Y*n[1]+dz*n[2])/Math.sqrt(r3));t=Math.min(1,(1-e/.3)*2.2)*(.35+.65*Math.min(1,nl*1.5))*Math.min(1,11/(8+r3*.13))*wob}}}
   const q=X*X+Y*Y;if(q<7&&z<4)t+=(1-q/7)*.12}
  const b=BAY[(y&3)<<2|x&3];const Q=v=>(v*14+b|0)/14; // stepped light, dithered: keeps it looking drawn
  const tq=Q(t),mq=Q(mo),wq=Q(wa),cq=Q(co);let r=.27+mq*.5+wq*.95+cq*.12+tq*1.05,gn=.28+mq*.62+wq*.62+cq*.42+tq*.98,bl=.52+mq*.8+wq*.22+cq*.5+tq*.68;if(day>0){r=r*dn+day;gn=gn*dn+day*.98;bl=bl*dn+day*.95}
  const k=1-fade;out[p]=PAL[c]*r*k;out[p+1]=PAL[c+1]*gn*k;out[p+2]=PAL[c+2]*bl*k}}}

const hex=h=>[0,2,4].map(i=>parseInt(h.substr(i,2),16)),INK=hex('1a1424'),CREAM=hex('fff4e2'),GOLD=hex('ffd35c'),RED=hex('ff6b7a'),MINT=hex('8ed0a0'),DUSK=hex('2b2d55'),LILAC=hex('b9bade');
const px=(x,y,c)=>{if(x<0||y<0||x>=W||y>=H)return;const p=(y*W+x)*4;out[p]=c[0];out[p+1]=c[1];out[p+2]=c[2]},rect=(x,y,w,h,c)=>{x|=0;y|=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(x+i,y+j,c)},plate=(x,y,w,h,c)=>{x|=0;y|=0;rect(x+2,y,w-4,h,c);rect(x+1,y+1,w-2,h-2,c);rect(x,y+2,w,h-4,c)};
const dim=(y0,y1,k)=>{for(let p=y0*W*4;p<y1*W*4;p+=4){out[p]=out[p]*k+8*(1-k);out[p+1]=out[p+1]*k+8*(1-k);out[p+2]=out[p+2]*k+24*(1-k)}};
const cols=c=>c==' '?[0,0]:(NFONT[c]||NFONT['?']).match(/../g).map(h=>parseInt(h,16)).filter(Boolean),tw=(s,k=2)=>[...s].reduce((n,c)=>n+(cols(c).length+1)*k,-k);
const text=(s,x,y,c,k=2)=>{x|=0;y|=0;for(const ch of s){for(const b of cols(ch)){for(let j=0;j<7;j++)if(b>>j&1)rect(x,y+j*k,k,k,c);x+=k}x+=k}},mid=(s,x,y,c,k=2)=>text(s,x-tw(s,k)/2,y,c,k);
const heart=(x,y,on)=>['.xx.xx.','xxxxxxx','xxxxxxx','.xxxxx.','..xxx..','...x...'].forEach((l,j)=>[...l].forEach((q,i)=>q=='x'&&rect(x+i,y+j*1,1,1,on?RED:DUSK)));
const gem=(x,y)=>{for(let j=-5;j<=5;j++){const w=5-Math.abs(j);rect(x-w,y+j,w*2+1,1,INK)}for(let j=-3;j<=3;j++){const w=3-Math.abs(j);rect(x-w,y+j,w*2+1,1,j<0?CREAM:GOLD)}};
const FISH=['..kkkkk...kk','.kpppppk.kpk','kpppppppkppk','kpkppppppppk','kpppppppkppk','.kpppppk.kpk','..kkkkk...kk'],fish=(x,y)=>FISH.forEach((l,j)=>[...l].forEach((c,i)=>c!='.'&&px(x-6+i,y-3+j,c=='k'?INK:MINT)));
const spot=(x,y,z)=>{const p=M.proj(R.c,x,y,z);return[Math.round(p[0])-vx,Math.round(p[1])-vy]};

const PET=location.search.includes('pet'),leave=()=>parent.postMessage({night:1,best},'*'),back=()=>{if(!PET)return;plate(6,6,30,24,CREAM);for(let i=0;i<9;i++)rect(15+i,18-i,2,1+i*2,INK)};
let AC,mix,mute=false;try{mute=localStorage.getItem('night-mute')=='1'}catch{}if(location.search.includes('mute'))mute=true;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wake=()=>{if(!AC){try{AC=new AudioContext;mix=AC.createGain();mix.gain.value=.5;mix.connect(AC.destination)}catch{}}AC?.resume?.()};
const tone=(f,t,v=.2,type='sine',to=f,w=0)=>{if(!AC||mute)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+w;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),n+t);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.008);g.gain.exponentialRampToValueAtTime(.0008,n+t);o.connect(g).connect(mix);o.start(n);o.stop(n+t+.02)};
const hiss=(f,t,v=.2,q=1,w=0)=>{if(!AC||mute)return;const b=AC.createBuffer(1,AC.sampleRate*t|0,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**2;const s=AC.createBufferSource(),p=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;p.type='bandpass';p.frequency.value=f;p.Q.value=q;g.gain.value=v;s.connect(p).connect(g).connect(mix);s.start(AC.currentTime+w)};
const SND={tap:()=>hiss(1800,.05,.25),hop:()=>hiss(500,.09,.18),land:()=>tone(120,.09,.16,'sine',70),plastic:()=>{hiss(1300,.1,.5);tone(420,.08,.2,'square',250);hiss(1500,.07,.25,1,.14)},glass:()=>{for(let i=0;i<6;i++)tone(1700+Math.random()*2600,.25+Math.random()*.2,.09,'triangle',1500,i*.03);hiss(5200,.25,.35)},box:()=>{tone(130,.18,.45,'sine',60);hiss(420,.16,.5)},cloth:()=>hiss(320,.2,.3),bag:()=>{for(let i=0;i<5;i++)hiss(2600+i*500,.05,.32,1,i*.045)},pizza:()=>{hiss(300,.14,.6);tone(110,.12,.3,'sine',60)},crunch:()=>{hiss(1900,.05,.3);hiss(1300,.05,.22,1,.07)},metal:()=>{for(const f of[523,797,1210,1733])tone(f,.8,.1,'triangle',f*.985);hiss(2600,.14,.5);tone(610,.4,.08,'triangle',600,.18)},
 mew:()=>tone(620,.32,.13,'sawtooth',400),purr:()=>{for(let i=0;i<9;i++)tone(58,.07,.24,'triangle',50,i*.085)},huh:()=>tone(190,.4,.16,'triangle',255),step:()=>tone(85,.1,.13,'sine',55),snore:()=>hiss(210,1,.13,2),caught:()=>{tone(392,.2,.2,'square',392);tone(294,.4,.2,'square',277,.2)},morning:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,.45,.15,'triangle',f,i*.16))}};

const items=A.items.map(q=>({...q,hx:q.x,hy:q.y,hz:q.z}));const foods=items.filter(q=>q.food);
const START=nearest(5.6,10.4,0),LEN=240,total=items.length,most=total+foods.length,BED=[10.9,7.6],UPAT=[8.5,7],G={mode:'title'};let best=0;try{best=+localStorage.getItem('night-best2')||0}catch{}let rs=Date.now()%1e6+1;const rnd=()=>(rs=rs*16807%2147483647)/2147483647;
let clock=0,tick=0;
function reset(){Object.assign(G,{mode:'play',t:0,noise:0,lives:3,done:0,charm:0,caught:0,node:START,x:START.x,y:START.y,z:START.z,face:-1.5,path:[],hop:null,goal:null,paw:null,still:0,beam:0,seen:0,man:'sleep',mt:0,src:null,mpath:[],mx:UPAT[0],my:UPAT[1],ma:Math.PI,say:null,sayT:0,sayAt:null,snore:2,walk:0,charmed:false,eat:null,eaten:0,wakes:0,nap:24,slip:0,old:false,pose:null,mark:null,why:''});for(const q of items){q.down=false;q.left=q.food?1:0;q.px=null;q.fly=null;q.lie=0;if(q.hx!=null){q.x=q.hx;q.y=q.hy;q.z=q.hz}}day=0;fade=1;room='main';R=ROOM.main;look(1)}
const speak=(s,t=1.6,who='cat')=>{G.say=s;G.sayT=t;G.sayAt=who},EAR={main:1,kit:.8,bath:.75};
function noise(v,x,y){if(G.mode!='play')return;const k=EAR[roomAt(x,y)]??1;if(G.man=='sleep'){const was=G.noise;G.noise=Math.min(100,G.noise+v*k);if(v>3)G.src=[x,y];if(G.noise>=100)rouse();else if(was<50&&G.noise>=50){speak('mmh...',1.2,'man');SND.huh()}}}
function rouse(){G.man='wake';G.mt=1.3;G.slip=0;G.old=!!G.hop;speak('Huh?',1.3,'man');SND.huh()}
const awake=()=>['come','look','back','pet'].includes(G.man);
function go(n,then){if(!n||G.mode!='play'||G.man=='grab')return false;const from=G.hop?G.hop.to:G.node,p=flood(from).to(n);if(!p)return false;G.path=p;G.goal=then||null;G.paw=G.eat=null;G.mark=[n.x,n.y,n.z];if(!p.length&&!G.hop)arrive();return true}
const halt=()=>{G.path=[];G.goal=G.paw=G.eat=G.mark=null};
function arrive(){G.mark=null;const q=G.goal;G.goal=null;if(!q||q.fly)return;if(q.down){if(q.left>0){G.face=Math.atan2(q.py-G.y,q.px-G.x);G.eat={q,c:0}}return}G.face=Math.atan2(q.y-G.y,q.x-G.x);G.paw={q,t:0,k:0}}
function spotFor(q){const f=flood(G.hop?G.hop.to:G.node);let b=null,s=1e9;for(const n of N){if(f.D[n.id]>1e8||Math.abs(n.z-q.base)>.5)continue;const d=Math.hypot(n.x-q.x,n.y-q.y);if(d>1.5||d<.3)continue;const side=Math.cos(Math.atan2(q.y-n.y,q.x-n.x)-q.dir),v=f.D[n.id]*.25+Math.abs(d-.8)*2-side*2.2;if(v<s){s=v;b=n}}return b}
const pounce=q=>{const n=spotFor(q);return!!n&&go(n,q)};
const spilt=q=>q.food&&q.down&&!q.fly&&q.left>0;
function munch(q){const f=flood(G.hop?G.hop.to:G.node);let b=null,s=1e9;for(const n of N){if(f.D[n.id]>1e8||Math.abs(n.z-q.pz)>.3)continue;const d=Math.hypot(n.x-q.px,n.y-q.py);if(d>1.4||d<.4)continue;const v=f.D[n.id]*.25+Math.abs(d-.85)*2;if(v<s){s=v;b=n}}return!!b&&go(b,q)}
function spill(q){const g=under(q.x,q.y,q.z);q.px=q.x;q.py=q.y;q.pz=g;for(let i=0;i<12;i++){const a=q.dir+(i&1?-1:1)*(i+1>>1)*Math.PI/6,x=q.x+Math.cos(a)*.65,y=q.y+Math.sin(a)*.65;if(clear(x,y,.4)&&roomAt(x,y)==q.room&&under(x,y,g+1)==g){q.px=x;q.py=y;return}}}
function knock(q){const v=2.6+q.edge*2;q.fly={vx:Math.cos(q.dir)*v,vy:Math.sin(q.dir)*v,vz:0,a:0,hit:0,on:true};SND.tap()}
const allDone=()=>{if(G.done==total&&G.eaten==foods.length)G.t=Math.max(G.t,LEN-3)};
function scored(q){q.down=true;G.done++;allDone()}
function fall(q,dt){const f=q.fly;let x=q.x+f.vx*dt,y=q.y+f.vy*dt;if(!clear(x,y,.2)){f.vx*=-.25;f.vy*=-.25;x=q.x;y=q.y}
 const g=under(x,y,q.z-Math.min(q.h,q.r)*.9);q.x=x;q.y=y;if(f.on){if(g>q.base-.4){const s=Math.hypot(f.vx,f.vy)||1,v=Math.max(1.6,s-dt*1.5);f.vx*=v/s;f.vy*=v/s}else f.on=false}
 if(!f.on){f.vz-=26*dt;q.z+=f.vz*dt;f.a=Math.min(1.4,f.a+dt*5);q.lie=f.a/1.4;const rest=g+q.r;if(q.z<=rest){q.z=rest;if(!f.hit){f.hit=1;SND[q.kind]();scored(q);noise(q.noise,x,y);if(q.noise>30)speak(['oops','not me','hehe','gravity!'][G.done%4],1.2)}if(Math.abs(f.vz)>3){f.vz*=-.28;f.vx*=.5;f.vy*=.5}else{f.vz=0;f.vx*=1-dt*6;f.vy*=1-dt*6;if(Math.hypot(f.vx,f.vy)<.15&&f.a>=1.4){q.fly=null;if(q.food)spill(q)}}}}}
const hidden=()=>!G.hop&&G.node.cov,EYES=4.3;
function lit(){if(G.z>5||hidden())return false;const dx=G.x-G.mx,dy=G.y-G.my,d=Math.hypot(dx,dy);if(d>10||d>1.6&&Math.abs(wrap(Math.atan2(dy,dx)-G.ma))>.43)return false;const z1=G.z+.5;for(let k=.4;k<d-.5;k+=.25){const x=G.mx+dx*k/d,y=G.my+dy*k/d,z=EYES+(z1-EYES)*k/d;if(!inside(x,y))return false;for(const f of F)if(z>f.z0&&z<f.z1&&inF(f,x,y))return false}return true}
const manNode=(x,y)=>nearest(x,y,0,n=>n.z==0&&!n.cov&&n.x>-.3|(n.y<7&&n.z==0&&!n.cov));
function manGo(p){const a=manNode(G.mx,G.my),b=manNode(...p),r=flood(a,(m,j)=>!j&&!m.cov&&m.z==0).to(b);G.mpath=r||[];while(G.mpath.length>1&&Math.hypot(b.x-G.mpath[G.mpath.length-2].x,b.y-G.mpath[G.mpath.length-2].y)<2)G.mpath.pop();G.man='come'}
const home=()=>{manGo(UPAT);G.man='back'};
function grab(s){G.man='grab';G.mt=1.7;G.lives--;G.caught++;halt();if(G.hop){G.node=G.hop.to;G.hop=null}speak(s,1.7,'man');SND.caught();SND.mew()}
function manStep(dt){G.mt-=dt;const w=v=>{const n=G.mpath[0];if(!n)return true;const dx=n.x-G.mx,dy=n.y-G.my,d=Math.hypot(dx,dy);if(d<=v*dt){G.mx=n.x;G.my=n.y;G.mpath.shift()}else{G.mx+=dx/d*v*dt;G.my+=dy/d*v*dt}const far=G.mpath[Math.min(3,G.mpath.length-1)];if(far){const want=Math.atan2(far.y-G.my,far.x-G.mx)+Math.sin(G.t*2.1)*.22;G.ma+=clamp(wrap(want-G.ma),-3.4*dt,3.4*dt)}if((G.msw=(G.msw||0)+dt)>.42){G.msw=0;SND.step()}return!G.mpath.length};
 if(G.man=='sleep'){G.noise=Math.max(0,G.noise-dt*3.2);if((G.snore-=dt)<0){G.snore=3.4;if(G.noise<50)SND.snore()}if((G.nap-=dt)<0){G.nap=16+rnd()*16;if(rnd()<.5)rouse();else{speak('mmh...',1.2,'man');SND.huh()}}return}
 if(G.man=='wake'){if(G.mt<=0){const b=manNode(...UPAT);G.mx=b.x;G.my=b.y;G.charmed=false;G.seen=G.beam=0;G.wakes++;G.ma=1.9;if(G.wakes%2==0&&G.src&&roomAt(...G.src)=='main'){manGo(G.src);G.mpath.length=Math.min(G.mpath.length,22)}else{G.mpath=[];G.man='look';G.mt=3.6}}return}
 if(G.man=='grab'){if(G.mt<=0){const n=nearest(BED[0],9.4,2.72,n=>n.z>2.6&&n.z<2.8);Object.assign(G,{node:n,x:n.x,y:n.y,z:n.z,still:9,seen:0,beam:0});halt();G.t+=8;if(G.lives<=0)return finish('out');home();speak('mrow.',1.4)}return}
 if(G.man=='pet'){if(G.mt<=0)home();return}
 if(G.man=='come'){if(w(3.8)){G.man='look';G.mt=2.6}}else if(G.man=='look'){if(lit())G.ma+=clamp(wrap(Math.atan2(G.y-G.my,G.x-G.mx)-G.ma),-dt,dt);else G.ma+=dt*1.05;if(G.mt<=0)home()}
 else if(G.man=='back'&&w(5)){G.man='sleep';G.noise=10;G.src=null;G.nap=Math.max(G.nap,12);speak('Zzz',1.2,'man');return}
 if(lit()){G.seen+=dt;if(G.still>.25&&G.seen>.6){if(!G.charmed){G.charmed=true;G.charm++;G.man='pet';G.mt=1.6;speak('Aww, it\'s you',1.6,'man');SND.purr();G.ma=Math.atan2(G.y-G.my,G.x-G.mx)}}}else G.seen=Math.max(0,G.seen-dt*2)}
function step(dt){tick++;clock+=dt;if(fade>0)fade=Math.max(0,fade-dt*5);if(G.mode=='end'){day=Math.min(1,day+dt*.9);if((G.show+=dt)>3.6){G.show=0;const L=['main','kit','bath'];room=L[(L.indexOf(room)+1)%3];R=ROOM[room];fade=1;look(1)}return}if(G.mode!='play')return;
 steer(dt);G.t+=dt;if(G.sayT>0&&(G.sayT-=dt)<=0)G.say=null;let moving=false;
 if(G.man!='grab'){if(G.hop){const h=G.hop;moving=true;h.t+=dt/h.d;const k=Math.min(1,h.t);G.x=h.x+(h.to.x-h.x)*k;G.y=h.y+(h.to.y-h.y)*k;G.z=h.z+(h.to.z-h.z)*k+Math.sin(k*Math.PI)*h.up;if(k==1){G.z=h.to.z;G.hop=null;SND.land();noise(h.z-h.to.z>2?4:1.5,G.x,G.y);if(!G.path.length)arrive()}}
 else if(G.path.length){moving=true;let v=5.4*dt;G.walk+=dt;while(v>0&&G.path.length&&!G.hop){const n=G.path[0],dz=n.z-G.node.z,dx=n.x-G.x,dy=n.y-G.y,d=Math.hypot(dx,dy),want=Math.atan2(dy,dx);if(Math.abs(dz)>.3){G.hop={x:G.x,y:G.y,z:G.z,to:n,t:0,d:.32+Math.abs(dz)*.045+d*.05,up:dz>0?.55:.35};G.face=want;G.node=n;G.path.shift();SND.hop();break}if(d>.01)G.face+=clamp(wrap(want-G.face),-13*dt,13*dt);if(d<=v){v-=d;G.x=n.x;G.y=n.y;G.z=n.z;G.node=n;G.path.shift();if(!G.path.length)arrive()}else{G.x+=dx/d*v;G.y+=dy/d*v;v=0}}}
 else if(G.paw){moving=true;const p=G.paw,q=p.q;p.t+=dt;const k=p.t>.95?3:p.t>.62?2:p.t>.3?1:0;if(k>p.k){p.k=k;if(k<3){SND.tap();q.x+=Math.cos(q.dir)*.06;q.y+=Math.sin(q.dir)*.06}else{knock(q);G.paw=null}}}
 else if(G.eat){moving=true;const e=G.eat,q=e.q;q.left-=dt/2.6;if((e.c+=dt)>.36){e.c=0;SND.crunch();noise(3.4,G.x,G.y)}if(q.left<=0){q.left=0;G.eat=null;G.eaten++;G.lives=Math.min(3,G.lives+1);speak(['nom','yum','burp','more?','mine'][G.eaten%5],1.2);SND.purr();allDone()}}}
 G.still=moving?0:G.still+dt;if(!G.hop)G.old=false;
 if(awake()&&moving&&!hidden()&&!(G.hop&&G.old)){if((G.slip+=dt)>.12)grab(roomAt(G.x,G.y)==(roomAt(G.mx,G.my)??'main')?'Caught you!':'I heard that!')}for(const q of items)if(q.fly)fall(q,dt);manStep(dt);const r=roomAt(G.x,G.y);if(r&&r!=room&&G.mode=='play'){room=r;R=ROOM[r];fade=1;look(1)}else look(.14);if(G.mode=='play'&&G.t>=LEN)finish('dawn')}
let lx=0,ly=0;function look(k){const p=M.proj(R.c,G.mode=='end'?6.9:G.x??7,G.mode=='end'?8:G.y??6,(G.z??0)*.6+.8),fit=(v,o,n,w,a,b)=>n+a+b<=w?o-(w-n+a-b>>1):clamp(v-w/2,o-a,o+n+b-w),x=fit(p[0],R.ox,R.w,W,14,14),y=fit(p[1],R.oy,R.h,H,30,38);lx+=(x-lx)*k;ly+=(y-ly)*k;vx=Math.round(lx);vy=Math.round(ly)}
function finish(why){Object.assign(G,{mode:'end',why,show:0,say:null,man:'sleep',at:clock});halt();SND.morning();const n=G.done+G.eaten;if(n>best){best=n;try{localStorage.setItem('night-best2',best)}catch{}}}

const dirOf=a=>((Math.round((a-R.c.az)/(Math.PI/8))%16)+16)%16;
function draw(){backdrop();for(const q of items)if(q.s&&q.room==room)sprite(q.s[Math.round((q.lie||0)*4)],q.x,q.y,q.z,0,6);for(const q of foods)if(spilt(q)&&q.room==room)sprite(q.p[q.left>.66?0:q.left>.33?1:2],q.px,q.py,q.pz,0,6);
 const up=!['sleep','wake'].includes(G.man)&&G.mode=='play';if(room=='main'&&!up)sprite(A.lump[calm?0:Math.sin(clock*1.7)>0?1:0],BED[0],BED[1],2.72,0,10);
 const mr=up&&(roomAt(G.mx,G.my)??room);if(up&&mr==room)shadow(G.mx,G.my,.5,.95),sprite(A.man[(G.mpath.length?Math.floor(clock*4.5)&1:0)*16+dirOf(G.ma)],G.mx,G.my,0,0);
 if(G.mode=='play'||G.mode=='title'&&room=='main'){shadow(G.x,G.y,G.z,.62);const x=G.x,rest=G.still>.55,k0=G.hop?(G.hop.to.z>G.hop.z?8:9):G.eat?12+(Math.floor(clock*6)&1):G.paw?(G.paw.t%.32>.2?11:10):G.path?.length?2+(Math.floor(G.walk*11)&3):rest?(up||G.still>1.1?(!up&&Math.floor(clock*.6)%4==0?7:6):1):Math.floor(clock*1.6)&1,k=awake()&&G.still>0&&G.pose!=null&&!hidden()?G.pose:k0;if(!awake()||G.still==0)G.pose=k0==8||k0==9?3:k0>5&&k0<8?1:k0;sprite(A.cat[k*16+dirOf(G.face)],x,G.y,G.z,247,10)}
 aimTorch();shade();if(G.mode=='play')hud();else if(G.mode=='title')title();else ending();show()}
function hud(){const up=G.man!='sleep';
 for(const[r,x,y,dx,dy]of[['main',-1.1,2,-1,0],['main',14.1,1.9,1,0],['kit',12.4,1.9,-1,0],['bath',.6,2,1,0]])if(r==room){const[a,b]=spot(x+dx*Math.sin(clock*4)*.15,y,0),[c,d]=spot(x+dx,y,0),l=Math.hypot(c-a,d-b),ux=(c-a)/l,uy=(d-b)/l;for(let k=-5;k<=5;k++){const e=5-Math.abs(k)*1.2;rect(a+ux*e-uy*k,b+uy*e+ux*k*.8,2,2,GOLD)}}
 if(G.mark){const[a,b]=spot(...G.mark),e=6+(Math.sin(clock*8)>0?1:0);for(const s of[-1,1]){rect(a+s*e-(s>0?3:0),b-3,4,1,CREAM);rect(a+s*e-(s>0?3:0),b+3,4,1,CREAM);rect(a+s*e,b-3,1,2,CREAM);rect(a+s*e,b+2,1,2,CREAM)}}
 for(const q of items)if(!q.down&&!q.fly&&q.room==room&&G.paw?.q!=q&&(Math.abs(q.base-G.z)>1.5||Math.hypot(q.x-G.x,q.y-G.y)>.9)){const[a,b]=spot(q.x,q.y,q.base+q.h*2+.45);gem(a,b-3+Math.round(Math.sin(clock*3+q.x*2)))}
 for(const q of foods)if(spilt(q)&&q.room==room&&G.eat?.q!=q){const[a,b]=spot(q.px,q.py,q.pz+1);fish(a,b-3+Math.round(Math.sin(clock*4+q.px)))}
 if(G.say){const m=G.sayAt=='man',shown=!m||up&&(roomAt(G.mx,G.my)??room)==room||!up&&room=='main'||G.man=='wake'&&room=='main',w=tw(G.say)+14;let[a,b]=m?(!shown?[W/2,60]:['sleep','wake'].includes(G.man)?spot(BED[0],BED[1]-1.8,4.2):spot(G.mx,G.my,5.9)):spot(G.x,G.y,G.z+2.3);a=clamp(a-w/2,3,W-w-3);b=clamp(b-22,28,H-70);plate(a-1,b-1,w+2,24,INK);plate(a,b,w,22,m?hex('ffd9df'):CREAM);text(G.say,a+7,b+4,INK)}
 dim(0,25,.25);const m=180+Math.min(180,G.t/LEN*180)|0;text((m/60|0)+':'+String(m%60).padStart(2,'0'),6,6,LEN-G.t<25&&Math.sin(clock*9)>0?GOLD:CREAM);
 const v=up?100:G.noise,c=v>75?RED:v>=50?GOLD:MINT;plate(56,8,70,10,DUSK);if(v>4)plate(57,9,Math.max(5,68*v/100),8,c);{const e=up?2:v>=50?1:0;plate(130,5,18,16,hex('f7c9a9'));if(e==2){rect(134,9,3,5,INK);rect(141,9,3,5,INK);rect(137,17,4,2,INK)}else{rect(133,12,4,e?2:1,INK);rect(141,12,4,e?2:1,INK);rect(137,17,4,1,INK)}}
 const n=G.done+'/'+total;text(n,155,6,GOLD);for(let i=0;i<3;i++)heart(215+i*8,6,i<G.lives);foods.forEach((q,i)=>rect(215+i*5,16,3,3,i<G.eaten?MINT:DUSK));
 dim(H-34,H,.25);const hot=up&&Math.sin(clock*14)>0;plate(66,H-31,108,27,up?G.still>.1?MINT:hot?RED:CREAM:GOLD);mid(up&&G.still<=.1?'FREEZE!':'Freeze',120,H-24,INK);plate(6,H-31,40,27,CREAM);rect(15,H-20,4,6,INK);for(let i=0;i<5;i++)rect(19+i,H-21-i,1,8+i*2,INK);if(mute)for(let i=0;i<9;i++){rect(28+i,H-21+i,2,1,RED);rect(36-i,H-21+i,2,1,RED)}else{rect(28,H-20,2,6,INK);rect(32,H-23,2,12,INK)}plate(194,H-31,40,27,CREAM);rect(207,H-24,4,13,INK);rect(217,H-24,4,13,INK)}
function button(s){plate(50,H-52,140,34,GOLD);mid(s,120,H-42,INK)}
function title(){dim(0,H,.42);mid('3 AM',122,24,INK,6);mid('3 AM',120,21,GOLD,6);mid('Everyone is asleep.',120,82,CREAM);mid('You are not.',120,101,CREAM);gem(22,143);text('Push it all off',38,137,CREAM);text('Eat what spills',38,163,CREAM);text('Noise wakes them',38,189,CREAM);text('Awake? FREEZE!',38,215,CREAM);fish(22,170);plate(15,191,14,10,RED);rect(17,193,6,6,GOLD);plate(14,213,18,16,hex('f7c9a9'));rect(18,217,3,5,INK);rect(25,217,3,5,INK);rect(21,225,4,2,INK);if(best)mid('Best '+best+' of '+most,120,242,LILAC);button(G.paused?'Carry on':'Start');back()}
function ending(){const n=G.done+G.eaten,s=n>=most?'Legend!':n>=22?'Menace':n>=14?'Nuisance':n>=6?'Up to something':'Good kitty?';dim(0,84,.2);mid(s,120,10,GOLD,tw(s,3)<230?3:2);mid(G.done+' fell, '+G.eaten+' eaten',120,40,CREAM);mid(G.why=='out'?'Caught three times':G.charm?'Acted innocent: '+G.charm:'Best night: '+best,120,61,LILAC);button('Again');back()}
const cv=document.getElementById('g'),cx=cv.getContext('2d'),im=new ImageData(out,W,H);
function show(){for(let p=0;p<out.length;p+=4){out[p]&=248;out[p+1]&=252;out[p+2]&=248;out[p+3]=255}cx.putImageData(im,0,0)}

function tap(x,y){if(PET&&G.mode!='play'&&x<46&&y<38)return leave();if(G.mode=='title'){if(y>H-62){if(G.paused){G.mode='play';G.paused=false}else reset()}return}if(G.mode=='end'){if(y>H-62&&clock-G.at>.8)reset();return}
 if(y>H-36){if(x<54){mute=!mute;try{localStorage.setItem('night-mute',mute?1:0)}catch{}}else if(x>186){G.mode='title';G.paused=true}else halt();return}if(y<25||G.man=='grab')return;
 let hit=null,bd=15;for(const q of items){if(q.fly||q.room!=room)continue;if(q.down){if(spilt(q))for(const z of[q.pz+.1,q.pz+1.1]){const[a,b]=spot(q.px,q.py,z),d=Math.hypot(a-x,b-y);if(d<bd){bd=d;hit=q}}continue}for(const z of[q.base+q.h,q.base+q.h*2+.6]){const[a,b]=spot(q.x,q.y,z),d=Math.hypot(a-x,b-y);if(d<bd){bd=d;hit=q}}}{const[a,b]=spot(G.x,G.y,G.z+.7);if(Math.hypot(a-x,b-y)<Math.min(12,bd))return halt()}
 if(hit){if(!(hit.down?munch:pounce)(hit))speak('too far',1.2);return}
 const i=x+vx-R.ox|0,j=y+vy-R.oy|0;if(i<0||j<0||i>=R.w||j>=R.h)return;const d=R.d[j*R.w+i];if(!d)return;let[a,b,c]=M.unproj(R.c,x+vx+.5,y+vy+.5,d/64-20);
 let f=F.filter(f=>!f.no&&inF(f,a,b,.2)&&c>f.z0-.3&&c<f.z1+.9).sort((p,q)=>q.z1-p.z1)[0];c=f?f.z1:0;const fl=flood(G.hop?G.hop.to:G.node),n=nearest(a,b,c,n=>fl.D[n.id]<1e8);if(n&&Math.hypot(n.x-a,n.y-b)<2.6)go(n)}
const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};cv.addEventListener('pointerdown',e=>{wake();cv.focus({preventScroll:true});tap(...at(e))});
const held=new Set,KEY={ArrowUp:[0,1],KeyW:[0,1],ArrowDown:[0,-1],KeyS:[0,-1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};let push=0;
addEventListener('keydown',e=>{wake();if(PET&&e.code=='Escape')return leave();if(KEY[e.code]){held.add(e.code);e.preventDefault()}else if(e.code=='Space'||e.code=='Enter'){e.preventDefault();if(e.repeat)return;if(G.mode!='play')return tap(120,H-40);let b=null,s=1.9;for(const q of foods)if(spilt(q)&&Math.abs(q.pz-G.z)<.6){const d=Math.hypot(q.px-G.x,q.py-G.y);if(d<s){s=d;b=q}}if(b)return munch(b);for(const q of items)if(!q.down&&!q.fly&&Math.abs(q.base-G.z)<.6){const d=Math.hypot(q.x-G.x,q.y-G.y);if(d<s){s=d;b=q}}if(b)pounce(b);else{SND.mew();noise(10,G.x,G.y);speak('mew',.8)}}});
addEventListener('keyup',e=>{if(held.delete(e.code)&&!held.size){push=0;if(!G.goal&&G.mode=='play')halt()}});addEventListener('blur',()=>held.clear());
function steer(dt){if(!held.size||G.hop||G.man=='grab')return;let a=0,b=0;for(const k of held){a+=KEY[k][0];b+=KEY[k][1]}if(!a&&!b)return;const c=R.c,dx=c.fx*b+c.rx*a,dy=c.fy*b+c.ry*a,L=Math.hypot(dx,dy);G.goal=G.paw=G.eat=G.mark=null;if(G.path.length>1)G.path.length=1;if(G.path.length)return;let w=null,s=.55,j=null,js=-9;for(const[m,,h]of edges(G.node)){const x=m.x-G.node.x,y=m.y-G.node.y,l=Math.hypot(x,y),q=(x*dx+y*dy)/L/l;if(!h&&q>s){s=q;w=m}if(h&&q>.8){const v=q-l*.35-Math.abs(m.z-G.z)*.02;if(v>js){js=v;j=m}}}if(w&&s>.7){push=0;G.path=[w]}else if((push+=dt)>.16&&j){push=0;G.path=[j]}else if(w)G.path=[w]}
Object.assign(G,{x:START.x,y:START.y,z:0,node:START,face:-1.5,still:9,man:'sleep',mpath:[],path:[],walk:0,noise:0});for(const q of items)q.lie=0;look(1);
let last=0,acc=0;function loop(t){acc=Math.min(.12,acc+(t-last)/1000);last=t;let n=0;while(acc>=DT){acc-=DT;step(DT);n++}if(n)draw();requestAnimationFrame(loop)}
window.NG={G,N,items,step,draw,tap,pounce,go,halt,flood,nearest,spotFor,lit,noise,munch,spilt,foods,most,awake,rouse,seed:v=>rs=v,held,edges,reset,finish,spot,total,LEN,out,ROOM,SI,SD,START,DT,get room(){return room},set day(v){day=v},setRoom(r){room=r;R=ROOM[r];look(1)},grab,setFade:v=>fade=v,manGo};
if(!(window.__t||location.search.includes('test')))requestAnimationFrame(loop)}
