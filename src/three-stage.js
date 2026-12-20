import * as THREE from "three";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/libs/meshopt_decoder.module.js";

const ASSET = "./visual-assets/v10_1/special-player/assets/";
const STADIUM_MODEL = "./visual-assets/v10_1/chamber-men/assets/stadium_bowl_V1_1k.glb";

export class StadiumStage {
  constructor(container) {
    this.container = container;
    this.T = THREE;
    this.ready = false;
    this.failed = false;
    this.frame = 0;
    this.lastFrame = 0;
    this.frameInterval = 42;
    this.softwareRenderer = false;
    this.lastStage = 0;
    this.anim = null;
    this.textures = {};
  }

  loadTexture(url) {
    return new Promise((resolve, reject) => {
      new this.T.TextureLoader().load(url, resolve, undefined, reject);
    });
  }

  async loadStadiumModel() {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(STADIUM_MODEL);
    return gltf.scene;
  }

  async init() {
    const T = this.T;
    if (!T || !this.container) {
      this.failed = true;
      if (this.container) this.container.dataset.sceneError = "THREE global or scene container unavailable";
      return false;
    }
    try {
      this.renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
      const gl = this.renderer.getContext();
      const debugRenderer = gl.getExtension("WEBGL_debug_renderer_info");
      const rendererName = String(gl.getParameter(debugRenderer?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER) || "");
      const headlessChromium = /HeadlessChrome/i.test(navigator.userAgent);
      this.softwareRenderer = headlessChromium || /swiftshader|llvmpipe|software/i.test(rendererName);
      this.container.dataset.webglRenderer = rendererName;
      this.container.dataset.softwareRenderer = String(this.softwareRenderer);
      if (this.softwareRenderer) {
        // CPU-rendered WebGL can monopolize the main thread during a live match.
        // Keep gameplay interactive with the accessible fallback; hardware GPUs retain full 3D.
        this.container.dataset.rendererMode = "software-fallback";
        this.container.dataset.sceneError = "Software WebGL detected; using the responsive accessible presentation.";
        this.renderer.dispose();
        this.renderer = null;
        this.failed = true;
        this.container.replaceChildren();
        return false;
      }
      this.container.dataset.rendererMode = "hardware-accelerated-3d";
      this.frameInterval = 42;
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.outputColorSpace = T.SRGBColorSpace;
      this.renderer.toneMapping = T.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;
      this.renderer.shadowMap.enabled = !this.softwareRenderer;
      // Cache static stadium shadows; refresh once when a reveal animation starts.
      // Rebuilding shadow maps continuously can stall software-rendered browsers.
      this.renderer.shadowMap.autoUpdate = false;
      this.renderer.shadowMap.type = T.PCFShadowMap;
      this.renderer.shadowMap.needsUpdate = true;
      this.container.replaceChildren(this.renderer.domElement);

      this.scene = new T.Scene();
      this.scene.background = new T.Color(0x05080d);
      this.camera = new T.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 180);
      this.camera.position.set(0, 4.0, 11.8);
      this.camera.lookAt(0, 1.95, -1.8);

      // FIFA 17 Showdown lighting recipe: cool/warm hemisphere fill, strong directional stadium key,
      // local pack point-light, environment reflections and shadow mapping.
      this.scene.add(new T.HemisphereLight(0xcfe4ff, 0x2d5a22, 0.62));
      this.sun = new T.DirectionalLight(0xfff0d8, 2.5);
      this.sun.position.set(-22, 35, 25);
      this.sun.target.position.set(0, 0, -8);
      this.sun.castShadow = !this.softwareRenderer;
      const shadowResolution = this.softwareRenderer ? 512 : 1024;
      this.sun.shadow.mapSize.set(shadowResolution, shadowResolution);
      Object.assign(this.sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 90 });
      this.sun.shadow.bias = -0.0004;
      this.sun.shadow.normalBias = 0.04;
      this.scene.add(this.sun, this.sun.target);
      this.packLight = new T.PointLight(0xffc457, 0, 12, 2);
      this.packLight.position.set(0, 1.8, 0.3);
      this.scene.add(this.packLight);

