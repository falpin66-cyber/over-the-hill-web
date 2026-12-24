import * as THREE from "three";

function random01(seed){
 let x=seed|0;x^=x<<13;x^=x>>>17;x^=x<<5;
 return (x>>>0)/4294967296;
}

export function createDust(scene,heightAt){
 const capacity=180;
 const material=new THREE.MeshBasicMaterial({
  color:0xb6a17b,transparent:true,opacity:.24,depthWrite:false
 });
 const mesh=new THREE.InstancedMesh(new THREE.SphereGeometry(.12,7,5),material,capacity);
 mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);
 const particles=Array.from({length:capacity},()=>({
  active:false,life:0,maxLife:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,size:1
 }));
 const dummy=new THREE.Object3D();
 let cursor=0,emitClock=0;
 const wheels=[[-1.08,-1.25],[1.08,-1.25],[-1.08,1.25],[1.08,1.25]];
 function spawn(x,z,heading,speed,wheelIndex){
  for(let n=0;n<3;n++){
   const p=particles[cursor];const id=cursor;cursor=(cursor+1)%capacity;
   const seed=id*97+wheelIndex*719+n*31;
   const angle=random01(seed+3)*Math.PI*2;
   p.active=true;p.life=p.maxLife=.65+random01(seed+7)*.8;
   p.x=x;p.y=heightAt(x,z)+.12;p.z=z;
   p.vx=Math.cos(angle)*(.25+random01(seed+11)*.65)-Math.sin(heading)*speed*.075;
   p.vz=Math.sin(angle)*(.25+random01(seed+13)*.65)+Math.cos(heading)*speed*.075;
   p.vy=.35+random01(seed+17)*.65;p.size=.65+random01(seed+19)*.8;
  }
 }
 return {update(dt,x,z,heading,speed,surface,weatherLabel){
  const dry=weatherLabel==="CLEAR"&&surface!=="MUD";
  if(dry&&Math.abs(speed)>3.5){
   emitClock+=dt*(2.5+Math.min(Math.abs(speed)*.12,2.2));
   while(emitClock>=.16){
    emitClock-=.16;
    const c=Math.cos(heading),s=Math.sin(heading);
    for(let i=0;i<wheels.length;i++){
     const [lx,lz]=wheels[i],wx=x+lx*c+lz*s,wz=z-lx*s+lz*c;
     spawn(wx,wz,heading,speed,i);
    }
   }
  }else emitClock=0;
  let visible=0;
  for(const p of particles){
   if(!p.active)continue;
   p.life-=dt;if(p.life<=0){p.active=false;continue;}
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
   p.vx*=Math.max(0,1-dt*.8);p.vz*=Math.max(0,1-dt*.8);p.vy=Math.max(-.1,p.vy-dt*.32);
   const fade=Math.max(0,p.life/p.maxLife),growth=1+(1-fade)*1.8;
   dummy.position.set(p.x,p.y,p.z);
   dummy.scale.setScalar(p.size*growth*fade);
   dummy.updateMatrix();mesh.setMatrixAt(visible++,dummy.matrix);
  }
  mesh.count=visible;mesh.instanceMatrix.needsUpdate=true;
 }};
}
