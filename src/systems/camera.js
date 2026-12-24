import * as THREE from "three";

export function updateCamera(camera,target,dt,driving={}){
 const speed=Math.abs(driving.speed||0);
 const heading=target.rotation.y;
 const followDistance=THREE.MathUtils.lerp(9.5,12.2,THREE.MathUtils.clamp(speed/17,0,1));
 const followHeight=5.1+Math.min(speed*.045,1.1)+Math.min(Math.abs(driving.pitch||0)*1.4,.65);
 const forwardX=Math.sin(heading),forwardZ=Math.cos(heading);
 const inspection=!!driving.inspectionView;
 const orbitYaw=Number(driving.inspectionYaw)||0;
 const orbitPitch=THREE.MathUtils.clamp(Number(driving.inspectionPitch)||.34,.08,1.05);
 const orbitAngle=heading+orbitYaw;
 const orbitRadius=6.7;
 const desired=inspection
  ?new THREE.Vector3(target.position.x+Math.sin(orbitAngle)*Math.cos(orbitPitch)*orbitRadius,target.position.y+1.15+Math.sin(orbitPitch)*orbitRadius,target.position.z+Math.cos(orbitAngle)*Math.cos(orbitPitch)*orbitRadius)
  :new THREE.Vector3(target.position.x-forwardX*followDistance,target.position.y+followHeight,target.position.z-forwardZ*followDistance);
 camera.position.lerp(desired,1-Math.exp(-(inspection?2.8:3.6)*dt));
 const lookAhead=inspection?0:2.2+Math.min(speed*.16,2.4);
 const lookAt=new THREE.Vector3(target.position.x+forwardX*lookAhead,target.position.y+(inspection?1.15:1.05),target.position.z+forwardZ*lookAhead);
 camera.lookAt(lookAt);
 const desiredFov=inspection?48:58+Math.min(speed*.38,7);
 camera.fov=THREE.MathUtils.damp(camera.fov,desiredFov,2.2,dt);
 camera.updateProjectionMatrix();
}