      const [stadium, grass, pack, gold, silver, bronze, stadiumBowl] = await Promise.all([
        this.loadTexture(ASSET + "stadium_soft_V1.jpg"),
        this.loadTexture(ASSET + "grass.jpg"),
        this.loadTexture(ASSET + "pack.webp"),
        this.loadTexture(ASSET + "card_gold.jpg"),
        this.loadTexture(ASSET + "card_silver.jpg"),
        this.loadTexture(ASSET + "card_bronze.jpg"),
        this.loadStadiumModel()
      ]);
      stadium.colorSpace = T.SRGBColorSpace;
      stadium.mapping = T.EquirectangularReflectionMapping;
      stadium.generateMipmaps = true;
      stadium.minFilter = T.LinearMipmapLinearFilter;
      stadium.magFilter = T.LinearFilter;
      stadium.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      // Keep the soft panorama out of the visible background. It is used only for reflections;
      // the detailed stadium-bowl model supplies the actual in-scene architecture.
      this.scene.background = new T.Color(0x07111c);
      const pmrem = new T.PMREMGenerator(this.renderer);
      const env = pmrem.fromEquirectangular(stadium);
      this.scene.environment = env.texture;
      this.scene.environmentIntensity = 0.72;
      pmrem.dispose();

      stadiumBowl.scale.setScalar(0.1);
      stadiumBowl.position.set(0, -0.05, -13.5);
      stadiumBowl.traverse(object => {
        if (!object.isMesh) return;
        object.castShadow = false;
        // The stadium bowl is architectural fill; keep shadows on the pitch and player props.
        // Avoid rendering a second shadow receiver pass over the full high-poly bowl.
        object.receiveShadow = false;
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(material => {
          if ("envMapIntensity" in material) material.envMapIntensity = 0.72;
          material.needsUpdate = true;
        });
      });
      this.scene.add(stadiumBowl);
      this.stadiumBowl = stadiumBowl;
      if (this.container) this.container.dataset.stadiumModelReady = "true";
      grass.colorSpace = T.SRGBColorSpace;
      grass.wrapS = grass.wrapT = T.RepeatWrapping;
      grass.repeat.set(28, 28);
      grass.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      this.textures = { pack, Gold: gold, Silver: silver, Bronze: bronze };

