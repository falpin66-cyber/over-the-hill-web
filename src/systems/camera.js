import * as THREE from "three";
export function updateCamera(camera,target,dt){const desired=new THREE.Vector3(target.position.x,target.position.y+5.4,target.position.z-9.5);camera.position.lerp(desired,1-Math.exp(-4*dt));camera.lookAt(target.position.x,target.position.y+1,target.position.z+1.5);}
