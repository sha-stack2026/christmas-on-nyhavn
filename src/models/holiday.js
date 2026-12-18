import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const PI=Math.PI, tau=PI*2;
const mat=(color,roughness=.48,metalness=.05)=>new T.MeshStandardMaterial({color,roughness,metalness});
function add(g,m,x,y,z){m.position.set(x,y,z);g.add(m);return m}
function group(g,x,y,z,rot=0){const p=add(g,new T.Group(),x,y,z);p.rotation.z=rot;return p}
function box(g,m,x,y,z,w,h,d,r=0){return add(g,new T.Mesh(r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),m),x,y,z)}
function disc(g,m,x,y,z,r,d,axis='z',n=32){let a=add(g,new T.Mesh(new T.CylinderGeometry(r,r,d,n),m),x,y,z);if(axis==='z')a.rotation.x=PI/2;if(axis==='x')a.rotation.z=PI/2;return a}
function hoop(g,m,x,y,z,r,t){return add(g,new T.Mesh(new T.TorusGeometry(r,t,8,64),m),x,y,z)}
function print(w,h,color,draw){
 const e=document.createElement('canvas');e.width=w;e.height=h;const c=e.getContext('2d');c.fillStyle=color;c.fillRect(0,0,w,h);
 draw(c);
 const tx=new T.CanvasTexture(e);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
 return new T.MeshStandardMaterial({map:tx,roughness:.73,side:T.DoubleSide});
}
function label(g,m,x,y,z,w,h,rot=0){let a=add(g,new T.Mesh(new T.PlaneGeometry(w,h),m),x,y,z);a.rotation.z=rot;return a}
function txt(c,t,x,y,size,color='#202831',weight=800,align='left',face='Arial',width=2000){c.fillStyle=color;c.font=weight+' '+size+'px '+face;c.textAlign=align;c.fillText(t,x,y,width)}
function center(c,t,x,y,size,color,face,width){txt(c,t,x,y,size,color,900,'center',face,width)}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function circle(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function poly(c,color,...ps){c.beginPath();for(let i=0;i<ps.length;i+=2)c.lineTo(ps[i],ps[i+1]);c.closePath();c.fillStyle=color;c.fill()}
function barcode(c,x,y,w,h){for(let i=0;i<w;){let step=2+Math.floor(Math.random()*6);rect(c,x+i,y,step,h,'#212126');i+=step+2+Math.random()*5}}
function grain(c,n=48000){for(let i=0;i<n;i++)rect(c,Math.random()*c.canvas.width,Math.random()*c.canvas.height,1+Math.random()*2,1,Math.random()>.5?'#49180215':'#ffffff30')}
const cream='#fff1cd',red='#bf2b27',navy='#142a38';
function sticker(city){
 return print(600,600,cream,c=>{
  rect(c,18,18,564,564,navy);rect(c,27,27,546,546,cream);
  c.save();c.beginPath();c.rect(39,39,522,410);c.clip();
  rect(c,0,0,600,450,city===0?'#efcf9d':city===1?'#f7b771':'#6cc5cf');
  circle(c,city===1?202:347,224,159,city===2?'#ffdf85':red);
  if(city===0){
   poly(c,navy,-10,422,159,345,262,211,326,211,435,347,630,413,630,470,0,470);
   poly(c,'#fdf2d6',170,331,262,211,326,211,400,304,344,278,356,310,296,253,245,316,249,277);
   poly(c,'#32566a',0,355,101,382,299,412,502,362,600,334,610,454,0,454);
   for(let i=0;i<12;i++)rect(c,i*69%560,363+i*7,72,3,cream);
  }else if(city===1){
   poly(c,'#b4412c',0,320,160,280,381,350,490,263,600,250,600,452,0,452);
   rect(c,350,52,8,390,navy);
   for(let i=0;i<5;i++){let y=100+64*i,r=87+i*19;rect(c,354-r*.46,y+17,r*.92,95,navy);
    for(let j=-2;j<=2;j++)rect(c,350+j*20,y+48,6,20,cream);
    poly(c,navy,354,y-15,354+r*.76,y+25,354+r,y+18,354+r*.82,y+41,354-r*.82,y+41,354-r,y+18,354-r*.76,y+25)}
   poly(c,navy,0,376,148,345,269,401,600,376,600,460,0,460);
  }else{
   rect(c,0,304,600,150,'#077583');
   for(let i=0;i<16;i++)rect(c,i*73%560,326+i*8,84,3,cream);
   poly(c,navy,86,460,184,160,199,166,121,455);
   for(let i=0;i<8;i++){c.save();c.translate(192,162);c.rotate(i*.785);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(121,-61,175,37);c.quadraticCurveTo(110,-7,0,12);c.fillStyle=navy;c.fill();c.restore()}
  }
  c.restore();center(c,['TOKYO','KYOTO','OKINAWA'][city],300,542,93,navy,'Arial',490);grain(c);
 });
}
function boarding(seat){
 return print(1200,474,'#fffbef',c=>{
  rect(c,0,0,1200,91,'#781321');rect(c,0,89,1200,8,'#c19a60');
  txt(c,'✈   FIRST CLASS',41,67,59,cream);txt(c,'BOARDING PASS',795,59,37,cream);
  txt(c,'DESTINATION',42,148,29,navy);txt(c,'JAPAN',34,284,145,navy);
  circle(c,593,232,69,red);txt(c,'SEAT',773,145,28,navy);txt(c,seat,744,256,90,navy);
  for(let i=115;i<452;i+=23)rect(c,888,i,3,15,'#8f8982');
  center(c,'HND',1041,198,76,navy);barcode(c,926,228,228,128);
  txt(c,'TOKYO   /   KYOTO   /   OKINAWA',39,354,40,navy);
  txt(c,'14 NIGHTS      •      ROUND TRIP',43,437,38,red);
  center(c,'JAPAN     JP',1042,414,30,navy);grain(c,34000);
 });
}
export function japan(){
 const g=new T.Group(),body=mat(0xf2dfb9,.34,.43),cherry=mat(0x77101d,.31,.41),ox=mat(0x441018,.46,.12),gold=mat(0xc79753,.23,.81),metal=mat(0xd9d6c7,.25,.92),rim=mat(0x393839,.26,.69),rubber=mat(0x171415,.77,.04),ivory=mat(0xfff2d3);
 box(g,body,0,0,0,2.64,3.38,1.49,.235);
 for(let s of [-1,1]){
  for(let i=-6;i<=6;i++)box(g,body,.178*i,0,s*.738,.096,Math.abs(i)>4?2.505:3.017,.095,.047);
  for(let x of [-1,1])for(let y of [-1,1]){
   box(g,cherry,x*1.111,y*1.48,s*.535,.466,.477,.469,.144);
   for(const a of [-1,1])disc(g,gold,x*1.11+.084*a,y*1.497,s*.77,.031,.013);
  }
 }
 box(g,cherry,0,0,0,2.686,3.427,.323,.08);
 box(g,ox,0,0,0,2.708,3.444,.054,.017);
 for(let s of [-1,1]){
  box(g,gold,0,0,s*.109,2.697,3.436,.032,.012);
  for(let y of [-1,1]){
   box(g,ox,s*1.33,y*.998,0,.096,.445,.453,.046);
   box(g,gold,s*1.384,y*.998,0,.038,.363,.368,.019);
   box(g,metal,s*1.414,y*.998,0,.039,.275,.208,.014);
   box(g,rim,s*1.434,y*.998,0,.009,.057,.094,.004);
   const x=1.002*s,z=.451*y;
   disc(g,rim,x,-1.719,z,.137,.15,'y');
   box(g,ox,x,-1.844,z,.123,.24,.255,.048);
   for(let a of [-1,1]){
    disc(g,rubber,x+.096*a,-1.912,z,.183,.102,'x');
    disc(g,rim,x+.153*a,-1.912,z,.129,.017,'x');
    disc(g,gold,x+.167*a,-1.912,z,.066,.015,'x');
   }
  }
  const p=s*.536;
  box(g,rim,p,1.694,-.46,.171,.066,.168,.021);
  box(g,metal,p,2.002,-.46,.095,.669,.102,.022);
  box(g,cherry,p,2.323,-.46,.158,.185,.17,.038);
  box(g,gold,p,1.728,0,.22,.087,.248,.037);
  box(g,ox,p,1.797,0,.13,.189,.18,.047);
  box(g,gold,1.351,.493*s,0,.073,.2,.246,.032);
  box(g,ox,1.416,.493*s,0,.158,.118,.177,.042);
 }
 box(g,cherry,0,2.373,-.46,1.258,.159,.184,.071);
 box(g,gold,0,2.451,-.46,.292,.03,.11,.014);
 box(g,ox,0,1.875,0,1.166,.112,.185,.049);
 box(g,ox,1.502,0,0,.105,1.075,.16,.052);
 const badge=print(800,192,'#6d1019',c=>{center(c,'J A P A N',400,147,144,cream,'Georgia',718)});
 box(g,gold,0,1.258,.799,1.181,.317,.057,.023);
 label(g,badge,0,1.258,.832,1.127,.269);
 for(const [i,x,y,r,w] of [[0,-.579,.58,.125,.911],[1,.563,-.92,.117,.785],[2,-.47,-.985,-.117,.806]]){
  label(g,sticker(i),x,y,.799,w,w,r);
 }
 for(let i=0;i<2;i++){
  let p=group(g,i?-.148:.149,i?-.231:.054,.837+i*.025,i?.108:-.165);
  box(p,ivory,0,0,0,1.952,.776,.017,.008);
  label(p,boarding(i?'01A':'01B'),0,0,.0095,1.946,.768);
 }
 // Leather retaining band across the lower edge of the passes.
 box(g,cherry,0,-.549,.885,2.645,.11,.038,.019);
 for(let s of [-1,1]){box(g,gold,0,-.549+s*.037,.907,2.595,.007,.003);box(g,cherry,1.324*s,-.549,.517,.047,.113,.797,.022);disc(g,gold,s*1.201,-.55,.909,.027,.014)}
 // Leather luggage tag on its own curved tether.
 const curve=new T.CatmullRomCurve3([new T.Vector3(.38,1.906,.06),new T.Vector3(.659,1.85,.356),new T.Vector3(.8,1.694,.748),new T.Vector3(.899,1.345,.854)]);
 add(g,new T.Mesh(new T.TubeGeometry(curve,24,.026,8),ox),0,0,0);
 const t=group(g,.797,1.01,.841,-.288);
 box(t,ox,0,0,0,.489,.872,.062,.03);
 label(t,print(420,762,'#912420',c=>{
  c.strokeStyle='#ddab67';c.lineWidth=5;c.setLineDash([10,7]);c.strokeRect(17,19,386,727);
  center(c,'14',210,385,236,cream,'Georgia');center(c,'NIGHTS',210,465,69,cream);rect(c,65,505,290,4,cream);center(c,'FOR TWO',210,613,62,cream);
 }),0,0,.032,.481,.858);
 disc(t,ox,0,.319,.034,.048,.008);hoop(t,gold,0,.319,.04,.051,.012);
 const back=print(900,465,cream,c=>{circle(c,450,177,111,red);center(c,'日本',450,416,116,navy)});
 label(g,back,0,.15,-.801,1.53,.798).rotation.y=PI;
 return g;
}
function cover(back=false){
 return print(1000,1500,'#aaa9a3',c=>{
  const ink='#18191a',line=(...p)=>{c.strokeStyle=ink;c.lineWidth=4;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()};
  rect(c,27,0,6,1500,'#64635e');rect(c,36,0,6,1500,'#cbcac4');
  txt(c,'OFFICE LEISURE DIVISION',85,82,37,ink,700,'left','monospace');txt(c,'VOL. 01',921,82,34,ink,500,'right','monospace');
  line(82,115,930,115);
  if(back){
   txt(c,'CONTENTS',85,253,91,ink);
   for(const [i,t] of ['An empty parking space','A closed filing cabinet','The back of a receipt','One beige wall','A second beige wall','Notes'].entries()){
    txt(c,t,83,394+i*107,53,ink,400);txt(c,'0'+(i+1),925,394+i*107,45,ink,400,'right','monospace');
   }
   line(82,1100,930,1100);txt(c,'Printed in grayscale.',85,1194,51,ink,600);
  }else{
   ['A COLORING','BOOK FOR','PEOPLE WHO','HATE FUN'].forEach((s,i)=>txt(c,s,78,264+i*135,132,ink,900,'left','Arial',858));
   line(82,723,930,723);
   rect(c,84,770,844,427,'#bebdb6');
   c.strokeRect(84,770,844,427);
   line(84,824,928,824);line(84,848,928,848);
   for(let i=170;i<920;i+=194)line(i,824,i+9,848);
   line(146,1197,329,849,351,849,184,1197);line(855,1197,675,849,652,849,819,1197);
   line(379,914,395,885,623,885,640,914,379,914,379,932,640,932,640,914);
   line(391,932,391,947,435,947,435,932);line(589,932,589,947,629,947,629,932);
   for(let x of [429,578]){c.beginPath();c.ellipse(x,902,9,4,0,0,tau);c.stroke()}
   txt(c,'FIG. 1   UNOCCUPIED PARKING SPACE',86,1252,37,ink,600,'left','monospace');
  }
  line(82,1292,930,1292);txt(c,'2 × 3 INCHES',85,1370,46,ink);txt(c,'NO PENCILS OR CRAYONS INCLUDED',86,1440,27,ink,600,'left','monospace');
  rect(c,671,1321,254,144,'#e2e1dc');barcode(c,689,1337,215,85);center(c,'0  00000  00001  7',800,1452,22,ink,'monospace');
  grain(c,165000);
  const gr=c.createLinearGradient(0,0,92,0);gr.addColorStop(0,'#00000038');gr.addColorStop(.24,'#ffffff3d');gr.addColorStop(1,'#ffffff00');rect(c,0,0,92,1500,gr);
 });
}
function quarter(g){
 const q=group(g,1.215,-1.022,.241,-.096),silver=mat(0xbec1bf,.38,.78);
 q.rotation.y=-.173;
 disc(q,silver,0,0,0,.4775,.069,'z',128);
 for(let i=0;i<119;i++){const r=i/119*tau;box(q,silver,.477*Math.cos(r),.477*Math.sin(r),0,.009,.008,.067).rotation.z=r}
 for(const k of [1,-1])hoop(q,silver,0,0,k*.034,.46,.011);
 const face=print(900,900,'#a9aba8',c=>{
  const arc=(s,angle,step,r,size,back=false)=>{
   [...s].forEach((ch,i)=>{c.save();c.translate(450,450);c.rotate(angle+step*i);c.translate(0,-r);if(back)c.rotate(PI);center(c,ch,0,0,size,'#efefed','Georgia');c.restore()});
  };
  c.shadowColor='#15171b';c.shadowBlur=3;c.shadowOffsetY=6;
  arc('UNITED STATES OF AMERICA',-1.326,.115,342,56);
  arc('QUARTER DOLLAR',4.16,-.157,392,63,true);
  center(c,'E PLURIBUS UNUM',450,226,35,'#eee','Georgia');
  for(const s of [1,-1]){
   c.save();c.translate(450,430);c.scale(s,1);
   for(let i=0;i<11;i++)poly(c,'#e5e5e3',6,-82,170,-158,322-i*15,-148+i*34,275-i*16,-102+i*31,9,65);
   for(let i=0;i<7;i++){c.save();c.translate(0,89);c.rotate((i+1)*-.103);c.beginPath();c.ellipse(0,62,11,77,0,0,tau);c.fillStyle='#ebebe8';c.fill();c.restore()}
   for(let i=0;i<8;i++){c.save();c.rotate(.108*i);c.beginPath();c.ellipse(29,249,40,14,.4,0,tau);c.fillStyle='#dbdcd9';c.fill();c.restore()}
   c.restore();
  }
  poly(c,'#e2e4de',383,351,443,310,533,368,524,489,454,557,377,472);
  for(let i=0;i<7;i++)rect(c,393+17*i,385,6,94,'#878887');
  poly(c,'#f3f3f1',391,358,423,281,482,267,539,289,490,299,515,366);circle(c,472,285,5,'#555');
  grain(c,60000);
 });
 face.metalness=.59;face.roughness=.41;face.bumpMap=face.map;face.bumpScale=.004;
 add(q,new T.Mesh(new T.CircleGeometry(.45,112),face),0,0,.035);
 const flip=add(q,new T.Mesh(new T.CircleGeometry(.45,112),face),0,0,-.035);flip.rotation.y=PI;
}
export function book(){
 const g=new T.Group(),paper=mat(0xe4e0d2,.92),gray=mat(0xa8a69e,.86);
 const p=group(g,0,0,0);
 for(let i=0;i<27;i++)box(p,i%4?paper:mat(0xc5bfb1,.86),.004,0,(i-13)*.0063,1.957+Math.sin(i*3.6)*.006,2.966,.00621,.002);
 for(let s of [1,-1])box(p,gray,0,0,s*.091,2,3,.014,.006);
 box(p,gray,-.983,0,0,.052,2.999,.196,.019);
 label(p,cover(),0,0,.099,1.999,2.998);
 label(p,cover(true),0,0,-.099,1.999,2.998).rotation.y=PI;
 const spine=print(1300,80,'#999891',c=>{center(c,'A COLORING BOOK FOR PEOPLE WHO HATE FUN     /     01',650,57,45,'#131416','Arial',1220)});
 let l=label(p,spine,-1.011,0,0,2.955,.145);l.rotation.order='YXZ';l.rotation.y=-PI/2;l.rotation.z=-PI/2;
 quarter(g);
 return g;
}