      const ground = new T.Mesh(
        new T.PlaneGeometry(110, 110),
        new T.MeshStandardMaterial({ map: grass, roughness: 0.94, metalness: 0 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -0.06;
      ground.receiveShadow = true;
      this.scene.add(ground);

      const pitch = new T.Mesh(
        new T.PlaneGeometry(12, 7.5),
        new T.MeshStandardMaterial({ color: 0x163a28, roughness: 0.95 })
      );
      pitch.rotation.x = -Math.PI / 2;
      pitch.position.set(0, -0.045, -13.5);
      pitch.receiveShadow = true;
      this.scene.add(pitch);

      const pitchMarkMaterial = new T.MeshBasicMaterial({ color: 0xd9e8d8, transparent: true, opacity: 0.58 });
      const addPitchMark = (x, z, width, depth) => {
        const mark = new T.Mesh(new T.BoxGeometry(width, 0.012, depth), pitchMarkMaterial);
        mark.position.set(x, -0.032, z);
        this.scene.add(mark);
      };
      // Simple pitch markings use low-cost meshes rather than line primitives, for the lean Chromebook renderer.
      addPitchMark(0, -17.2, 11.8, 0.035);
      addPitchMark(0, -9.8, 11.8, 0.035);
      addPitchMark(-6, -13.5, 0.035, 7.3);
      addPitchMark(6, -13.5, 0.035, 7.3);
      addPitchMark(0, -13.5, 0.035, 7.3);
      addPitchMark(0, -12.1, 6.4, 0.035);
      addPitchMark(-3.2, -11.5, 0.035, 1.2);
      addPitchMark(3.2, -11.5, 0.035, 1.2);
      addPitchMark(0, -14.9, 6.4, 0.035);
      addPitchMark(-3.2, -15.5, 0.035, 1.2);
      addPitchMark(3.2, -15.5, 0.035, 1.2);

      const goldMat = new T.MeshStandardMaterial({ color: 0xd4a744, metalness: 0.92, roughness: 0.24, envMapIntensity: 1.1 });
      const blackMat = new T.MeshStandardMaterial({ color: 0x111318, metalness: 0.72, roughness: 0.3 });
      this.pack = new T.Group();
      const packBody = new T.Mesh(new T.BoxGeometry(1.72, 2.42, 0.34), blackMat);
      packBody.castShadow = true;
      this.pack.add(packBody);
      const packFace = new T.Mesh(new T.PlaneGeometry(1.62, 2.32), new T.MeshStandardMaterial({
        map: pack, metalness: 0.58, roughness: 0.28, envMapIntensity: 1.2
      }));
      packFace.position.z = 0.18;
      this.pack.add(packFace);
      const packBack = new T.Mesh(new T.PlaneGeometry(1.62, 2.32), new T.MeshStandardMaterial({
        map: pack, metalness: 0.52, roughness: 0.3, envMapIntensity: 1
      }));
      packBack.position.z = -0.18;
      packBack.rotation.y = Math.PI;
      this.pack.add(packBack);
      const packFrame = new T.Mesh(new T.BoxGeometry(1.82, 2.52, 0.08), goldMat);
      packFrame.position.z = -0.2;
      this.pack.add(packFrame);
      this.pack.position.set(0, 1.45, -1.6);
      this.scene.add(this.pack);

      this.card = new T.Group();
      const cardBody = new T.Mesh(new T.BoxGeometry(2.08, 2.92, 0.12), blackMat);
      cardBody.castShadow = true;
      this.card.add(cardBody);
      this.cardFace = new T.Mesh(new T.PlaneGeometry(2.02, 2.86), new T.MeshStandardMaterial({
        map: gold, metalness: 0.32, roughness: 0.35, envMapIntensity: 1.15
      }));
      this.cardFace.position.z = 0.066;
      this.card.add(this.cardFace);
      const cardBack = new T.Mesh(new T.PlaneGeometry(2.02, 2.86), new T.MeshStandardMaterial({
        color: 0x15171d, metalness: 0.65, roughness: 0.3
      }));
      cardBack.position.z = -0.066;
      cardBack.rotation.y = Math.PI;
      this.card.add(cardBack);
      const rim = new T.Mesh(new T.BoxGeometry(2.14, 2.98, 0.045), goldMat);
      rim.position.z = -0.09;
      this.card.add(rim);
      this.card.position.set(0, -3.8, -1.2);
      this.card.scale.setScalar(0.9);
      this.card.visible = false;
      this.scene.add(this.card);

      const particleCount = 150;
      const particlePositions = new Float32Array(particleCount * 3);
      this.particleVelocities = [];
      for (let i = 0; i < particleCount; i++) {
        particlePositions[i * 3] = 0;
        particlePositions[i * 3 + 1] = 1.45;
        particlePositions[i * 3 + 2] = -1.6;
        const angle = i * 2.399963229728653;
        const elevation = ((i % 17) / 16) * 1.4 - 0.7;
        const speed = 0.85 + (i % 9) * 0.14;
        this.particleVelocities.push([Math.cos(angle) * speed, 0.35 + elevation * 1.15, Math.sin(angle) * speed]);
      }
      const particleGeometry = new T.BufferGeometry();
      particleGeometry.setAttribute("position", new T.BufferAttribute(particlePositions, 3));
      const particleMaterial = new T.PointsMaterial({
        color: 0xffd36a, size: 0.085, transparent: true, opacity: 0,
        blending: T.AdditiveBlending, depthWrite: false, sizeAttenuation: true
      });
      this.burstParticles = new T.Points(particleGeometry, particleMaterial);
      this.burstParticles.visible = false;
      this.scene.add(this.burstParticles);
      this.burstStarted = false;

      this.floorGlow = new T.Mesh(
        new T.CircleGeometry(1.6, 48),
        new T.MeshBasicMaterial({ color: 0xd8a83d, transparent: true, opacity: 0.18, depthWrite: false })
      );
      this.floorGlow.rotation.x = -Math.PI / 2;
      this.floorGlow.position.set(0, 0.015, -1.2);
      this.floorGlow.scale.set(1.3, 0.65, 1);
      this.scene.add(this.floorGlow);

      this.pointer = { x: 0, y: 0 };
      this.onPointerMove = event => {
        this.pointer.x = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        this.pointer.y = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      };
      this.onResize = () => this.resize();
      window.addEventListener("resize", this.onResize);
      window.addEventListener("pointermove", this.onPointerMove, { passive: true });
      this.renderer.shadowMap.needsUpdate = true;
      this.ready = true;
      this.animate();
      return true;
    } catch (error) {
      if (this.container) this.container.dataset.sceneError = String(error?.stack || error);
      console.warn("3D stadium unavailable; using the accessible game layout.", error);
      this.failed = true;
      if (this.renderer) this.renderer.dispose();
      this.container.replaceChildren();
      return false;
    }
  }

  resize() {
    if (!this.ready) return;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.softwareRenderer ? 1 : 1.5));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  setTier(tier) {
    if (!this.ready) return;
    const texture = this.textures[tier] || this.textures.Gold;
    this.cardFace.material.map = texture;
    this.cardFace.material.needsUpdate = true;
    if (this.container) this.container.dataset.cardCanvasActive = "false";
    const tint = tier === "Bronze" ? 0xff9b43 : tier === "Silver" ? 0xdce8f5 : 0xffd36a;
    this.packLight.color.setHex(tint);
    if (this.burstParticles) this.burstParticles.material.color.setHex(tint);
  }

