export function createEngineThermalSystem(){
 let temperature=78;
 function update(dt,throttle,speed,surface,drivetrain="4wd",weather="CLEAR",grade=0,hoodOpen=false){
  const load=Math.max(0,Math.min(1,Number(throttle)||0));
  const velocity=Math.abs(Number(speed)||0);
  const lowRange=drivetrain==="4lo";
  const wet=String(weather).toUpperCase().includes("RAIN");
  const mud=surface==="MUD";
  const heat=(load*(1.15+(lowRange?.8:0)+(mud?.28:0)+Math.max(0,grade)*.35))*dt*.8;
  const airflow=(.12+Math.min(velocity/22,1)*.9+(wet?.16:0)+(hoodOpen?.55:0))*dt*(temperature-24)*.018;
  temperature=Math.max(24,Math.min(145,temperature+heat-airflow));
  const overheatFactor=temperature<=105?1:temperature>=130?.58:1-((temperature-105)/25)*.42;
  const warning=temperature>=105;
  const critical=temperature>=125;
  return {temperature:Math.round(temperature),overheatFactor,warning,critical};
 }
 function cool(dt){temperature=Math.max(24,temperature-Math.max(0,dt)*2.5);return Math.round(temperature);}
 function reset(){temperature=78;}
 return {update,cool,reset,get temperature(){return temperature;}};
}
