import {clamp,lerp} from "../utils/math.js";

function random01(seed){
 let x=seed|0;x^=x<<13;x^=x>>>17;x^=x<<5;
 return (x>>>0)/4294967296;
}
function isMud(x,z){
 for(let i=0;i<46;i++){
  const a=random01(i+211)*Math.PI*2,r=24+random01(i+223)*155;
  const cx=Math.cos(a)*r,cz=Math.sin(a)*r;
  const dx=x-cx,dz=z-cz,rotation=random01(i+227)*Math.PI;
  const c=Math.cos(rotation),s=Math.sin(rotation);
  const lx=dx*c+dz*s,lz=-dx*s+dz*c;
  const rx=1.5+random01(i+229)*3,rz=.8+random01(i+233)*1.8;
  if((lx*lx)/(rx*rx)+(lz*lz)/(rz*rz)<1)return true;
 }
 return false;
}

export function createDrivingState(){
 return {speed:0,steer:0,heading:0,x:0,z:0,pitch:0,roll:0,ground:0,surface:"DRY"};
}

export function stepVehicle(state,input,dt,heightAt,surfaceAt=heightAt,weatherIntensity=0){
 const directionX=Math.sin(state.heading);
 const directionZ=Math.cos(state.heading);
 const sample=1.8;
 const current=surfaceAt(state.x,state.z);
 const ahead=surfaceAt(state.x+directionX*sample,state.z+directionZ*sample);
 const behind=surfaceAt(state.x-directionX*sample,state.z-directionZ*sample);
 const left=surfaceAt(state.x+directionZ*.9,state.z-directionX*.9);
 const right=surfaceAt(state.x-directionZ*.9,state.z+directionX*.9);
 const slopeForward=(ahead-behind)/(sample*2);
 const slopeSide=(left-right)/1.8;
 const wheelContacts=[];
 let mudWheels=0,rockWheels=0;
 const wheelCos=Math.cos(state.heading),wheelSin=Math.sin(state.heading);
 for(const wx of [-1.08,1.08])for(const wz of [-1.25,1.25]){
  const px=state.x+wx*wheelCos+wz*wheelSin;
  const pz=state.z-wx*wheelSin+wz*wheelCos;
  const onMud=isMud(px,pz);
  const rockRise=surfaceAt(px,pz)-heightAt(px,pz);
  const onRock=rockRise>.16;
  if(onMud)mudWheels++;
  if(onRock)rockWheels++;
  wheelContacts.push(onMud?.68:onRock?.84:1);
 }
 const mud=mudWheels>=2||isMud(state.x,state.z);
 const rockContact=rockWheels>0;
 const wheelTraction=wheelContacts.reduce((sum,value)=>sum+value,0)/wheelContacts.length;
 const contactSpread=Math.max(...wheelContacts)-Math.min(...wheelContacts);
 state.wheelContacts={mud:mudWheels,rock:rockWheels};
 state.surface=mud?"MUD":rockContact?"ROCK":"DRY";
 const throttle=input.brake?0:(input.forward?1:0)-(input.reverse?1:0);
 const gravityAlongSlope=-slopeForward*9.81;
 const baseTraction=clamp(1-Math.abs(slopeForward)*.48,.42,1);
 const drivetrain=state.drivetrain||"4wd";
 const diffLock=!!state.differentialLock&&drivetrain!=="2wd";
 const driveGrip=(drivetrain==="2wd"?(mud?.52:rockContact?.72:.88):drivetrain==="4lo"?1.18:1)*(diffLock?(mud||rockContact?1.22:1.04):1);
 const tireHealth=clamp(Number(state.tireHealth??1),0,1);
 const suspensionHealth=clamp(Number(state.suspensionHealth??1),0,1);
 const engineHealthValue=clamp(Number(state.engineHealth??state.vehicleCondition??1),0,1);
 const tireGrip=.55+.45*Math.pow(tireHealth,1.6);
 const suspensionGrip=.68+.32*Math.pow(suspensionHealth,1.25);
 const conditionGrip=(.72+clamp(Number(state.vehicleCondition??1),0,1)*.28)*tireGrip*suspensionGrip;
 const pressureMode=state.tirePressure||"trail";
 const pressureGrip=pressureMode==="mud"?(mud?1.16:rockContact?1.02:.94):pressureMode==="road"?(mud?.84:rockContact?.94:1.045):1;
 const wetness=clamp(Number(weatherIntensity)||0,0,1);
 const wetGrip=1-wetness*(mud?.16:rockContact?.24:.12);
 const traction=baseTraction*wheelTraction*driveGrip*conditionGrip*pressureGrip*wetGrip;
 state.wetRoadGrip=wetGrip;
 const stage=Math.max(1,Math.min(4,Number(state.engineStage)||1));
 const stagePower=[1,1.12,1.27,1.43][stage-1];
 const lowRange=drivetrain==="4lo";
 const engineHealth=.62+.38*Math.pow(engineHealthValue,1.4);
 const thermalPower=clamp(Number(state.overheatFactor??1),.55,1);
 const previousSlip=clamp(Number(state.tireSlip)||0,0,1);
 const tractionControl=state.tractionControl!==false;
 const tractionControlFactor=tractionControl?clamp(1-Math.max(0,previousSlip-.22)*1.35,.55,1):1;
 const engineAcceleration=throttle*(input.reverse?7.5:10.5)*traction*stagePower*engineHealth*thermalPower*tractionControlFactor*(lowRange?1.32:1);
 state.tractionControlCut=tractionControl?1-tractionControlFactor:0;
 const rollingResistance=pressureMode==="mud"?(mud?.88:1.08):pressureMode==="road"?(mud?1.2:.94):1;
 const drag=state.speed*(Math.abs(state.speed)>.2?(mud?1.12:rockContact?.94:.72)*rollingResistance:2.2);
 state.speed+=(engineAcceleration+gravityAlongSlope-drag)*dt;
 const stageTopSpeed=[17,18.5,20.5,23][stage-1]*(.82+.18*engineHealthValue)*(lowRange?.48:1);
 state.speed=clamp(state.speed,mud?-4.1*(lowRange?1:1):-5.5,mud?stageTopSpeed*.74:stageTopSpeed);
 if(input.brake)state.speed=Math.sign(state.speed)*Math.max(0,Math.abs(state.speed)-22*dt);
 state.hillDescentBraking=false;
 if(input.hillDescent&&gravityAlongSlope>0&&state.speed>0){const crawlSpeed=lowRange?3.8:5.2;if(state.speed>crawlSpeed){state.speed=Math.max(crawlSpeed,state.speed-13*dt);state.hillDescentBraking=true;}}
 if(!throttle&&Math.abs(state.speed)<.16)state.speed=0;
 const steerTarget=(input.left?1:0)-(input.right?1:0);
 const speedFactor=clamp(Math.abs(state.speed)/5,0,1);
 const steeringGrip=clamp(wheelTraction+.12, .68, 1)*(.62+.38*tireGrip)*(.74+.26*suspensionGrip)*(diffLock?.84:1)*(1-wetness*(mud?.1:rockContact?.16:.08));
 const suspensionInstability=(1-suspensionHealth)*.12;
 const steeringResponse=5*(.72+.28*suspensionGrip);
 state.steer=lerp(state.steer,steerTarget,Math.min(1,dt*steeringResponse));
 state.tireSlip=clamp((input.brake&&speedFactor>.12?.18:0)+Math.abs(state.steer)*speedFactor*(.16+(1-steeringGrip)*2.1)+(1-wheelTraction)*.2+contactSpread*.16+(mud&&speedFactor>.2?.12:0)+(diffLock&&Math.abs(state.steer)>.25?speedFactor*.09:0),0,1);
 state.heading+=state.steer*speedFactor*(state.speed>=0?1:-1)*dt*1.35*steeringGrip;
 state.heading+=Math.sin(state.heading*2.7+state.x*.11+state.z*.09)*suspensionInstability*speedFactor*dt;
 state.x+=Math.sin(state.heading)*state.speed*dt;
 state.z+=Math.cos(state.heading)*state.speed*dt;
 state.x=clamp(state.x,-198,198);
 state.z=clamp(state.z,-198,198);
 // Keep the chassis above both the terrain mesh and sampled rock surfaces.
 state.ground=surfaceAt(state.x,state.z);
 state.pitch=lerp(state.pitch,Math.atan(slopeForward),Math.min(1,dt*5));
 state.roll=lerp(state.roll,Math.atan(slopeSide),Math.min(1,dt*5));
 return state.ground;
}
