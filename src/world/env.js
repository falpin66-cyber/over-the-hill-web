import * as THREE from "three";
import {getRockField} from "./rockField.js";

function random01(seed){
 let x=seed|0;
 x^=x<<13;x^=x>>>17;x^=x<<5;
 return (x>>>0)/4294967296;
}

export function createEnvironment(scene,heightAt){
 const dummy=new THREE.Object3D();
 const treePositions=[];
 const trunkMat=new THREE.MeshStandardMaterial({color:0x594a38,roughness:1});
 const trunkGeo=new THREE.CylinderGeometry(.18,.28,1,9,1);
 const trunks=new THREE.InstancedMesh(trunkGeo,trunkMat,145);
 const crownGeometries=[
  new THREE.ConeGeometry(1,1,9,2),
  new THREE.IcosahedronGeometry(1,2),
  new THREE.SphereGeometry(1,12,9)
 ];
 const crownMaterials=[
  new THREE.MeshStandardMaterial({color:0x344c39,roughness:1}),
  new THREE.MeshStandardMaterial({color:0x40563b,roughness:1}),
  new THREE.MeshStandardMaterial({color:0x52613d,roughness:1})
 ];
 const crowns=crownGeometries.map((geo,i)=>{
  const mesh=new THREE.InstancedMesh(geo,crownMaterials[i],145);
  mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh;
 });
 const crownCounts=[0,0,0];
 for(let i=0;i<145;i++){
  const a=i*2.399963,r=48+(i%17)*8,x=Math.cos(a)*r,z=Math.sin(a)*r;
  const ground=heightAt(x,z),h=3+(i%5)*.55,species=i%3;
  treePositions.push({x,z,ground,h});
  dummy.position.set(x,ground+h/2,z);dummy.scale.set(1,h,1);dummy.rotation.set(0,0,0);dummy.updateMatrix();
  trunks.setMatrixAt(i,dummy.matrix);
  const crown=crowns[species],ci=crownCounts[species]++;
  if(species===0){
   dummy.position.set(x,ground+h+1.55,z);dummy.scale.set(1.7+(i%4)*.16,4.2+(i%3)*.35,1.65+(i%3)*.18);
  }else if(species===1){
   dummy.position.set(x,ground+h+1.05,z);dummy.scale.set(1.8+(i%4)*.18,1.7+(i%3)*.2,1.8+(i%5)*.13);
  }else{
   dummy.position.set(x,ground+h+1.15,z);dummy.scale.set(1.6+(i%3)*.18,2.0+(i%4)*.16,1.6+(i%5)*.15);
  }
  dummy.rotation.set((i%5)*.035,(i%11)*.23,(i%7)*.025);dummy.updateMatrix();
  crown.setMatrixAt(ci,dummy.matrix);
  crown.setColorAt(ci,new THREE.Color().setHSL(.25+random01(i+501)*.055,.25,.19+random01(i+509)*.12));
 }
 trunks.castShadow=true;trunks.receiveShadow=true;scene.add(trunks);
 crowns.forEach(mesh=>{mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;});

 // Exposed tree roots: tapered, terrain-hugging radial roots.
 const rootMat=new THREE.MeshStandardMaterial({color:0x51402f,roughness:1});
 const rootGeo=new THREE.CylinderGeometry(.035,.14,1,8,2);
 const roots=new THREE.InstancedMesh(rootGeo,rootMat,580);
 const up=new THREE.Vector3(0,1,0),direction=new THREE.Vector3(),quat=new THREE.Quaternion();
 let rootIndex=0;
 for(const tree of treePositions){
  const {x,z,ground}=tree,a=Math.atan2(z,x);
  for(let k=0;k<4;k++){
   const angle=a+k*Math.PI*.5+.22;
   direction.set(Math.cos(angle),.015,Math.sin(angle)).normalize();quat.setFromUnitVectors(up,direction);
   dummy.position.set(x+direction.x*.8,ground+.11,z+direction.z*.8);
   dummy.quaternion.copy(quat);dummy.scale.set(1,1.55+(k%2)*.55,1);dummy.updateMatrix();
   roots.setMatrixAt(rootIndex,dummy.matrix);roots.setColorAt(rootIndex,new THREE.Color().setHSL(.085,.24,.22+(k%3)*.025));rootIndex++;
  }
 }
 roots.count=rootIndex;roots.castShadow=true;roots.receiveShadow=true;scene.add(roots);

 const rockMat=new THREE.MeshStandardMaterial({color:0x77766d,roughness:.96});
 const rockField=getRockField();
 const rocks=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),rockMat,rockField.length);
 let placed=0;
 for(const rock of rockField){
  dummy.position.set(rock.x,heightAt(rock.x,rock.z)+rock.scale*.45,rock.z);
  dummy.rotation.set((rock.index%5)*.17,rock.yaw,(rock.index%7)*.12);
  dummy.scale.set(rock.sx,rock.sy,rock.sz);dummy.updateMatrix();rocks.setMatrixAt(placed++,dummy.matrix);
 }
 rocks.count=placed;rocks.castShadow=true;rocks.receiveShadow=true;scene.add(rocks);

 const pebbleMat=new THREE.MeshStandardMaterial({color:0x8c826d,roughness:1});
 const pebbles=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.13,1),pebbleMat,1800);
 for(let i=0;i<1800;i++){
  const a=i*2.399963,r=9+(i%53)*3.8,x=Math.cos(a)*r,z=Math.sin(a)*r,scale=.35+(i%4)*.2;
  dummy.position.set(x,heightAt(x,z)+.07,z);dummy.rotation.set(i*.3,i*.71,i*.17);dummy.scale.setScalar(scale);
  dummy.updateMatrix();pebbles.setMatrixAt(i,dummy.matrix);
 }
 pebbles.receiveShadow=true;scene.add(pebbles);

 // Fine angular stones scattered on sloped ground faces.
 const slopeStoneMat=new THREE.MeshStandardMaterial({color:0x77766b,roughness:1});
 const slopeStones=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.16,1),slopeStoneMat,760);
 const normal=new THREE.Vector3(),axis=new THREE.Vector3(0,1,0),orientation=new THREE.Quaternion();
 let stoneCount=0;
 for(let i=0;i<760;i++){
  const a=random01(i*37+701)*Math.PI*2,r=24+random01(i*41+709)*165;
  const x=Math.cos(a)*r,z=Math.sin(a)*r,step=.8;
  const dx=(heightAt(x+step,z)-heightAt(x-step,z))/(2*step);
  const dz=(heightAt(x,z+step)-heightAt(x,z-step))/(2*step);
  const slope=Math.hypot(dx,dz);
  if(slope<.2)continue;
  normal.set(-dx,1,-dz).normalize();orientation.setFromUnitVectors(axis,normal);
  dummy.position.set(x,heightAt(x,z)+.08,z);dummy.quaternion.copy(orientation);
  dummy.rotateY(random01(i+719)*Math.PI*2);
  const size=.28+random01(i+727)*.62;
  dummy.scale.set(size*(.8+random01(i+733)*.5),size*.55,size*(.7+random01(i+739)*.6));
  dummy.updateMatrix();slopeStones.setMatrixAt(stoneCount++,dummy.matrix);
  slopeStones.setColorAt(stoneCount-1,new THREE.Color().setHSL(.12,.06,.32+random01(i+743)*.16));
 }
 slopeStones.count=stoneCount;slopeStones.castShadow=true;slopeStones.receiveShadow=true;scene.add(slopeStones);

 // Instanced grass tufts keep draw calls low on mobile.
 const grassMat=new THREE.MeshStandardMaterial({color:0x596747,roughness:1,side:THREE.DoubleSide});
 const grass=new THREE.InstancedMesh(new THREE.ConeGeometry(.075,.52,4),grassMat,1250);
 for(let i=0;i<1250;i++){
  const a=random01(i*17+31)*Math.PI*2,r=18+random01(i*29+7)*178,x=Math.cos(a)*r,z=Math.sin(a)*r;
  const h=.55+random01(i*43+11)*.65;
  dummy.position.set(x,heightAt(x,z)+h*.35,z);
  dummy.rotation.set((random01(i+83)-.5)*.25,random01(i+97)*Math.PI*2,(random01(i+101)-.5)*.25);
  dummy.scale.set(.7+random01(i+113)*.8,h,.7+random01(i+127)*.8);
  dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix);
 }
 grass.instanceMatrix.needsUpdate=true;scene.add(grass);

 const mudMat=new THREE.MeshStandardMaterial({color:0x39362b,roughness:1,metalness:0});
 const mud=new THREE.InstancedMesh(new THREE.CircleGeometry(1,20),mudMat,46);
 for(let i=0;i<46;i++){
  const a=random01(i+211)*Math.PI*2,r=24+random01(i+223)*155,x=Math.cos(a)*r,z=Math.sin(a)*r;
  dummy.position.set(x,heightAt(x,z)+.035,z);dummy.rotation.set(-Math.PI/2,0,random01(i+227)*Math.PI);
  dummy.scale.set(1.5+random01(i+229)*3,.8+random01(i+233)*1.8,1);
  dummy.updateMatrix();mud.setMatrixAt(i,dummy.matrix);
 }
 mud.instanceMatrix.needsUpdate=true;scene.add(mud);
 const waterMat=new THREE.MeshPhysicalMaterial({
  color:0x46534e,roughness:.2,metalness:.08,transparent:true,opacity:.9,
  clearcoat:.82,clearcoatRoughness:.12,reflectivity:.72
 });
 const puddles=new THREE.InstancedMesh(new THREE.CircleGeometry(1,24),waterMat,24);
 for(let i=0;i<24;i++){
  const a=random01(i+307)*Math.PI*2,r=34+random01(i+313)*145,x=Math.cos(a)*r,z=Math.sin(a)*r;
  dummy.position.set(x,heightAt(x,z)+.055,z);dummy.rotation.set(-Math.PI/2,0,random01(i+317)*Math.PI);
  dummy.scale.set(1.2+random01(i+331)*2.5,.65+random01(i+337)*1.4,1);
  dummy.updateMatrix();puddles.setMatrixAt(i,dummy.matrix);
 }
 puddles.instanceMatrix.needsUpdate=true;scene.add(puddles);
 function setQuality(detail=1){
  const factor=THREE.MathUtils.clamp(detail,.35,1);
  trunks.count=Math.round(145*factor);
  crowns.forEach((mesh,index)=>{mesh.count=Math.round(crownCounts[index]*factor);});
  roots.count=Math.round(rootIndex*factor);
  rocks.count=Math.round(placed*factor);
  pebbles.count=Math.round(1800*factor);
  slopeStones.count=Math.round(stoneCount*factor);
  grass.count=Math.round(1250*factor);
  mud.count=Math.max(12,Math.round(46*factor));
  puddles.count=Math.max(8,Math.round(24*factor));
  const cast=factor>=.7;
  trunks.castShadow=cast;crowns.forEach(mesh=>mesh.castShadow=cast);
  roots.castShadow=cast;rocks.castShadow=cast;slopeStones.castShadow=cast;
 }
 setQuality(1);
 return {puddleMaterial:waterMat,mudMaterial:mudMat,setQuality};
}
