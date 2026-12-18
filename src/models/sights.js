import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const v=(...a)=>new T.Vector3(...a),mat=(color,roughness=.39,metalness=.28,emissive=0)=>new T.MeshStandardMaterial({color,roughness,metalness,emissive,side:T.DoubleSide}),pi=Math.PI;
function shop(){
 let parts=new Map;
 function put(m,g,x,y,z){if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g.translate(x,y,z));return g}
 function box(m,x,y,z,w,h,d,r){return put(m,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),x,y,z)}
 function rod(m,a,b,r,s=r,k=9){const p=v(...a),q=v(...b),c=p.clone().lerp(q,.5),axis=q.clone().sub(p),g=new T.CylinderGeometry(s,r,axis.length(),k);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),axis.normalize()));return put(m,g,c.x,c.y,c.z)}
 function grid(m,u,n,fn){
  const g=new T.PlaneGeometry(1,1,u,n),p=g.attributes.position;
  for(let j=0;j<=n;j++)for(let i=0;i<=u;i++)p.setXYZ(j*(u+1)+i,...fn(i/u,j/n));g.computeVertexNormals();return put(m,g,0,0,0)
 }
 function finish(){let result=new T.Group();for(const [m,gs]of parts){const merged=mergeGeometries(gs.map(g=>g.index?g.toNonIndexed():g));result.add(new T.Mesh(merged,m))}return result}
 return{rod,box,grid,finish,put}
}
const signs=[-1,1],red=mat(0xdf3014,.31,.38),white=mat(0xfef8ec),gold=mat(0xd89941,.23,.8),dark=mat(0x181b24,.35,.48),glass=mat(0x143343,.16,.52),brass=mat(0xedb864,.48,.55),chrome=mat(0xdbdee1,.25,.9),light=mat(0xffeb92,.3,.1,0xffb83a),beacon=mat(0xff3007,.28,.22,0xff0c00);
export function tokyo(){
 const {rod,box,finish}=shop();
 // Tapered four-sided trusses and cutaway arch below the main deck.
 const rings=[[0,.982],[.31,.842],[.62,.716],[.91,.605],[1.18,.512],[1.46,.43],[1.74,.369],[2,.324],[2.26,.288],[2.47,.26],[2.67,.245],[2.96,.21],[3.24,.184],[3.49,.16],[3.74,.139],[3.97,.12],[4.21,.107],[4.47,.086],[4.75,.068],[5.01,.052]];
 for(let side=0;side<4;side++){
  const pt=(x,h,z)=>[[x,h,z],[-z,h,x],[-x,h,-z],[z,h,-x]][side];
  for(let i=0;i<rings.length-1;i++){
   const [a,w]=rings[i],[b,e]=rings[i+1],m=([4,5,9,10,13,14,17].includes(i))?white:red;
   const r=.009+w*.035;
   rod(m,pt(-w,a,w),pt(-e,b,e),r,r*.9);
   if(i>=3)rod(m,pt(-w,a,w),pt(w,a,w),r*.57);
   for(let s of signs){
    let l=i<3?.65:i===3?.51:i===4?.29:0,h=i<2?.65:i===2?.51:i===3?.29:0;
    let p=pt(s*l*w,a,w),q=pt(s*h*e,b,e);
    if(l)rod(m,p,q,r*.8);
    rod(m,p,pt(s*e,b,e),r*.45);rod(m,q,pt(s*w,a,w),r*.45);
    if(i<5)rod(m,p,pt(s*w,a,w),r*.61);
   }
   if(i%2===0)rod(i%4?beacon:light,pt(-w,a,w+.01),pt(-w,a+.048,w+.01),.025);
  }
  const p=pt(.788,.052,.788);
  box(dark,p[0],.029,p[2],.514,.146,.514,.021);box(red,p[0],.14,p[2],.382,.086,.382);
 }
 for(const [y,w,h]of [[2.52,.898,.379],[4.45,.481,.28]]){
  box(glass,0,y,0,w,h,w,.025);
  for(let j of signs){
   for(let i=-7;i<=7;i++){
    box(i%5?white:light,w*i/15,y,w*j/2,.011,h,.012);
    box(i%5?white:light,w*j/2,y,w*i/15,.012,h,.011);
   }
   box(white,0,y+j*h*.455,0,w*1.07,h*.15,w*1.07,.012);
   box(light,0,y+j*h*.344,0,w*1.034,.016,w*1.034);
  }
  box(red,0,y,0,w*1.048,h*.12,w*1.048);
 }
 for(let i=0;i<9;i++)rod(i%2?white:red,[0,4.85+i*.133,0],[0,4.99+i*.133,0],.074-i*.007,.067-i*.007);
 rod(beacon,[0,6.035,0],[0,6.113,0],.025);
 return finish();
}
export function kyoto(){
 const{rod,box,grid,finish,put}=shop(),ver=mat(0xcc3214,.409,.18),cord=mat(0xdfb465,.78,.05);
 for(let s of signs){
  let p=y=>[s*(1.55-y*.041),y,0];
  rod(ver,p(0),p(3.675),.229,.192,40);
  rod(dark,p(0),p(.83),.24,.228,40);
  for(let y of [.047,.803,2.79,3.331,3.56])rod(gold,p(y),p(y+.039),y>2?.216:.25,undefined,40);
  rod(dark,p(3.372),p(3.545),.242,.299,40);
  rod(ver,p(3.535),p(3.643),.316,.316,40);
  box(dark,s*2.065,2.693,0,.04,.22,.235);
  for(let z of signs)rod(brass,[s*1.448,2.692,z*.192],[s*1.448,2.692,z*.227],.07,.063,24);
 }
 box(ver,0,2.69,0,4.113,.216,.22,.012);
 box(ver,0,3.203,0,.222,.865,.16);
 // Swept upper lintel, dressed with copper eaves and a gilded pinstripe.
 for(const [material,y,h,d,w]of [[ver,3.695,.21,.386,2.465],[gold,3.815,.046,.433,2.51],[dark,3.91,.176,.535,2.62]]){
  // Add subdivisions so the upturned ends are smoothly curved.
  const fresh=put(material,new T.BoxGeometry(w*2,h,d,56,2,2),0,y,0);const f=fresh.attributes.position;
  for(let i=0;i<f.count;i++)f.setY(i,f.getY(i)+.175*(f.getX(i)/w)**4);
  fresh.computeVertexNormals();
 }
 const c=document.createElement('canvas');c.width=330;c.height=610;const ctx=c.getContext('2d');
 ctx.fillStyle='#191619';ctx.fillRect(0,0,330,610);ctx.fillStyle='#ffde86';ctx.textAlign='center';ctx.font='bold 137px serif';
 [...'伏見稲荷'].forEach((ch,i)=>ctx.fillText(ch,165,136+i*144));
 const ink=mat(0xffffff,.55,.22);ink.map=new T.CanvasTexture(c);ink.map.colorSpace=T.SRGBColorSpace;
 for(let z of signs){box(gold,0,3.229,.179*z,.468,.84,.133,.018);box(ink,0,3.229,.251*z,.402,.756,.017)}
 const sag=x=>2.227+.17*(x/1.464)**2;
 for(let i=0;i<100;i++){let x=-1.46+i*.0292;rod(i%3===0?brass:cord,[x,sag(x),.199],[x+.03,sag(x+.03),.199],.043,.035)}
 for(let i=-2;i<=2;i++)for(let j=0;j<4;j++){
  const x=.501*i,y=sag(x)-.036-.084*j;
  grid(white,1,1,(u,t)=>[x+.084*u+(j%2?1-t:t)*.052-.067,y-t*.103,.197+(j%2?t:1-t)*.04])
 }
 return finish();
}
export function okinawa(){
 const{rod,box,grid,finish}=shop(),sail=mat(0xfffcf3,.65,.04),teak=mat(0xab7541,.48,.12),trim=mat(0x09637a,.3,.33),seam=mat(0xb9c6bf,.57,.08);
 // Twin flared hulls with fine bows at the positive X end.
 for(let s of signs){
  const z=s*.922;
  const half=t=>.306*(1-t**3.7);
  const hull=(t,u)=>[-2.27+4.653*t-.18*(1-u)*t,.17+.092*t-.688*(1-u)*(.76+.24*Math.sin(t*pi)),z+half(t)*(.21+.79*u**.4)];
  for(let k of signs){
   const side=(t,u)=>{let [x,y,a]=hull(t,u);return [x,y,z+k*(a-z)]};
   grid(white,44,12,side);
   grid(trim,44,1,(t,u)=>{let [x,y,a]=side(t,.285+.075*u);return[x,y,a+k*.006]});
   grid(glass,36,1,(t,u)=>{let [x,y,a]=side(.102+t*.61,.644+.193*u);return[x,y,a+k*.007]});
  }
  for(let j of [0,1])grid(white,44,1,(t,u)=>{let [x,y,a]=hull(t,j);return[x,y,z+(a-z)*(u*2-1)]});
  grid(white,16,1,(u,t)=>{let[x,y,a]=hull(0,u);return [x,y,z+(a-z)*(t*2-1)]});
  let prev;
  for(let i=0;i<=10;i++){
   const t=.955*i/10,p=[-2.22+t*4.64,.415+.092*t,z+s*(half(t)-.055)];
   rod(chrome,[p[0],p[1]-.25,p[2]],p,.008);if(prev)rod(chrome,prev,p,.006);prev=p;
  }
  rod(chrome,[.284,4.93,0],[-.623,.259,z],.008);
  rod(dark,[.284,4.72,0],[-2.106,.183,z],.006);
  box(white,-1.313,.368,s*.713,.61,.284,.192,.048);
  box(chrome,-.239,.817,s*.591,.109,.071,.176,.024);
 }
 box(white,-.607,.091,0,3.061,.214,1.76,.065);
 box(teak,-1.495,.203,0,1.183,.026,1.317,.009);
 for(let i=-7;i<=7;i++)box(dark,-1.494,.218,i*.085,1.17,.004,.005);
 box(white,-.137,.319,0,1.882,.286,1.56,.09);
 box(glass,-.212,.566,0,1.659,.342,1.467,.131);
 for(let x of [-.882,-.297,.15,.476])box(white,x,.571,0,.041,.321,1.471);
 for(let z of signs)rod(chrome,[-1.689,.222,z*.647],[-1.547,.739,z*.647],.018);
 box(white,-.55,.76,0,2.553,.088,1.656,.044);
 box(glass,-.817,.807,0,.697,.014,1.018,.007);
 rod(white,[2.021,.211,-.932],[2.021,.211,.932],.047);
 for(let i=-24;i<=24;i++)rod(seam,[.872,.197,i*.024],[2.021,.209,i*.024],.006);
 rod(chrome,[.284,.766,0],[.284,5.166,0],.046,.023,24);
 rod(chrome,[.293,.982,0],[-1.971,1.082,.187],.043);
 rod(dark,[.286,5.132,0],[2.074,.216,0],.009);
 rod(beacon,[.284,5.155,0],[.284,5.201,0],.024);
 for(let fore of [true,false]){
  const p=(u,t)=>fore?[2.055-(1.77*t)-1.506*u*(1-t),.321+4.604*t+.493*u*(1-t),-.265*Math.sin(pi*u)*(1-t)]:[.226-(2.143-1.905*t)*u,1.058+4.023*t+(.104-.047*t)*u,(.174*u+.332*Math.sin(pi*u))*(1-t)];
  grid(sail,28,24,p);
  for(let j=0;j<10;j++){
   let t=j*.099;grid(j===0?trim:seam,26,1,(u,w)=>{let[x,y,z]=p(u,t+w*(j===0?.019:.0021));return[x,y,z+.003]})
  }
  for(let i of [0,1])rod(seam,p(i,0),p(i,1),.009);
 }
 return finish();
}
