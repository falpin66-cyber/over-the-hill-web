import * as THREE from "three";

function random01(seed){
 let x=seed|0;x^=x<<13;x^=x>>>17;x^=x<<5;
 return (x>>>0)/4294967296;
}

export function createMudSpray(scene,heightAt){
 const zones=[];
 for(let i=0;i<46;i++){
  const a=random01(i+211)*Math.PI*2,r=24+random01(i+223)*155;
  zones.push({
   x:Math.cos(a)*r,z:Math.sin(a)*r,
   rx:1.5+random01(i+229)*3,
   rz:.8+random01(i+233)*1.8,
   rotation:random01(i+227)*Math.PI
  });
 }
 const capacity=220;
 const geometry=new THREE.SphereGeometry(.065,7,5);
 const material=new THREE.MeshStandardMaterial({
  color:0x493522,roughness:1,metalness:0
 });
 const mesh=new THREE.InstancedMesh(geometry,material,capacity);
 mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 mesh.count=0;mesh.frustumCulled=false;scene.add(mesh);
 const baseColor=material.color.clone();
 const wetColor=new THREE.Color(0x28231d);
 const particles=Array.from({length:capacity},()=>({
  active:false,life:0,maxLife:0,x:0,y:0,z:0,
  vx:0,vy:0,vz:0,size:1
 }));
 const dummy=new THREE.Object3D();
 const up=new THREE.Vector3(0,1,0);
 const direction=new THREE.Vector3();
 const quaternion=new THREE.Quaternion();
 const accumulators=[0,0,0,0];
 let cursor=0;

 function inMud(x,z){
  for(const zone of zones){
   const dx=x-zone.x,dz=z-zone.z;
   const c=Math.cos(zone.rotation),s=Math.sin(zone.rotation);
   const lx=dx*c+dz*s,lz=-dx*s+dz*c;
   if((lx*lx)/(zone.rx*zone.rx)+(lz*lz)/(zone.rz*zone.rz)<1.08)return true;
  }
  return false;
 }
 function emit(x,z,heading,speed,wheelIndex,slip=0,wetness=0){
  const intensity=Math.max(0,Math.min(1,slip));
  const count=2+Math.min(3,Math.floor(Math.abs(speed)*.13))+Math.round(intensity*3)+Math.round(wetness*2);
  for(let n=0;n<count;n++){
   const p=particles[cursor];cursor=(cursor+1)%capacity;
   const seed=cursor*41+wheelIndex*811+n*17;
   const angle=random01(seed+3)*Math.PI*2;
   const spread=.25+random01(seed+7)*.55+intensity*.42;
   const backward=speed>=0?-1:1;
   p.active=true;p.life=p.maxLife=.34+random01(seed+11)*.38;
   p.x=x;p.y=heightAt(x,z)+.12;p.z=z;
   p.vx=Math.cos(angle)*spread+Math.sin(heading)*speed*.1*backward;
   p.vz=Math.sin(angle)*spread-Math.cos(heading)*speed*.1*backward;
   p.vy=.8+random01(seed+19)*1.55+Math.min(Math.abs(speed)*.025,.45)+intensity*.85+wetness*.28;
   p.size=.45+random01(seed+23)*.75+intensity*.2;
  }
 }
 function update(dt,x,z,heading,speed,tireSlip=0,wetness=0){
  const rain=Math.max(0,Math.min(1,Number(wetness)||0));
  material.color.copy(baseColor).lerp(wetColor,rain*.55);
  const slip=Math.max(0,Math.min(1,Number(tireSlip)||0));
  const c=Math.cos(heading),s=Math.sin(heading);
  const wheelPoints=[[-1.08,-1.25],[1.08,-1.25],[-1.08,1.25],[1.08,1.25]];
  if(Math.abs(speed)>1.9||(slip>.5&&Math.abs(speed)>1.1)){
   for(let i=0;i<wheelPoints.length;i++){
    const [lx,lz]=wheelPoints[i];
    const wx=x+lx*c+lz*s,wz=z-lx*s+lz*c;
    if(inMud(wx,wz)){
     accumulators[i]+=dt*(3+Math.min(Math.abs(speed)*.12,3.5)+slip*2+rain*.8);
     if(accumulators[i]>=1){accumulators[i]-=1;emit(wx,wz,heading,speed,i,slip,rain);}
    }else accumulators[i]=0;
   }
  }else accumulators.fill(0);

  let visible=0;
  for(const p of particles){
   if(!p.active)continue;
   p.life-=dt;
   if(p.life<=0){p.active=false;continue;}
   p.vy-=7.2*dt;
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
   const floor=heightAt(p.x,p.z)+.025;
   if(p.y<floor){p.y=floor;p.vy=0;p.vx*=.35;p.vz*=.35;}
   const fade=Math.max(.06,p.life/p.maxLife);
   const stretch=.55+Math.min(Math.hypot(p.vx,p.vy,p.vz)*.1,.55);
   dummy.position.set(p.x,p.y,p.z);
   direction.set(p.vx,p.vy,p.vz).normalize();
   quaternion.setFromUnitVectors(up,direction);
   dummy.quaternion.copy(quaternion);
   dummy.scale.set(.78*p.size*fade,stretch*p.size*fade,.78*p.size*fade);
   dummy.updateMatrix();mesh.setMatrixAt(visible++,dummy.matrix);
  }
  mesh.count=visible;mesh.instanceMatrix.needsUpdate=true;
 }
 return {update};
}
