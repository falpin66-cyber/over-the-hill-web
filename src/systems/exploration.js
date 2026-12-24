import * as THREE from "three";

const ROUTE=[
 {x:0,z:30,name:"FOREST GATE"},
 {x:18,z:66,name:"ROCKY PASS"},
 {x:-16,z:108,name:"WILDERNESS CAMP"},
 {x:8,z:148,name:"SUMMIT OUTLOOK"}
];

export function createExplorationSystem(scene,heightAt){
 const storageKey="oth-expedition-progress";
 let saved={credits:0,completed:0,routeIndex:0,finished:false};
 try{const stored=JSON.parse(localStorage.getItem(storageKey)||"{}");if(stored&&typeof stored==="object")saved={...saved,...stored};}catch{}
 saved.credits=Math.max(0,Math.floor(Number(saved.credits)||0));saved.completed=Math.max(0,Math.floor(Number(saved.completed)||0));
 let index=Math.min(ROUTE.length,Math.max(0,Math.floor(Number(saved.routeIndex)||0))),finished=Boolean(saved.finished)||index>=ROUTE.length,toastTimer=0,message=finished?"Expedition complete. Start a new route when ready.":"Resume your expedition and follow the next beacon.";
 const markers=[];
 const ringMat=new THREE.MeshStandardMaterial({color:0xe9b86a,emissive:0xb96c2d,emissiveIntensity:1.35,metalness:.25,roughness:.35});
 const beamMat=new THREE.MeshBasicMaterial({color:0xf0bd73,transparent:true,opacity:.18,depthWrite:false});
 const coreMat=new THREE.MeshStandardMaterial({color:0xffe6a8,emissive:0xffa53d,emissiveIntensity:2.2});
 ROUTE.forEach((point,i)=>{
  const group=new THREE.Group();group.position.set(point.x,heightAt(point.x,point.z),point.z);scene.add(group);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.2,.12,10,40),ringMat);ring.rotation.x=Math.PI/2;ring.position.y=.35;group.add(ring);
  const inner=new THREE.Mesh(new THREE.TorusGeometry(2.35,.045,8,36),coreMat);inner.rotation.x=Math.PI/2;inner.position.y=.28;group.add(inner);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.16,.85,7,16,1,true),beamMat);beam.position.y=3.9;group.add(beam);
  const orb=new THREE.Mesh(new THREE.SphereGeometry(.28,16,12),coreMat);orb.position.y=7.6;group.add(orb);
  markers.push({group,ring,orb,point,index:i});
 });
 function persist(){saved.routeIndex=index;saved.finished=finished;try{localStorage.setItem(storageKey,JSON.stringify(saved));}catch{}}
 function update(dt,x,z){
  toastTimer=Math.max(0,toastTimer-dt);
  for(const marker of markers){
   const active=!finished&&marker.index===index;
   marker.group.visible=active;
   marker.ring.rotation.z+=dt*(active?1.15:.25);
   marker.orb.position.y=7.6+Math.sin(performance.now()*.002+marker.index)*.28;
   marker.group.scale.setScalar(active?1+Math.sin(performance.now()*.004)*.045:1);
  }
  if(!finished){
   const target=ROUTE[index],distance=Math.hypot(target.x-x,target.z-z);
   if(distance<7.5){
    saved.credits+=250;index++;
    if(index>=ROUTE.length){finished=true;saved.completed++;message="EXPEDITION COMPLETE · 1,000 CREDITS EARNED";toastTimer=5;persist();return {name:"ROUTE COMPLETE",distance:0,current:ROUTE.length,total:ROUTE.length,credits:saved.credits,completed:saved.completed,finished:true,message};}
    message=`CHECKPOINT SECURED · +250 CREDITS · NEXT: ${ROUTE[index].name}`;
    toastTimer=5;persist();
   }
   const next=ROUTE[index];
   return {name:next.name,distance:Math.round(distance),current:index+1,total:ROUTE.length,credits:saved.credits,completed:saved.completed,finished,message:toastTimer>0?message:"Follow the beacon to the next checkpoint."};
  }
  return {name:"ROUTE COMPLETE",distance:0,current:ROUTE.length,total:ROUTE.length,credits:saved.credits,completed:saved.completed,finished:true,message:toastTimer>0?message:"Expedition complete. Start a new route when ready."};
 }
 function addCredits(amount){saved.credits+=Math.max(0,Math.floor(amount));persist();}
 function spendCredits(amount){const cost=Math.max(0,Math.floor(amount));if(saved.credits<cost)return false;saved.credits-=cost;persist();return true;}
 function newExpedition(){index=0;finished=false;message="New expedition started. Follow the first beacon.";toastTimer=4;persist();}
 return {update,newExpedition,addCredits,spendCredits,get progress(){return {credits:saved.credits,completed:saved.completed};}};
}
