export function createAudio(){
 let ctx=null,master=null,engineGain=null,gravelGain=null,oscA=null,oscB=null,gravelSource=null,gravelFilter=null;
 let started=false;
 const smooth=(param,value,time=.12)=>param.setTargetAtTime(value,ctx.currentTime,time);
 function start(){
  if(!ctx){
   const AudioContextClass=window.AudioContext||window.webkitAudioContext;
   if(!AudioContextClass)return;
   ctx=new AudioContextClass();
   master=ctx.createGain();master.gain.value=.42;master.connect(ctx.destination);
   engineGain=ctx.createGain();engineGain.gain.value=0;engineGain.connect(master);
   const engineFilter=ctx.createBiquadFilter();engineFilter.type="lowpass";engineFilter.frequency.value=420;engineFilter.Q.value=.7;engineFilter.connect(engineGain);
   oscA=ctx.createOscillator();oscA.type="sawtooth";oscA.frequency.value=38;oscA.connect(engineFilter);oscA.start();
   const harmonic=ctx.createGain();harmonic.gain.value=.22;harmonic.connect(engineFilter);
   oscB=ctx.createOscillator();oscB.type="triangle";oscB.frequency.value=76;oscB.connect(harmonic);oscB.start();
   const pulse=ctx.createGain();pulse.gain.value=.0;pulse.connect(engineFilter);
   const lfo=ctx.createOscillator();lfo.type="square";lfo.frequency.value=7;lfo.connect(pulse.gain);lfo.start();
   const noiseBuffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=noiseBuffer.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.35;
   gravelSource=ctx.createBufferSource();gravelSource.buffer=noiseBuffer;gravelSource.loop=true;
   gravelFilter=ctx.createBiquadFilter();gravelFilter.type="lowpass";gravelFilter.frequency.value=900;
   gravelGain=ctx.createGain();gravelGain.gain.value=0;
   gravelSource.connect(gravelFilter);gravelFilter.connect(gravelGain);gravelGain.connect(master);gravelSource.start();
   started=true;
  }
  if(ctx.state==="suspended")ctx.resume();
 }
 function update(speed=0,throttle=0,drivetrain="4wd",surface="ROAD",diesel=false){
  if(!ctx||!started||ctx.state!=="running")return;
  const velocity=Math.min(1,Math.abs(speed)/22);
  const load=Math.max(0,Math.min(1,throttle));
  const rpm=38+velocity*62+load*24+(drivetrain==="4lo"?-7:0);
  smooth(oscA.frequency,rpm,.09);smooth(oscB.frequency,rpm*2,.09);
  smooth(engineGain.gain,.075+velocity*.12+load*.065,.16);
  smooth(gravelGain.gain,(surface==="MUD"?.012:surface==="ROCK"?.024:.009)*velocity,.2);
  smooth(gravelFilter.frequency,500+velocity*1500,.2);
  smooth(master.gain,diesel?.34:.42,.25);
 }
 function stop(){
  if(ctx&&ctx.state==="running")ctx.suspend();
 }
 return {start,update,stop};
}
