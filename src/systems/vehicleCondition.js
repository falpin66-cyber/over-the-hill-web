export function createVehicleCondition(){
 const key="oth-vehicle-condition";
 const parts={engine:100,tyres:100,suspension:100};
 let saveTimer=0;
 try{
  const saved=JSON.parse(localStorage.getItem(key)||"null");
  if(typeof saved==="number"){parts.engine=parts.tyres=parts.suspension=Math.max(0,Math.min(100,saved));}
  else if(saved&&typeof saved==="object")for(const name of Object.keys(parts)){const n=Number(saved[name]);if(Number.isFinite(n))parts[name]=Math.max(0,Math.min(100,n));}
 }catch{}
 const average=()=> (parts.engine+parts.tyres+parts.suspension)/3;
 function persist(){try{localStorage.setItem(key,JSON.stringify(parts));}catch{}}
 function update(dt,speed,surface,pitch,roll,suspensionImpact=0,tireSlip=0,engineTemperature=78){
  const velocity=Math.abs(speed),grade=Math.max(Math.abs(pitch),Math.abs(roll));
  let engineWear=0,tireWear=0,suspensionWear=0;
  if(surface==="ROCK"&&velocity>5){tireWear=(velocity-5)*.0028;suspensionWear=(velocity-5)*.0018;engineWear=(velocity-5)*.00045;}
  else if(surface==="MUD"&&velocity>8){tireWear=(velocity-8)*.0009;engineWear=(velocity-8)*.00035;}
  if(grade>.34&&velocity>4)suspensionWear+=(grade-.34)*.008;
  const heat=Math.max(0,Number(engineTemperature)-112);
  if(heat>0)engineWear+=Math.min(33,heat)*.00075;
  const impact=Math.max(0,Math.min(1,Number(suspensionImpact)||0));
  if(impact>.35){const severity=impact-.35;suspensionWear+=severity*.0035;tireWear+=velocity>3?severity*.0012:0;}
  const slip=Math.max(0,Math.min(1,Number(tireSlip)||0));
  if(velocity>4&&slip>.3)tireWear+=(slip-.3)*.0009;
  const wear={engine:engineWear,tyres:tireWear,suspension:suspensionWear};
  let changed=false;
  for(const name of Object.keys(parts)){if(wear[name]>0){parts[name]=Math.max(0,parts[name]-wear[name]*dt);changed=true;}}
  if(changed){saveTimer+=dt;if(saveTimer>2){persist();saveTimer=0;}}
  return {value:Math.round(average()),engine:Math.round(parts.engine),tyres:Math.round(parts.tyres),suspension:Math.round(parts.suspension),repairCost:Math.ceil((100-parts.engine)*8+(100-parts.tyres)*5+(100-parts.suspension)*6),wearing:changed};
 }
 function repairPart(name){
  if(!Object.prototype.hasOwnProperty.call(parts,name))return {ok:false,cost:0,message:"Komponen tidak dikenal."};
  const rates={engine:8,tyres:5,suspension:6};
  const cost=Math.ceil((100-parts[name])*rates[name]);
  if(cost===0)return {ok:false,cost:0,message:name.toUpperCase()+" sudah dalam kondisi prima."};
  parts[name]=100;persist();
  return {ok:true,cost,message:name.toUpperCase()+" DIPERBAIKI · 100%"};
 }
 function repair(){const cost=Math.ceil((100-parts.engine)*8+(100-parts.tyres)*5+(100-parts.suspension)*6);if(cost===0)return {ok:false,cost:0,message:"Kendaraan sudah dalam kondisi prima."};for(const name of Object.keys(parts))parts[name]=100;persist();return {ok:true,cost,message:"SERVICE SELESAI · ENGINE, TYRES & SUSPENSION 100%"};}
 return {update,repair,repairPart,get value(){return average();}};
}
