export function createAudio(){
 let ctx=null,master=null,engineGain=null,engineFilter=null,engineNoiseGain=null,engineNoiseFilter=null,gravelGain=null,rainGain=null,squealGain=null,impactGain=null,squealOsc=null,oscA=null,oscB=null,oscC=null,gravelSource=null,gravelFilter=null,rainFilter=null,squealFilter=null,impactFilter=null,engineLfo=null,engineLfoDepth=null,lastImpactTime=-1;
 let started=false;
 const smooth=(param,value,time=.12)=>param.setTargetAtTime(value,ctx.currentTime,time);
 function start(){
  if(!ctx){
   const AudioContextClass=window.AudioContext||window.webkitAudioContext;
   if(!AudioContextClass)return;
   ctx=new AudioContextClass();
   master=ctx.createGain();master.gain.value=.42;master.connect(ctx.destination);
   engineGain=ctx.createGain();engineGain.gain.value=0;engineGain.connect(master);
   engineFilter=ctx.createBiquadFilter();engineFilter.type="lowpass";engineFilter.frequency.value=520;engineFilter.Q.value=.85;engineFilter.connect(engineGain);
   oscA=ctx.createOscillator();oscA.type="sawtooth";oscA.frequency.value=38;oscA.connect(engineFilter);oscA.start();
   const harmonic=ctx.createGain();harmonic.gain.value=.22;harmonic.connect(engineFilter);
   oscB=ctx.createOscillator();oscB.type="triangle";oscB.frequency.value=76;oscB.connect(harmonic);oscB.start();
   const upperHarmonic=ctx.createGain();upperHarmonic.gain.value=.075;upperHarmonic.connect(engineFilter);
   oscC=ctx.createOscillator();oscC.type="square";oscC.frequency.value=114;oscC.connect(upperHarmonic);oscC.start();
   engineLfo=ctx.createOscillator();engineLfo.type="sine";engineLfo.frequency.value=6.5;
   engineLfoDepth=ctx.createGain();engineLfoDepth.gain.value=.012;
   engineLfo.connect(engineLfoDepth);engineLfoDepth.connect(engineGain.gain);engineLfo.start();
   const noiseBuffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=noiseBuffer.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.35;
   gravelSource=ctx.createBufferSource();gravelSource.buffer=noiseBuffer;gravelSource.loop=true;
   gravelFilter=ctx.createBiquadFilter();gravelFilter.type="lowpass";gravelFilter.frequency.value=900;
   gravelGain=ctx.createGain();gravelGain.gain.value=0;
   gravelSource.connect(gravelFilter);gravelFilter.connect(gravelGain);gravelGain.connect(master);
   engineNoiseFilter=ctx.createBiquadFilter();engineNoiseFilter.type="bandpass";engineNoiseFilter.frequency.value=720;engineNoiseFilter.Q.value=.65;
   engineNoiseGain=ctx.createGain();engineNoiseGain.gain.value=0;gravelSource.connect(engineNoiseFilter);engineNoiseFilter.connect(engineNoiseGain);engineNoiseGain.connect(engineGain);
   rainFilter=ctx.createBiquadFilter();rainFilter.type="highpass";rainFilter.frequency.value=1500;
   rainGain=ctx.createGain();rainGain.gain.value=0;
   gravelSource.connect(rainFilter);rainFilter.connect(rainGain);rainGain.connect(master);
   squealFilter=ctx.createBiquadFilter();squealFilter.type="bandpass";squealFilter.frequency.value=1250;squealFilter.Q.value=5;
   squealGain=ctx.createGain();squealGain.gain.value=0;
   squealOsc=ctx.createOscillator();squealOsc.type="sawtooth";squealOsc.frequency.value=1250;
   squealOsc.connect(squealFilter);squealFilter.connect(squealGain);squealGain.connect(master);squealOsc.start();
   impactFilter=ctx.createBiquadFilter();impactFilter.type="bandpass";impactFilter.frequency.value=185;impactFilter.Q.value=.8;
   impactGain=ctx.createGain();impactGain.gain.value=0;
   gravelSource.connect(impactFilter);impactFilter.connect(impactGain);impactGain.connect(master);
   gravelSource.start();
   started=true;
  }
  if(ctx.state==="suspended")ctx.resume();
 }
 function update(speed=0,throttle=0,drivetrain="4wd",surface="ROAD",diesel=false,reverse=false,weather="CLEAR",tireSlip=0,suspensionImpact=0){
  if(!ctx||!started||ctx.state!=="running")return;
  const velocity=Math.min(1,Math.abs(speed)/22);
  const load=Math.max(0,Math.min(1,throttle));
  const rpm=34+velocity*76+load*42+(drivetrain==="4lo"?-5:0)+(reverse?-4:0)+(diesel?-2:0);
  smooth(oscA.frequency,rpm,.075);smooth(oscB.frequency,rpm*2,.075);smooth(oscC.frequency,rpm*3,.075);
  smooth(engineFilter.frequency,420+velocity*360+load*520,.12);
  smooth(engineGain.gain,.13+velocity*.13+load*.105,.12);
  smooth(engineNoiseFilter.frequency,560+load*760+velocity*240,.15);
  smooth(engineNoiseGain.gain,.012+load*.045+velocity*.012,.12);
  smooth(engineLfo.frequency,5.5+velocity*3.5+(diesel?1.2:0),.2);
  smooth(engineLfoDepth.gain,diesel?.018:.012,.2);
  const surfaceLevel=surface==="MUD"?.018:surface==="ROCK"?.03:.009;
  smooth(gravelGain.gain,surfaceLevel*velocity*(reverse?.72:1),.2);
  smooth(gravelFilter.frequency,500+velocity*1500,.2);
  const slip=Math.max(0,Math.min(1,Number(tireSlip)||0));
  const squeal=slip>.24?Math.pow((slip-.24)/.76,1.35)*(.35+velocity*.65):0;
  smooth(squealOsc.frequency,920+slip*1050+velocity*380,.08);
  smooth(squealFilter.frequency,1050+slip*1150,.1);
  smooth(squealGain.gain,squeal*.055,.07);
  smooth(rainGain.gain,weather==="RAIN"?.022:weather==="OVERCAST"?.002:0,.5);
  const impact=Math.max(0,Math.min(1,Number(suspensionImpact)||0));
  if(impact>.22&&ctx.currentTime-lastImpactTime>.2){
   const now=ctx.currentTime,level=Math.pow(impact,1.35)*.19;
   impactGain.gain.cancelScheduledValues(now);
   impactGain.gain.setValueAtTime(0,now);
   impactGain.gain.linearRampToValueAtTime(level,now+.008);
   impactGain.gain.exponentialRampToValueAtTime(.0001,now+.105);
   lastImpactTime=now;
  }
  smooth(master.gain,diesel?.34:.42,.25);
 }
 function stop(){
  if(ctx&&ctx.state==="running")ctx.suspend();
 }
 return {start,update,stop};
}