  setCardData(item, templateUrl, clueStages) {
    if (!this.ready || !item) return;
    const T = this.T;
    this.cardData = { item, clueStages: clueStages || [], stage: 0, final: false };
    this.templateImage = new Image();
    if (this.container) {
      this.container.dataset.cardTemplate = templateUrl;
      this.container.dataset.cardTextureReady = "false";
    }
    this.templateImage.onload = () => {
      if (this.container) this.container.dataset.cardTextureReady = "true";
      this.renderCardFace(this.cardData?.stage || 0, Boolean(this.cardData?.final));
    };
    this.templateImage.src = templateUrl;
    const nationSlug = String(item.nation || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    this.flagImage = new Image();
    this.flagImage.onload = () => this.renderCardFace(this.cardData?.stage || 0, Boolean(this.cardData?.final));
    this.flagImage.src = "./visual-assets/fifa17-identity/nations/" + nationSlug + ".png";
    const clubId = String(item.sourceClubId || "");
    this.clubImage = new Image();
    this.clubImage.onload = () => this.renderCardFace(this.cardData?.stage || 0, Boolean(this.cardData?.final));
    this.clubImage.onerror = () => {};
    this.clubImage.src = clubId === "112658"
      ? "./visual-assets/fifa17-identity/icons/icon-legend.png"
      : clubId ? "./visual-assets/fifa17-identity/clubs/" + encodeURIComponent(clubId) + ".png" : "";
    this.cardCanvas = document.createElement("canvas");
    this.cardCanvas.width = 1200;
    this.cardCanvas.height = 1680;
    this.cardContext = this.cardCanvas.getContext("2d");
    if (this.cardCanvasTexture) this.cardCanvasTexture.dispose();
    this.cardCanvasTexture = new T.CanvasTexture(this.cardCanvas);
    this.cardCanvasTexture.colorSpace = T.SRGBColorSpace;
    this.cardCanvasTexture.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
    this.cardFace.material.map = this.cardCanvasTexture;
    this.cardFace.material.needsUpdate = true;
    if (this.container) this.container.dataset.cardCanvasActive = "true";
    this.renderCardFace(0, false);
  }

  renderCardFace(stage, finalReveal) {
    if (!this.ready || !this.cardData || !this.cardContext) return;
    const ctx = this.cardContext, item = this.cardData.item, T = this.T;
    const width = 1200, height = 1680;
    ctx.clearRect(0, 0, width, height);
    if (this.templateImage?.complete && this.templateImage.naturalWidth) {
      ctx.drawImage(this.templateImage, 0, 0, width, height);
    } else {
      ctx.fillStyle = "#171c25";
      ctx.fillRect(0, 0, width, height);
    }

    const keeper = Boolean(item.goalkeeperStats);
    const sourceStats = item.goalkeeperStats || item.faceStats || {};
    const alias = keeper ? { PAC: "DIV", SHO: "HAN", PAS: "KIC", DRI: "REF", DEF: "SPD", PHY: "POS" } : {};
    const order = keeper ? ["DIV", "HAN", "KIC", "REF", "SPD", "POS"] : ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"];
    const visible = new Set();
    this.cardData.clueStages.slice(0, stage).forEach(clue => clue.fields.forEach(key => {
      if (["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"].includes(key)) visible.add(alias[key] || key);
    }));
    if (finalReveal) order.forEach(key => visible.add(key));

    // Match the approved populated-card layout at 2× the 600×840 source artwork.
    // This keeps the OVR stack, identity rail, placeholder medallion, name band
    // and inset stat tray in the same positions as the Stage 2 card previews.
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#f6f2e8";
    ctx.font = "900 136px Arial, sans-serif";
    if (stage >= 1 || finalReveal) ctx.fillText(String(item.overall ?? "—"), 140, 224);
    ctx.font = "800 50px Arial, sans-serif";
    if (stage >= 1 || finalReveal) ctx.fillText(String(item.position || ""), 164, 368);

    if ((stage >= 2 || finalReveal) && this.flagImage?.complete && this.flagImage.naturalWidth) {
      ctx.drawImage(this.flagImage, 206, 478, 124, 92);
    }
    if ((stage >= 5 || finalReveal) && this.clubImage?.complete && this.clubImage.naturalWidth) {
      ctx.save();
      ctx.fillStyle = "#f4f2e9";
      ctx.fillRect(200, 604, 136, 136);
      ctx.drawImage(this.clubImage, 206, 610, 124, 124);
      ctx.restore();
    }

    // Premium neutral medallion and bust, matching the approved player-free preview.
    ctx.save();
    ctx.fillStyle = "rgba(5,20,42,.212)";
    ctx.strokeStyle = "rgba(255,255,255,.306)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(600, 630, 246, 346, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(255,255,255,.188)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(600, 630, 220, 320, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,.086)";
    ctx.beginPath();
    ctx.ellipse(600, 526, 178, 178, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(235,242,250,.855)";
    ctx.strokeStyle = "rgba(255,255,255,.863)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(600, 498, 88, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(225,234,246,.804)";
    ctx.strokeStyle = "rgba(255,255,255,.745)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(576, 584);
    ctx.lineTo(624, 584);
    ctx.quadraticCurveTo(756, 584, 756, 716);
    ctx.lineTo(756, 794);
    ctx.quadraticCurveTo(756, 926, 624, 926);
    ctx.lineTo(576, 926);
    ctx.quadraticCurveTo(444, 926, 444, 794);
    ctx.lineTo(444, 716);
    ctx.quadraticCurveTo(444, 584, 576, 584);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(20,38,66,.745)";
    ctx.beginPath();
    ctx.moveTo(520, 840);
    ctx.lineTo(600, 904);
    ctx.lineTo(680, 840);
    ctx.lineTo(710, 956);
    ctx.lineTo(490, 956);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(238,242,248,.882)";
    ctx.beginPath();
    ctx.moveTo(552, 840);
    ctx.lineTo(600, 880);
    ctx.lineTo(648, 840);
    ctx.lineTo(630, 928);
    ctx.lineTo(570, 928);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,.431)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(600, 916);
    ctx.lineTo(600, 956);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(600, 500, 144, 144, 0, 205 * Math.PI / 180, 335 * Math.PI / 180);
    ctx.stroke();
    ctx.restore();

    if (finalReveal) {
      const name = String(item.playerName || "");
      const band = ctx.getImageData(600, 1096, 1, 1).data;
      const luma = 0.2126 * band[0] + 0.7152 * band[1] + 0.0722 * band[2];
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 60px Arial, sans-serif";
      const measured = ctx.measureText(name).width;
      if (measured > 840) ctx.font = `900 ${Math.max(28, 60 * 840 / measured)}px Arial, sans-serif`;
      ctx.fillStyle = luma >= 145 ? "rgba(17,31,54,.98)" : "rgba(255,250,235,.98)";
      ctx.strokeStyle = luma >= 145 ? "rgba(255,248,226,.82)" : "rgba(8,18,35,.86)";
      ctx.lineWidth = 4;
      ctx.strokeText(name, 600, 1096, 840);
      ctx.fillText(name, 600, 1096, 840);
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
    }

    // Stage 2's approved inset tapered tray, scaled to the 1200×1680 canvas.
    ctx.beginPath();
    ctx.moveTo(240, 1220);
    ctx.lineTo(960, 1220);
    ctx.lineTo(960, 1420);
    ctx.lineTo(600, 1530);
    ctx.lineTo(240, 1420);
    ctx.closePath();
    ctx.fillStyle = "rgba(4,17,34,.557)";
    ctx.strokeStyle = "rgba(255,255,255,.439)";
    ctx.lineWidth = 4;
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(255,255,255,.29)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(600, 1240);
    ctx.lineTo(600, 1410);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.176)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(270, 1298);
    ctx.lineTo(930, 1298);
    ctx.moveTo(270, 1358);
    ctx.lineTo(930, 1358);
    ctx.stroke();

    ctx.textBaseline = "top";
    order.forEach((key, index) => {
      const col = index < 3 ? 0 : 1;
      const row = index % 3;
      const x = col === 0 ? 248 : 632;
      const y = 1248 + row * 60;
      const value = sourceStats[key] ?? sourceStats[key.toLowerCase()] ?? "—";
      const shown = visible.has(key);
      ctx.textAlign = "left";
      ctx.font = "800 32px Arial, sans-serif";
      ctx.fillStyle = "rgba(224,235,248,.933)";
      ctx.fillText(key, x, y);
      ctx.font = "900 38px Arial, sans-serif";
      ctx.fillStyle = shown ? "rgba(255,255,255,.98)" : "rgba(226,232,240,.58)";
      ctx.fillText(shown ? String(value) : "??", x + 130, y - 2);
    });
    this.cardData.stage = stage;
    this.cardData.final = Boolean(finalReveal);
    if (this.container) {
      this.container.dataset.cardStage = String(stage);
      this.container.dataset.cardFinal = String(Boolean(finalReveal));
    }
    if (this.cardCanvasTexture) this.cardCanvasTexture.needsUpdate = true;
  }

