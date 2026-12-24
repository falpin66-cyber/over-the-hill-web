import * as THREE from "three";

function random(seed){let x=seed|0;x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;}

export function createCliffs(scene,heightAt){
 const up=new THREE.Vector3(0,1,0),normal=new THREE.Vector3();
 const dummy=new THREE.Object3D();
 const geo=new THREE.IcosahedronGeometry(1,2);
 const mats=[
  new THREE.MeshStandardMaterial({color:0x625f55,roughness:.98}),
  new THREE.MeshStandardMaterial({color:0x777368,roughness:.96}),
  new THREE.MeshStandardMaterial({color:0x49483f,roughness:1})
 ];
 const layers=mats.map((mat,index)=>{
  const mesh=new THREE.InstancedMesh(geo,mat,180);
  mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
  scene.add(mesh);return mesh;
 });
 const counts=[0,0,0];
 // Sample the landscape and place outcrops only on naturally steep faces.
 for(let z=-190;z<=190;z+=13){
  for(let x=-190;x<=190;x+=13){
   const n=random((x*73856093^z*19349663)|0);
   if(n<.53)continue;
   const step=1.25;
   const dx=(heightAt(x+step,z)-heightAt(x-step,z))/(2*step);
   const dz=(heightAt(x,z+step)-heightAt(x,z-step))/(2*step);
   const slope=Math.hypot(dx,dz);
   if(slope<.22)continue;
   const roll=random((x*83492791^z*297121507)|0);
   if(roll<Math.min(.62,(slope-.18)*.9))continue;
   normal.set(-dx,1,-dz).normalize();
   const q=new THREE.Quaternion().setFromUnitVectors(up,normal);
   const layer=roll>.76?2:roll>.38?1:0;
   const mesh=layers[layer],i=counts[layer]++;
   if(i>=180)continue;
   const width=1.1+random(x+z+41)*3.3;
   const height=.55+Math.min(slope,1.1)*1.8+random(x-z+71)*1.25;
   dummy.position.set(x,heightAt(x,z)+height*.28,z);
   dummy.quaternion.copy(q);
   dummy.rotateY(random(x*3+z*7+17)*Math.PI*2);
   dummy.scale.set(width,height,.75+random(x*11-z*5+23)*1.8);
   dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
   mesh.setColorAt(i,new THREE.Color().setHSL(.12+random(x+z+91)*.025,.07,.29+random(x-z+101)*.17));
  }
 }
 layers.forEach((mesh,i)=>{mesh.count=counts[i];mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;});
 return layers;
}
