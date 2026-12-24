import * as THREE from "three";
import "../css/style.css";
import {createTerrain} from "./world/terrain.js";
import {createTrails} from "./world/trails.js";
import {createCliffs} from "./world/cliffs.js";
import {createSky} from "./world/sky.js";
import {createWeatherSystem} from "./world/weather.js";
import {createDayNightSystem} from "./world/dayNight.js";
import {createEnvironment} from "./world/env.js";
import {createVegetation} from "./world/vegetation.js";
import {createCar} from "./vehicle/car.js";
import {loadClassic4x4} from "./vehicle/suvLoader.js";
import {createDieselSmoke} from "./vehicle/dieselSmoke.js";
import {createBodyDynamics} from "./vehicle/bodyDynamics.js";
import {createDrivingState,stepVehicle} from "./vehicle/physics.js";
import {updateCamera} from "./systems/camera.js";
import {createControls} from "./ui/controls.js";
import {createAudio} from "./systems/audio.js";
import {createWinch} from "./vehicle/winch.js";
import {createTireTracks} from "./world/tireTracks.js";
import {createWaterSplashes} from "./world/waterSplashes.js";
import {createMudSpray} from "./world/mudSpray.js";
import {createDust} from "./world/dust.js";
import {createMudDeformation} from "./world/mudDeformation.js";
import {getRockField,createRockSampler} from "./world/rockField.js";
import {createExplorationSystem} from "./systems/exploration.js";
import {createCampingSystem} from "./systems/camping.js";
import {createDiscoverySystem} from "./systems/discovery.js";
import {createMinimap} from "./systems/minimap.js";
import {createVehicleCondition} from "./systems/vehicleCondition.js";
import {createContractSystem} from "./systems/contracts.js";
import {createEngineThermalSystem} from "./systems/engineThermal.js";

const canvas=document.querySelector("#game-canvas");
const loading=document.querySelector("#loading-screen");
const status=document.querySelector("#vehicle-status");
const terrainStatus=document.querySelector("#terrain-status");
const weatherStatus=document.querySelector("#weather-status");
const qualityStatus=document.querySelector("#quality-status");
const expeditionName=document.querySelector("#expedition-name");
const expeditionMessage=document.querySelector("#expedition-message");
const expeditionDistance=document.querySelector("#expedition-distance");
const expeditionProgress=document.querySelector("#expedition-progress");
const expeditionFill=document.querySelector("#expedition-fill");
const expeditionCredits=document.querySelector("#expedition-credits");
const newExpeditionButton=document.querySelector("#new-expedition");
const campPanel=document.querySelector("#camp-panel");
const campName=document.querySelector("#camp-name");
const campDistance=document.querySelector("#camp-distance");
const campRestButton=document.querySelector("#camp-rest");
const discoveryStatus=document.querySelector("#discovery-status");
const mapCanvas=document.querySelector("#field-map-canvas");
const mapToggle=document.querySelector("#map-toggle");
const mapPanel=document.querySelector("#field-map-panel");
const scene=new THREE.Scene();
const skyLights=createSky(scene);
const dayNight=createDayNightSystem(scene,skyLights);
const {heightAt,material:terrainMaterial,setQuality:terrainSetQuality}=createTerrain(scene);
const exploration=createExplorationSystem(scene,heightAt);
const camping=createCampingSystem(scene,heightAt);
const discoveries=createDiscoverySystem(scene,heightAt);
const contracts=createContractSystem(scene,heightAt);
const contractName=document.querySelector("#contract-name"),contractMessage=document.querySelector("#contract-message"),contractDistance=document.querySelector("#contract-distance"),contractReward=document.querySelector("#contract-reward"),contractProgress=document.querySelector("#contract-progress");
let contractState=contracts.update(0,0,0);
let expeditionState=exploration.update(0,0,0);
let campState=camping.update(0,0,0,0);
let discoveryState=discoveries.update(0,0,0);
const minimap=createMinimap(mapCanvas);
mapToggle?.addEventListener("click",()=>{const expanded=mapPanel?.classList.toggle("expanded")??false;mapToggle.textContent=expanded?"COLLAPSE":"EXPAND";});
newExpeditionButton?.addEventListener("click",()=>exploration.newExpedition());
campRestButton?.addEventListener("click",()=>{const result=camping.rest(dayNight);if(campName)campName.textContent=result.message;});
const trails=createTrails(scene,heightAt);
const cliffs=createCliffs(scene,heightAt);
const environmentMaterials=createEnvironment(scene,heightAt);
const vegetation=createVegetation(scene,heightAt);
const weather=createWeatherSystem(scene,skyLights,terrainMaterial,environmentMaterials.puddleMaterial,heightAt,environmentMaterials.mudMaterial);
const tireTracks=createTireTracks(scene,heightAt);
const waterSplashes=createWaterSplashes(scene,heightAt);
const mudSpray=createMudSpray(scene,heightAt);
const dust=createDust(scene,heightAt);
const mudDeformation=createMudDeformation(scene,heightAt);
const surfaceAt=createRockSampler(getRockField(),heightAt);

