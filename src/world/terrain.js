import * as THREE from "three";
import {WORLD,COLORS} from "../utils/constants.js";

const heightAt=(x,z)=>{
 const hills=Math.sin(x*.027)*2.8+Math.cos(z*.022)*3.2+Math.sin((x+z)*.018)*2.1;
 const ridges=Math.max(0,Math.sin(x*.009+z*.014))**2*5;
 const fine=Math.sin(x*.11+Math.cos(z*.08))*0.16+Math.cos(z*.13-x*.04)*0.12;
 return hills+ridges+fine;
};

function makeGroundTexture(){
 const size=2048,canvas=document.createElement("canvas");
 canvas.width=canvas.height=size;
 const ctx=canvas.getContext("2d",{alpha:false});
 ctx.fillStyle="#766d4e";ctx.fillRect(0,0,size,size);
 const layers=[
  ["#8b805b",.24,17],["#5d6048",.18,31],["#a08a65",.12,53],["#454d3b",.12,71]
 ];
 for(const [color,alpha,count] of layers){
  ctx.globalAlpha=alpha;ctx.fillStyle=color;
  for(let i=0;i<count*250;i++){
   const x=Math.random()*size,y=Math.random()*size,r=.5+Math.random()*5;
   ctx.beginPath();ctx.ellipse(x,y,r,r*(.35+Math.random()),Math.random()*Math.PI,0,Math.PI*2);ctx.fill();
  }
 }
 ctx.globalAlpha=1;
 const noise=document.createElement("canvas");noise.width=noise.height=512;
 const nctx=noise.getContext("2d");const data=nctx.createImageData(512,512);
 for(let i=0;i<data.data.length;i+=4){
  const v=90+Math.random()*110;data.data[i]=v;data.data[i+1]=v;data.data[i+2]=v;data.data[i+3]=42;
 }
 nctx.putImageData(data,0,0);
 const pattern=ctx.createPattern(noise,"repeat");ctx.globalAlpha=.23;ctx.fillStyle=pattern;ctx.fillRect(0,0,size,size);ctx.globalAlpha=1;
 const texture=new THREE.CanvasTexture(canvas);
 texture.colorSpace=THREE.SRGBColorSpace;
 texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
 texture.repeat.set(3.5,3.5);
 texture.anisotropy=8;
 return texture;
}

export function createTerrain(scene){
 const g=new THREE.PlaneGeometry(WORLD.size,WORLD.size,WORLD.segments,WORLD.segments);
 g.rotateX(-Math.PI/2);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);p.setY(i,heightAt(x,z));
 }
 g.computeVertexNormals();
 const texture=makeGroundTexture();
 const m=new THREE.MeshStandardMaterial({map:texture,bumpMap:texture,bumpScale:.12,roughness:1,metalness:0});
 const mesh=new THREE.Mesh(g,m);mesh.receiveShadow=true;scene.add(mesh);
 return {mesh,heightAt,material:m};
}
