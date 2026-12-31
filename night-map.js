const NMAP=(()=>{
const F=[],slab=(x0,x1,y0,y1,z0,z1,o={})=>F.push({x:(x0+x1)/2,y:(y0+y1)/2,w:(x1-x0)/2,d:(y1-y0)/2,a:0,z0,z1,...o}),turned=(x,y,w,d,a,z0,z1,o={})=>F.push({x,y,w,d,a,z0,z1,...o});
slab(9.2,12.6,3.7,10.4,1.22,2.72,{bed:1});slab(.2,2.25,3.75,8.4,2.05,2.48);
turned(3.6,6.1,.75,.75,-.28,1.3,1.75);turned(4.4,5.86,.14,.75,-.28,1.3,3.7,{no:1});
const along=(al,D)=>[8+al*.8725-D*.4886,16-al*.4886-D*.8725],RK=[2.42,13.2,.942],SH=[9.2,14.52,-.51];
turned(SH[0],SH[1],1.38,.55,SH[2],0,5.82);turned(...along(3.98,.59),.66,.43,-.51,0,2.5);turned(...along(5.2,.53),.52,.37,-.51,0,1.95);turned(RK[0],RK[1],1.45,.57,RK[2],0,4.14);
slab(-2.4,-.9,8.8,11.3,0,.9);turned(.58,10.18,1.08,.1,-Math.PI/2+.52,0,6.8,{no:1});slab(6.3,7.7,18.2,19,0,1.45);
slab(18.23,20.4,0,8.6,0,3.1);slab(19.25,20.4,3.7,7.4,4.75,7.35);slab(13.85,16,6.35,8.5,0,5.6);slab(14,15.85,6.75,8.15,5.66,6.68);slab(15.05,16.45,.15,1.75,0,2.36);
slab(-6.6,-4.75,1.6,3.6,0,2.92);slab(-6.6,-5.72,.1,1.42,0,2.86);slab(-5.72,-4.2,.2,1.3,0,1.5);slab(-6.6,-.4,3.9,6.4,0,1.47);slab(-6.6,-1.6,3.7,3.88,0,6.7,{no:1});
const inF=(f,x,y,m=0)=>{const c=Math.cos(f.a),s=Math.sin(f.a),a=x-f.x,b=y-f.y;return Math.abs(a*c+b*s)<f.w+m&&Math.abs(-a*s+b*c)<f.d+m};
const POLY=[[0,0],[13,0],[13,13.2],[8,16],[3.2,16],[0,11.6]],inPoly=(x,y)=>{for(let i=0;i<6;i++){const[a,b]=POLY[i],[c,d]=POLY[(i+1)%6];if((c-a)*(y-b)-(d-b)*(x-a)<0)return false}return true};
const RECT=[['bath',-6.6,-.35,0,6.4],['kit',13.35,20.4,0,8.6],['main',3.2,7.8,16.35,19.6],['main',-2.75,-.35,8.6,11.5],[null,-.7,.35,.8,3.2],[null,12.7,13.7,.6,3.2],[null,-.7,.35,8.95,11.15],[null,4.5,7.1,15.6,16.7]];
const roomAt=(x,y)=>{if(inPoly(x,y))return'main';for(const[n,a,b,c,d]of RECT)if(n&&x>a&&x<b&&y>c&&y<d)return n;return null},inside=(x,y)=>{if(inPoly(x,y))return true;for(const[,a,b,c,d]of RECT)if(x>=a&&x<=b&&y>=c&&y<=d)return true;return false};
const clear=(x,y,m)=>inside(x-m,y-m)&&inside(x+m,y-m)&&inside(x-m,y+m)&&inside(x+m,y+m);
const under=(x,y,z)=>{let h=0;for(const f of F)if(f.z1<=z+.05&&f.z1>h&&inF(f,x,y))h=f.z1;return h};
const C=.4,X0=-6.8,Y0=-.2,NX=69,NY=51,cell=Array.from({length:NX*NY},()=>[]),N=[];
for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=X0+(i+.5)*C,y=Y0+(j+.5)*C;if(!inside(x,y))continue;const here=F.filter(f=>inF(f,x,y));
 const put=(z,m)=>{if(!clear(x,y,m)||F.some(f=>inF(f,x,y,z?0:.12)&&f.z0<z+.9&&f.z1>z+.1))return;N.push({i,j,x,y,z,id:N.length,cov:F.some(f=>f.z0>=z+.9&&f.z0<4&&inF(f,x,y)),room:roomAt(x,y),e:null});cell[j*NX+i].push(N[N.length-1])};
 put(0,.27);for(const f of here)if(!f.no)put(f.z1,.12)}
const at=(i,j)=>i<0||j<0||i>=NX||j>=NY?[]:cell[j*NX+i],UP=4.25;
const openLine=(x0,y0,x1,y1)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/.2);for(let k=1;k<n;k++)if(!inside(x0+(x1-x0)*k/n,y0+(y1-y0)*k/n))return false;return true};
const free=(n,z0,z1)=>!F.some(f=>f.z1>z0+.1&&f.z0<z1+.5&&inF(f,n.x,n.y));
const edges=n=>{if(n.e)return n.e;const e=n.e=[];for(let b=-6;b<=6;b++)for(let a=-6;a<=6;a++){if(!a&&!b)continue;const d=Math.hypot(a,b)*C;for(const m of at(n.i+a,n.j+b)){const dz=m.z-n.z;
 if(Math.abs(dz)<.3){if(Math.abs(a)<2&&Math.abs(b)<2&&(!a||!b||at(n.i+a,n.j).some(q=>Math.abs(q.z-n.z)<.3)&&at(n.i,n.j+b).some(q=>Math.abs(q.z-n.z)<.3)))e.push([m,d,0])}
 else if(dz<UP&&dz>-7&&d<(Math.abs(dz)<2.8&&n.z>1?2.45:1.35)){const lo=dz>0?n:m,hi=dz>0?m:n;if(free(lo,lo.z,hi.z)&&openLine(n.x,n.y,m.x,m.y))e.push([m,d+1.2+Math.abs(dz)*.45,1])}}}return e};
