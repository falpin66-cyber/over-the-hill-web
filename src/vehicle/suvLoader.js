import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const WHEEL_NAMES = ["Wheel_FL", "Wheel_FR", "Wheel_RL", "Wheel_RR"];
const STEER_NAMES = ["Steer_FL", "Steer_FR"];

function makeCoilSpring() {
  const points = [];
  const turns = 7;
  for (let i = 0; i <= 84; i++) {
    const t = i / 84;
    const a = t * Math.PI * 2 * turns;
    points.push(new THREE.Vector3(Math.cos(a) * .052, t * .34, Math.sin(a) * .052));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const geometry = new THREE.TubeGeometry(curve, 112, .012, 6, false);
  const material = new THREE.MeshStandardMaterial({ color: 0x9ca49f, metalness: .78, roughness: .28 });
  const spring = new THREE.Mesh(geometry, material);
  spring.castShadow = true;
  return spring;
}

export async function loadClassic4x4(parent) {
  const url = `${import.meta.env.BASE_URL}models/classic_4x4.glb`;
  const gltf = await new GLTFLoader().loadAsync(url);
  const vehicle = gltf.scene.getObjectByName("SUV4x4") || gltf.scene;
  vehicle.name = "ExternalClassic4x4";

  vehicle.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = true;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    for (const material of materials) {
      if (!material) continue;
      if ("envMapIntensity" in material) material.envMapIntensity = 1.15;
      if (material.transparent) material.depthWrite = false;
    }
  });

  // Normalize imported dimensions to the existing vehicle physics envelope.
  vehicle.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(vehicle);
  const size = new THREE.Vector3();
  bounds.getSize(size);
  const length = Math.max(size.z, size.x);
  if (length > 0.001) vehicle.scale.multiplyScalar(4.05 / length);
  vehicle.updateMatrixWorld(true);
  const scaledBounds = new THREE.Box3().setFromObject(vehicle);
  vehicle.position.x -= (scaledBounds.min.x + scaledBounds.max.x) * .5;
  vehicle.position.y -= scaledBounds.min.y;
  vehicle.position.z -= (scaledBounds.min.z + scaledBounds.max.z) * .5;
  parent.add(vehicle);

  // Hide only the old placeholder assemblies; external GLB remains active.
  if (parent.userData.bodyRig) parent.userData.bodyRig.visible = false;
  parent.traverse((node) => {
    if (node.userData.proceduralWheel) node.visible = false;
  });

  const steerPivots = STEER_NAMES.map((name) => vehicle.getObjectByName(name));
  const wheels = WHEEL_NAMES.map((name) => vehicle.getObjectByName(name));
  const anchors = wheels.map((wheel, index) => {
    const steer = index < 2 ? steerPivots[index] : null;
    const pivot = steer || wheel;
    if (!pivot) return null;
    vehicle.updateMatrixWorld(true);
    const worldPivot = pivot.getWorldPosition(new THREE.Vector3());
    const modelPivot = vehicle.worldToLocal(worldPivot.clone());
    return { wheel, pivot, baseY: pivot.position.y, x: modelPivot.x, z: modelPivot.z, spring: null };
  });

  // Add visible, animated coilovers beneath the imported body when named wheel pivots exist.
  const springMaterial = new THREE.MeshStandardMaterial({ color: 0xaeb6b0, metalness: .82, roughness: .25 });
  const damperMaterial = new THREE.MeshStandardMaterial({ color: 0x252c2a, metalness: .55, roughness: .38 });
  for (const anchor of anchors) {
    if (!anchor) continue;
    const group = new THREE.Group();
    group.position.set(anchor.x, anchor.baseY + .08, anchor.z);
    const damper = new THREE.Mesh(new THREE.CylinderGeometry(.026, .026, .34, 10), damperMaterial);
    damper.position.y = .17;
    group.add(damper);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .22, 8), springMaterial);
    rod.position.y = .27;
    group.add(rod);
    const spring = makeCoilSpring();
    spring.position.y = .015;
    group.add(spring);
    group.traverse((node) => { if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; } });
    vehicle.add(group);
    anchor.spring = group;
  }

  const steeringWheel = vehicle.getObjectByName("SteeringWheel");
  const scaleY = Math.max(.001, Math.abs(vehicle.scale.y));
  const wheelRadius = .48;

  return {
    object: vehicle,
    update({ steer = 0, speed = 0, dt = 0, x = 0, z = 0, heading = 0, surfaceAt = null }) {
      for (const pivot of steerPivots) if (pivot) pivot.rotation.y = steer * .38;
      const c = Math.cos(heading), s = Math.sin(heading);
      const centerGround = typeof surfaceAt === "function" ? surfaceAt(x, z) : 0;
      for (const anchor of anchors) {
        if (!anchor) continue;
        const worldX = x + anchor.x * c + anchor.z * s;
        const worldZ = z - anchor.x * s + anchor.z * c;
        const terrainDelta = typeof surfaceAt === "function" ? surfaceAt(worldX, worldZ) - centerGround : 0;
        const travel = THREE.MathUtils.clamp(terrainDelta, -.30, .24);
        anchor.pivot.position.y = anchor.baseY + travel / scaleY;
        if (anchor.wheel && anchor.wheel !== anchor.pivot) {
          anchor.wheel.rotation.x += (speed / wheelRadius) * dt;
        } else if (anchor.wheel) {
          anchor.wheel.rotation.x += (speed / wheelRadius) * dt;
        }
        if (anchor.spring) {
          anchor.spring.position.y = anchor.baseY + .08 + travel / scaleY;
          anchor.spring.scale.y = THREE.MathUtils.clamp(1 - travel * 1.25, .72, 1.28);
        }
      }
      if (steeringWheel) steeringWheel.rotation.z = -steer * 5.5;
    }
  };
}