  prepareRound(tier) {
    if (!this.ready) return;
    this.setTier(tier);
    this.lastStage = 0;
    this.pack.visible = true;
    this.pack.position.set(0, 3.4, -1.6);
    this.pack.rotation.set(0, 0, 0);
    this.pack.scale.setScalar(1);
    this.card.visible = false;
    this.card.position.set(0, -3.8, -1.2);
    this.card.rotation.set(0, 0, 0);
    this.packLight.intensity = 0;
    this.burstStarted = false;
    if (this.burstParticles) {
      this.burstParticles.visible = false;
      this.burstParticles.material.opacity = 0;
      const positions = this.burstParticles.geometry.attributes.position.array;
      for (let i = 0; i < positions.length / 3; i++) {
        positions[i * 3] = 0; positions[i * 3 + 1] = 1.45; positions[i * 3 + 2] = -1.6;
      }
      this.burstParticles.geometry.attributes.position.needsUpdate = true;
    }
    this.anim = null;
    if (this.renderer?.shadowMap) this.renderer.shadowMap.needsUpdate = true;
  }

  openPack(tier) {
    if (!this.ready) return;
    // prepareRound() and setCardData() already ran before the user opens the pack.
    // Do not reset the tier or round here: that would replace the dynamic campaign-card
    // CanvasTexture with the static tier texture immediately before the reveal.
    this.renderer.shadowMap.needsUpdate = true;
    this.anim = { kind: "open", start: performance.now(), duration: 2500 };
    if (this.softwareRenderer) this.animate();
  }

