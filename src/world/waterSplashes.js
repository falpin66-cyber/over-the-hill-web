import * as THREE from "three";

function random01(seed){
 let x=seed|0;x^=x<<13;x^=x>>>17;x^=x<<5;
 return (x>>>0)/4294967296;
}

export function createWaterSplashes(scene,heightAt){
 const zones=[];
 for(let i=0;i<24;i++){
  const a=random01(i+307)*Math.PI*2,r=34+random01(i+313)*145;
  zones.push({
   x:Math.cos(a)*r,z:Math.sin(a)*r,
   rx:1.2+random01(i+331)*2.5,
   rz:.65+random01(i+337)*1.4,
   rotation:random01(i+317)*Math.PI
  });
 }
 const capacity=260;
 const geometry=new THREE.SphereGeometry(.075,8,6);
 const waterMaterial=new THREE.MeshStandardMaterial({
  color:0x9ecbd0,roughness:.16,metalness:.08,
  transparent:true,opacity:.9
 });
 const droplets=new THREE.InstancedMesh(geometry,waterMaterial,capacity);
 droplets.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 droplets.count=0;
 droplets.frustumCulled=false;
 scene.add(droplets);

 const particles=Array.from({length:capacity},()=>({
  active:false,life:0,maxLife:0,
  x:0,y:0,z:0,vx:0,vy:0,vz:0,size:1
 }));
 const dummy=new THREE.Object3D();
 const up=new THREE.Vector3(0,1,0);
 const direction=new THREE.Vector3();
 const quaternion=new THREE.Quaternion();
 const accumulators=[0,0,0,0];
 let cursor=0;

 function inWater(x,z){
  for(const zone of zones){
   const dx=x-zone.x,dz=z-zone.z;
   const c=Math.cos(zone.rotation),s=Math.sin(zone.rotation);
   const lx=dx*c+dz*s,lz=-dx*s+dz*c;
   if((lx*lx)/(zone.rx*zone.rx)+(lz*lz)/(zone.rz*zone.rz)<1.15)return true;
  }
  return false;
 }
 function emit(x,z,heading,speed,wheelIndex,slip=0,wetness=0){
  const intensity=Math.max(0,Math.min(1,slip*.72+wetness*.42));
  const count=3+Math.min(3,Math.floor(Math.abs(speed)*.16))+Math.round(intensity*4);
  for(let n=0;n<count;n++){
   const p=particles[cursor];
   cursor=(cursor+1)%capacity;
   const angle=random01((cursor+1)*73+wheelIndex*997)*Math.PI*2;
   const spread=.45+random01(cursor*31+17)*.75+intensity*.5;
   const backward=speed>=0?-1:1;
   p.active=true;p.life=p.maxLife=.42+random01(cursor*19+5)*.48;
   p.x=x;p.y=heightAt(x,z)+.16;p.z=z;
   p.vx=Math.cos(angle)*spread+Math.sin(heading)*speed*.13*backward;
   p.vz=Math.sin(angle)*spread-Math.cos(heading)*speed*.13*backward;
   p.vy=1.5+random01(cursor*23+9)*2.4+Math.min(Math.abs(speed)*.035,.7)+intensity*1.15;
   p.size=.55+random01(cursor*37+3)*.9+intensity*.22;
  }
 }
 function update(dt,x,z,heading,speed,tireSlip=0,wetness=0){
  const slip=Math.max(0,Math.min(1,Number(tireSlip)||0));
  const rain=Math.max(0,Math.min(1,Number(wetness)||0));
  const c=Math.cos(heading),s=Math.sin(heading);
  const wheelPoints=[
   [-1.08,-1.25],[1.08,-1.25],[-1.08,1.25],[1.08,1.25]
  ];
  if(Math.abs(speed)>1.35||(slip>.55&&Math.abs(speed)>.9)){
   for(let i=0;i<wheelPoints.length;i++){
    const [lx,lz]=wheelPoints[i];
    const wx=x+lx*c+lz*s,wz=z-lx*s+lz*c;
    if(inWater(wx,wz)){
     accumulators[i]+=dt*(3.5+Math.min(Math.abs(speed)*.16,4)+slip*2.2+rain*1.35);
     if(accumulators[i]>=1){
      accumulators[i]-=1;
      emit(wx,wz,heading,speed,i,slip,rain);
     }
    }else accumulators[i]=0;
   }
  }else accumulators.fill(0);

  let visible=0;
  for(const p of particles){
   if(p.active){
    p.life-=dt;
    if(p.life<=0){p.active=false;continue;}
    p.vy-=5.8*dt;
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
    const floor=heightAt(p.x,p.z)+.035;
    if(p.y<floor){p.y=floor;p.vy=Math.abs(p.vy)*.18;p.vx*=.55;p.vz*=.55;}
    const fade=Math.max(.08,p.life/p.maxLife);
    const stretch=.65+Math.min(Math.hypot(p.vx,p.vy,p.vz)*.12,.8);
    dummy.position.set(p.x,p.y,p.z);
    direction.set(p.vx,p.vy,p.vz).normalize();
    quaternion.setFromUnitVectors(up,direction);
    dummy.quaternion.copy(quaternion);
    dummy.scale.set(.72*p.size*fade,stretch*p.size*fade,.72*p.size*fade);
    dummy.updateMatrix();
    droplets.setMatrixAt(visible++,dummy.matrix);
   }
  }
  droplets.count=visible;
  droplets.instanceMatrix.needsUpdate=true;
 }
 return {update};
}
