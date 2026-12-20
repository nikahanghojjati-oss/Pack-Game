export function createStadiumStage() {
  const host = document.getElementById("stadium-scene");
  if (!host) return { ready: Promise.resolve(false), resetPack(){}, openPack: async()=>{} };
  let api = null;
  const ready = Promise.all([
    import("https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"),
    import("https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/loaders/GLTFLoader.js"),
    import("https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/libs/meshopt_decoder.module.js")
  ]).then(([THREE, loaderModule, meshoptModule]) => {
    const { GLTFLoader } = loaderModule;
    const { MeshoptDecoder } = meshoptModule;
    const ROOT = "./visual-assets/v10_1/";
    const MODEL = ROOT + "chamber-men/assets/stadium_bowl_V1_1k.glb";
    const PANO = ROOT + "special-player/assets/stadium_soft_V1.jpg";
    const PACK_ART = ROOT + "special-player/assets/pack.webp";
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05090e);
    const camera = new THREE.PerspectiveCamera(43, 1, .1, 900);
    camera.position.set(0, 5.4, 18.5);
    camera.lookAt(0, 7.4, 52.5);
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:"high-performance" });
    } catch (error) {
      console.warn("WebGL is unavailable; the game will use its accessible fallback.", error);
      return false;
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.replaceChildren(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
    scene.add(new THREE.HemisphereLight(0xb9d6ff, 0x18200f, 1.15));
    const key = new THREE.DirectionalLight(0xffe3b0, 3);
    key.position.set(-28,42,16);
    key.castShadow = true;
    key.shadow.mapSize.set(1024,1024);
    scene.add(key,key.target);
    const fill = new THREE.DirectionalLight(0x8ab9ff,1.15);
    fill.position.set(28,22,62);
    scene.add(fill);
    const rim = new THREE.SpotLight(0xffd47b,95,95,Math.PI/5,.55,1.3);
    rim.position.set(0,36,42);
    rim.target.position.set(0,3,28);
    scene.add(rim,rim.target);
    const loader = new THREE.TextureLoader();
    const panoReady = new Promise(resolve => loader.load(PANO, texture => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.mapping = THREE.EquirectangularReflectionMapping;
      scene.background = texture;
      resolve(true);
    },undefined,()=>resolve(false)));
    const pack = new THREE.Group();
    pack.position.set(0,4.1,30.5);
    scene.add(pack);
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.5,3.55,.34),
      new THREE.MeshPhysicalMaterial({color:0x111a2c,metalness:.62,roughness:.28,clearcoat:.9,clearcoatRoughness:.2}));
    body.castShadow = true;
    pack.add(body);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(2.57,3.62,.12),
      new THREE.MeshStandardMaterial({color:0xd7ad54,metalness:.88,roughness:.25}));
    trim.position.z = -.19;
    pack.add(trim);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.42,3.46),
      new THREE.MeshBasicMaterial({color:0x182e4b}));
    face.position.z = .181;
    pack.add(face);
    loader.load(PACK_ART, texture => {
      texture.colorSpace = THREE.SRGBColorSpace;
      face.material.map = texture;
      face.material.color.set(0xffffff);
      face.material.needsUpdate = true;
    });
    const glow = new THREE.PointLight(0xffd36b,7,13);
    glow.position.set(0,5,26.5);
    scene.add(glow);
    let opening = null;
    let alive = true;
    const clock = new THREE.Clock();
    const pitchReady = new Promise(resolve => loader.load(ROOT + "chamber-men/assets/grass_color_V2_1k.webp", texture => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(20, 31);
      const pitch = new THREE.Mesh(new THREE.PlaneGeometry(68,105),
        new THREE.MeshStandardMaterial({map:texture,color:new THREE.Color(.78,.9,.78),roughness:.94}));
      pitch.rotation.x = -Math.PI/2;
      pitch.position.set(0,.015,52.5);
      pitch.receiveShadow = true;
      scene.add(pitch);
      const chalk = new THREE.LineBasicMaterial({color:0xe8eee5,transparent:true,opacity:.82});
      const addLine = (points,closed=false) => {
        const geometry = new THREE.BufferGeometry().setFromPoints(points.map(([x,z])=>new THREE.Vector3(x,.055,z)));
        const line = closed ? new THREE.LineLoop(geometry,chalk) : new THREE.Line(geometry,chalk);
        scene.add(line);
      };
      const rect = (x,z,w,d) => addLine([[-w/2,z-d/2],[w/2,z-d/2],[w/2,z+d/2],[-w/2,z+d/2]],true);
      rect(0,52.5,68,105);
      addLine([[-34,52.5],[34,52.5]]);
      const circle = (cx,cz,r) => addLine(Array.from({length:81},(_,i)=>[cx+Math.cos(i/80*Math.PI*2)*r,cz+Math.sin(i/80*Math.PI*2)*r]));
      circle(0,52.5,9.15);
      rect(0,8.25,40.32,16.5);
      rect(0,96.75,40.32,16.5);
      rect(0,2.75,18.32,5.5);
      rect(0,102.25,18.32,5.5);
      circle(0,11,9.15);
      circle(0,94,9.15);
      resolve(true);
    },undefined,()=>resolve(false)));
    const bowlReady = new Promise(resolve => {
      const gltf = new GLTFLoader();
      gltf.setMeshoptDecoder(MeshoptDecoder);
      gltf.load(MODEL, result => {
        const bowl = result.scene;
        bowl.name = "Original Chamber Men Stadium Bowl";
        bowl.rotation.y = Math.PI/2;
        bowl.position.z = 52.5;
        bowl.traverse(node => {
          if (!node.isMesh) return;
          node.receiveShadow = true;
          if (node.material) (Array.isArray(node.material)?node.material:[node.material]).forEach(m => {
            if ("roughness" in m) m.roughness = Math.max(.55,m.roughness||.6);
            if ("envMapIntensity" in m) m.envMapIntensity = .75;
          });
        });
        scene.add(bowl);
        resolve(true);
      },undefined,error => {
        console.warn("The original stadium model failed to load; keeping its Special Player panorama.",error);
        resolve(false);
      });
    });
    function resize() {
      const w = Math.max(1,host.clientWidth), h = Math.max(1,host.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,w<700?1.5:1.8));
      renderer.setSize(w,h,false);
      camera.aspect = w/h;
      camera.fov = w<700?49:43;
      camera.position.set(0,w<700?5:5.4,18.5);
      camera.lookAt(0,w<700?7.8:7.4,52.5);
      camera.updateProjectionMatrix();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    function frame() {
      if (!alive) return;
      requestAnimationFrame(frame);
      const t = clock.getElapsedTime();
      if (!opening) pack.rotation.y = Math.sin(t*.38)*.045;
      pack.position.y = 4.1 + Math.sin(t*.75)*.07;
      glow.intensity = 6.5 + Math.sin(t*1.6)*.8;
      if (opening) {
        const p = Math.min(1,(performance.now()-opening.started)/1050);
        const e = 1-Math.pow(1-p,3);
        pack.rotation.y = e*Math.PI*1.8;
        pack.rotation.x = Math.sin(p*Math.PI)*.16;
        pack.scale.setScalar(1-e*.94);
        pack.position.y = 4.1+Math.sin(p*Math.PI)*1.25;
        body.material.emissive.setHex(0xd89c36);
        body.material.emissiveIntensity = Math.sin(p*Math.PI)*1.2;
        if (p>=1) { pack.visible=false; opening.resolve(); opening=null; }
      }
      renderer.render(scene,camera);
    }
    frame();
    api = {
      resetPack() {
        opening=null; pack.visible=true; pack.rotation.set(0,0,0); pack.scale.setScalar(1);
        pack.position.set(0,4.1,30.5); body.material.emissive.setHex(0); body.material.emissiveIntensity=0;
      },
      openPack() {
        if (opening) return opening.promise;
        pack.visible=true;
        let resolve;
        const promise=new Promise(done=>{resolve=done;});
        opening={started:performance.now(),promise,resolve};
        return promise;
      },
      dispose() { alive=false; observer.disconnect(); renderer.dispose(); host.replaceChildren(); }
    };
    return Promise.all([panoReady,pitchReady,bowlReady]).then(([p,field,b])=>p&&field&&b);
  }).catch(error => {
    console.warn("The 3D stadium module could not initialize; the match remains playable.",error);
    return false;
  });
  return {
    ready,
    resetPack() { api?.resetPack(); },
    async openPack() { await ready; return api?.openPack?.(); },
    dispose() { api?.dispose?.(); }
  };
}
