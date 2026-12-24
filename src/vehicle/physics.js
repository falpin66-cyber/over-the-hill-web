import {clamp,lerp} from "../utils/math.js";

export function createDrivingState(){
 return {speed:0,steer:0,heading:0,x:0,z:0,pitch:0,roll:0,ground:0};
}

export function stepVehicle(state,input,dt,heightAt){
 const directionX=Math.sin(state.heading);
 const directionZ=Math.cos(state.heading);
 const sample=1.8;
 const current=heightAt(state.x,state.z);
 const ahead=heightAt(state.x+directionX*sample,state.z+directionZ*sample);
 const behind=heightAt(state.x-directionX*sample,state.z-directionZ*sample);
 const left=heightAt(state.x+directionZ*.9,state.z-directionX*.9);
 const right=heightAt(state.x-directionZ*.9,state.z+directionX*.9);
 const slopeForward=(ahead-behind)/(sample*2);
 const slopeSide=(left-right)/1.8;
 const throttle=(input.forward?1:0)-(input.reverse?1:0);
 const gravityAlongSlope=-slopeForward*9.81;
 const traction=clamp(1-Math.abs(slopeForward)*.48,.42,1);
 const engineAcceleration=throttle*(input.reverse?7.5:10.5)*traction;
 const drag=state.speed*(Math.abs(state.speed)>.2?.72:2.2);
 state.speed+= (engineAcceleration+gravityAlongSlope-drag)*dt;
 state.speed=clamp(state.speed,-5.5,17);
 if(!throttle&&Math.abs(state.speed)<.16)state.speed=0;
 const steerTarget=(input.left?1:0)-(input.right?1:0);
 state.steer=lerp(state.steer,steerTarget,Math.min(1,dt*5));
 const speedFactor=clamp(Math.abs(state.speed)/5,0,1);
 state.heading+=state.steer*speedFactor*(state.speed>=0?1:-1)*dt*1.35;
 state.x+=Math.sin(state.heading)*state.speed*dt;
 state.z+=Math.cos(state.heading)*state.speed*dt;
 state.x=clamp(state.x,-198,198);
 state.z=clamp(state.z,-198,198);
 state.ground=heightAt(state.x,state.z);
 state.pitch=lerp(state.pitch,Math.atan(slopeForward),Math.min(1,dt*5));
 state.roll=lerp(state.roll,Math.atan(slopeSide),Math.min(1,dt*5));
 return state.ground;
}