const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,500);
camera.position.set(0,7,-11);
const renderer=new THREE.WebGLRenderer({canvas,antialias:innerWidth>700,powerPreference:"high-performance"});
let adaptivePixelRatio=Math.min(devicePixelRatio,innerWidth<700?1.25:1.65);
let graphicsQuality="auto";
const graphicsToggle=document.querySelector("#graphics-toggle"),graphicsPanel=document.querySelector("#graphics-panel"),graphicsDescription=document.querySelector("#graphics-description");
const graphicsProfiles={low:{ratio:.78,shadows:false,shadowSize:512,detail:.62,environmentDetail:.42,terrainDetail:.55,fogScale:.76,rainCount:140,label:"LOW · PERFORMANCE",description:"Lowest render resolution, shorter view distance, fewer rain particles, simplified distant foliage and shadows disabled."},medium:{ratio:1,shadows:true,shadowSize:1024,detail:.82,environmentDetail:.68,terrainDetail:.78,fogScale:.88,rainCount:240,label:"MEDIUM · BALANCED",description:"Balanced resolution, medium view distance, moderate rain particles and reduced distant foliage detail."},high:{ratio:1.35,shadows:true,shadowSize:2048,detail:1,environmentDetail:.9,terrainDetail:1,fogScale:1,rainCount:340,label:"HIGH · QUALITY",description:"Higher render resolution, long view distance, denser rain particles, full foliage distance and dynamic shadows."},ultra:{ratio:1.75,shadows:true,shadowSize:3072,detail:1.18,environmentDetail:1,terrainDetail:1.15,fogScale:1.08,rainCount:420,label:"ULTRA · MAXIMUM",description:"Maximum supported render resolution, longest view distance, full rain effects, full foliage distance and high-resolution shadows. Performance depends on your device."}};
renderer.setPixelRatio(adaptivePixelRatio);
renderer.setSize(innerWidth,innerHeight);
let frameTimeAverage=16.7,qualityTimer=0;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.1;

const car=createCar();
let externalClassic4x4=null;
loadClassic4x4(car).then(model=>{externalClassic4x4=model;}).catch(error=>{console.error("Classic 4x4 GLB failed to load; keeping procedural vehicle.",error);});
const bodyDynamics=createBodyDynamics(car);
const dieselSmoke=createDieselSmoke(scene,car);
car.position.set(0,heightAt(0,0),0);
scene.add(car);
const controls=createControls();
const driving=createDrivingState();
const vehicleCondition=createVehicleCondition();
const engineThermal=createEngineThermalSystem();
let engineThermalState={temperature:78,overheatFactor:1,warning:false,critical:false};
let conditionState=vehicleCondition.update(0,0,"DRY",0,0);
driving.vehicleCondition=conditionState.value/100;
 driving.engineHealth=conditionState.engine/100;driving.tireHealth=conditionState.tyres/100;driving.suspensionHealth=conditionState.suspension/100;
