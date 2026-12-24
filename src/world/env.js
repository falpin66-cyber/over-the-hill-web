import * as THREE from "three";

export function createEnvironment(scene,heightAt){
 const trunkMat=new THREE.MeshStandardMaterial({color:0x594a38,roughness:1});
 const leafMat=new THREE.MeshStandardMaterial({color:0x344c39,roughness:1});
 for(let i=0;i<145;i++){
  const a=i*2.399,r=48+(i%17)*8,x=Math.cos(a)*r,z=Math.sin(a)*r;
  const ground=heightAt(x,z),h=3+(i%5)*.55;
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,h,8),trunkMat);
  trunk.position.set(x,ground+h/2,z);trunk.castShadow=true;trunk.receiveShadow=true;scene.add(trunk);
  const crown=new THREE.Mesh(new THREE.ConeGeometry(1.7+(i%3)*.25,4.2,8),leafMat);
  crown.position.set(x,ground+h+1.6,z);crown.castShadow=true;scene.add(crown);
 }
 const rockMat=new THREE.MeshStandardMaterial({color:0x77766d,roughness:.96});
 const rocks=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),rockMat,320);
 const dummy=new THREE.Object3D();
 let placed=0;
 for(let i=0;i<320;i++){
  const a=i*2.399963,r=16+(i%29)*6.1;
  const x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(Math.abs(x)<9&&Math.abs(z)<12)continue;
  const scale=.35+(i%7)*.16;
  dummy.position.set(x,heightAt(x,z)+scale*.45,z);
  dummy.rotation.set((i%5)*.17,(i%11)*.31,(i%7)*.12);
  dummy.scale.set(scale*(1.1+(i%3)*.2),scale*.65,scale*(.8+(i%4)*.16));
  dummy.updateMatrix();rocks.setMatrixAt(placed++,dummy.matrix);
 }
 rocks.count=placed;rocks.castShadow=true;rocks.receiveShadow=true;scene.add(rocks);
 const pebbleMat=new THREE.MeshStandardMaterial({color:0x8c826d,roughness:1});
 const pebbles=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.13,0),pebbleMat,900);
 for(let i=0;i<900;i++){
  const a=i*2.399963,r=12+(i%37)*5.2,x=Math.cos(a)*r,z=Math.sin(a)*r;
  const scale=.35+(i%4)*.2;
  dummy.position.set(x,heightAt(x,z)+.07,z);
  dummy.rotation.set(i*.3,i*.71,i*.17);dummy.scale.setScalar(scale);
  dummy.updateMatrix();pebbles.setMatrixAt(i,dummy.matrix);
 }
 pebbles.castShadow=false;pebbles.receiveShadow=true;scene.add(pebbles);
}
