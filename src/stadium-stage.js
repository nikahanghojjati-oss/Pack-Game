import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/libs/meshopt_decoder.module.js";

const ROOT = "./visual-assets/v10_1/";
const STADIUM_MODEL = ROOT + "chamber-men/assets/stadium_bowl_V1_1k.glb";
const STADIUM_PANORAMA = ROOT + "special-player/assets/stadium_soft_V1.jpg";
const PACK_ART = ROOT + "special-player/assets/pack.webp";

export function createStadiumStage() {
  const host = document.getElementById("stadium-scene");
  if (!host) return { ready: Promise.resolve(false), resetPack(){}, openPack: async()=>{} };
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05090e);
  const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 900);
  camera.position.set(0, 5.4, 18.5);
  camera.lookAt(0, 7.4, 52.5);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" }); }
  catch (error) { console.warn("WebGL is unavailable; using the accessible pack fallback.", error); return { ready: Promise.resolve(false), resetPack(){}, openPack: async()=>{} }; }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.replaceChildren(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%;";
  scene.add(new THREE.HemisphereLight(0xb9d6ff, 0x18200f, 1.15));
  const key = new THREE.DirectionalLight(0xffe3b0, 3.0);
  key.position.set(-28, 42, 16);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0x8ab9ff, 1.15);
  fill.position.set(28, 22, 62);
  scene.add(fill);
  const rim = new THREE.SpotLight(0xffd47b, 95, 95, Math.PI / 5, .55, 1.3);
  rim.position.set(0, 36, 42);
  rim.target.position.set(0, 3, 28);
  scene.add(rim, rim.target);

  const loader = new THREE.TextureLoader();
  const panoramaReady = new Promise(resolve => loader.load(STADIUM_PANORAMA, texture => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = texture;
    resolve(true);
  }, undefined, () => resolve(false)));

  const pack = new THREE.Group();
  pack.position.set(0, 4.1, 30.5);
  scene.add(pack);
  const packBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 3.55, .34),
    new THREE.MeshPhysicalMaterial({ color: 0x111a2c, metalness: .62, roughness: .28, clearcoat: .9, clearcoatRoughness: .2 })
  );
  packBody.castShadow = true;
  pack.add(packBody);
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(2.57, 3.62, .12),
    new THREE.MeshStandardMaterial({ color: 0xd7ad54, metalness: .88, roughness: .25 })
  );
  trim.position.z = -.19;
  pack.add(trim);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.42, 3.46), new THREE.MeshBasicMaterial({ color: 0x182e4b }));
  face.position.z = .181;
  pack.add(face);
  loader.load(PACK_ART, texture => {
    texture.colorSpace = THREE.SRGBColorSpace;
    face.material.map = texture;
    face.material.color.set(0xffffff);
    face.material.needsUpdate = true;
  });
  const frontGlow = new THREE.PointLight(0xffd36b, 7, 13);
  frontGlow.position.set(0, 5, 26.5);
  scene.add(frontGlow);

  let packOpening = null;
  let alive = true;
  const clock = new THREE.Clock();
  const bowlReady = new Promise(resolve => {
    const gltf = new GLTFLoader();
    gltf.setMeshoptDecoder(MeshoptDecoder);
    gltf.load(STADIUM_MODEL, result => {
      const bowl = result.scene;
      bowl.name = "Original Chamber Men 3D Stadium Bowl";
      bowl.rotation.y = Math.PI / 2;
      bowl.position.z = 52.5;
      bowl.traverse(node => {
        if (!node.isMesh) return;
        node.castShadow = false;
        node.receiveShadow = true;
        if (node.material) {
          const materials = Array.isArray(node.material) ? node.material : [node.material];
          materials.forEach(material => {
            if ("roughness" in material) material.roughness = Math.max(.55, material.roughness || .6);
            if ("envMapIntensity" in material) material.envMapIntensity = .75;
          });
        }
      });
      scene.add(bowl);
      resolve(true);
    }, undefined, error => {
      console.warn("Original 3D stadium model did not load; keeping the Special Player stadium panorama.", error);
      resolve(false);
    });
  });

  function resize() {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, width < 700 ? 1.5 : 1.8);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width < 700 ? 49 : 43;
    camera.position.set(0, width < 700 ? 5.0 : 5.4, width < 700 ? 18.5 : 18.5);
    camera.lookAt(0, width < 700 ? 7.8 : 7.4, 52.5);
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  function frame() {
    if (!alive) return;
    requestAnimationFrame(frame);
    const elapsed = clock.getElapsedTime();
    pack.rotation.y = packOpening ? pack.rotation.y : Math.sin(elapsed * .38) * .045;
    pack.position.y = 4.1 + Math.sin(elapsed * .75) * .07;
    frontGlow.intensity = 6.5 + Math.sin(elapsed * 1.6) * .8;
    if (packOpening) {
      const p = Math.min(1, (performance.now() - packOpening.started) / 1050);
      const eased = 1 - Math.pow(1 - p, 3);
      pack.rotation.y = eased * Math.PI * 1.8;
      pack.rotation.x = Math.sin(p * Math.PI) * .16;
      pack.scale.setScalar(1 - eased * .94);
      pack.position.y = 4.1 + Math.sin(p * Math.PI) * 1.25;
      packBody.material.emissive.setHex(0xd89c36);
      packBody.material.emissiveIntensity = Math.sin(p * Math.PI) * 1.2;
      if (p >= 1) { pack.visible = false; packOpening.resolve(); packOpening = null; }
    }
    renderer.render(scene, camera);
  }
  frame();

  return {
    ready: Promise.all([panoramaReady, bowlReady]).then(([panorama, bowl]) => panorama && bowl),
    resetPack() {
      packOpening = null;
      pack.visible = true;
      pack.rotation.set(0, 0, 0);
      pack.scale.setScalar(1);
      pack.position.set(0, 4.1, 30.5);
      packBody.material.emissive.setHex(0x000000);
      packBody.material.emissiveIntensity = 0;
    },
    openPack() {
      if (packOpening) return packOpening.promise;
      if (!pack.visible) pack.visible = true;
      let resolve;
      const promise = new Promise(done => { resolve = done; });
      packOpening = { started: performance.now(), promise, resolve };
      return promise;
    },
    dispose() {
      alive = false;
      observer.disconnect();
      renderer.dispose();
      host.replaceChildren();
    }
  };
}
