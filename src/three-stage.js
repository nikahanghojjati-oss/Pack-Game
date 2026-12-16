const ASSET = "./visual-assets/v10_1/special-player/assets/";

export class StadiumStage {
  constructor(container) {
    this.container = container;
    this.T = window.THREE;
    this.ready = false;
    this.failed = false;
    this.frame = 0;
    this.lastStage = 0;
    this.anim = null;
    this.textures = {};
    this.clock = null;
  }

  loadTexture(url) {
    return new Promise((resolve, reject) => {
      new this.T.TextureLoader().load(url, resolve, undefined, reject);
    });
  }

  async init() {
    const T = this.T;
    if (!T || !this.container) { this.failed = true; return false; }
    try {
      this.clock = new T.Clock();
      this.renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.outputColorSpace = T.SRGBColorSpace;
      this.renderer.toneMapping = T.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = T.PCFSoftShadowMap;
      this.container.replaceChildren(this.renderer.domElement);

      this.scene = new T.Scene();
      this.scene.background = new T.Color(0x05080d);
      this.camera = new T.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 180);
      this.camera.position.set(0, 3.4, 11.8);
      this.camera.lookAt(0, 1.35, -1.8);

      // FIFA 17 Showdown lighting recipe: cool/warm hemisphere fill, strong directional stadium key,
      // local pack point-light, environment reflections and shadow mapping.
      this.scene.add(new T.HemisphereLight(0xcfe4ff, 0x2d5a22, 0.62));
      this.sun = new T.DirectionalLight(0xfff0d8, 2.5);
      this.sun.position.set(-22, 35, 25);
      this.sun.target.position.set(0, 0, -8);
      this.sun.castShadow = true;
      this.sun.shadow.mapSize.set(1024, 1024);
      Object.assign(this.sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 90 });
      this.sun.shadow.bias = -0.0004;
      this.sun.shadow.normalBias = 0.04;
      this.scene.add(this.sun, this.sun.target);
      this.packLight = new T.PointLight(0xffc457, 0, 12, 2);
      this.packLight.position.set(0, 1.8, 0.3);
      this.scene.add(this.packLight);

