/* Special Player Pack stage port.
   Source of truth: fifa17-career-showdown2/visual-assets/v10_1/special-player/index.html.
   This deliberately uses that presentation's panoramic stadium + side-stand plates + pitch + LED boards.
   It does NOT use Chamber Men's penalty-game stadium GLB. */
export function createSpecialPlayerStage() {
  const host = document.getElementById("stadium-scene");
  if (!host) return { ready:Promise.resolve(false), resetPack(){}, openPack:async()=>{} };
  const asset = name => new URL("../visual-assets/special-player/"+name, import.meta.url).href;
  host.style.background = `#15202b url("${asset("stadium_soft_V1.jpg")}") center 42% / cover no-repeat`;
  let api=null, alive=true;
  const ready = import("https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js").then(async T=>{
    let renderer;
    try { renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"}); }
    catch(error){ console.warn("Special Player 3D needs WebGL; retaining the original stadium artwork.",error); return false; }
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=.95;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    host.replaceChildren(renderer.domElement);
    renderer.domElement.style.cssText="display:block;width:100%;height:100%";
    renderer.domElement.setAttribute("aria-hidden","true");

    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(40,1,.1,900);
    camera.position.set(0,1.05,6.6);
    camera.lookAt(0,2.15,-1.2);
    scene.add(new T.HemisphereLight(0xcfe4ff,0x2d5a22,.8));
    const sun=new T.DirectionalLight(0xfff0d8,2.1);
    sun.position.set(-36,79,49); sun.target.position.set(0,0,-10); sun.castShadow=true;
    sun.shadow.mapSize.set(1024,1024); sun.shadow.camera.left=-14; sun.shadow.camera.right=14;
    sun.shadow.camera.top=14; sun.shadow.camera.bottom=-14; sun.shadow.camera.near=10; sun.shadow.camera.far=320;
    scene.add(sun,sun.target);
    const fill=new T.DirectionalLight(0xffd68a,.65); fill.position.set(18,12,8); scene.add(fill);

    const loader=new T.TextureLoader();
    const load=(name)=>new Promise((resolve,reject)=>loader.load(asset(name),t=>{
      t.colorSpace=T.SRGBColorSpace; resolve(t);
    },undefined,reject));
    const [pano,left,right,plate,grass,board,packArt]=await Promise.all([
      load("stadium_soft_V1.jpg"),load("stand_left_soft_V1.jpg"),load("stand_right_soft_V1.jpg"),
      load("stand_soft_V1.jpg"),load("grass.jpg"),load("board.jpg"),load("pack.webp")
    ]);
    for(const t of [pano,left,right,plate]){t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;}
    const panoMat=new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,depthTest:false,fog:false,
      uniforms:{tex:{value:pano},plate:{value:plate},plateL:{value:left},plateR:{value:right},yaw:{value:0}},
      vertexShader:"varying vec3 vD; void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:`uniform sampler2D tex,plate,plateL,plateR; uniform float yaw; varying vec3 vD;
      vec3 plateMix(vec3 c,vec3 d,sampler2D pl,float a){
        vec3 q=vec3(d.x*cos(a)+d.z*sin(a),d.y,-d.x*sin(a)+d.z*cos(a));
        if(q.z>-.2)return c; vec2 g=q.xy/(-q.z);
        vec2 pu=vec2(.5+g.x/1.453,(g.y+.098)/.8177);
        float m=smoothstep(0.,.09,pu.x)*smoothstep(1.,.91,pu.x)*smoothstep(0.,.04,pu.y)*smoothstep(1.,.8,pu.y);
        return m>0.?mix(c,pow(texture2D(pl,clamp(pu,0.,1.)).rgb,vec3(2.2)),m):c;
      }
      void main(){
        vec3 d=normalize(vD); float lon=atan(d.x,-d.z)+yaw;
        vec2 uv=vec2(fract(lon/6.2831853+.5),asin(clamp(d.y,-1.,1.))/3.1415926+.5);
        vec3 c=pow(texture2D(tex,uv).rgb,vec3(2.2));
        c=plateMix(c,d,plateL,yaw-1.012); c=plateMix(c,d,plateR,yaw+1.012); c=plateMix(c,d,plate,yaw);
        vec3 sunDir=normalize(vec3(-.62,.42,-.66)); float sunGlow=max(dot(d,sunDir),0.);
        c*=vec3(1.07,.985,.87); c+=vec3(1.,.72,.38)*(pow(sunGlow,10.)*.55+pow(sunGlow,60.)*1.4)*c.g*1.6+vec3(1.,.8,.5)*pow(sunGlow,200.)*.6;
        gl_FragColor=vec4(c,1.);
      }`
    });
    const panoSphere=new T.Mesh(new T.SphereGeometry(400,64,32),panoMat);
    panoSphere.renderOrder=-1; panoSphere.frustumCulled=false; scene.add(panoSphere);

    grass.wrapS=grass.wrapT=T.MirroredRepeatWrapping;
    grass.repeat.set(110/2.4,110/2.4);
    const grassMat=new T.MeshStandardMaterial({map:grass,color:0xc9d9b4,roughness:.92,metalness:0,transparent:true,depthWrite:true});
    const ground=new T.Mesh(new T.PlaneGeometry(110,110),grassMat);
    ground.rotation.x=-Math.PI/2; ground.position.y=0; ground.receiveShadow=true; scene.add(ground);

    const boardGroup=new T.Group();
    board.wrapT=T.RepeatWrapping; board.repeat.set(1,.5);
    const boardFace=new T.MeshBasicMaterial({map:board,fog:false,transparent:true});
    const boardFrame=new T.MeshStandardMaterial({color:0x0b0b0c,roughness:.6,metalness:.3});
    for(let i=-4;i<=4;i++){
      const g=new T.Group();
      const body=new T.Mesh(new T.BoxGeometry(9.6,1.66,.3),boardFrame);body.position.y=.83;g.add(body);
      const face=new T.Mesh(new T.PlaneGeometry(9.5,1.58),boardFace);face.position.set(0,.83,.3);g.add(face);
      g.position.set(i*9.62,0,-15);boardGroup.add(g);
    }
    scene.add(boardGroup);

    const gold=new T.MeshStandardMaterial({color:0xe9b74e,metalness:.85,roughness:.27,emissive:0x241604});
    const black=new T.MeshStandardMaterial({color:0x121214,metalness:.7,roughness:.32});
    const packMat=new T.MeshStandardMaterial({map:packArt,metalness:.35,roughness:.35,emissive:0x000000});
    const pack=new T.Group();pack.position.set(0,1.78,-1.2);scene.add(pack);
    const W=1.8,H=2.6,D=.46;
    const body=new T.Mesh(new T.BoxGeometry(W-.06,H-.06,D),black);body.castShadow=true;pack.add(body);
    const frameShape=new T.Shape(),ow=W/2+.03,oh=H/2+.03,iw=W/2-.13,ih=H/2-.13;
    frameShape.moveTo(-ow,-oh);frameShape.lineTo(ow,-oh);frameShape.lineTo(ow,oh);frameShape.lineTo(-ow,oh);frameShape.closePath();
    const hole=new T.Path();hole.moveTo(-iw,-ih);hole.lineTo(-iw,ih);hole.lineTo(iw,ih);hole.lineTo(iw,-ih);hole.closePath();frameShape.holes.push(hole);
    const rim=new T.Mesh(new T.ExtrudeGeometry(frameShape,{depth:D+.06,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:2}),gold);
    rim.geometry.translate(0,0,-(D+.06)/2);rim.castShadow=true;pack.add(rim);
    const panel=new T.PlaneGeometry(ow*2+.06,oh*2+.06),z=(D+.06)/2+.04;
    const front=new T.Mesh(panel,packMat);front.position.z=z;pack.add(front);
    const back=new T.Mesh(panel,packMat);back.position.z=-z;back.rotation.y=Math.PI;pack.add(back);
    const packLight=new T.PointLight(0xffc457,1.5,9,2);packLight.position.set(0,1.3,-.4);scene.add(packLight);

    const cardGlow=new T.PointLight(0xffd16b,0,10,2);cardGlow.position.set(0,2,-1.8);scene.add(cardGlow);
    const clock=new T.Clock();
    let opening=null;
    const resize=()=>{
      const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));renderer.setSize(w,h,false);
      camera.aspect=w/h;camera.fov=w<700?47:40;camera.position.set(0,1.05,6.6);
      camera.lookAt(0,2.15,-1.2);camera.updateProjectionMatrix();
    };
    const observer=new ResizeObserver(resize);observer.observe(host);resize();
    function frameLoop(){
      if(!alive)return;
      requestAnimationFrame(frameLoop);
      const t=clock.getElapsedTime();
      if(!opening){pack.rotation.y=Math.sin(t*.38)*.025;pack.position.y=1.78+Math.sin(t*.75)*.025;}
      if(opening){
        const p=Math.min(1,(performance.now()-opening.started)/1450),e=1-Math.pow(1-p,3);
        pack.rotation.y=e*Math.PI*2.1;pack.rotation.x=Math.sin(p*Math.PI)*.12;
        pack.scale.setScalar(Math.max(.001,1-e*.985));
        pack.position.y=1.78+Math.sin(p*Math.PI)*.75;
        packLight.intensity=2+Math.sin(p*Math.PI)*16;cardGlow.intensity=Math.sin(p*Math.PI)*13;
        if(p>=1){pack.visible=false;pack.scale.setScalar(1);opening.resolve();opening=null;}
      }
      panoSphere.position.copy(camera.position);
      renderer.render(scene,camera);
    }
    frameLoop();
    api={
      resetPack(){
        opening=null;pack.visible=true;pack.rotation.set(0,0,0);pack.scale.setScalar(1);
        pack.position.set(0,1.78,-1.2);packLight.intensity=1.5;cardGlow.intensity=0;
      },
      openPack(){
        if(opening)return opening.promise;
        pack.visible=true;
        let resolve;const promise=new Promise(done=>resolve=done);
        opening={started:performance.now(),promise,resolve};return promise;
      },
      dispose(){alive=false;observer.disconnect();renderer.dispose();}
    };
    return true;
  }).catch(error=>{
    console.error("Special Player stadium stage failed to initialize; preserving its original panorama fallback.",error);
    return false;
  });
  return {
    ready,
    resetPack(){api?.resetPack();},
    async openPack(){await ready;return api?.openPack?.();},
    dispose(){alive=false;api?.dispose?.();}
  };
}