  revealStage(stage) {
    if (!this.ready || stage === this.lastStage) return;
    this.lastStage = stage;
    this.renderCardFace(stage, false);
    this.renderer.shadowMap.needsUpdate = true;
    this.anim = { kind: "stage", start: performance.now(), duration: 1150, stage };
    if (this.softwareRenderer) this.animate();
    this.packLight.intensity = 2.6 + stage * 0.18;
    this.floorGlow.material.opacity = 0.24 + stage * 0.025;
    this.camera.position.z = 11.8 - Math.min(stage, 6) * 0.16;
    this.camera.lookAt(0, 1.95, -1.8);
  }

  finishReveal() {
    if (!this.ready) return;
    this.renderCardFace(6, true);
    this.renderer.shadowMap.needsUpdate = true;
    this.anim = { kind: "finish", start: performance.now(), duration: 1200 };
    if (this.softwareRenderer) this.animate();
    this.packLight.intensity = 4.2;
  }

  animate() {
    if (!this.ready) return;
    // Software WebGL is expensive on CI and some low-power devices. Render a
    // still frame while idle; wake the render loop only for reveal animations.
    if (this.softwareRenderer && this.frame) return;
    this.frame = 0;
    const now = performance.now();
    if (now - this.lastFrame < this.frameInterval) {
      // Keep the RAF chain alive when a callback arrives before the frame budget.
      // Returning without scheduling another frame permanently freezes the scene.
      this.frame = requestAnimationFrame(() => { this.frame = 0; this.animate(); });
      return;
    }
    this.lastFrame = now;
    if (this.anim) {
      const t = Math.min(1, (now - this.anim.start) / this.anim.duration);
      const ease = t * t * (3 - 2 * t);
      if (this.anim.kind === "open") {
        if (t < 0.42) {
          const p = t / 0.42;
          this.pack.position.y = 3.4 - 1.95 * (p * p * (3 - 2 * p));
          this.pack.rotation.z = Math.sin(p * Math.PI) * 0.12;
          this.packLight.intensity = 0.6 + p * 2.4;
        } else {
          const p = (t - 0.42) / 0.58;
          if (!this.burstStarted) {
            this.burstStarted = true;
            this.burstParticles.visible = true;
          }
          const burstProgress = Math.min(1, p * 1.7);
          const positions = this.burstParticles.geometry.attributes.position.array;
          for (let i = 0; i < this.particleVelocities.length; i++) {
            const velocity = this.particleVelocities[i], offset = i * 3;
            positions[offset] = velocity[0] * burstProgress * 1.65;
            positions[offset + 1] = 1.45 + velocity[1] * burstProgress * 1.65;
            positions[offset + 2] = -1.6 + velocity[2] * burstProgress * 1.65;
          }
          this.burstParticles.geometry.attributes.position.needsUpdate = true;
          this.burstParticles.material.opacity = Math.max(0, 0.92 * (1 - burstProgress));
          this.pack.scale.setScalar(1 - p * 0.92);
          this.pack.rotation.y = p * 0.7;
          this.packLight.intensity = 3.2 * (1 - p) + 0.25;
          this.card.visible = true;
          this.card.position.y = -3.8 + 6.3 * (p * p * (3 - 2 * p));
          this.card.rotation.y = -0.2 + p * 0.2;
          this.card.scale.setScalar(0.9 + 0.1 * p);
        }
        if (t >= 1) {
          this.pack.visible = false;
          this.burstParticles.visible = false;
          this.card.position.y = 2.5;
          this.card.rotation.y = 0;
          this.card.scale.setScalar(1);
          this.anim = null;
        }
      } else if (this.anim.kind === "stage") {
        const pulse = Math.sin(t * Math.PI);
        this.card.rotation.y = Math.sin(t * Math.PI * 2) * (0.12 + this.anim.stage * 0.008);
        this.card.rotation.x = Math.sin(t * Math.PI) * 0.055;
        this.card.scale.setScalar(1 + pulse * 0.035);
        this.packLight.intensity = 1.2 + pulse * (2.2 + this.anim.stage * 0.18);
        if (t >= 1) {
          this.card.rotation.set(0, 0, 0);
          this.card.scale.setScalar(1);
          this.anim = null;
        }
      } else if (this.anim.kind === "finish") {
        this.card.rotation.y = Math.sin(t * Math.PI) * 0.24;
        this.card.scale.setScalar(1 + ease * 0.025);
        this.packLight.intensity = 4.2 - ease * 1.1;
        if (t >= 1) {
          this.card.rotation.set(0, 0, 0);
          this.anim = null;
        }
      }
    }
    if (this.card.visible && !this.anim && !this.softwareRenderer) {
      this.card.rotation.y = Math.sin(now * 0.00055) * 0.045 + (this.pointer?.x || 0) * 0.11;
      this.card.rotation.x = (this.pointer?.y || 0) * 0.055;
      this.card.position.y = 2.5 + Math.sin(now * 0.0011) * 0.035;
    }
    if (!this.softwareRenderer || this.anim) {
      this.floorGlow.material.opacity = 0.15 + Math.sin(now * 0.0015) * 0.035;
    }
    this.renderer.render(this.scene, this.camera);
    if (!this.softwareRenderer || this.anim) {
      this.frame = requestAnimationFrame(() => { this.frame = 0; this.animate(); });
    } else {
      this.frame = 0;
    }
  }

  dispose() {
    this.ready = false;
    cancelAnimationFrame(this.frame);
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("pointermove", this.onPointerMove);
    if (this.renderer) this.renderer.dispose();
    if (this.container) this.container.replaceChildren();
  }
}
