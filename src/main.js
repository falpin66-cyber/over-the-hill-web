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

const canvas=document.querySelector("#game-canvas");
const loading=document.querySelector("#loading-screen");
const status=document.querySelector("#vehicle-status");
const terrainStatus=document.querySelector("#terrain-status");
const weatherStatus=document.querySelector("#weather-status");
const scene=new THREE.Scene();
const skyLights=createSky(scene);
const dayNight=createDayNightSystem(scene,skyLights);
const {heightAt,material:terrainMaterial}=createTerrain(scene);
const trails=createTrails(scene,heightAt);
const cliffs=createCliffs(scene,heightAt);
const environmentMaterials=createEnvironment(scene,heightAt);
const vegetation=createVegetation(scene,heightAt);
const weather=createWeatherSystem(scene,skyLights,terrainMaterial,environmentMaterials.puddleMaterial);
const tireTracks=createTireTracks(scene,heightAt);
const waterSplashes=createWaterSplashes(scene,heightAt);
const mudSpray=createMudSpray(scene,heightAt);
const dust=createDust(scene,heightAt);
const mudDeformation=createMudDeformation(scene,heightAt);
const surfaceAt=createRockSampler(getRockField(),heightAt);

const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,500);
camera.position.set(0,7,-11);
const renderer=new THREE.WebGLRenderer({canvas,antialias:innerWidth>700,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.35:1.75));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.1;

const car=createCar();
const bodyDynamics=createBodyDynamics(car);
const dieselSmoke=createDieselSmoke(scene,car);
car.position.set(0,heightAt(0,0),0);
scene.add(car);
const controls=createControls();
const driving=createDrivingState();
const audio=createAudio();
const winch=createWinch(scene,heightAt);
const winchButton=document.querySelector("#winch-button");
const garageToggle=document.querySelector("#garage-toggle");
const inspectToggle=document.querySelector("#inspect-toggle");
let inspectionView=false;
inspectToggle?.addEventListener("click",()=>{inspectionView=!inspectionView;driving.inspectionView=inspectionView;inspectToggle.setAttribute("aria-pressed",String(inspectionView));inspectToggle.textContent=inspectionView?"EXIT INSPECTION":"INSPECT VEHICLE";});
const garagePanel=document.querySelector("#garage-panel");
const garageFeedback=document.querySelector("#garage-feedback");
const hoodToggle=document.querySelector("#hood-toggle");
let hoodOpen=false;
const doorsToggle=document.querySelector("#doors-toggle");
let doorsOpen=false;
doorsToggle?.addEventListener("click",()=>{doorsOpen=!doorsOpen;car.userData.setDoorsOpen(doorsOpen);doorsToggle.textContent=doorsOpen?"TUTUP PINTU":"BUKA PINTU";garageFeedback.textContent=doorsOpen?"Pintu inspeksi terbuka · kabin dapat diperiksa.":"Pintu kendaraan tertutup.";});
hoodToggle?.addEventListener("click",()=>{hoodOpen=!hoodOpen;car.userData.setHoodOpen(hoodOpen);hoodToggle.textContent=hoodOpen?"TUTUP KAP MESIN":"BUKA KAP MESIN";garageFeedback.textContent=hoodOpen?"Kap mesin terbuka · ruang mesin dapat diperiksa.":"Kap mesin terkunci kembali.";});
let garageMods={};
try{garageMods=JSON.parse(localStorage.getItem("oth-garage-mods")||"{}")||{};}catch{garageMods={};}
driving.engineStage=Number(garageMods.engineStage)||1;
driving.drivetrain=garageMods.drivetrain||"4wd";
for(const [key,value] of Object.entries(garageMods))car.userData.applyModification(key,value);
car.userData.applyModification("engineStage",driving.engineStage);
function setGarageOpen(open){garagePanel.hidden=!open;garageToggle.setAttribute("aria-expanded",String(open));}
garageToggle?.addEventListener("click",()=>setGarageOpen(garagePanel.hidden));
document.querySelector("#garage-close")?.addEventListener("click",()=>setGarageOpen(false));
document.querySelectorAll("[data-mod]").forEach(button=>button.addEventListener("click",()=>{
 const key=button.dataset.mod,value=button.dataset.value;
 car.userData.applyModification(key,value);garageMods[key]=value;
 if(key==="engineStage")driving.engineStage=Number(value);
 if(key==="drivetrain")driving.drivetrain=value;
 localStorage.setItem("oth-garage-mods",JSON.stringify(garageMods));
 document.querySelectorAll(`[data-mod="${key}"]`).forEach(item=>item.classList.toggle("active",item===button));
 garageFeedback.textContent=`Applied: ${key.toUpperCase()} · ${value.toUpperCase()}. Modifikasi tersimpan di perangkat ini.`;
}));
for(const button of document.querySelectorAll("[data-mod]"))if(garageMods[button.dataset.mod]===button.dataset.value)button.classList.add("active");
function toggleWinch(){const enabled=winch.toggle(driving);winchButton?.classList.toggle("pressed",enabled);winchButton?.setAttribute("aria-pressed",String(enabled));}
winchButton?.addEventListener("click",toggleWinch);
addEventListener("keydown",e=>{if(e.code==="KeyE"&&!e.repeat){toggleWinch();e.preventDefault();}});
let previous=performance.now();
let statusTimer=0;

