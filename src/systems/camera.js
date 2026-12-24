import * as THREE from "three";

export function updateCamera(camera,target,dt,driving={}){
 const speed=Math.abs(driving.speed||0);
 const heading=target.rotation.y;
 const followDistance=THREE.MathUtils.lerp(9.5,12.2,THREE.MathUtils.clamp(speed/17,0,1));
 const followHeight=5.1+Math.min(speed*.045,1.1)+Math.min(Math.abs(driving.pitch||0)*1.4,.65);
 const forwardX=Math.sin(heading),forwardZ=Math.cos(heading);
 const desired=new THREE.Vector3(
  target.position.x-forwardX*followDistance,
  target.position.y+followHeight,
  target.position.z-forwardZ*followDistance
 );
 camera.position.lerp(desired,1-Math.exp(-3.6*dt));
 const lookAhead=2.2+Math.min(speed*.16,2.4);
 const lookAt=new THREE.Vector3(
  target.position.x+forwardX*lookAhead,
  target.position.y+1.05,
  target.position.z+forwardZ*lookAhead
 );
 camera.lookAt(lookAt);
 const desiredFov=58+Math.min(speed*.38,7);
 camera.fov=THREE.MathUtils.damp(camera.fov,desiredFov,2.2,dt);
 camera.updateProjectionMatrix();
}