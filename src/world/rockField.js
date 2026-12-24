export function getRockField(){
 const rocks=[];
 for(let i=0;i<320;i++){
  const a=i*2.399963,r=16+(i%29)*6.1,x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(Math.abs(x)<9&&Math.abs(z)<12)continue;
  const scale=.35+(i%7)*.16;
  rocks.push({
   index:i,x,z,scale,
   sx:scale*(1.1+(i%3)*.2),
   sy:scale*.65,
   sz:scale*(.8+(i%4)*.16),
   yaw:(i%11)*.31
  });
 }
 return rocks;
}

export function sampleRockSurface(x,z,heightAt,rocks){
 let surface=heightAt(x,z);
 for(const rock of rocks){
  const dx=x-rock.x,dz=z-rock.z;
  const c=Math.cos(rock.yaw),s=Math.sin(rock.yaw);
  const lx=dx*c-dz*s,lz=dx*s+dz*c;
  const nx=lx/rock.sx,nz=lz/rock.sz;
  const radius=nx*nx+nz*nz;
  if(radius>=1)continue;
  const ground=heightAt(rock.x,rock.z);
  const top=ground+rock.scale*.45+rock.sy*Math.sqrt(1-radius);
  if(top>surface)surface=top;
 }
 return surface;
}

export function createRockSampler(rocks,heightAt){
 const cellSize=20,grid=new Map();
 for(const rock of rocks){
  const key=`${Math.floor(rock.x/cellSize)},${Math.floor(rock.z/cellSize)}`;
  if(!grid.has(key))grid.set(key,[]);
  grid.get(key).push(rock);
 }
 return (x,z)=>{
  let surface=heightAt(x,z);
  const cx=Math.floor(x/cellSize),cz=Math.floor(z/cellSize);
  for(let ox=-1;ox<=1;ox++)for(let oz=-1;oz<=1;oz++){
   const nearby=grid.get(`${cx+ox},${cz+oz}`);
   if(!nearby)continue;
   for(const rock of nearby){
    const dx=x-rock.x,dz=z-rock.z;
    const c=Math.cos(rock.yaw),s=Math.sin(rock.yaw);
    const lx=dx*c-dz*s,lz=dx*s+dz*c;
    const nx=lx/rock.sx,nz=lz/rock.sz,radius=nx*nx+nz*nz;
    if(radius>=1)continue;
    const top=heightAt(rock.x,rock.z)+rock.scale*.45+rock.sy*Math.sqrt(1-radius);
    if(top>surface)surface=top;
   }
  }
  return surface;
 };
}
