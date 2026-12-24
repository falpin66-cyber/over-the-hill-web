export function createAudio(){let ctx;return {start(){if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==="suspended")ctx.resume();},stop(){}};}
