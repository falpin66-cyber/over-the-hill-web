import * as THREE from "three";
import {WORLD} from "../utils/constants.js";
const heightAt=(x,z)=>{
 const hills=Math.sin(x*.027)*2.8+Math.cos(z*.022)*3.2+Math.sin((x+z)*.018)*2.1;
 const ridges=Math.max(0,Math.sin(x*.009+z*.014))**2*5;
 const fine=Math.sin(x*.11+Math.cos(z*.08))*.16+Math.cos(z*.13-x*.04)*.12;
 const micro=Math.sin(x*.47+Math.sin(z*.31))*.035+Math.cos(z*.39-x*.21)*.028;
 return hills+ridges+fine+micro;
};
function seeded(seed){let x=seed|0;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};}
function makeSurfaceMaps(){
 const size=2048,canvas=document.createElement("canvas");canvas.width=canvas.height=size;
 const ctx=canvas.getContext("2d",{alpha:false}),rand=seeded(92817);
 ctx.fillStyle="#71684d";ctx.fillRect(0,0,size,size);
 const layers=[["#a09168",.22,17000],["#505744",.2,14500],["#b0a078",.1,9000],["#383f32",.16,12500],["#847b5e",.18,19000]];
 for(const [color,alpha,count] of layers){ctx.globalAlpha=alpha;ctx.fillStyle=color;for(let i=0;i<count;i++){const x=rand()*size,y=rand()*size,r=.4+rand()*5.8;ctx.beginPath();ctx.ellipse(x,y,r*(.7+rand()*1.8),r*(.3+rand()*.9),rand()*Math.PI,0,Math.PI*2);ctx.fill();}}
 for(let i=0;i<38000;i++){const x=rand()*size,y=rand()*size,r=.35+rand()*2.2;ctx.fillStyle=rand()>.5?"rgba(210,197,158,.28)":"rgba(25,29,24,.24)";ctx.beginPath();ctx.ellipse(x,y,r*1.6,r,rand()*Math.PI,0,Math.PI*2);ctx.fill();}
 for(let i=0;i<460;i++){const x=rand()*size,y=rand()*size,r=3+rand()*15;ctx.fillStyle="rgba(45,48,39,.14)";ctx.beginPath();ctx.ellipse(x,y,r*1.5,r*.8,rand()*Math.PI,0,Math.PI*2);ctx.fill();ctx.strokeStyle="rgba(196,177,133,.16)";ctx.lineWidth=1+rand()*2;ctx.stroke();}
 ctx.globalAlpha=1;
 const color=new THREE.CanvasTexture(canvas);color.colorSpace=THREE.SRGBColorSpace;color.wrapS=color.wrapT=THREE.RepeatWrapping;color.repeat.set(3.2,3.2);color.anisotropy=8;
 const mapSize=1024,roughCanvas=document.createElement("canvas");roughCanvas.width=roughCanvas.height=mapSize;
 const rc=roughCanvas.getContext("2d"),img=rc.createImageData(mapSize,mapSize);
 for(let i=0;i<img.data.length;i+=4){const n=105+rand()*145;img.data[i]=img.data[i+1]=img.data[i+2]=n;img.data[i+3]=255;}
 rc.putImageData(img,0,0);
 const rough=new THREE.CanvasTexture(roughCanvas);rough.wrapS=rough.wrapT=THREE.RepeatWrapping;rough.repeat.set(3.2,3.2);rough.anisotropy=4;
 const bump=rough.clone();bump.needsUpdate=true;
 return {color,rough,bump};
}
export function createTerrain(scene){
 const g=new THREE.PlaneGeometry(WORLD.size,WORLD.size,WORLD.segments,WORLD.segments);g.rotateX(-Math.PI/2);
 const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,heightAt(x,z));}g.computeVertexNormals();
 const normals=g.attributes.normal;
 const colors=new Float32Array(p.count*3);
 const lowland=new THREE.Color(.82,.91,.75);
 const exposed=new THREE.Color(.91,.89,.82);
 const highland=new THREE.Color(.94,.86,.72);
 const mixed=new THREE.Color();
 for(let i=0;i<p.count;i++){
  const elevation=p.getY(i),slope=1-THREE.MathUtils.clamp(normals.getY(i),0,1);
  const rock=THREE.MathUtils.smoothstep(slope,.12,.58);
  const altitude=THREE.MathUtils.smoothstep(elevation,3.5,8.5);
  mixed.copy(lowland).lerp(exposed,rock).lerp(highland,altitude*.48);
  const variation=1+Math.sin(p.getX(i)*.037+p.getZ(i)*.021)*.018;
  colors[i*3]=mixed.r*variation;colors[i*3+1]=mixed.g*variation;colors[i*3+2]=mixed.b*variation;
 }
 g.setAttribute("color",new THREE.BufferAttribute(colors,3));
 const maps=makeSurfaceMaps();
 const material=new THREE.MeshStandardMaterial({map:maps.color,vertexColors:true,roughnessMap:maps.rough,bumpMap:maps.bump,bumpScale:.19,roughness:.96,metalness:0});
 const mesh=new THREE.Mesh(g,material);mesh.receiveShadow=true;scene.add(mesh);
 function setQuality(detail=1){
  const factor=THREE.MathUtils.clamp(detail,.45,1.15);
  maps.color.anisotropy=Math.max(1,Math.round(8*factor));
  maps.rough.anisotropy=Math.max(1,Math.round(4*factor));
  maps.bump.anisotropy=Math.max(1,Math.round(4*factor));
  material.bumpScale=.19*factor;
 }
 setQuality(1);
 return {mesh,heightAt,material,setQuality};
}