const audio=createAudio();
const winch=createWinch(scene,heightAt);
const winchButton=document.querySelector("#winch-button");
const hdcButton=document.querySelector("#hdc-toggle");
hdcButton?.addEventListener("click",()=>{controls.hillDescent=!controls.hillDescent;hdcButton.setAttribute("aria-pressed",String(controls.hillDescent));hdcButton.textContent=controls.hillDescent?"HDC ON":"HDC OFF";});
const garageToggle=document.querySelector("#garage-toggle");
const inspectToggle=document.querySelector("#inspect-toggle");
let inspectionView=false;
const inspectHint=document.querySelector("#inspect-hint");
inspectToggle?.addEventListener("click",()=>{inspectionView=!inspectionView;driving.inspectionView=inspectionView;inspectToggle.setAttribute("aria-pressed",String(inspectionView));inspectToggle.textContent=inspectionView?"EXIT INSPECTION":"INSPECT VEHICLE";if(inspectHint)inspectHint.hidden=!inspectionView;});
let inspectionPointer=null,lastPointerX=0,lastPointerY=0;
canvas.addEventListener("pointerdown",event=>{if(!inspectionView)return;inspectionPointer=event.pointerId;lastPointerX=event.clientX;lastPointerY=event.clientY;canvas.setPointerCapture?.(event.pointerId);});
canvas.addEventListener("pointermove",event=>{if(!inspectionView||inspectionPointer!==event.pointerId)return;const dx=event.clientX-lastPointerX,dy=event.clientY-lastPointerY;lastPointerX=event.clientX;lastPointerY=event.clientY;driving.inspectionYaw=(driving.inspectionYaw||0)-dx*.008;driving.inspectionPitch=THREE.MathUtils.clamp((driving.inspectionPitch??.34)+dy*.006,.08,1.05);});
const stopInspectionDrag=event=>{if(inspectionPointer===event.pointerId)inspectionPointer=null;};
canvas.addEventListener("pointerup",stopInspectionDrag);canvas.addEventListener("pointercancel",stopInspectionDrag);
graphicsToggle?.addEventListener("click",()=>{const open=graphicsPanel.hidden;graphicsPanel.hidden=!open;graphicsToggle.setAttribute("aria-expanded",String(open));});
document.querySelector("#graphics-close")?.addEventListener("click",()=>{graphicsPanel.hidden=true;graphicsToggle?.setAttribute("aria-expanded","false");});
document.querySelectorAll("[data-quality]").forEach(button=>button.addEventListener("click",()=>setGraphicsQuality(button.dataset.quality)));
const garagePanel=document.querySelector("#garage-panel");
const garageFeedback=document.querySelector("#garage-feedback");
const garageWallet=document.querySelector("#garage-wallet");
const conditionReadout=document.querySelector("#condition-readout");
const conditionFill=document.querySelector("#condition-fill");
const componentReadout=document.querySelector("#component-readout");
const serviceButton=document.querySelector("#service-repair");
const hoodToggle=document.querySelector("#hood-toggle");
let hoodOpen=false;
const doorsToggle=document.querySelector("#doors-toggle");
let doorsOpen=false;
doorsToggle?.addEventListener("click",()=>{doorsOpen=!doorsOpen;car.userData.setDoorsOpen(doorsOpen);doorsToggle.textContent=doorsOpen?"TUTUP PINTU":"BUKA PINTU";garageFeedback.textContent=doorsOpen?"Pintu inspeksi terbuka · kabin dapat diperiksa.":"Pintu kendaraan tertutup.";});
hoodToggle?.addEventListener("click",()=>{hoodOpen=!hoodOpen;car.userData.setHoodOpen(hoodOpen);hoodToggle.textContent=hoodOpen?"TUTUP KAP MESIN":"BUKA KAP MESIN";garageFeedback.textContent=hoodOpen?"Kap mesin terbuka · ruang mesin dapat diperiksa.":"Kap mesin terkunci kembali.";});
let garageMods={};let ownedUpgrades={};
try{garageMods=JSON.parse(localStorage.getItem("oth-garage-mods")||"{}")||{};}catch{garageMods={};}
try{ownedUpgrades=JSON.parse(localStorage.getItem("oth-owned-upgrades")||"{}")||{};}catch{ownedUpgrades={};}
const shopLabel=button=>button.dataset.label||button.textContent;
function refreshGarageShop(){
 const credits=exploration.progress.credits;
 if(garageWallet)garageWallet.textContent=credits.toLocaleString("en-US")+" CREDITS";
 const collectionLabels={trailSUV:"TRAIL SUV",pickup:"4×4 PICKUP",expedition:"EXPEDITION WAGON"};
 for(const item of document.querySelectorAll("[data-vehicle-collection]")){
  const model=item.dataset.vehicleCollection,owned=model==="trailSUV"||!!ownedUpgrades["vehicle:"+model],selected=(garageMods.vehicle||"trailSUV")===model;
  item.textContent=selected?"OWNED · SELECTED":owned?"OWNED · AVAILABLE":("LOCKED · "+(model==="pickup"?"1,200":"1,800")+" CREDITS");
  item.classList.toggle("owned",owned);item.classList.toggle("selected",selected);
 }
 const stage=Math.max(1,Math.min(4,Number(garageMods.engineStage)||1)),stageSpeed=[17,18.5,20.5,23][stage-1],stagePower=[1,1.12,1.27,1.43][stage-1],drive=garageMods.drivetrain||"4wd",low=drive==="4lo";
 const spec={model:collectionLabels[garageMods.vehicle||"trailSUV"]||"TRAIL SUV",engine:"STAGE "+stage,drivetrain:drive.toUpperCase(),tyres:(garageMods.tire||"standard").toUpperCase(),speed:(stageSpeed*(low?.48:1)).toFixed(1)+" u/s",power:"×"+(stagePower*(low?1.32:1)).toFixed(2),lift:(garageMods.lift||"stock").toUpperCase(),rims:(garageMods.rim||"stock").toUpperCase()};
 for(const [key,value] of Object.entries(spec)){const node=document.querySelector("#spec-"+key);if(node)node.textContent=value;}
 const live=document.querySelector("#spec-live-speed");if(live)live.textContent=(Math.abs(driving.speed)||0).toFixed(1)+" u/s";
 for(const button of document.querySelectorAll("[data-shop-mod]")){
  const id=button.dataset.shopMod+":"+button.dataset.value,owned=!!ownedUpgrades[id],active=garageMods[button.dataset.shopMod]===button.dataset.value;
  button.textContent=active?"EQUIPPED · "+shopLabel(button):owned?"EQUIP · "+shopLabel(button):"BUY · "+shopLabel(button)+" · "+Number(button.dataset.cost).toLocaleString("en-US");
  button.classList.toggle("active",active);
 }
}
driving.engineStage=Number(garageMods.engineStage)||1;
driving.drivetrain=garageMods.drivetrain||"4wd";
driving.differentialLock=garageMods.diffLock==="on";
driving.tractionControl=garageMods.tractionControl!=="off";
driving.tirePressure=garageMods.tirePressure||"trail";
for(const [key,value] of Object.entries(garageMods))car.userData.applyModification(key,value);
car.userData.applyModification("engineStage",driving.engineStage);
function setGarageOpen(open){garagePanel.hidden=!open;garageToggle.setAttribute("aria-expanded",String(open));}
garageToggle?.addEventListener("click",()=>setGarageOpen(garagePanel.hidden));
document.querySelector("#garage-close")?.addEventListener("click",()=>setGarageOpen(false));
serviceButton?.addEventListener("click",()=>{const cost=conditionState.repairCost;if(cost===0){garageFeedback.textContent="Kendaraan sudah dalam kondisi prima.";return;}if(!exploration.spendCredits(cost)){garageFeedback.textContent="Kredit tidak cukup untuk servis. Dibutuhkan "+cost+" Field Credits.";return;}const result=vehicleCondition.repair();engineThermal.reset();engineThermalState=engineThermal.update(0,0,0,"DRY");conditionState=vehicleCondition.update(0,driving.speed,driving.surface,driving.pitch,driving.roll);driving.vehicleCondition=1;garageFeedback.textContent=result.message+" · "+cost+" CREDITS";refreshGarageShop();});
document.querySelectorAll("[data-repair]").forEach(button=>button.addEventListener("click",()=>{
 const part=button.dataset.repair,rates={engine:8,tyres:5,suspension:6};
 const value=conditionState[part],cost=Math.ceil((100-value)*rates[part]);
 if(cost===0){garageFeedback.textContent=part.toUpperCase()+" sudah dalam kondisi prima.";return;}
 if(!exploration.spendCredits(cost)){garageFeedback.textContent="Field Credits belum cukup. Butuh "+cost+" credits.";return;}
 const result=vehicleCondition.repairPart(part);
 conditionState=vehicleCondition.update(0,driving.speed,driving.surface,driving.pitch,driving.roll);
 car.userData.updateConditionVisual(conditionState.engine,conditionState.tyres,conditionState.suspension);
 driving.vehicleCondition=conditionState.value/100;driving.engineHealth=conditionState.engine/100;driving.tireHealth=conditionState.tyres/100;driving.suspensionHealth=conditionState.suspension/100;
 if(part==="engine")engineThermal.reset();
 garageFeedback.textContent=result.message+" · "+cost+" CREDITS";refreshGarageShop();
}));
document.querySelectorAll("[data-shop-mod]").forEach(button=>button.addEventListener("click",()=>{
 const key=button.dataset.shopMod,value=button.dataset.value,id=key+":"+value,cost=Number(button.dataset.cost)||0;
 if(!ownedUpgrades[id]){
  if(!exploration.spendCredits(cost)){garageFeedback.textContent="Field Credits belum cukup. Butuh "+cost.toLocaleString("en-US")+" credits.";return;}
  ownedUpgrades[id]=true;localStorage.setItem("oth-owned-upgrades",JSON.stringify(ownedUpgrades));
 }
 car.userData.applyModification(key,value);garageMods[key]=value;
 if(key==="engineStage")driving.engineStage=Number(value);
 if(key==="vehicle"||key==="engineStage"||key==="tire"||key==="lift"||key==="rim"||key==="drivetrain")refreshGarageShop();
 localStorage.setItem("oth-garage-mods",JSON.stringify(garageMods));
 document.querySelectorAll("[data-shop-mod]").forEach(item=>item.classList.toggle("active",item===button&&item.dataset.shopMod===key));
 document.querySelectorAll("[data-mod]").forEach(item=>item.classList.toggle("active",item.dataset.mod===key&&item.dataset.value===value));
 garageFeedback.textContent="Upgrade terpasang: "+shopLabel(button)+". Item sudah menjadi milikmu dan dapat dipasang ulang tanpa biaya.";
 refreshGarageShop();
}));
document.querySelectorAll("[data-mod]").forEach(button=>button.addEventListener("click",()=>{
 const key=button.dataset.mod,value=button.dataset.value;
 car.userData.applyModification(key,value);garageMods[key]=value;
 if(key==="engineStage")driving.engineStage=Number(value);
 if(key==="drivetrain")driving.drivetrain=value;
 if(key==="tractionControl")driving.tractionControl=value==="on";
 if(key==="tirePressure")driving.tirePressure=value;
  if(key==="diffLock")driving.differentialLock=value==="on";
 localStorage.setItem("oth-garage-mods",JSON.stringify(garageMods));
 document.querySelectorAll(`[data-mod="${key}"]`).forEach(item=>item.classList.toggle("active",item===button));
 garageFeedback.textContent=`Applied: ${key.toUpperCase()} · ${value.toUpperCase()}. Modifikasi tersimpan di perangkat ini.`;refreshGarageShop();
}));
for(const button of document.querySelectorAll("[data-mod]"))if(garageMods[button.dataset.mod]===button.dataset.value)button.classList.add("active");
refreshGarageShop();
function toggleWinch(){const enabled=winch.toggle(driving);winchButton?.classList.toggle("pressed",enabled);winchButton?.setAttribute("aria-pressed",String(enabled));if(winchButton)winchButton.textContent=enabled?"WINCH ACTIVE":"WINCH";}
winchButton?.addEventListener("click",toggleWinch);
addEventListener("keydown",e=>{if(e.code==="KeyE"&&!e.repeat){toggleWinch();e.preventDefault();}});
let previous=performance.now();
let statusTimer=0;

