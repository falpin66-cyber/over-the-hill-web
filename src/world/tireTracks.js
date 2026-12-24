import * as THREE from "three";

export function createTireTracks(scene,heightAt){
 const capacity=1800;
 const positions=new Float32Array(capacity*4*3);
 const colors=new Float32Array(capacity*4*3);
 const indices=new Uint32Array(capacity*6);
 for(let i=0;i<capacity;i++){
  const v=i*4,k=i*6;
  indices[k]=v;indices[k+1]=v+2;indices[k+2]=v+1;
  indices[k+3]=v+1;indices[k+4]=v+2;indices[k+5]=v+3;
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute("position",new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
 geometry.setAttribute("color",new THREE.BufferAttribute(colors,3).setUsage(THREE.DynamicDrawUsage));
 geometry.setIndex(new THREE.BufferAttribute(indices,1));
 geometry.setDrawRange(0,0);
 const material=new THREE.MeshStandardMaterial({
  color:0xffffff,vertexColors:true,roughness:1,transparent:true,opacity:.48,
  depthWrite:false,side:THREE.DoubleSide
 });
 const mesh=new THREE.Mesh(geometry,material);
 mesh.frustumCulled=false;
 mesh.renderOrder=2;
 scene.add(mesh);
 const previous=[null,null];
 let written=0;
 function addSegment(side,current){
  const last=previous[side];
  if(!last){previous[side]=current;return;}
    const dx=current.x-last.x,dz=current.z-last.z;
  const length=Math.hypot(dx,dz);
  if(length<.22)return;
  previous[side]=current;
  const slip=Math.max(0,Math.min(1,Number(current.slip)||0));
  const wetness=Math.max(0,Math.min(1,Number(current.wetness)||0));
  const halfWidth=.19+slip*.2+wetness*.035;
  const nx=-dz/length*halfWidth,nz=dx/length*halfWidth;
  const points=[
   [last.x+nx,last.z+nz],
   [last.x-nx,last.z-nz],
   [current.x+nx,current.z+nz],
   [current.x-nx,current.z-nz]
  ];
  const slot=written%capacity;
  const offset=slot*12;
  for(let i=0;i<4;i++){
   const [x,z]=points[i];
   positions[offset+i*3]=x;
   positions[offset+i*3+1]=heightAt(x,z)+.045;
   positions[offset+i*3+2]=z;
   const shade=.72-slip*.28-wetness*.12;
   colors[offset+i*3]=shade*.22;
   colors[offset+i*3+1]=shade*.205;
   colors[offset+i*3+2]=shade*.16;
  }
  written++;
  geometry.attributes.position.needsUpdate=true;
  geometry.attributes.color.needsUpdate=true;
  geometry.setDrawRange(0,Math.min(written,capacity)*6);
  geometry.computeBoundingSphere();
 }
 return {
  update(x,z,heading,speed,slip=0,wetness=0){
   if(Math.abs(speed)<.7){previous[0]=previous[1]=null;return;}
   const c=Math.cos(heading),s=Math.sin(heading);
   for(let side=0;side<2;side++){
    const localX=side===0?-.88:.88,localZ=-1.25;
    addSegment(side,{
     x:x+localX*c+localZ*s,
     z:z-localX*s+localZ*c,
     slip,
     wetness
    });
   }
  },
  reset(){
   previous[0]=previous[1]=null;written=0;
   geometry.setDrawRange(0,0);
  }
 };
}