      const [stadium, grass, pack, gold, silver, bronze] = await Promise.all([
        this.loadTexture(ASSET + "stadium_soft_V1.jpg"),
        this.loadTexture(ASSET + "grass.jpg"),
        this.loadTexture(ASSET + "pack.webp"),
        this.loadTexture(ASSET + "card_gold.jpg"),
        this.loadTexture(ASSET + "card_silver.jpg"),
        this.loadTexture(ASSET + "card_bronze.jpg")
      ]);
      stadium.colorSpace = T.SRGBColorSpace;
      stadium.mapping = T.EquirectangularReflectionMapping;
      stadium.generateMipmaps = false;
      stadium.minFilter = T.LinearFilter;
      this.scene.background = stadium;
      const pmrem = new T.PMREMGenerator(this.renderer);
      const env = pmrem.fromEquirectangular(stadium);
      this.scene.environment = env.texture;
      this.scene.environmentIntensity = 0.9;
      pmrem.dispose();
      grass.colorSpace = T.SRGBColorSpace;
      grass.wrapS = grass.wrapT = T.RepeatWrapping;
      grass.repeat.set(28, 28);
      grass.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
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
        new T.PlaneGeometry(32, 20),
        new T.MeshStandardMaterial({ color: 0x163a28, roughness: 0.95 })
      );
      pitch.rotation.x = -Math.PI / 2;
      pitch.position.set(0, -0.045, -4.5);
      pitch.receiveShadow = true;
      this.scene.add(pitch);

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

      this.floorGlow = new T.Mesh(
        new T.CircleGeometry(1.6, 48),
        new T.MeshBasicMaterial({ color: 0xd8a83d, transparent: true, opacity: 0.18, depthWrite: false })
      );
      this.floorGlow.rotation.x = -Math.PI / 2;
      this.floorGlow.position.set(0, 0.015, -1.2);
      this.floorGlow.scale.set(1.3, 0.65, 1);
      this.scene.add(this.floorGlow);

      this.onResize = () => this.resize();
      window.addEventListener("resize", this.onResize);
      this.ready = true;
      this.animate();
      return true;
    } catch (error) {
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
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  setTier(tier) {
    if (!this.ready) return;
    const texture = this.textures[tier] || this.textures.Gold;
    this.cardFace.material.map = texture;
    this.cardFace.material.needsUpdate = true;
    const tint = tier === "Bronze" ? 0xff9b43 : tier === "Silver" ? 0xdce8f5 : 0xffd36a;
    this.packLight.color.setHex(tint);
  }

  prepareRound(tier) {
    if (!this.ready) return;
    this.setTier(tier);
    this.lastStage = 0;
    this.pack.visible = true;
    this.pack.position.set(0, 5.5, -1.6);
    this.pack.rotation.set(0, 0, 0);
    this.pack.scale.setScalar(1);
    this.card.visible = false;
    this.card.position.set(0, -3.8, -1.2);
    this.card.rotation.set(0, 0, 0);
    this.packLight.intensity = 0;
    this.anim = null;
  }

  openPack(tier) {
    if (!this.ready) return;
    this.prepareRound(tier);
    this.anim = { kind: "open", start: performance.now(), duration: 2500 };
  }

  revealStage(stage) {
    if (!this.ready || stage === this.lastStage) return;
    this.lastStage = stage;
    this.anim = { kind: "stage", start: performance.now(), duration: 1150, stage };
    this.packLight.intensity = 2.6 + stage * 0.18;
    this.floorGlow.material.opacity = 0.24 + stage * 0.025;
    this.camera.position.z = 11.8 - Math.min(stage, 6) * 0.16;
    this.camera.lookAt(0, 1.35, -1.8);
  }

  finishReveal() {
    if (!this.ready) return;
    this.anim = { kind: "finish", start: performance.now(), duration: 1200 };
    this.packLight.intensity = 4.2;
  }

  animate() {
    if (!this.ready) return;
    this.frame = requestAnimationFrame(() => this.animate());
    const now = performance.now();
    const dt = Math.min(0.05, this.clock.getDelta());
    if (this.anim) {
      const t = Math.min(1, (now - this.anim.start) / this.anim.duration);
      const ease = t * t * (3 - 2 * t);
      if (this.anim.kind === "open") {
        if (t < 0.42) {
          const p = t / 0.42;
          this.pack.position.y = 5.5 - 4.05 * (p * p * (3 - 2 * p));
          this.pack.rotation.z = Math.sin(p * Math.PI) * 0.12;
          this.packLight.intensity = 0.6 + p * 2.4;
        } else {
          const p = (t - 0.42) / 0.58;
          this.pack.scale.setScalar(1 - p * 0.92);
          this.pack.rotation.y = p * 0.7;
          this.packLight.intensity = 3.2 * (1 - p) + 0.25;
          this.card.visible = true;
          this.card.position.y = -3.8 + 5.2 * (p * p * (3 - 2 * p));
          this.card.rotation.y = -0.2 + p * 0.2;
          this.card.scale.setScalar(0.9 + 0.1 * p);
        }
        if (t >= 1) {
          this.pack.visible = false;
          this.card.position.y = 1.4;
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
    if (this.card.visible && !this.anim) {
      this.card.rotation.y = Math.sin(now * 0.00055) * 0.045;
      this.card.position.y = 1.4 + Math.sin(now * 0.0011) * 0.035;
    }
    this.floorGlow.material.opacity = 0.15 + Math.sin(now * 0.0015) * 0.035;
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.ready = false;
    cancelAnimationFrame(this.frame);
    window.removeEventListener("resize", this.onResize);
    if (this.renderer) this.renderer.dispose();
    if (this.container) this.container.replaceChildren();
  }
}