function setGraphicsQuality(mode){
 graphicsQuality=graphicsProfiles[mode]?mode:"auto";
 if(graphicsQuality==="auto"){
  adaptivePixelRatio=Math.min(devicePixelRatio,innerWidth<700?1.25:1.65);
  renderer.shadowMap.enabled=true;
  skyLights.sun.shadow.mapSize.set(2048,2048);skyLights.sun.shadow.needsUpdate=true;
  vegetation.setQuality(1);environmentMaterials.setQuality(1);terrainSetQuality(1);weather.setQuality({fogScale:1,rainCount:420});
  if(graphicsDescription)graphicsDescription.textContent="Automatically balances image quality and performance.";
 }else{
  const profile=graphicsProfiles[graphicsQuality];
  adaptivePixelRatio=Math.min(devicePixelRatio,profile.ratio*(innerWidth<700?.88:1));
  renderer.shadowMap.enabled=profile.shadows;
  skyLights.sun.shadow.mapSize.set(profile.shadowSize,profile.shadowSize);skyLights.sun.shadow.needsUpdate=true;
  vegetation.setQuality(profile.detail);environmentMaterials.setQuality(profile.environmentDetail);terrainSetQuality(profile.terrainDetail);weather.setQuality(profile);
  if(graphicsDescription)graphicsDescription.textContent=profile.description;
 }
 renderer.setPixelRatio(adaptivePixelRatio);renderer.setSize(innerWidth,innerHeight,false);
 if(graphicsToggle)graphicsToggle.textContent="GRAPHICS · "+(graphicsQuality==="auto"?"AUTO":graphicsQuality.toUpperCase());
 document.querySelectorAll("[data-quality]").forEach(button=>button.classList.toggle("active",button.dataset.quality===graphicsQuality));
 try{localStorage.setItem("oth-graphics-quality",graphicsQuality);}catch{}
}
try{graphicsQuality=localStorage.getItem("oth-graphics-quality")||"auto";}catch{graphicsQuality="auto";}
function resize(){
 camera.aspect=innerWidth/innerHeight;
 camera.fov=innerWidth/innerHeight<.7?64:58;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
 renderer.setPixelRatio(adaptivePixelRatio);
}
addEventListener("resize",resize);
setGraphicsQuality(graphicsQuality);

