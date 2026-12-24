import * as THREE from "three";

export function createBodyDynamics(car){
 const rig=car.userData.bodyRig;
 if(!rig)return {update(){}};
 let previousSpeed=0;
 let pitch=0,roll=0,bounce=0,impactKick=0,impactPitch=0,impactRoll=0,previousImpact=0;
 return {
  update(dt,speed,steer,surface,suspensionImpact=0){
   const safeDt=Math.max(dt,.001);
   const acceleration=THREE.MathUtils.clamp((speed-previousSpeed)/safeDt,-13,13);
   previousSpeed=speed;
   const targetPitch=THREE.MathUtils.clamp(-acceleration*.012,-.13,.13);
   const targetRoll=THREE.MathUtils.clamp(-steer*Math.min(Math.abs(speed)/12,1)*.075,-.09,.09);
   const roughness=surface==="ROCK"?.055:surface==="MUD"?.025:.012;
   const impact=THREE.MathUtils.clamp(Number(suspensionImpact)||0,0,1);
   const impactRise=Math.max(0,impact-previousImpact);
   if(impact>.28&&impactRise>.12){
    const impulse=THREE.MathUtils.clamp(impactRise*1.8,0,.24);
    impactKick=Math.max(impactKick,Math.min(.12,impact*.12));
    impactPitch+=impulse*(speed>=0?-1:1);
    impactRoll+=(steer===0?1:Math.sign(steer))*impulse*.42;
   }
   previousImpact=impact;
   impactKick=Math.max(0,impactKick-dt*1.9);
   impactPitch=THREE.MathUtils.damp(impactPitch,0,8.5,dt);
   impactRoll=THREE.MathUtils.damp(impactRoll,0,7.5,dt);
   const targetBounce=Math.sin(performance.now()*.012+Math.abs(speed)) * roughness * Math.min(Math.abs(speed)/5,1);
   pitch=THREE.MathUtils.damp(pitch,targetPitch,5.5,dt);
   roll=THREE.MathUtils.damp(roll,targetRoll,4.2,dt);
   bounce=THREE.MathUtils.damp(bounce,targetBounce,7,dt);
   rig.rotation.x=pitch;
   rig.rotation.z=roll;
   rig.position.y=bounce-impactKick;
  }
 };
}