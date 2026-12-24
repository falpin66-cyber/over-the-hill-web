import * as THREE from "three";

const CONTRACTS=[
 {name:"PINE RIDGE SURVEY",x:-25,z:84,reward:350,detail:"Reach the marked ridge and survey the forest."},
 {name:"EAGLE LOOKOUT RUN",x:42,z:91,reward:450,detail:"Visit the high lookout and record the view."},
 {name:"SUMMIT SUPPLY RUN",x:8,z:164,reward:600,detail:"Deliver supplies to the summit marker."}
];

export function createContractSystem(scene,heightAt){
 const key="oth-field-contracts";
 let state={completed:0,claimed:[]};
 try{const stored=JSON.parse(localStorage.getItem(key)||"{}");if(stored&&typeof stored==="object")state={...state,...stored};}catch{}
 state.completed=Math.max(0,Math.min(CONTRACTS.length,Math.floor(Number(state.completed)||0)));
 state.claimed=Array.isArray(state.claimed)?state.claimed:[];
 const marker=new THREE.Group();scene.add(marker);
 const ringMat=new THREE.MeshStandardMaterial({color:0x7ed6bd,emissive:0x237c68,emissiveIntensity:1.4});
 const beamMat=new THREE.MeshBasicMaterial({color:0x7ed6bd,transparent:true,opacity:.16,depthWrite:false});
 const ring=new THREE.Mesh(new THREE.TorusGeometry(2.5,.1,10,36),ringMat);ring.rotation.x=Math.PI/2;ring.position.y=.25;marker.add(ring);
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.12,.65,5.5,14,1,true),beamMat);beam.position.y=3;marker.add(beam);
 const orb=new THREE.Mesh(new THREE.SphereGeometry(.24,14,10),ringMat);orb.position.y=6;marker.add(orb);
 let toast="",toastTimer=0;
 function persist(){try{localStorage.setItem(key,JSON.stringify(state));}catch{}}
 function update(dt,x,z){
  toastTimer=Math.max(0,toastTimer-dt);
  const task=CONTRACTS[state.completed];
  if(!task){marker.visible=false;return {active:false,completed:state.completed,total:CONTRACTS.length,message:"ALL FIELD CONTRACTS COMPLETE"};}
  marker.visible=true;marker.position.set(task.x,heightAt(task.x,task.z),task.z);
  ring.rotation.z+=dt*1.1;orb.position.y=6+Math.sin(performance.now()*.002)*.3;
  const distance=Math.hypot(task.x-x,task.z-z);
  if(distance<8){
   state.claimed.push(task.name);state.completed++;persist();toast="CONTRACT COMPLETE · +"+task.reward+" CREDITS";toastTimer=5;
   return {active:state.completed<CONTRACTS.length,completed:state.completed,total:CONTRACTS.length,name:task.name,distance:0,reward:task.reward,message:toast};
  }
  return {active:true,completed:state.completed,total:CONTRACTS.length,name:task.name,distance:Math.round(distance),reward:task.reward,message:toastTimer>0?toast:task.detail};
 }
 return {update,get progress(){return {completed:state.completed,total:CONTRACTS.length};}};
}
