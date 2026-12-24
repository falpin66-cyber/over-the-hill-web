import * as THREE from "three";

export function createCar(){
 const root=new THREE.Group(),bodyRig=new THREE.Group();
 root.userData.bodyRig=bodyRig;
 const bodyMat=new THREE.MeshStandardMaterial({color:0x9d4f32,metalness:.18,roughness:.48});
 const dark=new THREE.MeshStandardMaterial({color:0x202827,roughness:.8});
 const glass=new THREE.MeshStandardMaterial({color:0x344b50,metalness:.25,roughness:.25});
 const body=new THREE.Mesh(new THREE.BoxGeometry(2.15,.72,3.8),bodyMat);
 body.position.y=1.05;body.castShadow=true;body.receiveShadow=true;bodyRig.add(body);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.72,.8,1.85),glass);
 cabin.position.set(0,1.78,-.15);cabin.castShadow=true;bodyRig.add(cabin);
 const hood=new THREE.Mesh(new THREE.BoxGeometry(2.05,.18,1.15),bodyMat);
 hood.position.set(0,1.48,1.15);hood.castShadow=true;bodyRig.add(hood);
 const wheelMetal=new THREE.MeshStandardMaterial({color:0x9a9b91,metalness:.7,roughness:.3});
 const blackRim=new THREE.MeshStandardMaterial({color:0x242a2a,metalness:.78,roughness:.28});
 const bronzeRim=new THREE.MeshStandardMaterial({color:0x95623c,metalness:.72,roughness:.3});
 const wheels=[];
 for(const x of [-1,1])for(const z of [-1.25,1.25]){
  const pivot=new THREE.Group();pivot.position.set(x*1.08,.55,z);
  const tire=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.32,24),dark);
  tire.rotation.z=Math.PI/2;tire.castShadow=true;pivot.add(tire);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.335,16),wheelMetal);
  hub.rotation.z=Math.PI/2;pivot.add(hub);
  const tread=new THREE.Mesh(new THREE.TorusGeometry(.435,.045,5,24),dark);
  tread.rotation.y=Math.PI/2;pivot.add(tread);
  root.add(pivot);
  wheels.push({pivot,tire,hub,tread,baseY:.55,phase:0,velocity:0,compression:0,front:z>0,lugs:[]});
 }
 const bumper=new THREE.Mesh(new THREE.BoxGeometry(2.25,.2,.2),dark);
 bumper.position.set(0,.72,1.95);bodyRig.add(bumper);
 const suspension={stiffness:34,damping:8.5,maxCompression:.30,maxDroop:.20};
 let tireBaseY=.55,liftHeight=0;
 root.userData.updateWheels=(speed,dt,heightAt,x,z,heading,steer=0,surfaceAt=heightAt)=>{
  const c=Math.cos(heading),s=Math.sin(heading);
  for(const wheel of wheels){
   const lx=wheel.pivot.position.x,lz=wheel.pivot.position.z;
   const wx=x+lx*c+lz*s,wz=z-lx*s+lz*c;
   const localGround=surfaceAt(wx,wz)-heightAt(x,z);
   const target=THREE.MathUtils.clamp(localGround,-suspension.maxCompression,suspension.maxDroop);
   const acceleration=(target-wheel.compression)*suspension.stiffness-wheel.velocity*suspension.damping;
   wheel.velocity+=acceleration*dt;
   wheel.compression=THREE.MathUtils.clamp(wheel.compression+wheel.velocity*dt,-suspension.maxCompression,suspension.maxDroop);
   wheel.pivot.position.y=wheel.baseY+wheel.compression;
   if(wheel.front)wheel.pivot.rotation.y=steer*.38;
   wheel.phase+=speed*dt/.48;
   for(const part of wheel.pivot.children)part.rotation.x=wheel.phase;
  }
 };
 root.userData.applyModification=(key,value)=>{
  if(key==="tire"){
   const configs={
    standard:{radius:.48,width:.32,baseY:.55,lug:.0},
    allterrain:{radius:.53,width:.36,baseY:.60,lug:.055},
    mudterrain:{radius:.58,width:.40,baseY:.65,lug:.085}
   };
   const cfg=configs[value]??configs.standard;
   suspension.maxCompression=value==="mudterrain"?.34:.30;
   for(const wheel of wheels){
    tireBaseY=cfg.baseY;
    wheel.baseY=tireBaseY+liftHeight;
    wheel.tire.geometry.dispose();wheel.tire.geometry=new THREE.CylinderGeometry(cfg.radius,cfg.radius,cfg.width,28);
    wheel.tread.geometry.dispose();wheel.tread.geometry=new THREE.TorusGeometry(cfg.radius*.91,.045+(cfg.lug*.22),5,28);
    wheel.hub.position.x=0;wheel.hub.geometry.dispose();wheel.hub.geometry=new THREE.CylinderGeometry(value==="mudterrain"?.205:.19,value==="mudterrain"?.205:.19,cfg.width+.015,20);
    for(const lug of wheel.lugs){wheel.pivot.remove(lug);lug.geometry.dispose();}
    wheel.lugs=[];
    if(cfg.lug>0){
     const lugMat=dark;
     const count=value==="mudterrain"?20:16;
     for(let i=0;i<count;i++){
      const a=i/count*Math.PI*2;
      const lug=new THREE.Mesh(new THREE.BoxGeometry(.13,cfg.width*.92,cfg.lug),lugMat);
      lug.position.set(Math.sin(a)*(cfg.radius-cfg.lug*.25),0,Math.cos(a)*(cfg.radius-cfg.lug*.25));
      lug.rotation.y=a;lug.castShadow=true;wheel.pivot.add(lug);wheel.lugs.push(lug);
     }
    }
   }
  }
  if(key==="rim"){
   const mat=value==="bronze"?bronzeRim:value==="black"?blackRim:wheelMetal;
   for(const wheel of wheels){wheel.hub.material=mat;wheel.hub.scale.setScalar(value==="beadlock"?1.13:1);}
  }
  if(key==="lift"){
   liftHeight=value==="high"?.18:value==="medium"?.09:0;
   for(const wheel of wheels)wheel.baseY=tireBaseY+liftHeight;
   bodyRig.position.y=liftHeight;
  }
  if(key==="engine")root.userData.dieselEnabled=value==="diesel";
  if(key==="engineStage")root.userData.engineStage=THREE.MathUtils.clamp(Number(value)||1,1,4);
  root.userData.modifications={...(root.userData.modifications??{}),[key]:value};
 };
 const headlightLens=new THREE.MeshStandardMaterial({color:0xd9e8e5,emissive:0xffffff,emissiveIntensity:.08,roughness:.22});
 const headlightLights=[];
 for(const x of [-.68,.68]){
  const lens=new THREE.Mesh(new THREE.SphereGeometry(.115,12,8),headlightLens);
  lens.position.set(x,1.43,1.79);bodyRig.add(lens);
  const target=new THREE.Object3D();target.position.set(x*.9,1.05,25);root.add(target);
  const lamp=new THREE.SpotLight(0xe4f0ff,0,34,.43,.48,1.35);
  lamp.position.set(x,1.42,1.78);lamp.target=target;lamp.castShadow=false;root.add(lamp);
  headlightLights.push(lamp);
 }
 root.userData.updateHeadlights=nightFactor=>{
  const amount=THREE.MathUtils.clamp(nightFactor,0,1);
  for(const lamp of headlightLights)lamp.intensity=amount*8.5;
  headlightLens.emissiveIntensity=.08+amount*1.6;
 };
 root.userData.applyModification("tire","standard");
 return root;
}