function flood(from,ok){const D=new Float64Array(N.length).fill(1e9),P=new Int32Array(N.length).fill(-1),h=[];const push=(d,n)=>{let i=h.length;h.push([d,n]);while(i){const p=i-1>>1;if(h[p][0]<=d)break;h[i]=h[p];i=p}h[i]=[d,n]},pop=()=>{const t=h[0],l=h.pop();if(h.length){let i=0;for(;;){let c=i*2+1;if(c>=h.length)break;if(c+1<h.length&&h[c+1][0]<h[c][0])c++;if(h[c][0]>=l[0])break;h[i]=h[c];i=c}h[i]=l}return t};
 D[from.id]=0;push(0,from);while(h.length){const[d,n]=pop();if(d>D[n.id])continue;for(const[m,w,j]of edges(n)){if(ok&&!ok(m,j))continue;const v=d+w;if(v<D[m.id]){D[m.id]=v;P[m.id]=n.id;push(v,m)}}}
 return{D,to:n=>{if(D[n.id]>1e8)return null;const p=[];for(let i=n.id;i>=0&&i!=from.id;i=P[i])p.push(N[i]);return p.reverse()}}}
const nearest=(x,y,z,f)=>{let b=null,q=1e9;for(const n of N){if(f&&!f(n))continue;const d=(n.x-x)**2+(n.y-y)**2+(n.z-z)**2*3;if(d<q){q=d;b=n}}return b};
const THINGS=[['Laptop','metal',55,'main',.6,1.8,5.6,6.9,2.45,3.6],['Coffee maker','glass',64,'kit',19.15,20.2,4.3,5,3.1,4.7],['Kitchen lamp','glass',46,'kit',19.6,20.1,7.3,7.8,3.1,4.8],['Multivitamins','plastic',30,'main',.7,1.2,4.05,4.52,2.45,3.3],['Moisturizer','plastic',26,'main',.8,1.4,4.55,5,2.45,3.4],['Parcel','box',30,'main',-1.35,-.5,-.45,.4,4.15,4.7,RK],['Two books','box',34,'main',.3,1.02,-.4,.4,4.15,4.5,RK],['White bottle','plastic',24,'main',1.05,1.4,-.3,.2,4.15,4.9,RK],['Folded jumpers','cloth',8,'main',-1.35,-.45,-.5,.5,5.82,6.6,SH],['Storage box','box',36,'main',-.4,.45,-.5,.5,5.82,6.7,SH],['White towels','cloth',8,'main',.5,1.4,-.5,.5,5.82,6.6,SH],['Candle','glass',38,'kit',18.4,18.85,4.4,4.8,3.1,3.6],['Kettle','metal',70,'kit',18.5,19.5,3.8,4.5,3.1,4.2],['Wooden bowl','box',40,'kit',18.7,19.7,7.6,8.5,3.1,3.8],['Red tins','metal',62,'kit',19.5,20.4,2.5,3.1,3.1,4.1],['Toothbrushes','glass',36,'bath',-6.4,-5.9,3.1,3.55,2.92,3.8],['Soap pump','plastic',28,'bath',-6.4,-5.8,1.6,2,2.93,3.8],['Loo roll','cloth',7,'bath',-6.45,-5.95,.75,1.2,2.84,3.1],['Little spray','plastic',24,'bath',-6.4,-6,.3,.7,2.84,3.5]];
const SNACKS=[['Crisps','bag',26,'main',1.35,7.55,2.48],['Cat treats','bag',24,'main',2.38,13.14,4.14],['Popcorn','bag',28,'main',9.95,9.5,2.76],['Pizza','pizza',34,'kit',19.05,1.25,3.2],['Milk','plastic',32,'kit',18.7,6.95,3.17]];
const fallDir=q=>fallWay(q,1.3)||fallWay(q,.5),fallWay=(q,room)=>{let b=1e9,r=null;for(let k=0;k<24;k++){const a=k*Math.PI/12;for(let d=.1;d<3.2;d+=.1){const x=q.x+Math.cos(a)*d,y=q.y+Math.sin(a)*d;if(!clear(x,y,.22))break;if(under(x,y,q.base+.1)<q.base-1){let far=true;for(let e=0;e<room;e+=.1){const X=q.x+Math.cos(a)*(d+e),Y=q.y+Math.sin(a)*(d+e);if(!clear(X,Y,.15)||under(X,Y,q.base+.1)>q.base-1)far=false};if(far&&d<b-.01){b=d;r={dir:a,edge:d}}break}}}return r};
const S=18,SE=Math.sin(Math.atan(Math.SQRT1_2)),CE=Math.cos(Math.atan(Math.SQRT1_2)),AZ={main:Math.PI*1.75,kit:Math.PI*1.25,bath:Math.PI*1.75};
const cam=az=>{const fx=-Math.cos(az),fy=-Math.sin(az);return{az,fx,fy,rx:fy,ry:-fx}};
const proj=(c,x,y,z)=>{const g=x*c.fx+y*c.fy;return[S*(x*c.rx+y*c.ry),-S*(g*SE+z*CE),g*CE-z*SE]};
const unproj=(c,sx,sy,d)=>{const u=sx/S,v=-sy/S,g=v*SE+d*CE,z=v*CE-d*SE;return[u*c.rx+g*c.fx,u*c.ry+g*c.fy,z]};
return{F,N,inF,inPoly,inside,roomAt,clear,under,edges,openLine,flood,nearest,THINGS,SNACKS,fallDir,S,SE,CE,AZ,cam,proj,unproj}})();
