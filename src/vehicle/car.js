import * as THREE from "three";

function nineMarks(){return 9;}

export function createCar(){
 const root=new THREE.Group(),bodyRig=new THREE.Group();
 // The complete chassis/body assembly must be attached to the vehicle root.
 // Without this, only wheels and root-level accessories render in the field.
 root.add(bodyRig);
 root.userData.bodyRig=bodyRig;
 const bodyMat=new THREE.MeshPhysicalMaterial({color:0x9d4f32,metalness:.22,roughness:.46,clearcoat:.58,clearcoatRoughness:.24,reflectivity:.62});
 const dark=new THREE.MeshStandardMaterial({color:0x202827,roughness:.8});
 const glass=new THREE.MeshPhysicalMaterial({color:0x52676a,metalness:.12,roughness:.16,transparent:true,opacity:.38,depthWrite:false,clearcoat:.95,clearcoatRoughness:.08,reflectivity:.9});
 const bodyParts=new THREE.Group();bodyRig.add(bodyParts);
 let hoodPivot=null,hoodOpen=false,doorsOpen=false,dashboardNeedles=[],steeringWheel=null,gaugeFaceMaterial=null,gaugeMarkMaterial=null;
 let rearBrakeMaterial=null,rearReverseMaterial=null;
 let conditionWarningMaterial=null,conditionWarningLight=null;
 const buildBody=(model="trailSUV")=>{
  bodyParts.traverse(object=>{if(object.isMesh){object.geometry?.dispose();if(object.material&&!([bodyMat,dark,glass].includes(object.material)))object.material.dispose();}});
  bodyParts.clear();
  const add=(geo,mat,pos,rot)=>{const mesh=new THREE.Mesh(geo,mat);mesh.position.set(...pos);if(rot)mesh.rotation.set(...rot);mesh.castShadow=true;mesh.receiveShadow=true;bodyParts.add(mesh);return mesh;};
  if(model==="pickup"){
   add(new THREE.BoxGeometry(2.15,.72,3.25),bodyMat,[0,1.05,-.05]);
   add(new THREE.BoxGeometry(1.72,.82,1.72),glass,[0,1.78,.42]);
   add(new THREE.BoxGeometry(2.02,.16,1.0),bodyMat,[0,1.48,1.18]);
   add(new THREE.BoxGeometry(1.82,.38,1.45),dark,[0,1.43,-1.23]);
   add(new THREE.BoxGeometry(1.94,.12,1.5),bodyMat,[0,1.62,-1.23]);
  }else if(model==="expedition"){
   add(new THREE.BoxGeometry(2.18,.78,4.0),bodyMat,[0,1.05,0]);
   add(new THREE.BoxGeometry(1.82,.9,2.38),glass,[0,1.82,-.12]);
   add(new THREE.BoxGeometry(2.08,.18,1.08),bodyMat,[0,1.49,1.35]);
   add(new THREE.BoxGeometry(1.92,.16,.18),bodyMat,[0,1.48,-2.0]);
  }else{
   add(new THREE.BoxGeometry(2.15,.72,3.8),bodyMat,[0,1.05,0]);
   add(new THREE.BoxGeometry(1.72,.8,1.85),glass,[0,1.78,-.15]);
   add(new THREE.BoxGeometry(2.05,.18,1.15),bodyMat,[0,1.48,1.15]);
  }
  const grilleMat=new THREE.MeshStandardMaterial({color:0x171d1c,metalness:.48,roughness:.58});
  const trimMat=new THREE.MeshStandardMaterial({color:0x7d8981,metalness:.72,roughness:.3});
  const lampMat=new THREE.MeshStandardMaterial({color:0xe9e4ca,emissive:0xd9d3ae,emissiveIntensity:.28,roughness:.2});
  rearBrakeMaterial=new THREE.MeshStandardMaterial({color:0x742f25,emissive:0x3c100b,emissiveIntensity:.18});
  rearReverseMaterial=new THREE.MeshStandardMaterial({color:0xcbd5d1,emissive:0x17201e,emissiveIntensity:.08,roughness:.24});
  // Sculpted hood, cabin structure and readable interior details.
  const interiorMat=new THREE.MeshStandardMaterial({color:0x171b1a,roughness:.92});
  const seatMat=new THREE.MeshStandardMaterial({color:0x343936,roughness:.88});
  const rubberMat=new THREE.MeshStandardMaterial({color:0x101514,roughness:.96});
  conditionWarningMaterial=new THREE.MeshStandardMaterial({color:0x8e1b12,emissive:0x4a0804,emissiveIntensity:.04,roughness:.3});
  conditionWarningLight=new THREE.Mesh(new THREE.SphereGeometry(.035,12,8),conditionWarningMaterial);
  conditionWarningLight.position.set(.36,1.57,.55);bodyParts.add(conditionWarningLight);
  const hoodMat=bodyMat;
  hoodPivot=new THREE.Group();hoodPivot.position.set(0,1.49,.72);bodyParts.add(hoodPivot);
  const hoodPanel=new THREE.Mesh(new THREE.BoxGeometry(1.72,.12,1.12),hoodMat);
  hoodPanel.position.set(0,0,.56);hoodPanel.castShadow=true;hoodPanel.receiveShadow=true;hoodPivot.add(hoodPanel);
  for(const x of [-.55,.55]){
   const rib=new THREE.Mesh(new THREE.BoxGeometry(.045,.035,.78),trimMat);
   rib.position.set(x,.075,.56);hoodPivot.add(rib);
  }
  for(const x of [-.68,.68]){
   const hinge=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.16,10),trimMat);
   hinge.rotation.z=Math.PI/2;hinge.position.set(x,0,-.015);bodyParts.add(hinge);
  }
  for(const x of [-.88,.88]){
   add(new THREE.BoxGeometry(.12,.22,1.18),bodyMat,[x,1.43,1.28]);
   add(new THREE.BoxGeometry(.075,.075,1.22),trimMat,[x*1.01,1.56,1.27]);
  }
  // Roof and metal window frames give the vehicle a complete silhouette.
  add(new THREE.BoxGeometry(1.9,.13,1.78),bodyMat,[0,2.29,-.18]);
  for(const x of [-.88,.88]){
   add(new THREE.BoxGeometry(.095,.88,.11),bodyMat,[x,1.86,.72]);
   add(new THREE.BoxGeometry(.095,.88,.11),bodyMat,[x,1.86,-1.08]);
   add(new THREE.BoxGeometry(.075,.72,.075),trimMat,[x,1.82,.73]);
   add(new THREE.BoxGeometry(.075,.72,.075),trimMat,[x,1.82,-1.08]);
  }
  add(new THREE.BoxGeometry(1.76,.075,.09),bodyMat,[0,1.48,.76]);
  add(new THREE.BoxGeometry(1.78,.075,.09),bodyMat,[0,1.48,-1.12]);
  // Dashboard, instrument binnacle, seats, console and steering wheel.
  add(new THREE.BoxGeometry(1.62,.22,.28),interiorMat,[0,1.48,.48]);
  add(new THREE.BoxGeometry(.5,.2,.08),rubberMat,[0,1.61,.42]);
  add(new THREE.BoxGeometry(.3,.16,.08),trimMat,[0,1.62,.36]);
  add(new THREE.BoxGeometry(.22,.35,.52),interiorMat,[0,1.23,-.02]);
  for(const x of [-.43,.43]){
   const seat=new THREE.Group();
   const base=new THREE.Mesh(new THREE.BoxGeometry(.58,.16,.62),seatMat);
   base.position.set(x,1.08,-.28);seat.add(base);
   const back=new THREE.Mesh(new THREE.BoxGeometry(.58,.66,.16),seatMat);
   back.position.set(x,1.43,-.52);back.rotation.x=-.08;seat.add(back);
   const head=new THREE.Mesh(new THREE.BoxGeometry(.3,.18,.13),seatMat);
   head.position.set(x,1.84,-.54);seat.add(head);
   seat.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
   bodyParts.add(seat);
  }
  steeringWheel=new THREE.Mesh(new THREE.TorusGeometry(.22,.025,8,24),rubberMat);
  steeringWheel.position.set(-.43,1.62,.28);steeringWheel.rotation.y=Math.PI/2;steeringWheel.rotation.z=.12;bodyParts.add(steeringWheel);
  add(new THREE.CylinderGeometry(.045,.045,.32,10),trimMat,[-.43,1.49,.28],[0,0,Math.PI/2]);
  // Driver-focused analogue instrument cluster with animated speed and RPM needles.
  dashboardNeedles=[];
  gaugeFaceMaterial=new THREE.MeshStandardMaterial({color:0x101716,metalness:.22,roughness:.52,emissive:0x13201d,emissiveIntensity:.12});
  gaugeMarkMaterial=new THREE.MeshStandardMaterial({color:0xd9dfd4,metalness:.28,roughness:.4,emissive:0x778477,emissiveIntensity:.18});
  const needleMat=new THREE.MeshStandardMaterial({color:0xe58a4d,emissive:0x8c3214,emissiveIntensity:.35,metalness:.25,roughness:.38});
  for(const [x,label] of [[-.62,"speed"],[-.27,"rpm"]]){
   const gauge=new THREE.Group();gauge.position.set(x,1.68,.625);bodyParts.add(gauge);
   const rim=new THREE.Mesh(new THREE.CylinderGeometry(.112,.112,.035,24),trimMat);
   rim.rotation.x=Math.PI/2;gauge.add(rim);
   const face=new THREE.Mesh(new THREE.CircleGeometry(.098,24),gaugeFaceMaterial);
   face.position.z=.021;gauge.add(face);
   for(let i=0;i< nineMarks();i++){
    const a=-Math.PI*.78+i/(nineMarks()-1)*Math.PI*1.56;
    const mark=new THREE.Mesh(new THREE.BoxGeometry(.008,.025,.006),gaugeMarkMaterial);
    mark.position.set(Math.sin(a)*.078,Math.cos(a)*.078,.027);
    mark.rotation.z=-a;gauge.add(mark);
   }
   const pivot=new THREE.Group();pivot.position.set(0,0,.035);gauge.add(pivot);
   const needle=new THREE.Mesh(new THREE.BoxGeometry(.009,.072,.008),needleMat);
   needle.position.y=.037;pivot.add(needle);
   const cap=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.012,12),trimMat);
   cap.rotation.x=Math.PI/2;cap.position.z=.006;pivot.add(cap);
   dashboardNeedles.push({pivot,label});
  }
  // Center stack, radio, ventilation outlets and tactile switches.
  add(new THREE.BoxGeometry(.42,.34,.075),rubberMat,[.12,1.43,.48]);
  add(new THREE.BoxGeometry(.29,.095,.018),gaugeFaceMaterial,[.12,1.53,.526]);
  add(new THREE.BoxGeometry(.25,.055,.012),gaugeMarkMaterial,[.12,1.53,.538]);
  for(const x of [-.015,.255])add(new THREE.BoxGeometry(.075,.075,.025),trimMat,[x,1.40,.53]);
  for(let i=0;i<3;i++)add(new THREE.BoxGeometry(.065,.025,.025),dark,[-.015+i*.13,1.32,.53]);
  // Gear lever and rubber boot.
  add(new THREE.BoxGeometry(.20,.045,.19),rubberMat,[.12,1.17,-.02]);
  add(new THREE.CylinderGeometry(.018,.024,.22,10),trimMat,[.12,1.29,-.02]);
  add(new THREE.SphereGeometry(.055,12,8),dark,[.12,1.41,-.02]);
  // Driver/passenger pedals and seat-belt webbing.
  for(const x of [-.57,.12]){
   add(new THREE.BoxGeometry(.13,.035,.09),rubberMat,[x,1.08,.64],[.24,0,0]);
  }
  for(const x of [-.72,.72]){
   const belt=add(new THREE.BoxGeometry(.035,.48,.025),rubberMat,[x,1.58,-.34],[0,0,x<0?-.22:.22]);
   belt.material=seatMat;
   add(new THREE.BoxGeometry(.07,.08,.035),trimMat,[x*.88,1.38,-.31]);
  }
  // Visible hood ribs, hinges and door handles add scale cues.
  for(const x of [-.55,.55]){
   add(new THREE.BoxGeometry(.045,.035,.78),trimMat,[x,1.56,1.29]);
   add(new THREE.BoxGeometry(.16,.045,.045),rubberMat,[x,1.57,.79]);
   add(new THREE.BoxGeometry(.18,.035,.045),trimMat,[x,1.34,-.38]);
  }
  // Hinged side doors with glazed upper panels and visible handles.
  const doorPivots=[];
  for(const side of [-1,1]){
   const doorPivot=new THREE.Group();
   doorPivot.position.set(side*1.045,1.43,.30);
   bodyParts.add(doorPivot);
   const door=new THREE.Mesh(new THREE.BoxGeometry(.085,.48,1.22),bodyMat);
   door.position.set(0,-.20,-.61);door.castShadow=true;door.receiveShadow=true;doorPivot.add(door);
   const window=new THREE.Mesh(new THREE.BoxGeometry(.055,.43,.96),glass);
   window.position.set(-side*.012,.30,-.60);window.castShadow=true;doorPivot.add(window);
   const windowFrame=new THREE.Mesh(new THREE.BoxGeometry(.075,.055,1.02),trimMat);
   windowFrame.position.set(-side*.018,.535,-.60);doorPivot.add(windowFrame);
   const handle=new THREE.Mesh(new THREE.BoxGeometry(.035,.045,.19),trimMat);
   handle.position.set(-side*.055,-.12,-.22);doorPivot.add(handle);
   const lowerTrim=new THREE.Mesh(new THREE.BoxGeometry(.025,.045,1.05),dark);
   lowerTrim.position.set(-side*.048,-.405,-.61);doorPivot.add(lowerTrim);
   for(const z of [-.16,-1.02]){
    const hinge=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.13,10),trimMat);
    hinge.rotation.z=Math.PI/2;hinge.position.set(-side*.02,-.20,z);doorPivot.add(hinge);
   }
   doorPivots.push({pivot:doorPivot,side});
  }
  root.userData.setDoorsOpen=open=>{doorsOpen=!!open;};
  root.userData.updateDoors=dt=>{
   const target=doorsOpen ? 0.78 : 0;
   for(const item of doorPivots){
    const angle=-item.side*target;
    item.pivot.rotation.y=THREE.MathUtils.damp(item.pivot.rotation.y,angle,5.5,dt);
   }
  };
  // Rear cabin crossbar and interior roll protection.
  for(const x of [-.78,.78]){
   const bar=add(new THREE.CylinderGeometry(.035,.035,1.55,8),trimMat,[x,1.88,-.15]);
   bar.rotation.z=Math.PI/2;
  }
  add(new THREE.BoxGeometry(.78,.34,.075),grilleMat,[0,1.18,1.94]);
  for(let i=0;i<7;i++)add(new THREE.BoxGeometry(.035,.27,.025),trimMat,[-.29+i*.096,1.18,1.99]);
  for(const x of [-.78,.78]){
   add(new THREE.CylinderGeometry(.145,.145,.07,16),trimMat,[x,1.39,1.91],[Math.PI/2,0,0]);
   add(new THREE.SphereGeometry(.12,16,10),lampMat,[x,1.39,1.955]);
   add(new THREE.BoxGeometry(.12,.12,.18),dark,[x*1.22,1.76,.66]);
   add(new THREE.BoxGeometry(.055,.06,.12),trimMat,[x*1.22,1.84,.66]);
   const tailLamp=add(new THREE.BoxGeometry(.14,.22,.075),rearBrakeMaterial,[x*.88,1.12,-2.0]);
   tailLamp.userData.rearLamp=true;
   const reverseLamp=add(new THREE.BoxGeometry(.09,.075,.078),rearReverseMaterial,[x*.88,1.27,-2.005]);
   reverseLamp.userData.reverseLamp=true;
   add(new THREE.BoxGeometry(.12,.055,.075),trimMat,[x*.88,1.34,-2.0]);
   add(new THREE.BoxGeometry(.12,.12,2.1),dark,[x*1.02,.68,-.05]);
   const flare=new THREE.Mesh(new THREE.TorusGeometry(.56,.065,7,24),dark);
   flare.rotation.y=Math.PI/2;flare.position.set(x*1.01,.62,x>0?1.25:-1.25);flare.castShadow=true;bodyParts.add(flare);
  }
  add(new THREE.BoxGeometry(1.95,.11,.08),trimMat,[0,.78,2.03]);
  add(new THREE.BoxGeometry(1.95,.1,.08),trimMat,[0,.78,-2.02]);
  root.userData.vehicleModel=model;
  hoodPivot.rotation.x=hoodOpen?-1.02:0;
 };
 buildBody();
 // Fine, deterministic body scuffs become visible as the vehicle wears.
 const damageMaterial=new THREE.LineBasicMaterial({color:0x34352f,transparent:true,opacity:0,depthWrite:false});
 const damagePositions=[];
 let damageSeed=4817;
 const damageRandom=()=>{damageSeed^=damageSeed<<13;damageSeed^=damageSeed>>>17;damageSeed^=damageSeed<<5;return(damageSeed>>>0)/4294967296;};
 for(const side of [-1,1]){
  for(let i=0;i<22;i++){
   const z=-1.72+damageRandom()*2.95,y=.88+damageRandom()*.42;
   const length=.045+damageRandom()*.17,dy=(damageRandom()-.5)*.055;
   const x=side*1.091;
   damagePositions.push(x,y,z,x+side*.001,y+dy,z+length);
  }
 }
 for(let i=0;i<10;i++){
  const x=-.72+damageRandom()*1.44,z=.88+damageRandom()*.72;
  damagePositions.push(x,1.565,z,x+(damageRandom()-.5)*.12,1.567,z+.08+damageRandom()*.13);
 }
 const damageGeometry=new THREE.BufferGeometry();
 damageGeometry.setAttribute("position",new THREE.Float32BufferAttribute(damagePositions,3));
 const damageLines=new THREE.LineSegments(damageGeometry,damageMaterial);
 damageLines.frustumCulled=false;bodyRig.add(damageLines);
 const mudVisual=new THREE.Group();bodyRig.add(mudVisual);
 const mudVisualMat=new THREE.MeshStandardMaterial({color:0x352b1d,roughness:1,transparent:true,opacity:0,depthWrite:false});
 const mudBlobGeo=new THREE.SphereGeometry(1,8,6);
 const wheelMudMat=new THREE.MeshStandardMaterial({color:0x443521,roughness:1,transparent:true,opacity:0,depthWrite:false});
 const wheelMudGeo=new THREE.IcosahedronGeometry(1,1);
 for(let i=0;i<34;i++){
  const side=i%2===0?1:-1,front=(i%7===0),mesh=new THREE.Mesh(mudBlobGeo,mudVisualMat);
  const z=-1.72+(i%9)*.42,y=.48+((i*7)%6)*.105;
  if(front)mesh.position.set(((i%5)-2)*.34,.55+((i%3)*.12),1.91);
  else mesh.position.set(side*(1.075+((i%3)*.012)),y,z);
  mesh.scale.set(front?.12:.025,.045+((i*3)%5)*.018,front?.09:.12+((i*5)%4)*.035);
  mesh.visible=true;mudVisual.add(mesh);
 }
 let mudAccumulation=0;
 root.userData.updateMudVisual=(dt,surface,speed,weather)=>{
  const moving=Math.min(Math.abs(speed),12)/12;
  if(surface==="MUD"&&moving>.12)mudAccumulation=Math.min(1,mudAccumulation+dt*(.035+moving*.055));
  else if(weather==="RAIN")mudAccumulation=Math.max(0,mudAccumulation-dt*.008);
  mudVisualMat.opacity=mudAccumulation*.72;
  wheelMudMat.opacity=mudAccumulation*.82;
 };
 let bodyWetness=0;
 root.userData.updateSurfaceAppearance=(dt,weather,surface)=>{
  const target=weather==="RAIN"?.9:weather==="OVERCAST"?.24:surface==="MUD"?.12:0;
  bodyWetness=THREE.MathUtils.damp(bodyWetness,target,weather==="RAIN"?1.8:0.45,dt);
  bodyMat.roughness=THREE.MathUtils.lerp(.46,.2,bodyWetness);
  bodyMat.clearcoatRoughness=THREE.MathUtils.lerp(.24,.07,bodyWetness);
  glass.roughness=THREE.MathUtils.lerp(.16,.075,bodyWetness);
  glass.opacity=THREE.MathUtils.lerp(.38,.46,bodyWetness);
  mudVisualMat.opacity=THREE.MathUtils.clamp(mudAccumulation*.72+bodyWetness*.035,0,.76);
 };
 root.userData.setHoodOpen=open=>{hoodOpen=!!open;};
 root.userData.updateHood=dt=>{
  if(!hoodPivot)return;
  const target=hoodOpen?-1.02:0;
  hoodPivot.rotation.x=THREE.MathUtils.damp(hoodPivot.rotation.x,target,5.5,dt);
 };
 root.userData.updateDashboard=(speed,throttle=0,nightFactor=0)=>{
  const velocity=THREE.MathUtils.clamp(Math.abs(speed)/18,0,1);
  const rpm=THREE.MathUtils.clamp(.12+velocity*.62+throttle*.26,0,1);
  const illumination=THREE.MathUtils.clamp(nightFactor,0,1);
  gaugeFaceMaterial.emissiveIntensity=.12+illumination*.55;
  gaugeMarkMaterial.emissiveIntensity=.18+illumination*1.35;
  for(const item of dashboardNeedles){
   const value=item.label==="speed"?velocity:rpm;
   item.pivot.rotation.z=THREE.MathUtils.lerp(Math.PI*.78,-Math.PI*.78,value);
  }
 };
 root.userData.updateSteering=(steer,dt)=>{
  if(steeringWheel)steeringWheel.rotation.x=THREE.MathUtils.damp(steeringWheel.rotation.x,steer*.72,8,dt);
 };
 root.userData.updateConditionVisual=(engine=100,tyres=100,suspension=100)=>{
  const weakest=Math.min(engine,tyres,suspension);
  const wear=THREE.MathUtils.clamp((100-weakest)/100,0,1);
  bodyMat.roughness=THREE.MathUtils.lerp(.46,.68,wear);
  bodyMat.clearcoat=THREE.MathUtils.lerp(.58,.24,wear);
  conditionWarningMaterial.emissiveIntensity=weakest<65?1.8:weakest<85?.48:.04;
  conditionWarningMaterial.color.setHex(weakest<65?0xff3525:0xffb52e);
  damageMaterial.opacity=wear*.62;
  const tyreWear=THREE.MathUtils.clamp((100-tyres)/100,0,1);
  suspensionSag=(1-THREE.MathUtils.clamp(suspension/100,0,1))*.12;
  for(const wheel of wheels){wheel.tread.scale.setScalar(1-tyreWear*.12);for(const lug of wheel.lugs)lug.scale.setScalar(1-tyreWear*.22);wheel.pivot.rotation.z=Math.sign(wheel.pivot.position.x)*(1-suspension/100)*.035;}
 };
 const wheelMetal=new THREE.MeshStandardMaterial({color:0x9a9b91,metalness:.7,roughness:.3});
 const blackRim=new THREE.MeshStandardMaterial({color:0x242a2a,metalness:.78,roughness:.28});
 const bronzeRim=new THREE.MeshStandardMaterial({color:0x95623c,metalness:.72,roughness:.3});
 const wheels=[];
 const accessoryGroup=new THREE.Group();root.add(accessoryGroup);
 const accessoryDark=new THREE.MeshStandardMaterial({color:0x202522,metalness:.62,roughness:.48});
 const accessoryMetal=new THREE.MeshStandardMaterial({color:0x778078,metalness:.78,roughness:.32});
 const paintColors={sand:0x9d4f32,forest:0x52694d,graphite:0x41494b,white:0xd9d8cb,blue:0x355d78};
 for(const x of [-1,1])for(const z of [-1.25,1.25]){
  const pivot=new THREE.Group();pivot.userData.proceduralWheel=true;pivot.position.set(x*1.08,.55,z);
  const tire=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.32,24),dark);
  tire.rotation.z=Math.PI/2;tire.castShadow=true;pivot.add(tire);
  const mudBlobs=[];
  for(const side of [-1,1])for(let i=0;i<9;i++){
   const angle=(i/9)*Math.PI*2+(side>0?.12:0);
   const blob=new THREE.Mesh(wheelMudGeo,wheelMudMat);
   const radius=.465+((i*7)%4)*.008;
   blob.position.set(side*.166,Math.sin(angle)*radius,Math.cos(angle)*radius);
   const size=.035+((i*5)%4)*.012;
   blob.scale.set(size*.7,size,size*(.8+((i*3)%3)*.2));
   blob.userData={angle,side,radiusFactor:radius/.48};
   blob.castShadow=true;pivot.add(blob);mudBlobs.push(blob);
  }
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.335,16),wheelMetal);
  hub.rotation.z=Math.PI/2;pivot.add(hub);
  const tread=new THREE.Mesh(new THREE.TorusGeometry(.435,.045,5,24),dark);
  tread.rotation.y=Math.PI/2;pivot.add(tread);
  const brakeDisc=new THREE.Mesh(new THREE.CylinderGeometry(.255,.255,.035,24),wheelMetal);
  brakeDisc.rotation.z=Math.PI/2;pivot.add(brakeDisc);
  const beadRings=[];
  const rimBolts=[];
  for(const side of [-1,1]){
   const ring=new THREE.Mesh(new THREE.TorusGeometry(.165,.018,7,32),blackRim);
   ring.rotation.y=Math.PI/2;ring.position.x=side*.174;pivot.add(ring);beadRings.push(ring);
   for(let i=0;i<12;i++){
    const a=i/12*Math.PI*2;
    const bolt=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),wheelMetal);
    bolt.position.set(side*.195,Math.sin(a)*.145,Math.cos(a)*.145);
    pivot.add(bolt);rimBolts.push(bolt);
   }
  }
  root.add(pivot);
  const caliper=new THREE.Mesh(new THREE.BoxGeometry(.13,.22,.12),dark);
  caliper.position.set(x*1.27,.55,z+.08);caliper.castShadow=true;root.add(caliper);
  const springPoints=[];
  const springTurns=7;
  for(let i=0;i<=springTurns*8;i++){
   const t=i/(springTurns*8),a=t*springTurns*Math.PI*2;
   springPoints.push(new THREE.Vector3(Math.cos(a)*.075,(t-.5)*.42,Math.sin(a)*.075));
  }
  const springCurve=new THREE.CatmullRomCurve3(springPoints);
  const spring=new THREE.Mesh(new THREE.TubeGeometry(springCurve,springTurns*12,.018,6,false),wheelMetal);
  spring.position.set(x*.78,.83,z);root.add(spring);
  const shockBody=new THREE.Mesh(new THREE.CylinderGeometry(.052,.052,.4,10),dark);
  shockBody.position.set(x*.78,.83,z);root.add(shockBody);
  const shockRod=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.28,8),wheelMetal);
  shockRod.position.set(x*.78,.62,z);root.add(shockRod);
  const mudflap=new THREE.Mesh(new THREE.BoxGeometry(.34,.38,.045),accessoryDark);
  mudflap.position.set(x*1.08,.39,z+(z>0?.37:-.37));mudflap.castShadow=true;root.add(mudflap);
  wheels.push({pivot,tire,hub,tread,spring,shockBody,shockRod,beadRings,rimBolts,mudBlobs,mudflap,baseY:.55,phase:0,velocity:0,compression:0,front:z>0,lugs:[]});
 }
 // Visible 4x4 underbody: axles, differentials, prop shaft and protective plates.
 const underbody=new THREE.Group();root.add(underbody);
 const axleMat=new THREE.MeshStandardMaterial({color:0x343b39,metalness:.68,roughness:.48});
 const caseMat=new THREE.MeshStandardMaterial({color:0x59615b,metalness:.72,roughness:.38});
 const skidMat=new THREE.MeshStandardMaterial({color:0x707a73,metalness:.78,roughness:.42});
 const jointMat=new THREE.MeshStandardMaterial({color:0x252c2a,metalness:.62,roughness:.5});
 const underbodyParts={axles:[],diffs:[],shafts:[],joints:[],links:[]};
 const addUnder=(geo,mat,pos,rot)=>{const m=new THREE.Mesh(geo,mat);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;m.receiveShadow=true;underbody.add(m);return m;};
 addUnder(new THREE.BoxGeometry(1.42,.075,1.55),skidMat,[0,.615,.72],[.035,0,0]);
 addUnder(new THREE.BoxGeometry(1.18,.065,1.18),skidMat,[0,.605,-.72],[-.025,0,0]);
 for(const z of [-1.25,1.25]){
  const axle=addUnder(new THREE.CylinderGeometry(.075,.075,2.08,12),axleMat,[0,.51,z],[0,0,Math.PI/2]);
  const diff=addUnder(new THREE.SphereGeometry(.205,16,12),caseMat,[0,.49,z]);
  diff.scale.set(1,.82,1.05);
  underbodyParts.axles.push(axle);underbodyParts.diffs.push(diff);
  underbodyParts.joints.push(addUnder(new THREE.SphereGeometry(.09,10,8),jointMat,[0,.51,z]));
  for(const side of [-1,1]){
   const link=addUnder(new THREE.CylinderGeometry(.035,.035,1,8),axleMat,[side*.67,.55,z-.2]);
   underbodyParts.links.push({mesh:link,side,z,front:z>0});
  }
 }
 const propShaft=addUnder(new THREE.CylinderGeometry(.047,.047,2.05,10),axleMat,[0,.49,0],[Math.PI/2,0,0]);
 underbodyParts.shafts.push(propShaft);
 for(const z of [-.94,.94])underbodyParts.shafts.push(addUnder(new THREE.CylinderGeometry(.078,.078,.14,10),caseMat,[0,.49,z],[Math.PI/2,0,0]));
 for(const z of [-.92,.92])addUnder(new THREE.BoxGeometry(1.62,.09,.12),jointMat,[0,.68,z]);
 const updateUnderbody=()=>{
  const average=wheels.reduce((sum,w)=>sum+w.compression,0)/Math.max(1,wheels.length);
  const yShift=average*.32;
  for(const part of [...underbodyParts.axles,...underbodyParts.diffs,...underbodyParts.joints]){
   if(part.userData.baseY===undefined)part.userData.baseY=part.position.y;
   part.position.y=part.userData.baseY+yShift;
  }
  for(const item of underbodyParts.links){
   const start=new THREE.Vector3(item.side*.58,.68+yShift,item.z+(item.front?-.24:.24));
   const end=new THREE.Vector3(item.side*.83,.51+yShift,item.z);
   const delta=end.clone().sub(start);item.mesh.position.copy(start).add(end).multiplyScalar(.5);
   item.mesh.scale.y=delta.length();item.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
  }
  propShaft.position.y=.49+yShift;
  for(const shaft of underbodyParts.shafts.slice(1))shaft.position.y=.49+yShift;
 };
 root.userData.updateUnderbody=updateUnderbody;
 updateUnderbody();
 // Engine-bay hardware: radiator fan, exposed accessory pulleys and exhaust routing.
 const engineRig=new THREE.Group();bodyRig.add(engineRig);
 const engineBlockMat=new THREE.MeshStandardMaterial({color:0x343b3a,metalness:.68,roughness:.48});
 const engineAlloyMat=new THREE.MeshStandardMaterial({color:0x879087,metalness:.82,roughness:.3});
 const beltMat=new THREE.MeshStandardMaterial({color:0x111514,roughness:.94});
 const fanHubMat=new THREE.MeshStandardMaterial({color:0x9ca49a,metalness:.78,roughness:.28});
 // Cooling fan sits just behind the front grille, visible through its openings.
 const fanRig=new THREE.Group();fanRig.position.set(0,1.18,1.82);engineRig.add(fanRig);
 const fanHub=new THREE.Mesh(new THREE.CylinderGeometry(.095,.095,.12,16),fanHubMat);
 fanHub.rotation.x=Math.PI/2;fanRig.add(fanHub);
 for(let i=0;i<7;i++){
  const a=i/7*Math.PI*2;
  const blade=new THREE.Mesh(new THREE.BoxGeometry(.075,.32,.035),engineAlloyMat);
  blade.position.set(Math.cos(a)*.17,Math.sin(a)*.17,0);
  blade.rotation.z=a+.28;fanRig.add(blade);
 }
 const radiator=new THREE.Mesh(new THREE.BoxGeometry(1.05,.48,.12),engineBlockMat);
 radiator.position.set(0,1.17,1.72);engineRig.add(radiator);
 for(let i=0;i<9;i++){
  const fin=new THREE.Mesh(new THREE.BoxGeometry(.018,.42,.015),engineAlloyMat);
  fin.position.set(-.46+i*.115,1.17,1.645);engineRig.add(fin);
 }
 // Side-mounted engine casing and accessory belt/pulleys.
 const block=new THREE.Mesh(new THREE.BoxGeometry(.28,.38,.72),engineBlockMat);
 block.position.set(.92,1.08,1.02);engineRig.add(block);
 const valveCover=new THREE.Mesh(new THREE.BoxGeometry(.3,.1,.56),engineAlloyMat);
 valveCover.position.set(.92,1.31,1.02);engineRig.add(valveCover);
 const pulleyRig=new THREE.Group();pulleyRig.position.set(1.075,1.08,1.05);engineRig.add(pulleyRig);
 for(const [y,z,r] of [[.13,.22,.105],[-.12,-.17,.075]]){
  const pulley=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.055,16),fanHubMat);
  pulley.rotation.z=Math.PI/2;pulley.position.set(0,y,z);pulleyRig.add(pulley);
  const center=new THREE.Mesh(new THREE.CylinderGeometry(r*.24,r*.24,.062,12),beltMat);
  center.rotation.z=Math.PI/2;center.position.copy(pulley.position);pulleyRig.add(center);
 }
 const belt=new THREE.Mesh(new THREE.TorusGeometry(.205,.018,6,36),beltMat);
 belt.position.x=.032;belt.scale.set(1,.72,1);pulleyRig.add(belt);
 // Exhaust pipe and silencer follow the chassis to the rear outlet.
 const exhaustMat=new THREE.MeshStandardMaterial({color:0x555d59,metalness:.78,roughness:.42});
 const exhaustPipe=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,2.25,10),exhaustMat);
 exhaustPipe.rotation.x=Math.PI/2;exhaustPipe.position.set(.72,.49,-.25);engineRig.add(exhaustPipe);
 const muffler=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.62,14),exhaustMat);
 muffler.rotation.x=Math.PI/2;muffler.position.set(.72,.49,-1.35);engineRig.add(muffler);
 const tailPipe=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.42,10),exhaustMat);
 tailPipe.rotation.x=Math.PI/2;tailPipe.position.set(.72,.5,-1.86);engineRig.add(tailPipe);
 root.userData.updateEngine=(dt,rpm=0,throttle=0,temperature=78)=>{
  const load=THREE.MathUtils.clamp(Math.abs(rpm),0,1);
  const coolingDemand=THREE.MathUtils.clamp((temperature-82)/34,0,1);
  fanRig.rotation.z+=dt*(2.5+load*18+coolingDemand*13);
  pulleyRig.rotation.x+=dt*(3+load*22)*(throttle>.02?1:.72);
 };
 const bumper=new THREE.Mesh(new THREE.BoxGeometry(2.25,.2,.2),dark);
 bumper.position.set(0,.72,1.95);bodyRig.add(bumper);
 const suspension={stiffness:34,damping:8.5,maxCompression:.30,maxDroop:.20};
 let tirePressureMode="trail";
 let suspensionSag=0;
 let tireBaseY=.55,liftHeight=0;
 root.userData.updateWheels=(speed,dt,heightAt,x,z,heading,steer=0,surfaceAt=heightAt)=>{
  const c=Math.cos(heading),s=Math.sin(heading);
  let peakImpact=0;
  for(const wheel of wheels){
   const lx=wheel.pivot.position.x,lz=wheel.pivot.position.z;
   const wx=x+lx*c+lz*s,wz=z-lx*s+lz*c;
   const localGround=surfaceAt(wx,wz)-surfaceAt(x,z);
   const target=THREE.MathUtils.clamp(localGround,-suspension.maxCompression,suspension.maxDroop);
   const acceleration=(target-wheel.compression)*suspension.stiffness-wheel.velocity*suspension.damping;
   wheel.velocity+=acceleration*dt;
   peakImpact=Math.max(peakImpact,Math.max(0,wheel.velocity));
   wheel.compression=THREE.MathUtils.clamp(wheel.compression+wheel.velocity*dt,-suspension.maxCompression,suspension.maxDroop);
   wheel.pivot.position.y=wheel.baseY+wheel.compression-suspensionSag;
   const travel=wheel.compression;
   const pressureFlex=tirePressureMode==="mud"?.105:tirePressureMode==="road"?.025:.065;
   const loadFlex=THREE.MathUtils.clamp(Math.max(0,-travel)*.34,0,.075);
   wheel.tire.scale.y=1+pressureFlex+loadFlex;
   wheel.spring.position.y=.83+travel*.48-suspensionSag*.35;
   wheel.spring.scale.y=1-travel*.75;
   wheel.shockBody.position.y=.83+travel*.48-suspensionSag*.35;
   wheel.shockBody.scale.y=1-travel*.72;
   wheel.shockRod.position.y=.62+travel*.72-suspensionSag*.35;
   if(wheel.front)wheel.pivot.rotation.y=steer*.38;
   wheel.mudflap.rotation.x=THREE.MathUtils.damp(wheel.mudflap.rotation.x,THREE.MathUtils.clamp(-speed*.018,-.32,.32),10,dt);
   wheel.phase+=speed*dt/.48;
   for(const part of wheel.pivot.children)part.rotation.x=wheel.phase+(part.userData.rotationOffsetX??0);
  }
  root.userData.suspensionImpact=THREE.MathUtils.clamp((peakImpact-1.7)/7.5,0,1);
  updateUnderbody();
 };
 root.userData.applyModification=(key,value)=>{
  if(key==="tirePressure")tirePressureMode=["road","trail","mud"].includes(value)?value:"trail";
  if(key==="suspensionMode"){
   const modes={
    comfort:{stiffness:27,damping:10.5,maxCompression:.34,maxDroop:.22},
    trail:{stiffness:34,damping:8.5,maxCompression:.30,maxDroop:.20},
    rock:{stiffness:42,damping:7.2,maxCompression:.38,maxDroop:.28}
   };
   const config=modes[value]||modes.trail;
   Object.assign(suspension,config);
  }
  if(key==="tire"){
   const configs={
    standard:{radius:.48,width:.32,baseY:.55,lug:.0},
    allterrain:{radius:.53,width:.36,baseY:.60,lug:.055},
    mudterrain:{radius:.58,width:.40,baseY:.65,lug:.085}
   };
   const cfg=configs[value]??configs.standard;
   for(const wheel of wheels){
    tireBaseY=cfg.baseY;
    wheel.baseY=tireBaseY+liftHeight;
    wheel.tire.geometry.dispose();wheel.tire.geometry=new THREE.CylinderGeometry(cfg.radius,cfg.radius,cfg.width,28);
    wheel.tread.geometry.dispose();wheel.tread.geometry=new THREE.TorusGeometry(cfg.radius*.91,.045+(cfg.lug*.22),5,28);
    wheel.hub.position.x=0;wheel.hub.geometry.dispose();wheel.hub.geometry=new THREE.CylinderGeometry(value==="mudterrain"?.205:.19,value==="mudterrain"?.205:.19,cfg.width+.015,20);
    for(const lug of wheel.lugs){wheel.pivot.remove(lug);lug.geometry.dispose();}
    wheel.lugs=[];
    const count=value==="mudterrain"?40:value==="allterrain"?32:24;
    for(let i=0;i<count;i++){
     const a=i/count*Math.PI*2;
     const block=new THREE.Mesh(new THREE.BoxGeometry(cfg.width*.78,.13,.075),dark);
     block.position.set(0,Math.sin(a)*(cfg.radius-.012),Math.cos(a)*(cfg.radius-.012));
     block.rotation.x=-a;block.userData.rotationOffsetX=-a;block.castShadow=true;block.receiveShadow=true;
     wheel.pivot.add(block);wheel.lugs.push(block);
    }
    for(const blob of wheel.mudBlobs){
     const a=blob.userData.angle,r=cfg.radius*blob.userData.radiusFactor;
     blob.position.set(blob.userData.side*(cfg.width*.5+.006),Math.sin(a)*r,Math.cos(a)*r);
    }
    for(const ring of wheel.beadRings)ring.position.x=Math.sign(ring.position.x)*(cfg.width*.5+.012);
    for(const bolt of wheel.rimBolts)bolt.position.x=Math.sign(bolt.position.x)*(cfg.width*.5+.033);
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
  if(key==="vehicle")buildBody(value);
  if(key==="paint")bodyMat.color.setHex(paintColors[value]??paintColors.sand);
  if(["snorkel","roofRack","steelBumper","bodyKit","auxLights"].includes(key)){
   const old=accessoryGroup.getObjectByName(key);if(old){accessoryGroup.remove(old);old.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
   if(value==="on"){
    const group=new THREE.Group();group.name=key;accessoryGroup.add(group);
    const add=(geo,mat,pos,rot)=>{const m=new THREE.Mesh(geo,mat);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;group.add(m);return m;};
    if(key==="snorkel"){
     add(new THREE.CylinderGeometry(.055,.065,.95,10),accessoryDark,[-.82,1.93,.62]);
     add(new THREE.CylinderGeometry(.075,.075,.16,10),accessoryDark,[-.82,2.42,.62]);
     add(new THREE.BoxGeometry(.12,.12,.18),accessoryMetal,[-.82,1.55,.62]);
    }
    if(key==="roofRack"){
     for(const x of [-.78,.78]){add(new THREE.BoxGeometry(.07,.12,2.05),accessoryDark,[x,2.25,-.18]);}
     for(const z of [-1.12,-.72,-.32,.08,.48,.88])add(new THREE.BoxGeometry(1.65,.07,.07),accessoryMetal,[0,2.25,z]);
    }
    if(key==="steelBumper"){
     add(new THREE.BoxGeometry(2.42,.24,.28),accessoryDark,[0,.72,2.02]);
     for(const x of [-1.02,1.02])add(new THREE.BoxGeometry(.22,.38,.28),accessoryMetal,[x,.83,2.0]);
    }
    if(key==="bodyKit"){
     for(const x of [-1,1]){add(new THREE.BoxGeometry(.16,.18,2.55),accessoryDark,[x*1.08,.72,0]);add(new THREE.BoxGeometry(.12,.28,.7),accessoryDark,[x*1.08,1.02,1.05]);}
     add(new THREE.BoxGeometry(2.2,.12,.24),accessoryDark,[0,.68,-1.92]);
    }
    if(key==="auxLights")for(const x of [-.72,0,.72]){
     const lampMat=new THREE.MeshStandardMaterial({color:0xf5edcf,emissive:0xffe6a3,emissiveIntensity:1.4,roughness:.25});
     add(new THREE.CylinderGeometry(.13,.13,.12,16),accessoryDark,[x,1.02,2.12],[Math.PI/2,0,0]);
     add(new THREE.SphereGeometry(.095,12,8),lampMat,[x,1.02,2.19]);
    }
   }
  }
  if(key==="engineStage")root.userData.engineStage=THREE.MathUtils.clamp(Number(value)||1,1,4);
  root.userData.modifications={...(root.userData.modifications??{}),[key]:value};
 };
 const headlightLens=new THREE.MeshPhysicalMaterial({color:0xd9e8e5,emissive:0xffffff,emissiveIntensity:.08,roughness:.16,clearcoat:1,clearcoatRoughness:.04});
 const headlightBezelMat=new THREE.MeshStandardMaterial({color:0x171d1c,metalness:.72,roughness:.3});
 const headlightRingMat=new THREE.MeshStandardMaterial({color:0xd8e7d9,emissive:0xb9d9c5,emissiveIntensity:.035,metalness:.25,roughness:.28});
 const headlightRings=[];
 const headlightLights=[];
 for(const x of [-.68,.68]){
  const lens=new THREE.Mesh(new THREE.SphereGeometry(.115,12,8),headlightLens);
  lens.position.set(x,1.43,1.79);bodyRig.add(lens);
  const bezel=new THREE.Mesh(new THREE.TorusGeometry(.132,.018,8,28),headlightBezelMat);
  bezel.position.set(x,1.43,1.89);bodyRig.add(bezel);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.108,.009,6,28),headlightRingMat);
  ring.position.set(x,1.43,1.902);bodyRig.add(ring);headlightRings.push(ring);
  const target=new THREE.Object3D();target.position.set(x*.9,1.05,25);root.add(target);
  const lamp=new THREE.SpotLight(0xe4f0ff,0,34,.43,.48,1.35);
  lamp.position.set(x,1.42,1.78);lamp.target=target;lamp.castShadow=false;root.add(lamp);
  headlightLights.push(lamp);
 }
 root.userData.updateHeadlights=nightFactor=>{
  const amount=THREE.MathUtils.clamp(nightFactor,0,1);
  for(const lamp of headlightLights)lamp.intensity=amount*8.5;
  headlightLens.emissiveIntensity=.08+amount*1.6;
  headlightRingMat.emissiveIntensity=.035+amount*1.35;
 };
 root.userData.updateRearLights=(reverseInput=false,speed=0,nightFactor=0,brakeInput=false)=>{
  const braking=!!brakeInput||(!!reverseInput&&speed>.15);
  const reversing=!!reverseInput&&speed<=.15;
  rearBrakeMaterial.emissive.setHex(braking?0xff1608:0x3c100b);
  rearBrakeMaterial.emissiveIntensity=braking?2.1:.18+THREE.MathUtils.clamp(nightFactor,0,1)*.72;
  rearReverseMaterial.emissive.setHex(0xdcebe8);
  rearReverseMaterial.emissiveIntensity=reversing?1.65:.08;
 };
 root.userData.applyModification("tire","standard");
 return root;
}