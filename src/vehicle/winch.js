import * as THREE from "three";

export function createWinch(scene,heightAt){
 const material=new THREE.LineBasicMaterial({color:0xe4c58a,transparent:true,opacity:.95});
 const slackColor=new THREE.Color(0xe4c58a),tensionColor=new THREE.Color(0xff6547);
 const points=Array.from({length:17},()=>new THREE.Vector3());
 const cablePositions=new Float32Array(points.length*3);
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute("position",new THREE.BufferAttribute(cablePositions,3));
 const cable=new THREE.Line(geometry,material);
 cable.visible=false;scene.add(cable);
 const marker=new THREE.Mesh(
  new THREE.CylinderGeometry(.28,.42,.18,8),
  new THREE.MeshStandardMaterial({color:0xd98b42,metalness:.35,roughness:.55,emissive:0x44200a})
 );
 marker.visible=false;scene.add(marker);
 const anchor=new THREE.Vector3();
 const curveMid=new THREE.Vector3();
 const cableStart=new THREE.Vector3();
 let active=false;
 function toggle(vehicle){
  if(active){active=false;cable.visible=false;marker.visible=false;return false;}
  const heading=vehicle.heading;
  const ax=vehicle.x+Math.sin(heading)*18;
  const az=vehicle.z+Math.cos(heading)*18;
  anchor.set(ax,heightAt(ax,az)+.25,az);
  marker.position.copy(anchor);marker.visible=true;cable.visible=true;active=true;
  return true;
 }
 function update(vehicle,carPosition,dt){
  if(!active){vehicle.winchTension=0;vehicle.winchDistance=0;return false;}
  const heading=vehicle.heading;
  cableStart.set(vehicle.x+Math.sin(heading)*1.05,carPosition.y+1.12,vehicle.z+Math.cos(heading)*1.05);
  const dx=anchor.x-cableStart.x,dz=anchor.z-cableStart.z;
  const horizontal=Math.hypot(dx,dz);
  const tension=THREE.MathUtils.clamp((horizontal-5)/13,0,1);
  vehicle.winchTension=tension;
  vehicle.winchDistance=horizontal;
  material.color.copy(slackColor).lerp(tensionColor,tension);
  const sag=Math.min(1.8,horizontal*.075)*(1-tension*.78);
  curveMid.set((cableStart.x+anchor.x)*.5,(cableStart.y+anchor.y)*.5-sag,(cableStart.z+anchor.z)*.5);
  for(let i=0;i<points.length;i++){
   const t=i/(points.length-1),u=1-t;
   points[i].set(
    u*u*cableStart.x+2*u*t*curveMid.x+t*t*anchor.x,
    u*u*cableStart.y+2*u*t*curveMid.y+t*t*anchor.y,
    u*u*cableStart.z+2*u*t*curveMid.z+t*t*anchor.z
   );
  }
  const positionAttribute=cable.geometry.getAttribute("position");
  for(let i=0;i<points.length;i++)positionAttribute.setXYZ(i,points[i].x,points[i].y,points[i].z);
  positionAttribute.needsUpdate=true;
  cable.geometry.computeBoundingSphere();
  const pullDx=anchor.x-vehicle.x,pullDz=anchor.z-vehicle.z;
  const distance=Math.hypot(pullDx,pullDz);
  if(distance<3.2){active=false;cable.visible=false;marker.visible=false;vehicle.speed=0;vehicle.winchTension=0;vehicle.winchDistance=0;return false;}
  const pull=Math.min(distance-3.2,3.2*dt);
  vehicle.x+=pullDx/distance*pull;
  vehicle.z+=pullDz/distance*pull;
  vehicle.speed=Math.min(vehicle.speed,2.2);
  vehicle.heading=THREE.MathUtils.damp(vehicle.heading,Math.atan2(pullDx,pullDz),2.2,dt);
  return true;
 }
 return {toggle,update,get active(){return active;}};
}
