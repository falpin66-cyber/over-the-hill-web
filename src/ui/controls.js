export function createControls(){
 const state={forward:false,reverse:false,left:false,right:false,brake:false,hillDescent:false};
 const keyMap={KeyW:"forward",ArrowUp:"forward",KeyS:"reverse",ArrowDown:"reverse",KeyA:"left",ArrowLeft:"left",KeyD:"right",ArrowRight:"right",Space:"brake"};
 const keyDown=e=>{const action=keyMap[e.code];if(action){state[action]=true;e.preventDefault();}};
 const keyUp=e=>{const action=keyMap[e.code];if(action)state[action]=false;};
 window.addEventListener("keydown",keyDown);
 window.addEventListener("keyup",keyUp);
 const buttons=[...document.querySelectorAll("[data-control]")];
 const releaseAll=()=>{
  ["forward","reverse","left","right","brake"].forEach(key=>state[key]=false);
  buttons.forEach(button=>button.classList.remove("pressed"));
 };
 window.addEventListener("blur",releaseAll);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)releaseAll();});
 buttons.forEach(button=>{
  const action=button.dataset.control;
  const press=e=>{e.preventDefault();state[action]=true;button.classList.add("pressed");button.setPointerCapture?.(e.pointerId);};
  const release=e=>{if(e.cancelable)e.preventDefault();state[action]=false;button.classList.remove("pressed");};
  button.addEventListener("pointerdown",press);
  button.addEventListener("pointerup",release);
  button.addEventListener("pointercancel",release);
  button.addEventListener("lostpointercapture",release);
  button.addEventListener("contextmenu",e=>e.preventDefault());
 });
 return state;
}
