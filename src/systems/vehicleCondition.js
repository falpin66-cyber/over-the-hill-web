export function createVehicleCondition(){
 const key="oth-vehicle-condition";let value=100,saveTimer=0;
 try{const saved=Number(localStorage.getItem(key));if(Number.isFinite(saved)&&saved>=0&&saved<=100)value=saved;}catch{}
 function persist(){try{localStorage.setItem(key,String(Math.round(value*10)/10));}catch{}}
 function update(dt,speed,surface,pitch,roll){
  const velocity=Math.abs(speed),grade=Math.max(Math.abs(pitch),Math.abs(roll));
  let wear=0;
  if(surface==="ROCK"&&velocity>5)wear=(velocity-5)*.0028;
  else if(surface==="MUD"&&velocity>8)wear=(velocity-8)*.0009;
  if(grade>.34&&velocity>4)wear+=(grade-.34)*.008;
  if(wear>0){value=Math.max(0,value-wear*dt);saveTimer+=dt;if(saveTimer>2){persist();saveTimer=0;}}
  return {value:Math.round(value),exact:value,repairCost:Math.ceil((100-value)*8),wearing:wear>0};
 }
 function repair(){if(value>=99.9)return {ok:false,cost:0,message:"Kendaraan sudah dalam kondisi prima."};const cost=Math.ceil((100-value)*8);value=100;persist();return {ok:true,cost,message:"SERVICE SELESAI · VEHICLE CONDITION 100%"};}
 return {update,repair,get value(){return value;}};
}
