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
    // Match the original Special Player renderer's legacy light/color pipeline.
    T.ColorManagement.enabled=false;
    if (T.cmsLegacyLights) T.cmsLegacyLights();
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.NoToneMapping;
    renderer.toneMappingExposure=1;
    // The source Special Player scene relies on baked stadium lighting; realtime
    // shadow maps only add GPU cost here and were a major source of frame spikes.
    renderer.shadowMap.enabled=false;
    host.replaceChildren(renderer.domElement);
    renderer.domElement.style.cssText="display:block;width:100%;height:100%";
    renderer.domElement.setAttribute("aria-hidden","true");

    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(40,1,.1,900);
    camera.position.set(0,1.05,6.6);
    camera.lookAt(0,2.15,-1.2);
    scene.add(new T.HemisphereLight(0xdceaff,0x31502b,1.05));
    const sun=new T.DirectionalLight(0xfff4e4,1.35);
    sun.position.set(-36,79,49); sun.target.position.set(0,0,-10); sun.castShadow=false;
    
    scene.add(sun,sun.target);
    const fill=new T.DirectionalLight(0xffe5c2,.42); fill.position.set(18,12,8); scene.add(fill);

    const loader=new T.TextureLoader();
    const load=(name)=>new Promise((resolve,reject)=>loader.load(asset(name),t=>{
      t.colorSpace=T.SRGBColorSpace; resolve(t);
    },undefined,reject));
    const [pano,left,right,plate,grass,boardSource,packArt]=await Promise.all([
      load("stadium_soft_V1.jpg"),load("stand_left_soft_V1.jpg"),load("stand_right_soft_V1.jpg"),
      load("stand_soft_V1.jpg"),load("grass.jpg"),load("board.jpg"),load("pack.webp")
    ]);
    // Keep the original high-detail stand plates crisp at oblique viewing angles.
    const aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    for(const t of [pano,left,right,plate,grass]){t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=aniso;}
    // Rebuild the LED artwork at native resolution so the stadium reads PACKING,
    // not the old Special Player branding. A single reusable texture keeps draw cost low.
    const led=document.createElement("canvas");led.width=1024;led.height=256;
    const lx=led.getContext("2d");
    const lg=lx.createLinearGradient(0,0,0,256);lg.addColorStop(0,"#17120a");lg.addColorStop(.5,"#090807");lg.addColorStop(1,"#1a1207");
    lx.fillStyle=lg;lx.fillRect(0,0,1024,256);
    lx.strokeStyle="#d7a947";lx.lineWidth=9;lx.strokeRect(12,12,1000,232);
    lx.strokeStyle="rgba(255,226,155,.35)";lx.lineWidth=2;lx.strokeRect(25,25,974,206);
    lx.textAlign="center";lx.textBaseline="middle";
    lx.font="900 116px Arial, sans-serif";lx.fillStyle="#f8d47d";lx.shadowColor="#f2b94d";lx.shadowBlur=22;lx.fillText("PACKING",512,130);
    lx.shadowBlur=0;lx.font="700 19px Arial, sans-serif";lx.fillStyle="#fff1c7";lx.fillText("FIFA 17  •  CAREER SHOWDOWN",512,207);
    const board=new T.CanvasTexture(led);board.colorSpace=T.SRGBColorSpace;board.anisotropy=aniso;board.generateMipmaps=true;board.minFilter=T.LinearMipmapLinearFilter;
    boardSource.dispose();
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
        c*=vec3(1.035,1.025,.995); c+=vec3(1.,.78,.48)*(pow(sunGlow,12.)*.22+pow(sunGlow,64.)*.52)*c.g*.9+vec3(1.,.86,.68)*pow(sunGlow,180.)*.22;
        gl_FragColor=vec4(c,1.);
      }`
    });
    const panoSphere=new T.Mesh(new T.SphereGeometry(400,64,32),panoMat);
    panoSphere.renderOrder=-1; panoSphere.frustumCulled=false; scene.add(panoSphere);

    grass.wrapS=grass.wrapT=T.MirroredRepeatWrapping;
    grass.repeat.set(110/2.4,110/2.4);
    const grassMat=new T.MeshStandardMaterial({map:grass,color:0xf0f5e8,roughness:.94,metalness:0,transparent:true,depthWrite:true});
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
    const crack=new T.Mesh(new T.PlaneGeometry(.16,2.5),new T.MeshBasicMaterial({color:0xfff0c0,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
    crack.position.set(-.12,1.9,-1.52);scene.add(crack);
    const pillar=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xfff0c8,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
    pillar.position.set(-.12,5,-1.55);scene.add(pillar);
    const chunks=[];
    {
      const qw=(W+.12)/2,qh=(H+.12)/2;
      [[0,0],[1,0],[0,1],[1,1]].forEach(([qx,qy])=>{
        const g=new T.Group();
        const edge=new T.Mesh(new T.BoxGeometry(qw,qh,D),gold);edge.castShadow=true;g.add(edge);
        const pg=new T.PlaneGeometry(qw,qh),uv=pg.attributes.uv;
        for(let k=0;k<uv.count;k++)uv.setXY(k,qx*.5+uv.getX(k)*.5,qy*.5+uv.getY(k)*.5);
        const face=new T.Mesh(pg,packMat);face.position.z=D/2+.012;g.add(face);
        g.visible=false;scene.add(g);
        chunks.push({mesh:g,offset:new T.Vector3((qx-.5)*qw,(qy-.5)*qh,0),velocity:new T.Vector3(),spin:new T.Vector3(),age:0});
      });
      for(let k=0;k<6;k++){
        const geo=new T.BoxGeometry(.24,.17,.025),uv=geo.attributes.uv,ox=Math.random()*.8,oy=Math.random()*.8;
        for(let j=0;j<uv.count;j++)uv.setXY(ox+uv.getX(j)*.2,oy+uv.getY(j)*.2);
        const chip=new T.Mesh(geo,packMat);chip.visible=false;scene.add(chip);
        chunks.push({mesh:chip,offset:new T.Vector3((Math.random()-.5)*W,(Math.random()-.5)*H,0),velocity:new T.Vector3(),spin:new T.Vector3(),age:0,small:true});
      }
    }
    const clock=new T.Clock();
    let opening=null;
    const resize=()=>{
      const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));renderer.setSize(w,h,false);
      camera.aspect=w/h;camera.fov=w<700?47:40;camera.position.set(0,1.05,6.6);
      camera.lookAt(0,2.15,-1.2);camera.updateProjectionMatrix();
    };
    const observer=new ResizeObserver(resize);observer.observe(host);resize();
    const clamp01=x=>Math.max(0,Math.min(1,x));
    const smooth=x=>{x=clamp01(x);return x*x*(3-2*x);};
    const lerp=(a,b,t)=>a+(b-a)*t;
    function explodePack(){
      pack.updateMatrixWorld();
      chunks.forEach(q=>{
        q.mesh.position.copy(pack.localToWorld(q.offset.clone()));
        q.mesh.quaternion.copy(pack.quaternion);
        q.mesh.scale.setScalar(1);
        const out=q.offset.clone().applyQuaternion(pack.quaternion);out.y*=.6;
        const speed=q.small?4+Math.random()*3:2.6+Math.random()*.8;
        q.velocity.copy(out.normalize().multiplyScalar(speed));
        q.velocity.z+=q.small?2:.5;q.velocity.y+=q.small?2:.3;
        const spin=q.small?10:1.4;
        q.spin.set((Math.random()-.5)*spin,(Math.random()-.5)*spin,(Math.random()-.5)*spin);
        q.age=0;q.mesh.visible=true;
      });
    }
    function stepChunks(dt){
      chunks.forEach(q=>{
        if(!q.mesh.visible)return;
        q.age+=dt;
        if(q.small||q.age>.45)q.velocity.y-=(q.small?9.8:5)*dt;
        q.mesh.position.addScaledVector(q.velocity,dt);
        q.mesh.rotation.x+=q.spin.x*dt;q.mesh.rotation.y+=q.spin.y*dt;q.mesh.rotation.z+=q.spin.z*dt;
        if(q.mesh.position.y<.03){q.mesh.position.y=.03;q.velocity.y*=-.32;q.velocity.x*=.55;q.velocity.z*=.55;q.spin.multiplyScalar(.5);}
        if(q.age>1.4){const k=Math.max(0,1-(q.age-1.4)/.5);q.mesh.scale.setScalar(k>0?k:0);if(k<=0)q.mesh.visible=false;}
      });
    }
    const camA=new T.Vector3(2.6,1,7.6),camB=new T.Vector3(1.1,.95,6.4),camC=new T.Vector3(.55,1,5.1),camD=new T.Vector3(0,1.05,6.6);
    const lookStand=new T.Vector3(.4,3.2,-30),lookPack=new T.Vector3(0,1.6,-1.2),lookRest=new T.Vector3(0,2.15,-1.2),lookTemp=new T.Vector3();
    function frameLoop(){
      if(!alive)return;
      requestAnimationFrame(frameLoop);
      const now=performance.now(),dt=Math.min(.033,clock.getDelta());
      const t=opening?Math.max(0,(now-opening.started)/1000):0;
      if(opening){
        // Match the Special Player camera move: low pitch-side approach, then a close-up of the pack.
        if(t<1.6){const k=smooth(t/1.6);camera.position.lerpVectors(camA,camB,k);lookTemp.copy(lookStand).lerp(lookPack,smooth(clamp01((t-.7)/.9)));camera.lookAt(lookTemp);}
        else if(t<3.7){const k=smooth((t-1.6)/2.1);camera.position.lerpVectors(camB,camC,k);camera.lookAt(lookPack);}
        else {const k=smooth((t-3.7)/1.1);camera.position.lerpVectors(camC,camD,k);lookTemp.set(0,1.45,-1.2).lerp(lookRest,k);camera.lookAt(lookTemp);}
        const fall=clamp01((t-.9)/.75),fk=1-Math.pow(1-fall,3);
        pack.visible=t>=.9&&t<3.7;
        if(pack.visible){
          pack.position.set(0,lerp(9,1.78,fk)+Math.sin(t*1.7)*.05*fall,-1.2);
          pack.rotation.set(-.12+(1-fk)*.9,.72*(1-smooth((t-2.2)/1.3)*.45)+Math.sin(t*.6)*.06+(1-fk)*1.6,(1-fk)*.5);
          pack.scale.setScalar(1+.035*Math.sin(t*16)*clamp01((t-2.25)/.2));
        }
        const charge=smooth((t-2.3)/1.4);
        packMat.emissive.setRGB(.45*charge,.27*charge,.08*charge);
        packMat.emissiveIntensity=charge*.9;
        crack.material.opacity=clamp01((t-2.4)/.18)*(1-clamp01((t-3.55)/.15));
        crack.scale.x=.05+charge*.12;
        pillar.material.opacity=clamp01((t-2.4)/.45)*(1-clamp01((t-3.55)/.18))*.7;
        pillar.scale.set(.25+charge*.7,18*smooth((t-2.4)/.45),1);
        packLight.intensity=1.5+charge*12;
        cardGlow.intensity=charge*5;
        if(t>=3.7&&!opening.burst){opening.burst=true;explodePack();pack.visible=false;pillar.material.opacity=0;crack.material.opacity=0;}
        if(t>=4.15){camera.position.set(0,1.05,6.6);camera.lookAt(0,2.15,-1.2);opening.resolve();opening=null;packMat.emissiveIntensity=0;packLight.intensity=0;cardGlow.intensity=0;}
      }else{
        pack.visible=true;pack.position.set(0,1.78+Math.sin(clock.elapsedTime*.75)*.025,-1.2);
        pack.rotation.y=Math.sin(clock.elapsedTime*.38)*.025;
        packMat.emissiveIntensity=0;crack.material.opacity=0;pillar.material.opacity=0;
      }
      stepChunks(dt);
      panoSphere.position.copy(camera.position);
      if(document.visibilityState==="visible") renderer.render(scene,camera);
    }
    frameLoop();
    api={
      resetPack(){
        opening=null;pack.visible=true;pack.rotation.set(0,0,0);pack.scale.setScalar(1);
        pack.position.set(0,1.78,-1.2);packMat.emissiveIntensity=0;packLight.intensity=1.5;cardGlow.intensity=0;
        crack.material.opacity=0;pillar.material.opacity=0;chunks.forEach(q=>{q.mesh.visible=false;q.mesh.scale.setScalar(1);});
        camera.position.set(0,1.05,6.6);camera.lookAt(0,2.15,-1.2);
      },
      openPack(){
        if(opening)return opening.promise;
        chunks.forEach(q=>q.mesh.visible=false);
        pack.visible=true;pack.position.set(0,9,-1.2);pack.rotation.set(-.8,.72,.5);pack.scale.setScalar(1);
        let resolve;const promise=new Promise(done=>resolve=done);
        opening={started:performance.now(),promise,resolve,burst:false};return promise;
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
