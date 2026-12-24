import * as THREE from "three";

function random(seed){let x=seed|0;x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;}

function makeLeafAtlas(){
 const c=document.createElement("canvas");c.width=c.height=1024;
 const g=c.getContext("2d");g.fillStyle="#526c3c";g.fillRect(0,0,1024,1024);
 for(let i=0;i<42000;i++){
  const x=random(i*17+3)*1024,y=random(i*31+7)*1024,r=.5+random(i*43+11)*3.2;
  g.fillStyle=random(i+19)>.5?"rgba(164,184,105,.24)":"rgba(17,42,25,.22)";
  g.beginPath();g.ellipse(x,y,r*1.6,r,random(i+29)*Math.PI,0,Math.PI*2);g.fill();
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;
}

function addWind(material,kind){
 const u={time:{value:0},vehicle:{value:new THREE.Vector2(1e4,1e4)},speed:{value:0},detail:{value:1},wetness:{value:0},gust:{value:1}};
 material.onBeforeCompile=s=>{
  s.uniforms.uTime=u.time;s.uniforms.uVehicle=u.vehicle;s.uniforms.uSpeed=u.speed;s.uniforms.uDetail=u.detail;s.uniforms.uWetness=u.wetness;s.uniforms.uGust=u.gust;
  s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nuniform float uTime; uniform vec2 uVehicle; uniform float uSpeed; uniform float uDetail; uniform float uGust;");
  s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nuniform float uWetness;");
  s.fragmentShader=s.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\ndiffuseColor.rgb *= mix(vec3(1.0),vec3(0.68,0.76,0.78),uWetness*0.28);");
  s.fragmentShader=s.fragmentShader.replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,0.58,uWetness*0.55);");
  const body=kind==="grass"
   ?"float w=clamp((position.y+.26)/.52,0.0,1.0); float wave=sin(uTime*1.8+instanceMatrix[3].x*.11+instanceMatrix[3].z*.09); transformed.x+=wave*.12*w*uGust; transformed.z+=cos(uTime*1.4+instanceMatrix[3].z*.08)*.07*w*uGust; float lod=1.0-smoothstep(92.0*uDetail,148.0*uDetail,length(instanceMatrix[3].xz-uVehicle)); transformed*=max(lod,.001);"
   :"float w=clamp(position.y+.3,0.0,1.0); float wave=sin(uTime*1.15+instanceMatrix[3].x*.08+instanceMatrix[3].z*.07); vec2 away=instanceMatrix[3].xz-uVehicle; float d=max(length(away),.001); float push=clamp(1.0-d/4.5,0.0,1.0)*uSpeed*.06; transformed.x+=wave*.13*w*uGust+away.x/d*push*w; transformed.z+=cos(uTime+instanceMatrix[3].z*.1)*.08*w*uGust+away.y/d*push*w; float lod=1.0-smoothstep(118.0*uDetail,168.0*uDetail,length(instanceMatrix[3].xz-uVehicle)); transformed*=max(lod,.001);";
  s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n"+body);
 };
 material.customProgramCacheKey=()=> "oth-foliage-"+kind+"-wet-lod-gust-v8";return u;
}

export function createVegetation(scene,heightAt){
 const leafMat=new THREE.MeshStandardMaterial({map:makeLeafAtlas(),color:0xffffff,roughness:.96});
 const leafUniforms=addWind(leafMat,"bush");
 const bush=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),leafMat,1450);
 const dummy=new THREE.Object3D();
 for(let i=0;i<1450;i++){
  const a=random(i*17+5)*Math.PI*2,r=15+random(i*29+11)*192,x=Math.cos(a)*r,z=Math.sin(a)*r,s=.38+random(i*37+13)*.92;
  dummy.position.set(x,heightAt(x,z)+s*.48,z);dummy.rotation.set(random(i+41)*.3,random(i+47)*Math.PI,random(i+53)*.25);
  dummy.scale.set(s*1.35,s*.78,s);dummy.updateMatrix();bush.setMatrixAt(i,dummy.matrix);
  bush.setColorAt(i,new THREE.Color().setHSL(.23+random(i+61)*.07,.28,.2+random(i+67)*.13));
 }
 bush.castShadow=true;scene.add(bush);

 const grassMat=new THREE.MeshStandardMaterial({color:0x81915a,roughness:1,side:THREE.DoubleSide});
 const grassUniforms=addWind(grassMat,"grass");
 const grass=new THREE.InstancedMesh(new THREE.ConeGeometry(.085,.62,5),grassMat,8500);
 for(let i=0;i<8500;i++){
  const a=random(i*71+17)*Math.PI*2,r=9+random(i*83+23)*205,x=Math.cos(a)*r,z=Math.sin(a)*r,h=.55+random(i*97+31)*.8;
  dummy.position.set(x,heightAt(x,z)+h*.32,z);dummy.rotation.set((random(i+89)-.5)*.24,random(i+101)*Math.PI*2,(random(i+103)-.5)*.24);
  dummy.scale.set(.65+random(i+107)*.9,h,.65+random(i+109)*.9);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix);
 }
 scene.add(grass);
 let elapsed=0;
 function setQuality(detail=1){
  const factor=THREE.MathUtils.clamp(detail,.35,1);
  bush.count=Math.round(1450*factor);
  grass.count=Math.round(8500*factor);
  const cast=detail>=.82;
  bush.castShadow=cast;
  leafUniforms.detail.value=detail;
  grassUniforms.detail.value=detail;
 }
 setQuality(1);
 return {setQuality,update(dt,x,z,speed,wetness=0){
  elapsed+=dt;
  for(const u of [leafUniforms,grassUniforms]){u.time.value=elapsed;u.vehicle.value.set(x,z);u.speed.value=Math.min(Math.abs(speed),14);u.wetness.value=THREE.MathUtils.clamp(wetness,0,1);u.gust.value=.78+.22*Math.sin(elapsed*.37)+THREE.MathUtils.clamp(wetness,0,1)*.42;}
 }};
}
