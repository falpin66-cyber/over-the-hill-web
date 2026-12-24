import * as THREE from "three";

export function createWinch(scene,heightAt){
 const material=new THREE.LineBasicMaterial({color:0xe4c58a,transparent:true,opacity:.95});
 const points=[new THREE.Vector3(),new THREE.Vector3()];
 const geometry=new THREE.BufferGeometry().setFromPoints(points);
 const cable=new THREE.Line(geometry,material);
 cable.visible=false;scene.add(cable);
 const marker=new THREE.Mesh(
  new THREE.CylinderGeometry(.28,.42,.18,8),
  new THREE.MeshStandardMaterial({color:0xd98b42,metalness:.35,roughness:.55,emissive:0x44200a})
 );
 marker.visible=false;scene.add(marker);
 const anchor=new THREE.Vector3();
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
  if(!active)return false;
  const start=new THREE.Vector3(vehicle.x,carPosition.y+1.35,vehicle.z);
  const end=anchor.clone();
  cable.geometry.setFromPoints([start,end]);
  const dx=anchor.x-vehicle.x,dz=anchor.z-vehicle.z;
  const distance=Math.hypot(dx,dz);
  if(distance<3.2){active=false;cable.visible=false;marker.visible=false;vehicle.speed=0;return false;}
  const pull=Math.min(distance-3.2,3.2*dt);
  vehicle.x+=dx/distance*pull;
  vehicle.z+=dz/distance*pull;
  vehicle.speed=Math.min(vehicle.speed,2.2);
  vehicle.heading=THREE.MathUtils.damp(vehicle.heading,Math.atan2(dx,dz),2.2,dt);
  return true;
 }
 return {toggle,update,get active(){return active;}};
}
