import * as THREE from "three";

export function createDieselSmoke(scene,car){
 const capacity=96;
 const material=new THREE.MeshBasicMaterial({color:0x171918,transparent:true,opacity:.46,depthWrite:false});
 const mesh=new THREE.InstancedMesh(new THREE.SphereGeometry(.16,8,6),material,capacity);
 mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;scene.add(mesh);
 const particles=Array.from({length:capacity},()=>({life:0,max:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,size:1,active:false}));
 const dummy=new THREE.Object3D();let cursor=0,clock=0;
 function emit(){
  const p=particles[cursor];cursor=(cursor+1)%capacity;
  p.active=true;p.life=p.max=.8+Math.random()*.55;
  const heading=car.rotation.y;
  p.x=car.position.x-Math.sin(heading)*2;p.y=car.position.y+1.12;p.z=car.position.z-Math.cos(heading)*2;
  p.vx=-Math.sin(heading)*(.8+Math.random()*.6)+(Math.random()-.5)*.35;
  p.vy=.7+Math.random()*.75;
  p.vz=-Math.cos(heading)*(.8+Math.random()*.6)+(Math.random()-.5)*.35;
  p.size=.65+Math.random()*.65;
 }
 return {update(dt,enabled,throttle,speed){
  if(enabled&&throttle&&speed>1){
   clock+=dt*(5+Math.min(speed*.35,5));
   while(clock>.11){clock-=.11;emit();}
  }else clock=0;
  let visible=0;
  for(const p of particles){
   if(!p.active)continue;
   p.life-=dt;if(p.life<=0){p.active=false;continue;}
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
   p.vx*=1-dt*.3;p.vz*=1-dt*.3;p.vy+=dt*.08;
   const fade=p.life/p.max;
   dummy.position.set(p.x,p.y,p.z);
   dummy.scale.setScalar(p.size*(1+(1-fade)*2.1)*fade);
   dummy.updateMatrix();mesh.setMatrixAt(visible++,dummy.matrix);
  }
  mesh.count=visible;mesh.instanceMatrix.needsUpdate=true;
 }};
}
