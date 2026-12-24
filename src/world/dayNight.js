import * as THREE from "three";

const smooth=value=>{
 const t=THREE.MathUtils.clamp(value,0,1);
 return t*t*(3-2*t);
};

export function createDayNightSystem(scene,lights){
 const duration=360;
 const colors={
  dawn:new THREE.Color(0xd18c70),
  day:new THREE.Color(0x9eb8b3),
  dusk:new THREE.Color(0xc17b59),
  night:new THREE.Color(0x101b2b),
  fogDawn:new THREE.Color(0x987f79),
  fogDay:new THREE.Color(0x9eb8b3),
  fogDusk:new THREE.Color(0x806c60),
  fogNight:new THREE.Color(0x263344)
 };
 const hemiDay=2.1,sunDay=2.5;
 const state={daylight:1,nightFactor:0,background:colors.day.clone(),fogColor:colors.fogDay.clone(),hemiIntensity:hemiDay,sunIntensity:sunDay,label:"DAY"};
 let elapsed=duration*.375;
 function blend(a,b,t){return a.clone().lerp(b,smooth(t));}
 return {
  restToMorning(){elapsed=duration*.25;},
  update(dt){
   elapsed=(elapsed+dt)%duration;
   const progress=elapsed/duration;
   const angle=progress*Math.PI*2-Math.PI/2;
   const elevation=Math.sin(angle);
   const daylight=smooth((elevation+.16)/.62);
   const dawn=smooth((elevation+.12)/.3)*(1-smooth((elevation-.12)/.3));
   const dusk=smooth((-elevation+.12)/.3)*(1-smooth((-elevation-.12)/.3));
   let background,fogColor;
   if(elevation>=0){
    const t=smooth((elevation-.05)/.55);
    background=blend(colors.dawn,colors.day,t);
    fogColor=blend(colors.fogDawn,colors.fogDay,t);
   }else{
    const t=smooth((-elevation-.05)/.55);
    background=blend(colors.dusk,colors.night,t);
    fogColor=blend(colors.fogDusk,colors.fogNight,t);
   }
   const twilight=Math.max(dawn,dusk);
   const sunX=Math.cos(angle)*78;
   const sunY=Math.max(-28,elevation*82);
   lights.sun.position.set(sunX,sunY,28);
   lights.sun.intensity=.055+daylight*sunDay+twilight*.28;
   lights.hemi.intensity=.22+daylight*(hemiDay-.22);
   lights.sun.color.setRGB(
    THREE.MathUtils.lerp(1,1,.0),
    THREE.MathUtils.lerp(.66,1,daylight),
    THREE.MathUtils.lerp(.43,.78,daylight)
   );
   state.daylight=daylight;
   state.nightFactor=1-daylight;
   state.background.copy(background);
   state.fogColor.copy(fogColor);
   state.hemiIntensity=lights.hemi.intensity;
   state.sunIntensity=lights.sun.intensity;
   state.label=daylight>.72?"DAY":daylight>.28?(elevation>0?"MORNING":"EVENING"):elevation>0?"DAWN":"NIGHT";
   return state;
  }
 };
}