function frame(now){
 const dt=Math.min((now-previous)/1000,.04);
 previous=now;
 frameTimeAverage+=(dt*1000-frameTimeAverage)*.06;
 qualityTimer+=dt;
 if(qualityTimer>1.5&&graphicsQuality==="auto"){
  const mobile=innerWidth<700,maxRatio=Math.min(devicePixelRatio,mobile?1.25:1.65),minRatio=Math.min(maxRatio,mobile?.85:1);
  let nextRatio=adaptivePixelRatio;
  if(frameTimeAverage>23)nextRatio=Math.max(minRatio,adaptivePixelRatio-.1);
  else if(frameTimeAverage<17.5)nextRatio=Math.min(maxRatio,adaptivePixelRatio+.05);
  if(Math.abs(nextRatio-adaptivePixelRatio)>.015){
   adaptivePixelRatio=nextRatio;renderer.setPixelRatio(adaptivePixelRatio);renderer.setSize(innerWidth,innerHeight,false);
  }
  qualityTimer=0;
 }
 const timeState=dayNight.update(dt);
 const weatherLabel=weather.update(dt,driving.x,driving.z,timeState);
 vegetation.update(dt,driving.x,driving.z,driving.speed,weather.getIntensity());
 car.userData.updateHeadlights(timeState.nightFactor);
 car.userData.updateRearLights(controls.reverse,driving.speed,timeState.nightFactor,controls.brake||driving.hillDescentBraking);
 car.userData.updateHood(dt);
 car.userData.updateDoors(dt);
 car.userData.updateDashboard(driving.speed,controls.forward?1:0,timeState.nightFactor);
 car.userData.updateEngine(dt,driving.speed/18,controls.forward?1:0,engineThermalState.temperature);
 conditionState=vehicleCondition.update(dt,driving.speed,driving.surface,driving.pitch,driving.roll,car.userData.suspensionImpact,driving.tireSlip,engineThermalState.temperature);
 car.userData.updateConditionVisual(conditionState.engine,conditionState.tyres,conditionState.suspension);
 driving.vehicleCondition=conditionState.value/100;
 driving.engineHealth=conditionState.engine/100;driving.tireHealth=conditionState.tyres/100;driving.suspensionHealth=conditionState.suspension/100;
 engineThermalState=engineThermal.update(dt,controls.forward||controls.reverse?1:0,driving.speed,driving.surface,driving.drivetrain,weatherLabel,Math.max(0,driving.pitch),hoodOpen);
 driving.engineTemperature=engineThermalState.temperature;driving.overheatFactor=engineThermalState.overheatFactor;
 const ground=stepVehicle(driving,controls,dt,heightAt,surfaceAt,weather.getIntensity());
 car.userData.updateSteering(driving.steer,dt);
 winch.update(driving,{y:ground},dt);
  if(!winch.active&&winchButton?.getAttribute("aria-pressed")==="true"){winchButton.classList.remove("pressed");winchButton.setAttribute("aria-pressed","false");winchButton.textContent="WINCH";}
 car.position.set(driving.x,ground,driving.z);
 car.rotation.set(driving.pitch,driving.heading, -driving.roll,"YXZ");
 car.userData.updateWheels(driving.speed,dt,heightAt,driving.x,driving.z,driving.heading,driving.steer,surfaceAt);
 if(externalClassic4x4)externalClassic4x4.update({steer:driving.steer,speed:driving.speed,dt,x:driving.x,z:driving.z,heading:driving.heading,surfaceAt});
 bodyDynamics.update(dt,driving.speed,driving.steer,driving.surface,car.userData.suspensionImpact);
 tireTracks.update(driving.x,driving.z,driving.heading,driving.speed,driving.tireSlip,weather.getIntensity());
 waterSplashes.update(dt,driving.x,driving.z,driving.heading,driving.speed,driving.tireSlip,weather.getIntensity());
 mudSpray.update(dt,driving.x,driving.z,driving.heading,driving.speed,driving.tireSlip,weather.getIntensity());
 car.userData.updateMudVisual(dt,driving.surface,driving.speed,weatherLabel);
 car.userData.updateSurfaceAppearance(dt,weatherLabel,driving.surface);
 dust.update(dt,driving.x,driving.z,driving.heading,driving.speed,driving.surface,weatherLabel,driving.tireSlip);
 dieselSmoke.update(dt,car.userData.dieselEnabled,controls.forward,driving.speed);
 audio.update(driving.speed,controls.forward?1:0,driving.drivetrain,driving.surface,car.userData.dieselEnabled,controls.reverse,weatherLabel,driving.tireSlip,car.userData.suspensionImpact);
 mudDeformation.update(dt,driving.x,driving.z,driving.heading,driving.speed,driving.tireSlip,driving.steer);
 expeditionState=exploration.update(dt,driving.x,driving.z);
 campState=camping.update(dt,driving.x,driving.z,timeState.nightFactor);
 discoveryState=discoveries.update(dt,driving.x,driving.z);
 contractState=contracts.update(dt,driving.x,driving.z);
 if(contractState.reward)exploration.addCredits(contractState.reward);
 if(discoveryState.newlyDiscovered.length)exploration.addCredits(discoveryState.newlyDiscovered.length*150);
 updateCamera(camera,car,dt,driving);
 renderer.render(scene,camera);
 statusTimer-=dt;
 if(statusTimer<=0){
  status.textContent=`EXPLORER · ${Math.round(Math.abs(driving.speed)*3.6)} KM/H`;
  const slope=Math.abs(driving.pitch)*57.2958;
  terrainStatus.textContent=(driving.drivetrain||"4wd").toUpperCase()+" · TYRE "+(driving.tirePressure||"trail").toUpperCase()+" · SUSP "+(garageMods.suspensionMode||"trail").toUpperCase()+(driving.differentialLock&&driving.drivetrain!=="2wd"?" · DIFF LOCK":"")+(controls.hillDescent?" · HDC ON":"")+(winch.active?" · WINCH "+Math.round((driving.winchTension||0)*100)+"%":"")+(engineThermalState.warning?" · ENGINE HOT":"")+(weather.getIntensity()>.12?" · WET GRIP "+Math.round((1-(driving.wetRoadGrip||1))*100)+"%":"")+" · "+(driving.surface==="MUD"?"MUD · LOW TRACTION":driving.surface==="ROCK"?"ROCKY · SUSPENSION ACTIVE":slope>18?"STEEP GRADE":slope>8?"ROUGH TERRAIN":"ALL-TERRAIN");
  weatherStatus.textContent=weatherLabel;
  if(qualityStatus)qualityStatus.textContent=(graphicsQuality==="auto"?"AUTO":graphicsQuality.toUpperCase())+" · "+adaptivePixelRatio.toFixed(2)+"×";
  const timeStatus=document.querySelector("#time-status");
  if(timeStatus)timeStatus.textContent=timeState.label;
  if(expeditionName)expeditionName.textContent=expeditionState.name;
  if(expeditionMessage)expeditionMessage.textContent=expeditionState.message;
  if(expeditionDistance)expeditionDistance.textContent=expeditionState.finished?"DONE":`${expeditionState.distance} m TO GO`;
  if(expeditionProgress)expeditionProgress.textContent=expeditionState.finished?"ALL CHECKPOINTS":`CHECKPOINT ${expeditionState.current} / ${expeditionState.total}`;
  if(expeditionFill)expeditionFill.style.width=`${expeditionState.current/expeditionState.total*100}%`;
  if(expeditionCredits)expeditionCredits.textContent=expeditionState.credits.toLocaleString("en-US");
  refreshGarageShop();
  if(newExpeditionButton)newExpeditionButton.hidden=!expeditionState.finished;
  if(campPanel)campPanel.hidden=!campState.nearby;
  if(campName&&campState.nearby)campName.textContent=campState.name;
  if(campDistance&&campState.nearby)campDistance.textContent="CAMP SITE · READY TO REST";
  if(campRestButton)campRestButton.disabled=!campState.nearby;
  if(contractName)contractName.textContent=contractState.active?contractState.name:"ALL CONTRACTS COMPLETE";
  if(contractMessage)contractMessage.textContent=contractState.message;
  if(contractDistance)contractDistance.textContent=contractState.active?contractState.distance+" m TO GO":"COMPLETED";
  if(contractReward)contractReward.textContent=contractState.reward?contractState.reward.toLocaleString("en-US"):(contractState.active?contractState.reward.toLocaleString("en-US"):"—");
  if(contractProgress)contractProgress.textContent="CONTRACT "+contractState.completed+" / "+contractState.total;
  if(discoveryStatus)discoveryStatus.textContent="LANDMARKS "+discoveryState.total+" / "+discoveryState.available+(discoveryState.message?" · "+discoveryState.message:"");
  if(conditionReadout)conditionReadout.textContent="VEHICLE "+conditionState.value+"%";
  if(componentReadout)componentReadout.textContent="ENGINE "+conditionState.engine+"% · TYRES "+conditionState.tyres+"% · SUSPENSION "+conditionState.suspension+"% · "+(driving.tireSlip>.25?"WHEEL SLIP "+Math.round(driving.tireSlip*100)+"%":"TRACTION STABLE")+(driving.tractionControlCut>.04?" · TCS ACTIVE":"")+" · COOLANT "+engineThermalState.temperature+"°C"+(engineThermalState.critical?" · OVERHEAT · POWER LIMITED":engineThermalState.warning?" · ENGINE HOT":"");
  if(conditionReadout){conditionReadout.classList.toggle("engine-hot",engineThermalState.warning&&!engineThermalState.critical);conditionReadout.classList.toggle("engine-critical",engineThermalState.critical);}
  if(conditionFill)conditionFill.style.width=conditionState.value+"%";
  if(serviceButton){serviceButton.disabled=conditionState.value>=100;serviceButton.textContent=conditionState.value>=100?"VEHICLE HEALTH · 100%":"SERVICE & REPAIR · "+conditionState.repairCost+" CREDITS";}
  for(const button of document.querySelectorAll("[data-repair]")){
   const part=button.dataset.repair,rates={engine:8,tyres:5,suspension:6},health=conditionState[part],cost=Math.ceil((100-health)*rates[part]);
   button.disabled=health>=100;
   button.textContent=health>=100?part.toUpperCase()+" · 100%": "REPAIR "+part.toUpperCase()+" · "+health+"% · "+cost+" CR";
  }
  minimap.update(driving.x,driving.z,driving.heading,expeditionState.current-1,expeditionState.finished);
  statusTimer=.2;
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
setTimeout(()=>loading.classList.add("hidden"),700);
canvas.addEventListener("pointerdown",()=>audio.start(),{once:true});
document.querySelectorAll(".drive-button").forEach(button=>button.addEventListener("pointerdown",()=>audio.start(),{once:true}));
