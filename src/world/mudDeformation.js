import * as THREE from "three";

function random01(seed){
 let x=seed|0;x^=x<<13;x^=x>>>17;x^=x<<5;
 return (x>>>0)/4294967296;
}

export function createMudDeformation(scene,heightAt){
 const zones=[];
 for(let i=0;i<46;i++){
  const a=random01(i+211)*Math.PI*2,r=24+random01(i+223)*155;
  zones.push({
   x:Math.cos(a)*r,z:Math.sin(a)*r,
   rx:1.5+random01(i+229)*3,
   rz:.8+random01(i+233)*1.8,
   rotation:random01(i+227)*Math.PI
  });
 }
 const rows=240,across=7,spacing=.19,width=.56;
 const offsets=[-width,-width*.66,-width*.33,0,width*.33,width*.66,width];
 const profile=[.012,.025,-.018,-.095,-.018,.025,.012];
 const material=new THREE.MeshStandardMaterial({
  color:0x33291e,roughness:1,metalness:0,
  side:THREE.DoubleSide
 });
 const tracks=[];
 const dummy=new THREE.Object3D();

 function inMud(x,z){
  for(const zone of zones){
   const dx=x-zone.x,dz=z-zone.z;
   const c=Math.cos(zone.rotation),s=Math.sin(zone.rotation);
   const lx=dx*c+dz*s,lz=-dx*s+dz*c;
   if((lx*lx)/(zone.rx*zone.rx)+(lz*lz)/(zone.rz*zone.rz)<1.12)return true;
  }
  return false;
 }
 function createTrack(){
  const geometry=new THREE.BufferGeometry();
  const positions=new Float32Array(rows*across*3);
  const indices=[];
  for(let r=0;r<rows-1;r++){
   for(let c=0;c<across-1;c++){
    const a=r*across+c,b=a+1,d=(r+1)*across+c,e=d+1;
    indices.push(a,d,b,b,d,e);
   }
  }
  geometry.setAttribute("position",new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
  geometry.setIndex(indices);
  geometry.setDrawRange(0,0);
  const mesh=new THREE.Mesh(geometry,material);
  mesh.frustumCulled=false;mesh.renderOrder=3;scene.add(mesh);
  return {geometry,mesh,samples:[],last:null};
 }
 for(let i=0;i<4;i++)tracks.push(createTrack());

 function rebuild(track){
  const pos=track.geometry.attributes.position.array;
  const list=track.samples;
  const first=Math.max(0,list.length-rows);
  const visible=list.slice(first);
  for(let r=0;r<visible.length;r++){
   const p=visible[r],c=Math.cos(p.heading),s=Math.sin(p.heading);
   const nx=c,nz=-s;
   for(let k=0;k<across;k++){
    const x=p.x+nx*offsets[k],z=p.z+nz*offsets[k];
    const index=(r*across+k)*3;
    pos[index]=x;
    pos[index+1]=heightAt(x,z)+profile[k]*(1+(p.slip||0)*.85);
    pos[index+2]=z;
   }
  }
  track.geometry.attributes.position.needsUpdate=true;
  track.geometry.setDrawRange(0,Math.max(0,(visible.length-1)*(across-1)*6));
  if(visible.length>1)track.geometry.computeVertexNormals();
  track.geometry.computeBoundingSphere();
 }
 let stampTimer=0;
 function update(dt,x,z,heading,speed,tireSlip=0,steer=0){
  const slip=Math.max(0,Math.min(1,Number(tireSlip)||0));
  stampTimer-=dt;
  const c=Math.cos(heading),s=Math.sin(heading);
  const wheelPoints=[[-.88,-1.25],[.88,-1.25],[-.88,1.25],[.88,1.25]];
  for(let i=0;i<wheelPoints.length;i++){
   const [lx,lz]=wheelPoints[i];
   const wx=x+lx*c+lz*s,wz=z-lx*s+lz*c;
   const track=tracks[i];
   if((Math.abs(speed)<1.2&&!(slip>.48&&Math.abs(speed)>.42))||!inMud(wx,wz)){
    track.last=null;
    continue;
   }
   if(stampTimer>0)continue;
   if(track.last){
    const dx=wx-track.last.x,dz=wz-track.last.z;
    if(Math.hypot(dx,dz)<spacing*(1-slip*.28))continue;
   }
   const lateral=steer*slip*.24;
   track.samples.push({x:wx+Math.cos(heading)*lateral,z:wz-Math.sin(heading)*lateral,heading,slip});
   if(track.samples.length>rows)track.samples.shift();
   track.last={x:wx,z:wz};
   rebuild(track);
  }
  if(stampTimer<=0)stampTimer=.045;
 }
 return {
  update,
  reset(){
   for(const track of tracks){
    track.samples.length=0;track.last=null;
    track.geometry.setDrawRange(0,0);
   }
  }
 };
}
