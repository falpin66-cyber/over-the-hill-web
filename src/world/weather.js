import * as THREE from "three";

function smooth(value){
 const t=THREE.MathUtils.clamp(value,0,1);
 return t*t*(3-2*t);
}

export function createWeatherSystem(scene,lights,terrainMaterial,puddleMaterial){
 const count=420;
 const rainMaterial=new THREE.MeshBasicMaterial({color:0xb8d4dc,transparent:true,opacity:.58,depthWrite:false});
 const rain=new THREE.InstancedMesh(new THREE.CylinderGeometry(.009,.009,.42,4),rainMaterial,count);
 rain.frustumCulled=false;rain.visible=false;scene.add(rain);
 const dummy=new THREE.Object3D();
 const drops=Array.from({length:count},(_,i)=>({x:Math.sin(i*127.1)*13.5,z:Math.cos(i*311.7)*13.5,y:((i*37)%100)/100*18}));
 const rainFog=new THREE.Color(0x566a70);
 const rainBackground=new THREE.Color(0x586c70);
 const baseTerrainRoughness=terrainMaterial.roughness;
 const baseBumpScale=terrainMaterial.bumpScale;
 const basePuddleRoughness=puddleMaterial.roughness;
 let elapsed=0,intensity=0,dropClock=0,fogScale=1,rainCount=count;
 return {
  setQuality(settings={}){fogScale=THREE.MathUtils.clamp(settings.fogScale??1,.65,1.15);rainCount=Math.round(THREE.MathUtils.clamp(settings.rainCount??count,100,count));rain.count=rainCount;},
  update(dt,x,z,timeState){
   elapsed+=dt;
   const cycle=elapsed%210;
   let target=0,label="CLEAR";
   if(cycle>=45&&cycle<80){target=.62;label="OVERCAST";}
   else if(cycle>=80&&cycle<170){
    const ramp=smooth((cycle-80)/12),fade=1-smooth((cycle-154)/16);
    target=.88*ramp*fade;label=target>.12?"RAIN":"CLEARING";
   }else if(cycle>=170){target=.62*(1-smooth((cycle-170)/40));label="CLEARING";}
   intensity=THREE.MathUtils.damp(intensity,target,1.15,dt);
   const cloud=Math.max(intensity,cycle>=45&&cycle<80?.62:0);
   const baseBackground=timeState?.background??new THREE.Color(0x9eb8b3);
   const baseFog=timeState?.fogColor??baseBackground;
   scene.background.copy(baseBackground).lerp(rainBackground,cloud*.72);
   scene.fog.color.copy(baseFog).lerp(rainFog,cloud*.72);
   scene.fog.near=THREE.MathUtils.lerp(65,32,cloud)*fogScale;
   scene.fog.far=THREE.MathUtils.lerp(260,145,cloud)*fogScale;
   const daylight=timeState?.daylight??1;
   lights.hemi.intensity=(timeState?.hemiIntensity??2.1)*THREE.MathUtils.lerp(1,.72,cloud);
   lights.sun.intensity=(timeState?.sunIntensity??2.5)*THREE.MathUtils.lerp(1,.42,cloud);
   terrainMaterial.roughness=THREE.MathUtils.lerp(baseTerrainRoughness,.58,intensity);
   terrainMaterial.bumpScale=THREE.MathUtils.lerp(baseBumpScale,.17,intensity);
   puddleMaterial.roughness=THREE.MathUtils.lerp(basePuddleRoughness,.12,intensity);
   rain.visible=intensity>.035;
   rainMaterial.opacity=.58*intensity;
   if(rain.visible){
    dropClock+=dt;
    for(let i=0;i<rainCount;i++){
     const drop=drops[i];drop.y-=dt*(15+intensity*12);
     if(drop.y<.2){drop.y=13+((i*19)%70)/10;drop.x=Math.sin(i*127.1+dropClock*.1)*13.5;drop.z=Math.cos(i*311.7+dropClock*.1)*13.5;}
     dummy.position.set(x+drop.x,drop.y+2,z+drop.z);
     dummy.rotation.set(.16,0,.08);dummy.updateMatrix();rain.setMatrixAt(i,dummy.matrix);
    }
    rain.instanceMatrix.needsUpdate=true;
   }
   return label;
  }
 };
}