function resize(){
 camera.aspect=innerWidth/innerHeight;
 camera.fov=innerWidth/innerHeight<.7?64:58;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
 renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.35:1.75));
}
addEventListener("resize",resize);

function frame(now){
 const dt=Math.min((now-previous)/1000,.04);
 previous=now;
 vegetation.update(dt,driving.x,driving.z,driving.speed);
 const timeState=dayNight.update(dt);
 const weatherLabel=weather.update(dt,driving.x,driving.z,timeState);
 car.userData.updateHeadlights(timeState.nightFactor);
 car.userData.updateHood(dt);
 car.userData.updateDoors(dt);
 car.userData.updateDashboard(driving.speed,controls.forward?1:0,timeState.nightFactor);
 car.userData.updateEngine(dt,driving.speed/18,controls.forward?1:0);
 const ground=stepVehicle(driving,controls,dt,heightAt,surfaceAt);
 car.userData.updateSteering(driving.steer,dt);
 winch.update(driving,{y:ground},dt);
 car.position.set(driving.x,ground,driving.z);
 car.rotation.set(driving.pitch,driving.heading, -driving.roll,"YXZ");
 car.userData.updateWheels(driving.speed,dt,heightAt,driving.x,driving.z,driving.heading,driving.steer,surfaceAt);
 bodyDynamics.update(dt,driving.speed,driving.steer,driving.surface);
 tireTracks.update(driving.x,driving.z,driving.heading,driving.speed);
 waterSplashes.update(dt,driving.x,driving.z,driving.heading,driving.speed);
 mudSpray.update(dt,driving.x,driving.z,driving.heading,driving.speed);
 dust.update(dt,driving.x,driving.z,driving.heading,driving.speed,driving.surface,weatherLabel);
 dieselSmoke.update(dt,car.userData.dieselEnabled,controls.forward,driving.speed);
 audio.update(driving.speed,controls.forward?1:0,driving.drivetrain,driving.surface,car.userData.dieselEnabled,controls.reverse,weatherLabel);
 mudDeformation.update(dt,driving.x,driving.z,driving.heading,driving.speed);
 updateCamera(camera,car,dt,driving);
 renderer.render(scene,camera);
 statusTimer-=dt;
 if(statusTimer<=0){
  status.textContent=`EXPLORER · ${Math.round(Math.abs(driving.speed)*3.6)} KM/H`;
  const slope=Math.abs(driving.pitch)*57.2958;
  terrainStatus.textContent=(driving.drivetrain||"4wd").toUpperCase()+" · "+(driving.surface==="MUD"?"MUD · LOW TRACTION":driving.surface==="ROCK"?"ROCKY · SUSPENSION ACTIVE":slope>18?"STEEP GRADE":slope>8?"ROUGH TERRAIN":"ALL-TERRAIN");
  weatherStatus.textContent=weatherLabel;
  const timeStatus=document.querySelector("#time-status");
  if(timeStatus)timeStatus.textContent=timeState.label;
  statusTimer=.2;
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
setTimeout(()=>loading.classList.add("hidden"),700);
canvas.addEventListener("pointerdown",()=>audio.start(),{once:true});
document.querySelectorAll(".drive-button").forEach(button=>button.addEventListener("pointerdown",()=>audio.start(),{once:true}));
