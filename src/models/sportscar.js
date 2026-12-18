import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI=Math.PI, TAU=PI*2, V=(...a)=>new T.Vector3(...a),mix=(a,b,t)=>a+(b-a)*t;
const material=(color,metalness=0,roughness=.5,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra});
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>add(p,new T.Group(),...a);
const shape=(p,m,g,...a)=>add(p,new T.Mesh(g,m),...a);
const box=(p,m,x,y,z,w,h,d,r=0)=>shape(p,m,r?new RoundedBoxGeometry(w,h,d,r>.025?2:1,r):new T.BoxGeometry(w,h,d),x,y,z);
function egg(p,m,x,y,z,a,b,c){let o=shape(p,m,new T.SphereGeometry(1,32,16),x,y,z);o.scale.set(a,b,c);return o}
function ring(p,m,x,y,z,r,t,n=80){return shape(p,m,new T.TorusGeometry(r,t,6,n),x,y,z)}
function disk(p,m,x,y,z,r,h,n=64){let o=shape(p,m,new T.CylinderGeometry(r,r,h,n),x,y,z);o.rotation.x=PI/2;return o}
function revolve(p,m,pts,n=96){const o=shape(p,m,new T.LatheGeometry(pts.map(x=>new T.Vector2(...x)),n));o.rotation.x=PI/2;return o}
function tube(p,m,pts,r=.005,n=32,k=7){
  let c=new T.CatmullRomCurve3(pts.map(a=>V(...a)));
  return shape(p,m,new T.TubeGeometry(c,n,r,k));
}
const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function patch(p,m,n,k,fn){
 const pos=[],uv=[],idx=[];
 for(let i=0;i<=n;i++) for(let j=0;j<=k;j++){
   const a=i*(k+1)+j;
   pos.push(...fn(i/n,j/k));uv.push(i/n,j/k);
   if(i*j)idx.push(a-k-2,a-1,a,a-k-2,a,a-k-1);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();m.side=T.DoubleSide;return shape(p,m,g);
}
function table(rows){
 return x=>{
  let i=0;while(i<rows.length-2&&rows[i+1][0]<x)i++;
  const a=rows[i],b=rows[i+1],c=rows[Math.max(0,i-1)],d=rows[Math.min(rows.length-1,i+2)];
  const h=b[0]-a[0],t=Math.min(1,Math.max(0,(x-a[0])/h));
  return a.map((v,k)=>mix(v,b[k],t*t*(3-2*t))+t*(1-t)*h*((1-t)*(b[k]-c[k])/(b[0]-c[0])-t*(d[k]-v)/(d[0]-a[0])));
 };
}
function art(w,h,draw,props={}){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const a=c.getContext('2d');a.textAlign='center';a.textBaseline='middle';draw(a,w,h);
 const map=new T.CanvasTexture(c);map.anisotropy=8;map.colorSpace=T.SRGBColorSpace;
 return material(0xffffff,.25,.35,{map,alphaTest:.45,...props});
}
function bake(p){
 p.updateMatrixWorld(true);
 const batches=new Map();
 p.traverse(o=>{
  if(!o.isMesh)return;
  let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
  g.applyMatrix4(o.matrixWorld);
  if(o.matrixWorld.determinant()<0){
   for(let attr of Object.values(g.attributes)){
    const a=attr.array,k=attr.itemSize;
    for(let i=0;i<a.length;i+=k*3)for(let j=i;j<i+k;j++){let t=a[j];a[j]=a[j+k];a[j+k]=t;}
   }
  }
  if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(g);
 });
 p.clear();for(const [m,gs] of batches)shape(p,m,gs.length===1?gs[0]:mergeGeometries(gs));
 return p;
}

export function porsche(){
 const car=new T.Group();
 const paint=new T.MeshPhysicalMaterial({color:0x064735,metalness:.72,roughness:.255,clearcoat:1,clearcoatRoughness:.13});
 const trim=material(0x131617,.30,.33),glassTrim=material(0x07090b,.4,.21),black=material(0x050606,.04,.65),tire=material(0x17191a,.04,.63),metal=material(0x9fa6ab,.87,.26),chrome=material(0xdce0e5,.95,.15),gold=material(0xe8bb79,.82,.263),brightGold=material(0xffcf8a,.79,.22),bronze=material(0x976634,.78,.35);
 const glass=material(0x293943,.18,.095,{transparent:true,opacity:.49,depthWrite:false,side:T.DoubleSide}),lens=material(0x4f8bb3,.09,.07,{transparent:true,opacity:.14,depthWrite:false});
 const tan=material(0xa45a2a,.06,.55),leather=material(0xcd8644,.05,.49),stitch=material(0x6e351d,.08,.7);
 const stop=material(0x970513,.32,.17,{emissive:0xe1000a,emissiveIntensity:.58}),red=material(0xe50c15,.31,.27,{emissive:0xfe0608,emissiveIntensity:1.85}),led=material(0xf8ffff,.18,.18,{emissive:0xe4faff,emissiveIntensity:5.5}),yellow=material(0xf5b105,.4,.31);
 const crest=art(192,256,c=>{
   c.fillStyle='#dcaf57';c.beginPath();c.moveTo(0,10);c.quadraticCurveTo(96,-10,192,10);c.lineTo(190,145);c.quadraticCurveTo(183,211,96,255);c.quadraticCurveTo(9,211,2,145);c.fill();
   c.fillStyle='#120c07';c.font='900 27px Arial';c.fillText('PORSCHE',96,29);
   for(let i=0;i<4;i++){c.fillStyle=i%2?'#14100a':'#b51916';c.fillRect(99,49+19*i,81,18);c.fillRect(20,126+17*i,73,16)}
   c.fillStyle='#1c160b';for(let i=0;i<3;i++){c.fillRect(14,54+25*i,58,8);c.fillRect(116,134+22*i,46,8)}
   c.fillStyle='#f5ce72';c.beginPath();c.ellipse(96,130,37,46,0,0,TAU);c.fill();c.fillStyle='#302413';c.font='bold 70px Georgia';c.fillText('♞',97,130);
 });
 const rotors=art(512,512,(a,w,h)=>{
   a.fillStyle='#918c87';a.fillRect(0,0,w,h);
   for(let r=80;r<256;r+=2){a.strokeStyle=r%6?'#a6a29c':'#787575';a.beginPath();a.arc(256,256,r,0,TAU);a.stroke()}
   a.fillStyle='#1c1a1b';
   for(let j=0;j<4;j++)for(let k=0;k<32;k++){let r=156+j*26,b=k*PI/16+j*.067;a.beginPath();a.arc(256+r*Math.cos(b),256+r*Math.sin(b),5,0,TAU);a.fill()}
 },{metalness:.62});
 function wheel(p,rear){
   const R=rear?.362:.346,W=rear?.314:.267,r=rear?.269:.258;
   const o=group(p,rear?-1.232:1.22,R,rear?.938:.911);
   revolve(o,tire,[[r-.01,-W],[R-.032,-W],[R-.012,-W+.009],[R-.002,-W+.025],[R,-W+.045],[R,-.046],[R-.002,-.025],[R-.013,-.011],[R-.037,.001],[r+.012,.002],[r-.004,-.006]]);
   for(let i=0;i<4;i++)ring(o,black,0,0,-.063-i*(W-.126)/3,R-.001,.003);
   for(let i=0;i<2;i++)ring(o,trim,0,0,.001,r+.01+i*.044,.0017);
   disk(o,black,0,0,-.189,r,.06);disk(o,black,0,.041,-W-.021,R+.019,.022);
   revolve(o,bronze,[[r-.007,-W],[r-.002,-W],[r,-.013],[r-.006,.003],[r-.017,.002],[r-.019,-.185]]);
   ring(o,brightGold,0,0,.002,r-.008,.0065);ring(o,gold,0,0,.001,r-.017,.004);
   disk(o,metal,0,0,-.071,r-.041,.016);shape(o,rotors,new T.CircleGeometry(r-.042,80),0,0,-.061);
   disk(o,trim,0,0,-.059,.105,.008);
   box(o,yellow,rear?.159:-.159,.016,-.041,.072,.235,.04,.021);
   const spoke=(ang,s)=>{
     const at=(t,u)=>{
       let a=ang+s*(.054+.116*t*t),r1=mix(.046,r-.016,t),w=.0115-.004*t;
       return [r1*Math.cos(a)-Math.sin(a)*w*u,r1*Math.sin(a)+Math.cos(a)*w*u,.006-.026*(1-t)**2-.004*t*t+.003*(1-u*u)];
     };
     patch(o,gold,8,3,(t,u)=>at(t,u*2-1));
     for(let q of [-1,1])patch(o,bronze,8,1,(t,u)=>{let a=at(t,q);a[2]-=.017*u;return a});
   };
   for(let i=0;i<10;i++){const a=TAU*i/10;spoke(a,-1);spoke(a,1)}
   disk(o,gold,0,0,-.018,.069,.024);ring(o,brightGold,0,0,-.004,.060,.004,36);
   disk(o,trim,0,0,-.002,.046,.017,12);disk(o,black,0,0,.007,.029,.005,28);ring(o,metal,0,0,.01,.029,.0028,36);
   shape(o,crest,new T.PlaneGeometry(.032,.04),0,0,.011);
 }

 // The chassis is lofted between longitudinal stations. X increases towards the headlights.
 // Station, half track, fender crown, belt height, centre height, glass sill width.
 const profile=table([
   [-2.245,.89,.706,.697,.704,.681],[-2.18,.912,.774,.751,.759,.691],[-2.02,.948,.833,.81,.8,.705],
   [-1.70,.966,.886,.861,.856,.72],[-1.23,.965,.91,.875,.87,.737],[-.88,.938,.893,.86,.86,.747],
   [-.45,.896,.855,.834,.834,.765],[.1,.876,.839,.818,.817,.773],[.60,.895,.84,.803,.808,.766],
   [.96,.925,.86,.799,.782,.734],[1.3,.938,.875,.791,.739,.668],[1.59,.935,.851,.751,.690,.619],
   [1.82,.922,.79,.694,.634,.58],[2.04,.90,.670,.603,.570,.565],[2.17,.88,.561,.524,.517,.576],[2.234,.86,.499,.489,.486,.578],[2.26,.852,.461,.456,.454,.58],
   [2.27,.846,.426,.425,.425,.584]
 ]);
 const bend=(x,z)=>x-.277*Math.pow(Math.max(0,(x-1.58)/.69),1.84)*Math.pow(z/.89,3.05)+.194*Math.pow(Math.max(0,(-1.66-x)/.585),2)*Math.pow(z/.92,3.5);
 const arch=x=>{
   const rear=x<0, dx=x-(rear?-1.232:1.22), R=rear?.397:.383;
   return Math.abs(dx)<R?(rear?.362:.346)+Math.sqrt(R*R-dx*dx):.154;
 };
 function contour(x){
   const [,w,h,b,c,k]=profile(x),a=.154,d=h-a;
   return [[0,a,w-(a<.28?.055:.006)],[.10,a+d*.10,w-(a<.28?.026:0)],[.25,a+d*.25,w-.005],
     [.55,a+d*.55,w],[.72,a+d*.72,w-.006],[.84,a+d*.84,w-.019],[.938,a+d*.938,w-.048],
     [.984,a+d*.984,w-.083],[1,h,w-.118],[1.05,b,k]];
 }
 // Form a circular pocket in each fender in the lamp's local tangent frame.
 const lampCentre=V(1.923,.707,.683),lampN=V(.688,.725,.064).normalize(),lampU=V(0,1,0).cross(lampN).normalize(),lampV=lampN.clone().cross(lampU);
 const ease=T.MathUtils.smoothstep;
 function fair(x,y,z){
   if(x<1.47||y<.44||z<.33)return [x,y,z];
   const d=V(x,y,z).sub(lampCentre),depth=d.dot(lampN);
   const a=d.dot(lampU)/.154,b=d.dot(lampV)/.196,r=Math.hypot(a,b);
   if(r>1.87||depth<-.19)return [x,y,z];
   const roll=(1-ease(r,1.03,1.84))*ease(depth,-.19,-.111);
   const target=-.032+.029*ease(r,.75,1.022)-.031*ease(r,1.02,1.68);
   const offset=roll*(target-depth);
   return [x+offset*lampN.x,y+offset*lampN.y,z+offset*lampN.z];
 }
 function flank(x,u){
   const curve=table(contour(x)),[,y,z]=curve(u);
   if(x>.865&&u>1){
     const [,,,b,c,k]=profile(x);
     const tangent=b+2*(b-c)*(z-k)/k;
     return fair(bend(x,z),mix(y,tangent,ease(x,1.02,1.62)*ease(u,1.011,1.048)),z);
   }
   return fair(bend(x,z),y,z);
 }
 const deck=(x,v)=>{
   const [,,h,b,c,k]=profile(x),z=k*v,m=ease(x,.88,1.29)*(1-ease(x,1.86,2.22));
   const y=mix(c,b,v*v)+m*(.021*Math.pow(1-v*v,2)-.016*Math.exp(-((v-.689)**2)/.026)*(1-ease(v,.92,1)));
   return fair(bend(x,z),y,z);
 };
 function flankAt(x,y,offset=0){
   const h=profile(x)[2],a=.154,[,b,z]=flank(x,Math.max(0,Math.min(.964,(y-a)/(h-a))));
   return [bend(x,z),y,z+offset];
 }
 const roofLine=table([
   [-1.78,.845,.851,.712,.01],[-1.59,.917,.878,.696,.046],[-1.27,1.058,.935,.663,.08],
   [-.92,1.197,1.074,.617,.091],[-.65,1.276,1.165,.594,.077],[-.38,1.31,1.214,.581,.05],
   [-.13,1.311,1.229,.581,.007],[.105,1.281,1.209,.594,-.062],[.31,1.194,1.125,.627,-.092],
   [.63,.997,.962,.694,-.101],[.87,.855,.835,.743,-.074],[.98,.776,.791,.733,-.018]
 ]);
 const top=(x,v)=>{let [,c,e,w,bow]=roofLine(x);return [x+bow*v*v,c-(c-e)*(.60*v*v+.4*v**6),v*w]};
 const side=(x,t)=>{
   const [u,h,w]=top(x,1),[,,,b,,k]=profile(u);return [u,mix(b,h,t),mix(k,w,t)+.018*Math.sin(PI*t)];
 };
 for(const s of [-1,1]){
   const p=group(car);p.scale.z=s;
   wheel(p,false);wheel(p,true);
   const stations=[...sample(28,t=>mix(-2.245,-1.630,t)),...sample(60,t=>-1.232-.396999*Math.cos(t*PI)),...sample(60,t=>mix(-.8348,.8368,t)),...sample(60,t=>1.22-.382999*Math.cos(t*PI)),...sample(72,t=>mix(1.6035,2.27,t))];
   const sideProfile=(x,u)=>{
     const h=profile(x)[2],y=arch(x),v=(y-.154)/(h-.154);
     const t=u<.8?mix(v,.95,u/.8):.95+(u-.8)*.5;
     const [X,Y,z]=flank(x,t);
     return [X,Y,z+Math.max(0,(y-.42)*.058)*Math.pow(1-u,2)];
   };
   patch(p,paint,stations.length-1,56,(u,v)=>sideProfile(stations[Math.round(u*(stations.length-1))],v));
   for(const [f,l] of [[-2.245,-1.681],[.865,2.27]])patch(p,paint,88,42,(u,v)=>deck(mix(f,l,u),v));
   for(const [a,b,m] of [[-1.78,-1.575,paint],[-1.575,-.775,glass],[-.775,.114,paint],[.114,.893,glass],[.893,.98,paint]]){
     patch(p,m,30,18,(u,v)=>top(mix(a,b,u),v));
     if(m===glass)for(let t of [a,b])tube(p,glassTrim,sample(15,v=>top(t,v)),.012);
   }
   for(const [a,b,m] of [[-1.78,-1.218,paint],[-1.218,.78,glass],[.78,.98,paint]])patch(p,m,Math.ceil((b-a)*32),12,(u,v)=>side(mix(a,b,u),v));
   tube(p,paint,sample(48,u=>top(mix(-1.685,.918,u),1)),.029,60);
   tube(p,trim,sample(38,u=>side(mix(-1.217,.781,u),.948)),.014,52);
   tube(p,metal,sample(38,u=>side(mix(-1.217,.781,u),.941)),.005,52);
   tube(p,glassTrim,sample(35,u=>side(mix(-1.218,.78,u),0)),.014,46);
   tube(p,metal,sample(35,u=>side(mix(-1.218,.78,u),0)),.005,46);
   for(let x of [-1.218,-.493,.78])tube(p,glassTrim,sample(8,t=>side(x+.034*t,t)),x===-.493?.024:.013,10);
   for(const [x,r,y] of [[-1.232,.397,.362],[1.22,.383,.346]]){
     const line=sample(54,t=>{let u=x+r*Math.cos(t*PI),h=y+r*Math.sin(t*PI);return [u,h,sideProfile(x+r*.999998*Math.cos(t*PI),0)[2]]});
     tube(p,trim,line,.012,64);
     tube(p,paint,line.map(([x,y,z])=>[x,y+.006,z+.004]),.009,64);
     patch(p,black,64,2,(t,v)=>{let u=x+r*Math.cos(t*PI),h=y+r*Math.sin(t*PI);return [u,h,profile(u)[1]-.009-.35*v]});
   }
   patch(p,trim,60,3,(t,v)=>{let x=mix(-.858,.858,t);return [x,.136+.018*v,profile(x)[1]-.115+.116*v]});
   patch(p,paint,60,5,(t,v)=>{let x=mix(-.858,.858,t);return [x,.145+.088*v,profile(x)[1]-.012-.025*v-.014*Math.sin(PI*v)]});
   tube(p,black,[[.67,.822],[.707,.762],[.722,.629],[.695,.335],[.61,.234],[-.387,.234],[-.479,.282],[-.541,.542],[-.51,.785],[-.496,.84]].map(([x,y])=>flankAt(x,y,.003)),.004,60);
   const handle=flankAt(-.355,.733,.007);
   box(p,black,...handle,.163,.031,.017,.008);box(p,paint,handle[0],handle[1]+.003,handle[2]+.009,.146,.02,.014,.006);
   tube(p,trim,[[.542,.819,.759],[.504,.845,.82],[.457,.864,.904]],.027,12);
   egg(p,trim,.448,.893,.932,.096,.052,.106);
   egg(p,paint,.456,.906,.934,.093,.050,.109);
   egg(p,metal,.388,.898,.942,.012,.039,.082).rotation.y=.29;
   tube(p,chrome,[[.51,.891,.99],[.478,.889,1.033],[.433,.889,1.037]],.003,10);
   // Air inlet feeding the rear quarter.
   const scoop=table([[0,-.759,-.733,.298],[.20,-.807,-.699,.415],[.66,-.907,-.605,.634],[.92,-.942,-.594,.704],[1,-.898,-.658,.727]]);
   const intake=(t,v)=>{let [,a,b,y]=scoop(t);let x=mix(a,b,v);return flankAt(x,y,.009+.011*Math.sin(v*PI))};
   patch(p,black,24,10,intake);
   tube(p,trim,[...sample(16,t=>intake(t,0)),...sample(16,t=>intake(1-t,1))],.011,38);
   tube(p,paint,sample(16,t=>intake(t,1)),.014,20);
   tube(p,trim,sample(14,t=>intake(.13+.834*t,.35)),.012,19);
   tube(p,black,sample(52,t=>deck(mix(.943,2.112,t),.826-.142*t-.033*t**17)),.0034,52);
   tube(p,black,sample(18,t=>deck(2.112+.033*Math.sin(t*PI/2),.651*(1-t))),.0033,22);
   // Seats, contrast bolsters, inset stitching.
   box(p,tan,-.135,.387,.36,.546,.164,.479,.081);
   const seat=group(p,-.39,.69,.36);seat.rotation.z=.246;
   box(seat,tan,0,0,0,.15,.541,.455,.07);
   box(seat,leather,.068,0,0,.066,.477,.297,.033);
   for(let a of [-1,1]){
     egg(seat,tan,.076,-.006,a*.197,.086,.274,.063);
     tube(seat,stitch,[[.123,-.207,a*.161],[.138,0,a*.157],[.125,.195,a*.159]],.003,9);
   }
   for(let j=0;j<7;j++)box(seat,tan,.1,-.17+.051*j,0,.006,.004,.282,.002);
   box(seat,tan,0,.307,0,.175,.205,.299,.078);
   box(p,tan,.008,.59,.711,1.422,.455,.09,.043);
   box(p,stitch,.075,.697,.666,1.06,.074,.017,.008);
   box(p,metal,.212,.716,.652,.274,.017,.028,.008);
   box(p,leather,.003,.555,.633,.859,.087,.145,.037);
   box(p,trim,-.022,.586,.588,.461,.034,.064,.015);
   disk(p,trim,.429,.483,.653,.087,.033,40);
   ring(p,metal,.429,.483,.635,.084,.005,32);
   tube(p,tan,[[-.524,.842,.684],[-.477,.878,.666],[-.397,1.127,.582]],.012,18);
   for(let j=0;j<4;j++)box(p,trim,-.088+.053*j,.605,.59,.03,.013,.043,.003);
   tube(p,leather,sample(12,u=>[.158-u*.55,.797,.656]),.003,14);
   for(let j=0;j<5;j++)tube(seat,stitch,sample(8,t=>[.087+.002*Math.sin(t*PI),.29+j*.007,-.045+.09*t]),.0013,8,4);
   box(p,trim,.04,.802,.716,1.405,.044,.086,.018);
 }
 box(car,trim,-.03,.176,0,4.177,.088,1.266,.04);
 box(car,black,-.018,.297,0,1.88,.152,1.423,.065);
 box(car,trim,-1.18,.493,0,1.12,.57,1.349,.063);
 box(car,trim,-.901,.795,0,.539,.092,1.31,.04);
 box(car,tan,-.631,.633,0,.165,.393,1.282,.069);
 box(car,trim,.967,.466,0,.628,.524,1.411,.073);
 box(car,tan,.651,.663,0,.33,.186,1.428,.079);
 box(car,trim,.632,.762,0,.429,.103,1.454,.047);
 box(car,trim,-.065,.477,0,1.177,.186,.197,.039);
 egg(car,trim,.601,.811,.369,.201,.077,.199);
 const wheelhouse=group(car,.394,.738,.364);
 wheelhouse.rotation.z=.265;wheelhouse.rotation.y=-PI/2;
 ring(wheelhouse,trim,0,0,0,.168,.016);
 disk(wheelhouse,black,0,0,0,.068,.059);disk(wheelhouse,metal,0,0,.031,.024,.005);
 for(let a of [0,PI,-PI/2]){let g=group(wheelhouse);g.rotation.z=a;box(g,trim,.106,0,0,.11,.037,.019,.008)}
 for(const s of [-1,1]){
   tube(car,trim,sample(12,u=>{let [x,y,z]=top(.802+.029*u,-.083+.819*u);return [x,y+.007,s*z]}),.009,14);
 }
 box(car,black,.002,1.16,0,.053,.076,.24,.019);
 tube(car,trim,[[.018,1.166,0],[.025,1.198,0],[.121,1.227,0]],.009,8);
 // Centre console and the digital instrument panel.
 box(car,trim,.103,.572,0,.537,.047,.212,.015);
 box(car,glassTrim,.139,.598,0,.322,.012,.154,.005);
 box(car,metal,.138,.615,0,.055,.065,.063,.013);
 box(car,trim,.129,.645,0,.076,.033,.074,.015);
 box(car,tan,-.121,.559,0,.292,.089,.201,.035);
 for(let s of [-1,1]){
  box(car,metal,.149,.604,s*.081,.438,.006,.006,.003);
  for(let j=0;j<5;j++)box(car,trim,.052+.038*j,.608,s*.058,.025,.018,.026,.003);
 }
 const cluster=art(1024,240,(ctx,w,h)=>{
  ctx.fillStyle='#080b0f';ctx.fillRect(0,0,w,h);
  for(let j=0;j<5;j++){
   const r=j===2?112:89,x=106+j*204;
   ctx.strokeStyle='#928982';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,120,r,0,TAU);ctx.stroke();
   for(let k=0;k<30;k++){const a=k/29*4.8+2.25;ctx.fillStyle=k>24?'#fd4b30':'#e5e8df';ctx.fillRect(x+(r-11)*Math.cos(a),120+(r-11)*Math.sin(a),4,4)}
   ctx.lineWidth=5;ctx.strokeStyle='#ff4f29';ctx.beginPath();ctx.moveTo(x,120);ctx.lineTo(x-43,113-13*j);ctx.stroke();
  }
  ctx.fillStyle='#ffffff';ctx.font='bold 24px Arial';ctx.fillText('911',515,177);
 },{emissive:0x101010});
 shape(car,cluster,new T.PlaneGeometry(.396,.105),.458,.752,.37).rotation.y=-PI/2;
 box(car,glassTrim,.472,.75,.372,.026,.147,.432,.013);
 box(car,trim,.483,.698,-.064,.034,.157,.351,.014);
 box(car,glassTrim,.465,.698,-.064,.005,.14,.332,.002);
 box(car,chrome,.485,.681,-.449,.015,.007,.367,.003);
 for(let j=0;j<4;j++)box(car,trim,.483,.743+j*.01,-.437,.017,.006,.336,.002);
 shape(wheelhouse,crest,new T.PlaneGeometry(.036,.044),0,0,.04);
 for(let s of [-1,1])box(wheelhouse,chrome,.11*s,-.019,.009,.085,.005,.006,.002);
 // Bumper skins and splitter surfaces are bent in plan so the openings follow the fenders.
 for(const end of [-1]){
   const x=end>0?2.27:-2.245,[,w,h,b,c,k]=profile(x);
   for(const s of [-1,1]){
     const p=group(car);p.scale.z=s;
     patch(p,paint,48,13,(u,v)=>{
       let [X,Y,Z]=u<.69?deck(x,u/.69):flank(x,1.05-.26*(u-.69)/.31);
       return [X-.025*(1-v)*end,.15+(Y-.15)*v,Z];
     });
     patch(p,trim,36,8,(t,v)=>{
       let z=(w+.019)*t;return [bend(x,z)+(.026-.224*v)*end,.12+.018*v,z]
     });
     patch(p,trim,15,4,(t,v)=>{
       let z=w+.019;return [bend(x,z)+(.026-.224*t)*end,.12+.058*v,z]
     });
     patch(p,trim,40,4,(t,v)=>{
       let z=(w+.019)*t;return [bend(x,z)+(.026-.005*v)*end,.12+.055*v,z]
     });
   }
 }
 // A curved fascia with two recessed shutters and a floating lower lip.
 const satin=material(0x303535,.72,.30),carbon=material(0x101414,.5,.38),ice=material(0x539ab9,.59,.12,{emissive:0x3f7293,emissiveIntensity:.29});
 const fascia=(z,y)=>bend(2.27,z)+.006*Math.sin(PI*(y-.15)/.275)-.049*(1-ease(y,.145,.375))-.028*ease(z,.729,.859);
 const sq=(x,b)=>Math.sign(x)*Math.pow(Math.abs(x),b);
 for(const s of [-1,1]){
   const p=group(car);p.scale.z=s;
   patch(p,paint,62,26,(u,v)=>{
     const [X,Y,z]=u<.69?deck(2.27,u/.69):flank(2.27,1.05-.24*(u-.69)/.31);
     const y=mix(.156,Y,v);
     return [mix(fascia(z,y),X,ease(v,.781,1)),y,z];
   });
   const lip=(a,b)=>{
     const z=.872*a, wing=ease(a,.735,.989);
     const x=bend(2.27,z)+.032-.155*wing-.053*ease(a,.918,1);
     const y=.119+.012*ease(a,.38,.57)+.015*wing;
     return [x-.012*b,y+.047*b,z-.016*b*wing];
   };
   patch(p,trim,72,5,lip);
   patch(p,carbon,18,3,(u,v)=>{const [x,y,z]=lip(1,v);return [x-.208*u,y+.006*u,z-.014*u]});
   
   patch(p,carbon,72,5,(u,v)=>{let [x,y,z]=lip(u,0);return [x-.233*v,y+.014*v,z-.035*v]});
   patch(p,carbon,72,6,(u,v)=>{let [x,y,z]=lip(u,1);return [x-.167*v,y+.007*v,z-.026*v]});
   tube(p,satin,sample(45,t=>lip(t,.89)),.005,56);
   const radiator=(a,b)=>{
     const y=.167+.146*b+.013*a*a,z=a*(.351-.021*b)-.004*a**6;
     return [fascia(z,y)+.007,y,z]
   };
   patch(p,black,24,9,radiator);
   for(let i=0;i<5;i++)tube(p,trim,sample(16,t=>{let [x,y,z]=radiator(t,(i+.48)/5);return [x+.006,y,z]}),.006,18);
   for(let f of [.19,.57,.85])tube(p,black,sample(8,t=>radiator(f,t)),.007,8);
   tube(p,paint,sample(24,t=>radiator(t,1)),.014,24);
   // Rounded superelliptical intake section and the rolled painted shoulder around it.
   const vent=(u,v,offset=0)=>{
     const z=.576+u*.215-v*.018;
     const y=.284+v*.111+.017*u+.012*u*v;
     return [fascia(z,y)+.012+offset,y,z];
   };
   const aperture=(t,r,k)=>{
     const a=t*TAU;
     return vent(sq(Math.cos(a),.335)*r,sq(Math.sin(a),.39)*r,k);
   };
   patch(p,black,96,3,(t,v)=>aperture(t,v*1.015,0));
   patch(p,trim,96,8,(t,v)=>aperture(t,.966+v*.057,.041*v));
   patch(p,paint,96,14,(t,v)=>aperture(t,1.026+.214*v,.032-.055*ease(v,.013,1)));
   tube(p,carbon,sample(96,t=>aperture(t,1.008,.037)),.007,100);
   for(let j=0;j<5;j++){
     const u=-.8+.392*j;
     patch(p,carbon,10,3,(t,v)=>vent(u-.068*v+.026*t,(2*t-1)*.926,.006+.029*v));
     tube(p,satin,sample(12,t=>vent(u-.068+.026*t,(2*t-1)*.924,.035)),.008,13);
   }
   tube(p,trim,sample(24,t=>vent(-.81+1.594*t,-.42,.026)),.009,24);
   tube(p,glassTrim,sample(22,t=>vent(-.837+1.55*t,.874,.039)),.012,24);
   tube(p,metal,sample(22,t=>vent(-.82+1.522*t,.877,.047)),.004,24);
   // Segmented four-point optics behind a single, flush, slightly domed cover.
   const light=group(p,...lampCentre.toArray());
   light.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(lampU,lampV,lampN));
   light.scale.set(.154,.196,.122);
   disk(light,glassTrim,0,0,-.117,1.004,.243);
   ring(light,black,0,0,.001,.989,.024);
   ring(light,metal,0,0,.003,.934,.014);
   disk(light,black,0,0,.005,.922,.009);
   ring(light,trim,0,0,.013,.799,.017);
   for(let h of [-1,1]){
     for(let k of [-1,1]){
       const x=h*.348,y=k*.303;
       disk(light,satin,x,y,.045,.257,.057,32);
       disk(light,trim,x,y,.073,.223,.066,32);
       ring(light,metal,x,y,.091,.188,.016,32);
       egg(light,glassTrim,x,y,.109,.154,.141,.063);
       egg(light,ice,x,y,.165,.074,.063,.018);
       const strip=group(light,h*.348,k*.593,.116);
       strip.rotation.z=-.273*k*h;
       box(strip,ice,0,0,0,.459,.133,.039,.017);
       box(strip,led,0,0,.021,.418,.106,.047,.022);
     }
   }
   patch(light,lens,64,12,(t,r)=>[r*.955*Math.cos(TAU*t),r*.955*Math.sin(TAU*t),.024+.236*(1-r*r)]);
   const turn=flankAt(1.774,.446,.001);
   egg(p,trim,...turn,.105,.015,.008);
   egg(p,metal,turn[0],turn[1],turn[2]+.004,.097,.009,.008);
 }
 const badge=shape(car,crest,new T.PlaneGeometry(.064,.081),2.063,.574,0);
 badge.rotation.order='YXZ';badge.rotation.y=PI/2;badge.rotation.x=-1.21;
 // Tail, ribbed engine grille, raised wing, diffuser, and polished twin outlets.
 const rearX=z=>bend(-2.245,Math.abs(z))-.008;
 const belt=(m,r,y,offset=0,w=.847)=>tube(car,m,sample(54,t=>{let z=(t*2-1)*w;return [rearX(z)-offset,y+.012*(z/.86)**2,z]}),r,65);
 belt(glassTrim,.058,.615,.002);belt(stop,.028,.659,.044);belt(red,.011,.662,.067);
 const name=art(1024,96,c=>{c.fillStyle='#ecf1f2';c.font='bold 83px Arial';c.fillText('P O R S C H E',512,51)});
 let plate=shape(car,name,new T.PlaneGeometry(.772,.077),-2.317,.598,0);plate.rotation.y=-PI/2;
 const name2=art(640,128,c=>{c.fillStyle='#f5f5f0';c.font='italic bold 102px Georgia';c.fillText('turbo S',320,66)});
 plate=shape(car,name2,new T.PlaneGeometry(.362,.072),-2.256,.502,0);plate.rotation.y=-PI/2;
 box(car,trim,-1.91,.821,0,.324,.03,1.103,.014).rotation.z=.18;
 for(let j=-14;j<=14;j++)box(car,glassTrim,-1.899,.838,j*.036,.329,.022,.022,.008).rotation.z=.18;
 box(car,red,-1.899,.857,0,.325,.018,.051,.007).rotation.z=.18;
 for(let s of [-1,1]){
   const p=group(car);p.scale.z=s;
   box(p,trim,-2.021,.883,.406,.145,.181,.066,.021).rotation.z=-.22;
   patch(p,paint,26,24,(u,v)=>{
     const a=TAU*u;return [-2.069+.139*Math.cos(a)+v**4*.103,.959+.024*Math.sin(a)-.022*Math.cos(a)+v**4*.02,.82*v]
   });
   tube(p,paint,sample(22,t=>[-2.206+.103*t**4,.982+t**4*.02,.82*t]),.012,23);
   tube(p,trim,sample(22,t=>[-2.201+.103*t**4,.963+t**4*.02,.82*t]),.012,23);
   egg(p,paint,-1.967,.981,.817,.138,.026,.021).rotation.z=-.156;
   tube(p,stop,sample(18,t=>{let z=.523+.301*t;return [rearX(z)-.032,.609+.012*t,z]}),.035,19);
   patch(p,trim,36,8,(u,v)=>{let z=u*.861;return [rearX(z)-.009,.149+.205*v+.015*u,z]});
   tube(p,red,sample(16,t=>{let z=.511+.257*t;return [rearX(z)-.024,.386,z]}),.009,19);
   for(let z of [.527,.704]){
     const tail=group(p,rearX(z)-.018,.251,z);tail.rotation.y=.24;tail.scale.y=.82;
     disk(tail,black,0,0,0,.088,.095).rotation.y=-PI/2;
     ring(tail,chrome,-.054,0,0,.081,.008,48).rotation.y=PI/2;
     disk(tail,black,-.055,0,0,.071,.003).rotation.y=-PI/2;
   }
   for(let t of [.092,.26,.392])box(p,black,-2.16,.175,t,.267,.117,.017,.007).rotation.z=.22;
 }
 return bake(car);
}
