const ROUTE=[{x:0,z:30},{x:18,z:66},{x:-16,z:108},{x:8,z:148}];
const CAMPS=[{x:-25,z:84},{x:31,z:137}];
const LANDMARKS=[{x:-38,z:48},{x:42,z:91},{x:27,z:164}];
export function createMinimap(canvas){
 const ctx=canvas?.getContext("2d");if(!ctx)return {update(){}};
 const width=220,height=220,cx=110,cy=110,scale=1.08,range=92;
 canvas.width=width;canvas.height=height;
 function point(x,z,px,pz){return {x:cx+(x-px)*scale,y:cy-(z-pz)*scale};}
 function dot(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
 function update(x,z,heading,checkpoint,finished){
  ctx.clearRect(0,0,width,height);
  ctx.fillStyle="rgba(17,27,23,.9)";ctx.fillRect(0,0,width,height);
  ctx.strokeStyle="rgba(220,210,180,.12)";ctx.lineWidth=1;
  for(let n=-80;n<=80;n+=20){const px=cx+n*scale,pz=cy+n*scale;ctx.beginPath();ctx.moveTo(px,0);ctx.lineTo(px,height);ctx.stroke();ctx.beginPath();ctx.moveTo(0,pz);ctx.lineTo(width,pz);ctx.stroke();}
  ctx.strokeStyle="rgba(230,216,180,.3)";ctx.beginPath();ctx.arc(cx,cy,range*scale,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle="#e8d9b8";ctx.font="bold 11px sans-serif";ctx.textAlign="center";ctx.fillText("N",cx,14);
  ctx.strokeStyle="rgba(235,220,190,.23)";ctx.beginPath();ctx.moveTo(cx,20);ctx.lineTo(cx,cy-7);ctx.stroke();
  for(let i=0;i<ROUTE.length;i++){const p=ROUTE[i],q=point(p.x,p.z,x,z);if(Math.abs(q.x-cx)>range*scale||Math.abs(q.y-cy)>range*scale)continue;dot(q.x,q.y,i===checkpoint&&!finished?5:3,i===checkpoint&&!finished?"#f5c46e":"#a4a99a");}
  for(const p of CAMPS){const q=point(p.x,p.z,x,z);if(Math.abs(q.x-cx)<range*scale&&Math.abs(q.y-cy)<range*scale){ctx.fillStyle="#d9a46c";ctx.fillRect(q.x-3,q.y-3,6,6);}}
  for(const p of LANDMARKS){const q=point(p.x,p.z,x,z);if(Math.abs(q.x-cx)<range*scale&&Math.abs(q.y-cy)<range*scale){ctx.strokeStyle="#8fc2ae";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(q.x,q.y-4);ctx.lineTo(q.x+4,q.y+4);ctx.lineTo(q.x-4,q.y+4);ctx.closePath();ctx.stroke();}}
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-heading);ctx.fillStyle="#fff0bd";ctx.strokeStyle="#5b452c";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(7,8);ctx.lineTo(0,5);ctx.lineTo(-7,8);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  ctx.textAlign="left";ctx.font="bold 8px sans-serif";ctx.fillStyle="rgba(239,231,211,.72)";ctx.fillText("FIELD NAV · "+Math.round(x)+", "+Math.round(z),9,210);
 }
 return {update};
}
