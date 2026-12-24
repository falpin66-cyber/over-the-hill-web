import * as THREE from "three";

export function createSky(scene){
 scene.background=new THREE.Color(0x9eb8b3);
 scene.fog=new THREE.Fog(0x9eb8b3,65,260);
 const hemi=new THREE.HemisphereLight(0xe4eee8,0x59604b,2.1);
 scene.add(hemi);
 const sun=new THREE.DirectionalLight(0xffe2b2,2.5);
 sun.position.set(-35,70,25);
 sun.castShadow=true;
 sun.shadow.mapSize.set(2048,2048);
 scene.add(sun);
 return {hemi,sun,clearColor:new THREE.Color(0x9eb8b3),overcastColor:new THREE.Color(0x66756f)};
}