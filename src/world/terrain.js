import * as THREE from "three";
import {WORLD,COLORS} from "../utils/constants.js";
const heightAt=(x,z)=>{const hills=Math.sin(x*.027)*2.8+Math.cos(z*.022)*3.2+Math.sin((x+z)*.018)*2.1;const ridges=Math.max(0,Math.sin(x*.009+z*.014))**2*5;return hills+ridges;};
export function createTerrain(scene){const g=new THREE.PlaneGeometry(WORLD.size,WORLD.size,WORLD.segments,WORLD.segments);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,heightAt(x,z));}g.computeVertexNormals();const m=new THREE.MeshStandardMaterial({color:COLORS.grass,roughness:1});const mesh=new THREE.Mesh(g,m);mesh.receiveShadow=true;scene.add(mesh);return {mesh,heightAt};}
