export function createControls(){
 const state={forward:false,reverse:false,left:false,right:false};
 const keyMap={KeyW:"forward",ArrowUp:"forward",KeyS:"reverse",ArrowDown:"reverse",KeyA:"left",ArrowLeft:"left",KeyD:"right",ArrowRight:"right"};
 const keyDown=e=>{const action=keyMap[e.code];if(action){state[action]=true;e.preventDefault();}};
 const keyUp=e=>{const action=keyMap[e.code];if(action)state[action]=false;};
 window.addEventListener("keydown",keyDown);
 window.addEventListener("keyup",keyUp);
 const releaseAll=()=>Object.keys(state).forEach(key=>state[key]=false);
 window.addEventListener("blur",releaseAll);
 document.querySelectorAll("[data-control]").forEach(button=>{
  const action=button.dataset.control;
  const press=e=>{e.preventDefault();state[action]=true;button.classList.add("pressed");button.setPointerCapture?.(e.pointerId);};
  const release=e=>{e.preventDefault();state[action]=false;button.classList.remove("pressed");};
  button.addEventListener("pointerdown",press);
  button.addEventListener("pointerup",release);
  button.addEventListener("pointercancel",release);
  button.addEventListener("lostpointercapture",release);
  button.addEventListener("contextmenu",e=>e.preventDefault());
 });
 return state;
}
