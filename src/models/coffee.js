import * as T from 'three';
let card;
const tx=new T.TextureLoader();
export function coffee(){
 if(card)return card.clone();
 const g=card=new T.Group(),w=2,h=1.262,r=.075;
 const outline=new T.Shape();
 outline.moveTo(-w/2+r,-h/2);
 for(let i=0;i<4;i++){
  const x=[1,1,-1,-1][i]*(w/2-r),y=[-1,1,1,-1][i]*(h/2-r);
  outline.absarc(x,y,r,(i-1)*Math.PI/2,i*Math.PI/2,false)
 }
 const core=new T.ExtrudeGeometry(outline,{steps:1,depth:.015,bevelEnabled:true,bevelSegments:4,bevelThickness:.003,bevelSize:.003});
 const edge=new T.Mesh(core,new T.MeshStandardMaterial({color:0xe7bd76,roughness:.28,metalness:.92}));edge.position.z=-.0075;g.add(edge);
 const geo=new T.ShapeGeometry(outline,28),uv=geo.attributes.uv,po=geo.attributes.position;
 for(let i=0;i<uv.count;i++)uv.setXY(i,po.getX(i)/w+.5,po.getY(i)/h+.5);
 const face=(tex,side)=>{
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 const m=new T.MeshPhysicalMaterial({map:tex,roughness:.39,metalness:.065,clearcoat:.48,clearcoatRoughness:.18,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.08});
 const paper=new T.Mesh(geo,m);paper.position.z=side*.0108;paper.rotation.y=side<0?Math.PI:0;g.add(paper);
 };
 face(tx.load('./assets/prizes/coffee.webp'),1);
 const c=document.createElement('canvas');c.width=1600;c.height=1010;const a=c.getContext('2d');
 a.fillStyle='#07412e';a.fillRect(0,0,c.width,c.height);
 a.fillStyle='#121713';a.fillRect(0,102,1600,186);
 a.fillStyle='#ffe5a6';a.font='bold 35px "Arial"';a.fillText('S T A R B U C K S     ✦     3 6 5    D A Y S',95,394);
 a.font='104px Georgia';a.fillText('One more for the road.',89,559);
 a.fillStyle='#fffaeb';a.font='47px Georgia';a.fillText('Any drink. Any size. As often as you like.',94,660);
 a.fillStyle='#d9c384';a.fillRect(95,770,1410,2);a.font='bold 32px monospace';
 a.fillText('THE LAST FERRY   /   WHITE ELEPHANT',95,869);
 a.textAlign='right';a.fillText('GAME PROP   •   NO CASH VALUE',1505,869);
 face(new T.CanvasTexture(c),-1);return g.clone();
}
