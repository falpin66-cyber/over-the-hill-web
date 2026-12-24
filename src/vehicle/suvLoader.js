import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const WHEEL_NAMES = ["Wheel_FL", "Wheel_FR", "Wheel_RL", "Wheel_RR"];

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
  const center = new THREE.Vector3();
  bounds.getSize(size);
  bounds.getCenter(center);
  const length = Math.max(size.z, size.x);
  if (length > 0.001) vehicle.scale.multiplyScalar(4.05 / length);
  vehicle.updateMatrixWorld(true);
  const scaledBounds = new THREE.Box3().setFromObject(vehicle);
  vehicle.position.x -= (scaledBounds.min.x + scaledBounds.max.x) * 0.5;
  vehicle.position.y -= scaledBounds.min.y;
  vehicle.position.z -= (scaledBounds.min.z + scaledBounds.max.z) * 0.5;

  parent.add(vehicle);

  // Turn off the old placeholder body and its four procedural wheel assemblies.
  if (parent.userData.bodyRig) parent.userData.bodyRig.visible = false;
  parent.traverse((node) => {
    if (node.userData.proceduralWheel) node.visible = false;
  });

  const steerPivots = ["Steer_FL", "Steer_FR"].map((name) => vehicle.getObjectByName(name));
  const wheels = WHEEL_NAMES.map((name) => vehicle.getObjectByName(name));
  const steeringWheel = vehicle.getObjectByName("SteeringWheel");

  return {
    object: vehicle,
    update({ steer = 0, speed = 0, dt = 0 }) {
      for (const pivot of steerPivots) if (pivot) pivot.rotation.y = steer * 0.38;
      for (const wheel of wheels) if (wheel) wheel.rotation.x += (speed / 0.42) * dt;
      if (steeringWheel) steeringWheel.rotation.z = -steer * 5.5;
    }
  };
}
