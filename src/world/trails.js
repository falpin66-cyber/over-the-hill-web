import * as THREE from "three";

function seeded(seed){
 let x=seed|0;
 return ()=>{
  x^=x<<13;x^=x>>>17;x^=x<<5;
  return (x>>>0)/4294967296;
 };
}

function makeTrailTexture(){
 const size=1024,canvas=document.createElement("canvas");
 canvas.width=canvas.height=size;
 const ctx=canvas.getContext("2d"),rand=seeded(73191);
 ctx.fillStyle="#766348";ctx.fillRect(0,0,size,size);
 for(let i=0;i<26000;i++){
  const x=rand()*size,y=rand()*size,r=.4+rand()*3.8;
  ctx.fillStyle=rand()>.52?"rgba(194,164,116,.22)":"rgba(37,34,27,.25)";
  ctx.beginPath();ctx.ellipse(x,y,r*(1+rand()*2),r*.45,rand()*Math.PI,0,Math.PI*2);ctx.fill();
 }
 for(let i=0;i<900;i++){
  const x=rand()*size,y=rand()*size;
  ctx.strokeStyle=rand()>.5?"rgba(212,190,145,.13)":"rgba(30,29,25,.16)";
  ctx.lineWidth=.5+rand()*2.2;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(rand()-.5)*34,y+4+rand()*24);ctx.stroke();
 }
 const texture=new THREE.CanvasTexture(canvas);
 texture.colorSpace=THREE.SRGBColorSpace;
 texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
 texture.repeat.set(1,24);
 texture.anisotropy=8;
 return texture;
}

export function createTrails(scene,heightAt){
 const segments=760,positions=new Float32Array((segments+1)*2*3);
 const uvs=new Float32Array((segments+1)*2*2);
 const colors=new Float32Array((segments+1)*2*3);
 const indices=new Uint32Array(segments*6);
 const rand=seeded(88127);
 for(let i=0;i<=segments;i++){
  const z=-205+i/segments*410;
  const x=Math.sin(z*.018)*31+Math.sin(z*.051)*7.5+Math.sin(z*.009)*5;
  const dx=(Math.sin((z+.2)*.018)*31+Math.sin((z+.2)*.051)*7.5+Math.sin((z+.2)*.009)*5)
          -(Math.sin((z-.2)*.018)*31+Math.sin((z-.2)*.051)*7.5+Math.sin((z-.2)*.009)*5);
  const dz=.4,length=Math.hypot(dx,dz),nx=dz/length,nz=-dx/length;
  const variation=Math.sin(i*.071)*.42+Math.sin(i*.019)*.28;
  const halfWidth=3.45+variation;
  for(let side=0;side<2;side++){
   const lateral=side===0?-1:1;
   const edgeNoise=(rand()-.5)*.24;
   const px=x+nx*(lateral*halfWidth+edgeNoise);
   const pz=z+nz*(lateral*halfWidth+edgeNoise);
   const vertex=i*2+side;
   positions[vertex*3]=px;
   positions[vertex*3+1]=heightAt(px,pz)+.045;
   positions[vertex*3+2]=pz;
   uvs[vertex*2]=side;
   uvs[vertex*2+1]=i/segments*24;
   const across=Math.abs(lateral);
   const rut=Math.exp(-Math.pow((Math.abs(lateral*halfWidth)-1.05)/.48,2));
   const edge=THREE.MathUtils.smoothstep(across,.72,1);
   const shade=1-edge*.22-rut*.12+(rand()-.5)*.045;
   colors[vertex*3]=shade;
   colors[vertex*3+1]=shade*.94;
   colors[vertex*3+2]=shade*.84;
  }
  if(i<segments){
   const v=i*2,k=i*6;
   indices[k]=v;indices[k+1]=v+1;indices[k+2]=v+2;
   indices[k+3]=v+1;indices[k+4]=v+3;indices[k+5]=v+2;
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute("position",new THREE.BufferAttribute(positions,3));
 geometry.setAttribute("uv",new THREE.BufferAttribute(uvs,2));
 geometry.setAttribute("color",new THREE.BufferAttribute(colors,3));
 geometry.setIndex(new THREE.BufferAttribute(indices,1));
 geometry.computeVertexNormals();
 const material=new THREE.MeshStandardMaterial({
  map:makeTrailTexture(),color:0xffffff,vertexColors:true,
  roughness:.99,metalness:0,side:THREE.DoubleSide
 });
 const trail=new THREE.Mesh(geometry,material);
 trail.receiveShadow=true;
 trail.frustumCulled=false;
 scene.add(trail);
 return trail;
}
