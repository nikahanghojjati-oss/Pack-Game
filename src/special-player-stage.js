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
    // Port Special Player's tuned late-afternoon film curve. The original uses a
    // custom shoulder above the knee so the sun and floodlights keep detail instead
    // of clipping to flat white.
    const toneChunk=T.ShaderChunk.tonemapping_pars_fragment;
    const customTone="vec3 CustomToneMapping( vec3 color ) { return color; }";
    const hasCustomTone=toneChunk.includes(customTone);
    if(hasCustomTone) T.ShaderChunk.tonemapping_pars_fragment=toneChunk.replace(customTone,
      "vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure; return min(color,vec3(.7))+(1.-.7)*(1.-exp(-max(color-.7,0.)/(1.-.7))); }");
    renderer.outputColorSpace=T.LinearSRGBColorSpace;
    renderer.toneMapping=T.NoToneMapping;
    renderer.toneMappingExposure=.9;
    // The stadium plates are baked-lit; reserve dynamic shadows for the pack and 3D card.
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
    host.replaceChildren(renderer.domElement);
    renderer.domElement.style.cssText="display:block;width:100%;height:100%";
    renderer.domElement.setAttribute("aria-hidden","true");

    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(40,1,.1,900);
    camera.position.set(0,1.05,6.6);
    camera.lookAt(0,2.15,-1.2);
    scene.add(new T.HemisphereLight(0xdceaff,0x31502b,1.05));
    const sun=new T.DirectionalLight(0xfff4e4,1.35);
    sun.position.set(-36,79,49); sun.target.position.set(0,0,-10); sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:10,far:320});sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;
    
    scene.add(sun,sun.target);
    const fill=new T.DirectionalLight(0xffe5c2,.42); fill.position.set(18,12,8); scene.add(fill);

    const loader=new T.TextureLoader();
    // Match Special Player's off-main-thread image decode on Chromium/Firefox.
    // Safari keeps the native Three.js image path because its ImageBitmap flip handling differs.
    const bitmapOK=typeof createImageBitmap==="function"&&!/^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    const load=(name)=>new Promise((resolve,reject)=>loader.load(asset(name),t=>{
      t.colorSpace=T.SRGBColorSpace;
      if(!bitmapOK||!t.image){resolve(t);return;}
      createImageBitmap(t.image,{imageOrientation:"flipY"}).then(bitmap=>{
        t.image=bitmap;t.flipY=false;t.needsUpdate=true;resolve(t);
      }).catch(()=>resolve(t));
    },undefined,reject));
    const [pano,left,right,plate,grass,boardSource,boardNight,packArt,cardArt,cardBlue,cardBlack,cardSilver,cardBronze]=await Promise.all([
      load("stadium_soft_V1.jpg"),load("stand_left_soft_V1.jpg"),load("stand_right_soft_V1.jpg"),
      load("stand_soft_V1.jpg"),load("grass.jpg"),load("board.jpg"),load("board_night_V1.jpg"),load("pack.webp"),load("card_gold.jpg"),load("card_blue.jpg"),load("card_black.jpg"),load("card_silver.jpg"),load("card_bronze.jpg")
    ]);
    // The source Special Player stage bakes its stadium panorama into a PMREM environment
    // so the pack, card edge and metallic foil reflect the actual stadium lighting.
    let pmrem=null,environmentTexture=null;
    try{pmrem=new T.PMREMGenerator(renderer);pmrem.compileEquirectangularShader();const env=pano.clone();env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;environmentTexture=pmrem.fromEquirectangular(env).texture;scene.environment=environmentTexture;scene.environmentIntensity=.82;env.dispose();}catch(error){console.warn("PMREM stadium reflections unavailable; using direct lights.",error);}
    // Keep the original high-detail stand plates crisp at oblique viewing angles.
    const aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    for(const t of [pano,left,right,plate]){t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=1;}
    grass.generateMipmaps=true;grass.minFilter=T.LinearMipmapLinearFilter;grass.magFilter=T.LinearFilter;grass.anisotropy=renderer.capabilities.getMaxAnisotropy();
    // Three fictional, license-free sponsor brands are selected for each pack opening.
    const brandPool=["NORTHSTAR ATHLETIC","STRIDEWORKS","FIELDHOUSE LAB","KINETIC SPORT","ORBITAL GEAR","APEX ELEVEN","PITCHCRAFT","VELOFORGE","CROWNLINE SPORT","RALLYFORM","MOTION THEORY","BLUEPEAK ATHLETIC"];
    const adCanvases=[0,1,2].map(()=>{const c=document.createElement("canvas");c.width=1024;c.height=256;return c;});
    const adTextures=adCanvases.map(c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t;});
    const adMaterials=adTextures.map(map=>new T.MeshBasicMaterial({map,fog:false,transparent:false,toneMapped:false}));
    let activeBrands=[];
    function shuffleBrands(){
      const pool=brandPool.slice();
      for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
      activeBrands=pool.slice(0,3);
      host.dataset.adBrands=activeBrands.join("|");
      activeBrands.forEach((name,index)=>{
        const c=adCanvases[index],ctx=c.getContext("2d");
        const g=ctx.createLinearGradient(0,0,0,256);g.addColorStop(0,"#25201a");g.addColorStop(.5,"#090b10");g.addColorStop(1,"#211a11");
        ctx.fillStyle=g;ctx.fillRect(0,0,1024,256);
        ctx.strokeStyle="#caa65c";ctx.lineWidth=8;ctx.strokeRect(12,12,1000,232);
        ctx.strokeStyle="rgba(255,232,185,.28)";ctx.lineWidth=2;ctx.strokeRect(26,26,972,204);
        ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.fillStyle="#f5dfae";ctx.font="900 24px Arial,sans-serif";ctx.fillText("INDEPENDENT SPORTS BRAND",512,65);
        ctx.fillStyle="#fff0c9";ctx.shadowColor="#e5bd70";ctx.shadowBlur=18;
        let fontSize=92;ctx.font=`900 ${fontSize}px Arial,sans-serif`;
        while(ctx.measureText(name).width>900&&fontSize>48){fontSize-=4;ctx.font=`900 ${fontSize}px Arial,sans-serif`;}
        ctx.fillText(name,512,151);ctx.shadowBlur=0;
        ctx.fillStyle="#d5c6a6";ctx.font="700 18px Arial,sans-serif";ctx.fillText("SPORT • PERFORMANCE • CULTURE",512,211);
        adTextures[index].needsUpdate=true;
      });
      return activeBrands.slice();
    }
    shuffleBrands();
    boardSource.dispose();boardNight.dispose();
    const panoMat=new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,depthTest:false,fog:false,
      uniforms:{tex:{value:pano},plate:{value:plate},hasPlate:{value:1},plateL:{value:left},hasL:{value:1},plateR:{value:right},hasR:{value:1},yaw:{value:0},expo:{value:.78},warm:{value:1},night:{value:0}},
      vertexShader:"varying vec3 vD; void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:`uniform sampler2D tex,plate,plateL,plateR; uniform float yaw,expo,hasPlate,hasL,hasR,warm,night; varying vec3 vD;
      vec3 plateMix(vec3 c,vec3 d,sampler2D pl,float a){vec3 q=vec3(d.x*cos(a)+d.z*sin(a),d.y,-d.x*sin(a)+d.z*cos(a));if(q.z>-.2)return c;vec2 g=q.xy/(-q.z);vec2 pu=vec2(.5+g.x/1.453,(g.y+.098)/.8177);float m=smoothstep(0.,.09,pu.x)*smoothstep(1.,.91,pu.x)*smoothstep(0.,.04,pu.y)*smoothstep(1.,.8,pu.y);return m>0.?mix(c,pow(texture2D(pl,clamp(pu,0.,1.)).rgb,vec3(2.2)),m):c;}
      vec3 invAces(vec3 y){y=min(y,vec3(.985));vec3 a=2.51-2.43*y,b=.03-.59*y,c=-.14*y;return(-b+sqrt(b*b-4.*a*c))/(2.*a);}
      void main(){vec3 d=normalize(vD);float lon=atan(d.x,-d.z)+yaw;vec2 uv=vec2(fract(lon/6.2831853+.5),asin(clamp(d.y,-1.,1.))/3.1415926+.5);vec3 c=pow(texture2D(tex,uv).rgb,vec3(2.2));
      if(hasL>.5)c=plateMix(c,d,plateL,yaw-1.012);if(hasR>.5)c=plateMix(c,d,plateR,yaw+1.012);if(hasPlate>.5)c=plateMix(c,d,plate,yaw);
      if(night>.5){float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.12)*vec3(.03,.031,.04);float lp=0.,fl=0.,bk=0.;for(int i=0;i<5;i++){float dl=lon-(-1.2+float(i)*.6);dl-=6.2831853*floor((dl+3.1415926)/6.2831853);lp+=exp(-dl*dl*70.);float f=exp(-dl*dl*1600.);fl+=f;if(f>.02){for(int k=0;k<5;k++){float u=dl-(float(k)-2.)*.0075;float eu=exp(-u*u*2e5);bk+=eu*(exp(-pow((d.y-.3055)*520.,2.))+exp(-pow((d.y-.3145)*520.,2.)));}}}c+=vec3(.95,.78,.5)*lp*(.004+.035*l)*smoothstep(-.06,.1,d.y)*smoothstep(.34,.18,d.y);c+=vec3(1.,.86,.62)*fl*exp(-pow((d.y-.31)*60.,2.))*.55+vec3(1.,.95,.85)*bk*1.6;float h=clamp(d.y,0.,1.);vec3 skyN=mix(vec3(.03,.035,.05),vec3(.006,.009,.02),smoothstep(.12,.6,h));c=mix(c,skyN,smoothstep(.4,.62,d.y));}
      else if(warm>.5){c*=vec3(1.07,.985,.87);float sunGlow=max(dot(d,normalize(vec3(-.62,.42,-.66))),0.);c+=vec3(1.,.72,.38)*(pow(sunGlow,10.)*.55+pow(sunGlow,60.)*1.4)*c.g*1.6+vec3(1.,.8,.5)*pow(sunGlow,200.)*.6;}
      gl_FragColor=vec4(min(invAces(c)/expo,vec3(1.35)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`
    });
    const panoSphere=new T.Mesh(new T.SphereGeometry(400,64,32),panoMat);
    panoSphere.renderOrder=-1; panoSphere.frustumCulled=false; scene.add(panoSphere);

    grass.wrapS=grass.wrapT=T.MirroredRepeatWrapping;
    grass.repeat.set(110/2.4,110/2.4);
    const grassMat=new T.MeshStandardMaterial({map:grass,color:0xc9d9b4,roughness:.92,metalness:0,transparent:true,depthWrite:true});
    grassMat.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vPackWorld;")
        .replace("#include <worldpos_vertex>","#include <worldpos_vertex>\nvPackWorld=(modelMatrix*vec4(transformed,1.)).xyz;");
      shader.fragmentShader=shader.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vPackWorld;")
        .replace("#include <map_fragment>","#include <map_fragment>\nfloat stripe=smoothstep(.46,.54,abs(fract(vPackWorld.x/11.+.25)-.5)*2.);diffuseColor.rgb*=mix(1.07,.88,stripe);float edge=length(vPackWorld.xz-cameraPosition.xz);diffuseColor.a*=1.-smoothstep(26.,46.,edge);");
    };
    const ground=new T.Mesh(new T.PlaneGeometry(110,110),grassMat);
    ground.rotation.x=-Math.PI/2; ground.position.y=0; ground.receiveShadow=true; scene.add(ground);

    const boardGroup=new T.Group();
    const boardFrame=new T.MeshStandardMaterial({color:0x0b0b0c,roughness:.6,metalness:.3});
    for(let i=-4;i<=4;i++){
      const g=new T.Group();
      const body=new T.Mesh(new T.BoxGeometry(9.6,1.66,.3),boardFrame);body.position.y=.83;g.add(body);
      const face=new T.Mesh(new T.PlaneGeometry(9.5,1.58),adMaterials[(i+12)%3]);face.position.set(0,.83,.3);g.add(face);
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

    // The revealed player is a real 3D shield in the stadium, not a flat DOM
    // panel. Its canvas is redrawn only when a clue changes, never in the frame loop.
    const CARD_W=512,CARD_H=745;
    const cardCanvas=document.createElement("canvas");cardCanvas.width=1024;cardCanvas.height=1490;
    const cardCtx=cardCanvas.getContext("2d");
    let cardTexture=new T.CanvasTexture(cardCanvas);cardTexture.colorSpace=T.SRGBColorSpace;
    // Normalize the shield geometry UVs to the original card canvas.
    cardTexture.repeat.set(.25,.5);cardTexture.offset.set(0,.5);
    cardTexture.anisotropy=aniso;cardTexture.generateMipmaps=true;cardTexture.minFilter=T.LinearMipmapLinearFilter;
    const cardShape=new T.Shape();
    [[-1.1,1.36],[-.9,1.6],[-.26,1.6],[0,1.48],[.26,1.6],[.9,1.6],[1.1,1.36],[1.1,-.9],[0,-1.6],[-1.1,-.9]].forEach(([x,y],i)=>i?cardShape.lineTo(x,y):cardShape.moveTo(x,y));
    cardShape.closePath();
    const cardGroup=new T.Group();cardGroup.position.set(0,1.86,-1.2);cardGroup.visible=false;scene.add(cardGroup);
    // Match the reference's tactile card inspection: pointer/finger movement gently
    // tilts the settled card, then eases home when the pointer leaves.
    let cardTiltX=0,cardTiltY=0,cardTiltTargetX=0,cardTiltTargetY=0,pointerHeld=false;
    const reducedCardMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches||false;
    const clampPointer=value=>Math.max(-1,Math.min(1,value));
    function aimCardTilt(event){
      if(reducedCardMotion||!cardGroup.visible)return;
      const rect=renderer.domElement.getBoundingClientRect();
      const x=clampPointer((event.clientX-rect.left)/Math.max(1,rect.width)*2-1);
      const y=clampPointer((event.clientY-rect.top)/Math.max(1,rect.height)*2-1);
      cardTiltTargetY=x*.2;cardTiltTargetX=-y*.12;
    }
    renderer.domElement.style.touchAction="none";
    renderer.domElement.addEventListener("pointerdown",event=>{pointerHeld=true;aimCardTilt(event);});
    renderer.domElement.addEventListener("pointermove",event=>{if(event.pointerType==="mouse"||pointerHeld)aimCardTilt(event);});
    const releaseCardTilt=()=>{pointerHeld=false;cardTiltTargetX=0;cardTiltTargetY=0;};
    renderer.domElement.addEventListener("pointerup",releaseCardTilt);
    renderer.domElement.addEventListener("pointercancel",releaseCardTilt);
    renderer.domElement.addEventListener("pointerleave",releaseCardTilt);
    const cardGold=new T.MeshPhysicalMaterial({color:0xe9bd62,metalness:.9,roughness:.24,clearcoat:.65,clearcoatRoughness:.16});
    const cardEdge=new T.Mesh(new T.ExtrudeGeometry(cardShape,{depth:.085,bevelEnabled:true,bevelThickness:.025,bevelSize:.035,bevelSegments:3}),cardGold);
    cardEdge.geometry.translate(0,0,-.0425);cardEdge.castShadow=true;cardGroup.add(cardEdge);
    const cardFaceGeo=new T.ShapeGeometry(cardShape);
    {const p=cardFaceGeo.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=(p.getX(i)+1.1)/2.2;uv[i*2+1]=(p.getY(i)+1.6)/3.2;}cardFaceGeo.setAttribute("uv",new T.BufferAttribute(uv,2));}
    // The reference card is a laminated physical surface, not an unlit flat decal.
    // Stadium PMREM reflections now catch the print's clear coat as the card turns.
    const cardFaceMat=new T.MeshPhysicalMaterial({map:cardTexture,color:0xffffff,side:T.DoubleSide,metalness:.25,roughness:.38,envMapIntensity:.7,clearcoat:.55,clearcoatRoughness:.14});
    const cardFace=new T.Mesh(cardFaceGeo,cardFaceMat);cardFace.position.z=.09;cardGroup.add(cardFace);
    const cardBack=new T.Mesh(cardFaceGeo,cardFaceMat);cardBack.position.z=-.09;cardBack.rotation.y=Math.PI;cardGroup.add(cardBack);
    // Angle-dependent holographic foil: grazing-angle colour, fine random glints and
    // a travelling specular band. Mirrored on both faces, as in the reference scene.
    const cardFoilMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{sweep:{value:-3},amount:{value:1},time:{value:0},tint:{value:new T.Color(1,.8,.4)}},
      vertexShader:"varying vec2 vP;varying vec3 vV;varying vec3 vN;void main(){vP=position.xy;vec4 wp=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-wp.xyz);vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*wp;}",
      fragmentShader:"uniform float sweep,amount,time;uniform vec3 tint;varying vec2 vP;varying vec3 vV;varying vec3 vN;void main(){float f=clamp(1.-abs(dot(normalize(vN),normalize(vV))),0.,1.);float d=(vP.x*.75+vP.y*.55)-sweep;float band=exp(-d*d*22.)*.9+exp(-d*d*3.)*.12;vec3 holo=.5+.5*cos(6.2831*(vP.x*.35-vP.y*.25+f*1.8+time*.07)+vec3(0.,2.1,4.2));holo=mix(holo,tint,.55);float h=fract(sin(dot(floor(vP*55.),vec2(12.9898,78.233)))*43758.5453);float gl=step(.993,h)*pow(max(0.,sin(time*2.6+h*90.)),14.);vec3 c=holo*(.05+f*.55)*.55+vec3(1.)*band*amount*.6+vec3(1.,.95,.8)*gl*1.6;gl_FragColor=vec4(c,1.);}"});
    const cardShine=new T.Mesh(cardFaceGeo,cardFoilMat);cardShine.position.z=.096;cardGroup.add(cardShine);
    const cardFoilBack=new T.Mesh(cardFaceGeo,cardFoilMat);cardFoilBack.position.z=-.096;cardFoilBack.rotation.y=Math.PI;cardGroup.add(cardFoilBack);
    const cardRaysCanvas=document.createElement("canvas");cardRaysCanvas.width=512;cardRaysCanvas.height=512;
    const rayCtx=cardRaysCanvas.getContext("2d");const rayGrad=rayCtx.createRadialGradient(256,256,12,256,256,250);
    rayGrad.addColorStop(0,"rgba(255,237,185,.8)");rayGrad.addColorStop(.32,"rgba(255,212,130,.25)");rayGrad.addColorStop(1,"rgba(255,200,100,0)");
    rayCtx.fillStyle=rayGrad;rayCtx.fillRect(0,0,512,512);
    const rayTex=new T.CanvasTexture(cardRaysCanvas);rayTex.colorSpace=T.SRGBColorSpace;
    const cardAura=new T.Mesh(new T.PlaneGeometry(5.8,6.6),new T.MeshBasicMaterial({map:rayTex,transparent:true,opacity:.0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false}));
    cardAura.position.set(0,1.86,-1.48);scene.add(cardAura);
    // Original Special Player HDR/bloom pass chain (bright extraction + four blur radii).
    const hdrAvailable=renderer.extensions.has("EXT_color_buffer_float")||renderer.extensions.has("EXT_color_buffer_half_float");
    const targetType=hdrAvailable?T.HalfFloatType:T.UnsignedByteType;
    const sceneTarget=new T.WebGLRenderTarget(4,4,{format:T.RGBAFormat,type:targetType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true,stencilBuffer:false,samples:renderer.capabilities.isWebGL2?4:0});
    const bloomA=[],bloomB=[],bloomLevels=4;let bloomDiv=2,bloomPasses=4;
    const rtOpts={format:T.RGBAFormat,type:targetType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,stencilBuffer:false};
    for(let i=0;i<bloomLevels;i++){bloomA.push(new T.WebGLRenderTarget(4,4,rtOpts));bloomB.push(new T.WebGLRenderTarget(4,4,rtOpts));}
    const quadScene=new T.Scene(),quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1),quadGeometry=new T.PlaneGeometry(2,2);
    const quad=new T.Mesh(quadGeometry,new T.MeshBasicMaterial());quad.frustumCulled=false;quadScene.add(quad);
    const quadVertex="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
    const brightPass=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{source:{value:null},threshold:{value:hdrAvailable?1.5:.8}},vertexShader:quadVertex,fragmentShader:"uniform sampler2D source;uniform float threshold;varying vec2 vUv;void main(){vec3 c=texture2D(source,vUv).rgb;float l=max(c.r,max(c.g,c.b));float k=smoothstep(threshold,threshold+.75,l);gl_FragColor=vec4(c*k,1.);}"});
    const blurPass=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{source:{value:null},direction:{value:new T.Vector2()}},vertexShader:quadVertex,fragmentShader:"uniform sampler2D source;uniform vec2 direction;varying vec2 vUv;void main(){vec3 c=texture2D(source,vUv).rgb*.227;c+=texture2D(source,vUv+direction*1.3846).rgb*.3162;c+=texture2D(source,vUv-direction*1.3846).rgb*.3162;c+=texture2D(source,vUv+direction*3.2308).rgb*.0703;c+=texture2D(source,vUv-direction*3.2308).rgb*.0703;gl_FragColor=vec4(c,1.);}"});
    const compositePass=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{source:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},strength:{value:.72},flash:{value:0}},vertexShader:quadVertex,fragmentShader:"uniform sampler2D source,b0,b1,b2,b3;uniform float strength,flash;varying vec2 vUv;vec3 filmic(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=texture2D(source,vUv).rgb;vec3 b=texture2D(b0,vUv).rgb*.52+texture2D(b1,vUv).rgb*.72+texture2D(b2,vUv).rgb*.92+texture2D(b3,vUv).rgb*1.12;c=filmic((c+b*strength)*(1.+flash*1.6)+vec3(1.,.82,.55)*flash*.28);c=pow(c,vec3(1./2.2));gl_FragColor=vec4(c,1.);}"});
    const fullscreen=(material,target)=>{quad.material=material;renderer.setRenderTarget(target);renderer.render(quadScene,quadCamera);};
    let burstFlash=0;
    // The original scene synthesizes its pack SFX in Web Audio (no external music or files).
    const audioFX=(()=>{
      let ctx=null,master=null,noise=null;
      function unlock(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!ctx){ctx=new AC();master=ctx.createGain();master.gain.value=.42;const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;master.connect(comp);comp.connect(ctx.destination);noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noise.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=.96*b+.04*w;d[i]=w*.65+b*1.8;}}if(ctx.state==="suspended")ctx.resume();}catch(error){console.warn("Pack audio unavailable.",error);}}
      function tone(f0,f1,dur,volume=.16,type="sine",delay=0){if(!ctx||!master)return;const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.04);}
      function hiss(dur=.35,volume=.12,low=300,high=2400,delay=0){if(!ctx||!noise)return;const t=ctx.currentTime+delay,src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=noise;filter.type="bandpass";filter.frequency.setValueAtTime(low,t);filter.frequency.exponentialRampToValueAtTime(high,t+dur);filter.Q.value=.7;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+dur);src.connect(filter);filter.connect(g);g.connect(master);src.start(t);src.stop(t+dur+.03);}
      function play(name){try{if(!ctx||ctx.state!=="running")return;switch(name){case"whoosh":hiss(.8,.14,180,2100);break;case"land":tone(90,38,.34,.24,"sine");hiss(.16,.12,80,420,.02);break;case"charge":tone(110,460,.8,.12,"sawtooth");break;case"crack":hiss(.22,.2,900,5200);tone(680,180,.16,.08,"triangle");break;case"comet":hiss(.5,.11,1300,3600);tone(520,210,.42,.06,"sine");break;case"boom":tone(58,28,.65,.3,"sine");hiss(.55,.2,45,700);break;case"clue":tone(520,760,.18,.1,"triangle");break;case"nation":tone(640,980,.24,.11,"sine");tone(820,1180,.3,.08,"sine",.11);break;case"club":tone(520,780,.28,.12,"triangle");tone(780,1120,.34,.1,"sine",.13);hiss(.18,.08,2200,6200,.05);break;case"flash":tone(180,980,.65,.16,"sawtooth");hiss(.45,.15,800,6200);break;}}catch(error){console.warn("Pack sound cue failed.",error);}}
      return{unlock,play,dispose(){try{ctx?.close();}catch(error){}}};
    })();
    function renderScene(){
      renderer.setRenderTarget(sceneTarget);renderer.render(scene,camera);
      brightPass.uniforms.source.value=sceneTarget.texture;fullscreen(brightPass,bloomA[0]);
      for(let i=0;i<bloomPasses;i++){const src=i?bloomA[i-1]:bloomA[0];blurPass.uniforms.source.value=src.texture;blurPass.uniforms.direction.value.set(1/Math.max(1,bloomA[i].width),0);fullscreen(blurPass,bloomB[i]);blurPass.uniforms.source.value=bloomB[i].texture;blurPass.uniforms.direction.value.set(0,1/Math.max(1,bloomA[i].height));fullscreen(blurPass,bloomA[i]);}
      compositePass.uniforms.source.value=sceneTarget.texture;for(let i=0;i<4;i++)compositePass.uniforms["b"+i].value=bloomA[Math.min(i,bloomPasses-1)].texture;compositePass.uniforms.flash.value=burstFlash;fullscreen(compositePass,null);renderer.setRenderTarget(null);
    }
    // Additive HDR sparks (the source scene's 4,000-particle field).
    const SPARKS=4000,sparkGeo=new T.BufferGeometry(),sparkPos=new Float32Array(SPARKS*3),sparkCol=new Float32Array(SPARKS*3),sparkSize=new Float32Array(SPARKS),sparkAlpha=new Float32Array(SPARKS);
    sparkGeo.setAttribute("position",new T.BufferAttribute(sparkPos,3));sparkGeo.setAttribute("color",new T.BufferAttribute(sparkCol,3));sparkGeo.setAttribute("size",new T.BufferAttribute(sparkSize,1));sparkGeo.setAttribute("alpha",new T.BufferAttribute(sparkAlpha,1));
    const sparkMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,uniforms:{scale:{value:600}},
      vertexShader:"attribute float size;attribute float alpha;attribute vec3 color;varying vec3 vC;varying float vA;uniform float scale;void main(){vC=color;vA=alpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=max(1.5,size*scale/-mv.z);gl_Position=projectionMatrix*mv;}",
      fragmentShader:"varying vec3 vC;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);float core=smoothstep(.5,0.,r);float star=max(0.,1.-abs(d.x)*16.)*smoothstep(.5,0.,abs(d.y))+max(0.,1.-abs(d.y)*16.)*smoothstep(.5,0.,abs(d.x));float a=(pow(core,3.)+star*.22)*vA;if(a<.01)discard;gl_FragColor=vec4(vC*(1.+core*1.5),a);}"});
    const sparkPoints=new T.Points(sparkGeo,sparkMat);sparkPoints.frustumCulled=false;sparkPoints.renderOrder=2;scene.add(sparkPoints);
    const sparkState=Array.from({length:SPARKS},()=>({life:0,max:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:1,g:1,b:1,size:1}));
    let sparkCursor=0,sparksActive=false;
    function emitSpark(x,y,z,vx,vy,vz,color,size,life){const i=sparkCursor,q=sparkState[i];sparkCursor=(sparkCursor+1)%SPARKS;q.x=x;q.y=y;q.z=z;q.vx=vx;q.vy=vy;q.vz=vz;q.r=color[0];q.g=color[1];q.b=color[2];q.size=size;q.life=q.max=life;sparksActive=true;}
    function sparkBurst(count=800){const colors=[[1,.82,.43],[1,.95,.76],[.72,.82,1],[1,.55,.2]];for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,u=Math.random()*2-1,v=Math.sqrt(1-u*u),speed=1.5+Math.random()*5,c=colors[i%4];emitSpark((Math.random()-.5)*.6,1.85+(Math.random()-.5)*.5,-1.5,Math.cos(a)*v*speed,u*speed*.85,Math.sin(a)*v*speed,c,.8+Math.random()*2.4,.8+Math.random()*1.4);}burstFlash=1;}
    function stepSparks(dt){if(!sparksActive){burstFlash*=Math.pow(.018,dt);return;}let dirty=false,remaining=0;for(let i=0;i<SPARKS;i++){const q=sparkState[i];if(q.life<=0){if(sparkAlpha[i]!==0||sparkSize[i]!==0)dirty=true;sparkAlpha[i]=0;sparkSize[i]=0;continue;}q.life-=dt;const k=Math.max(0,q.life/q.max);q.vy-=2.6*dt;q.vx*=1-.45*dt;q.vy*=1-.45*dt;q.vz*=1-.45*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;sparkPos[i*3]=q.x;sparkPos[i*3+1]=q.y;sparkPos[i*3+2]=q.z;sparkCol[i*3]=q.r*1.6;sparkCol[i*3+1]=q.g*1.6;sparkCol[i*3+2]=q.b*1.6;sparkAlpha[i]=Math.min(1,k*1.8);sparkSize[i]=q.size*(.35+.65*k);dirty=true;if(q.life>0)remaining++;}if(dirty){for(const k of ["position","color","size","alpha"])sparkGeo.attributes[k].needsUpdate=true;}sparksActive=remaining>0;burstFlash*=Math.pow(.018,dt);}
    // Instanced metallic confetti, with one matrix upload per frame rather than per object.
    const CONFETTI=900,confGeo=new T.PlaneGeometry(.12,.075),confMat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.35,metalness:.55});
    const confetti=new T.InstancedMesh(confGeo,confMat,CONFETTI);confetti.instanceMatrix.setUsage(T.DynamicDrawUsage);confetti.frustumCulled=false;scene.add(confetti);
    const confState=Array.from({length:CONFETTI},()=>({on:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,rx:0,ry:0,rz:0,wx:0,wy:0,wz:0,phase:Math.random()*6}));
    const dummy=new T.Object3D();for(let i=0;i<CONFETTI;i++){dummy.scale.set(0,0,0);dummy.updateMatrix();confetti.setMatrixAt(i,dummy.matrix);}
    let confCursor=0,confettiActive=false;
    function confettiBurst(count=520){const colors=[0xf1c35a,0xfff0c2,0xd8e5ff,0xc98a38];for(let k=0;k<count;k++){const i=confCursor;confCursor=(confCursor+1)%CONFETTI;const q=confState[i];q.on=true;q.frozen=false;confettiActive=true;q.x=(Math.random()-.5)*Math.min(14,2.1*6.6);q.y=4+Math.random()*6;q.z=-3+(Math.random()-.5)*8;q.vx=(Math.random()-.5)*.5;q.vy=-.9-Math.random()*.9;q.vz=(Math.random()-.5)*.3;q.wx=2+Math.random()*6;q.wy=2+Math.random()*6;q.wz=Math.random()*4;confetti.setColorAt(i,new T.Color(colors[k%4]));}confetti.instanceColor.needsUpdate=true;}
    function stepConfetti(dt){if(!confettiActive)return;let dirty=false,moving=0;for(let i=0;i<CONFETTI;i++){const q=confState[i];if(!q.on||q.frozen)continue;dirty=true;q.vy=Math.max(q.vy-9*dt,-1.1);q.vx*=1-1.4*dt;q.vz*=1-1.4*dt;q.x+=q.vx*dt+Math.sin(elapsed*1.9+q.phase)*dt*.6;q.y+=q.vy*dt;q.z+=q.vz*dt;q.rx+=q.wx*dt;q.ry+=q.wy*dt;q.rz+=q.wz*dt;if(q.y<.02){q.y=.02;q.vx=q.vy=q.vz=q.wx=q.wy=q.wz=0;q.rx=-Math.PI/2;q.frozen=true;}else moving++;dummy.position.set(q.x,q.y,q.z);dummy.rotation.set(q.rx,q.ry,q.rz);dummy.scale.set(1,1,1);dummy.updateMatrix();confetti.setMatrixAt(i,dummy.matrix);}if(dirty)confetti.instanceMatrix.needsUpdate=true;confettiActive=moving>0;}
    const rayCanvas=document.createElement("canvas");rayCanvas.width=512;rayCanvas.height=512;const stadiumRayCtx=rayCanvas.getContext("2d");stadiumRayCtx.translate(256,256);
    for(let i=0;i<36;i++){const a=i/36*Math.PI*2,w=.03+(i%3)*.014,g=stadiumRayCtx.createLinearGradient(0,0,Math.cos(a)*256,Math.sin(a)*256);g.addColorStop(0,"rgba(255,255,255,.85)");g.addColorStop(1,"rgba(255,255,255,0)");stadiumRayCtx.fillStyle=g;stadiumRayCtx.beginPath();stadiumRayCtx.moveTo(0,0);stadiumRayCtx.arc(0,0,256,a-w,a+w);stadiumRayCtx.closePath();stadiumRayCtx.fill();}
    const rayTexture=new T.CanvasTexture(rayCanvas);rayTexture.colorSpace=T.SRGBColorSpace;
    const rayMesh=new T.Mesh(new T.PlaneGeometry(8,8),new T.MeshBasicMaterial({map:rayTexture,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,toneMapped:false,side:T.DoubleSide}));rayMesh.position.set(0,1.9,-1.52);scene.add(rayMesh);
    const beams=[-1,1].map(side=>{const m=new T.Mesh(new T.PlaneGeometry(.32,18),new T.MeshBasicMaterial({color:0xffe2a0,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide}));m.position.set(side*3.1,8,-2.2);m.rotation.z=side*.12;scene.add(m);return m;});
    const fountainLights=[-1,1].map(side=>{const l=new T.PointLight(0xffd98a,0,8,2);l.position.set(side*6,.25,-6);scene.add(l);return l;});
    // Five large, gently rippling roof flags are part of the original stadium reveal.
    const flagMaterial=new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.82,metalness:0});
    const roofFlags=[-25,-12.5,0,12.5,25].map(x=>{
      const geo=new T.PlaneGeometry(9,6,12,18);geo.translate(0,-3,0);
      const mesh=new T.Mesh(geo,flagMaterial);mesh.position.set(x,19.8,-40);mesh.scale.y=.001;mesh.visible=false;mesh.castShadow=true;scene.add(mesh);
      return {mesh,base:geo.attributes.position.array.slice(),drop:0,target:0};
    });
    let activeFlagTexture=null;
    function stepFlags(dt){
      roofFlags.forEach((f,i)=>{
        if(!f.mesh.visible&&f.target<=0)return;
        f.drop+=(f.target-f.drop)*Math.min(1,dt*2.6);
        f.mesh.scale.y=Math.max(.001,f.drop);
        const a=f.mesh.geometry.attributes.position;
        for(let j=0;j<a.count;j++){const x=f.base[j*3],y=f.base[j*3+1],d=-y/6;a.array[j*3+2]=(Math.sin(x*.9+elapsed*2.2+i)*.5+Math.sin(y*.6+elapsed*1.6+i*.5)*.35)*d;}
        a.needsUpdate=true;f.mesh.geometry.computeVertexNormals();
        if(f.target===0&&f.drop<.02){f.mesh.visible=false;f.drop=0;}
      });
    }
    const clubCoinSide=new T.MeshStandardMaterial({color:0xd8a642,metalness:.92,roughness:.24});
    const clubCoinFace=new T.MeshStandardMaterial({color:0xffffff,metalness:.32,roughness:.3});
    const clubCoin=new T.Mesh(new T.CylinderGeometry(.46,.46,.12,64),[clubCoinSide,clubCoinFace,clubCoinFace]);
    clubCoin.rotation.x=Math.PI/2;clubCoin.visible=false;scene.add(clubCoin);
    let clubCoinTexture=null,clubCoinStart=-1,clubCoinActive=false,clubEffectsStart=-1;
    function stepClubCoin(){
      if(!clubCoinActive)return;
      const t=Math.max(0,elapsed-clubCoinStart);
      if(t<1.1){const k=smooth(t/1.1);clubCoin.position.set(lerp(-7,-1.5,k),.52+Math.sin(k*Math.PI)*.4,-1.0);clubCoin.scale.setScalar(.72);clubCoin.rotation.y=t*11;}
      else if(t<1.65){const k=smooth((t-1.1)/.55);clubCoin.position.set(lerp(-1.5,-.78,k),lerp(.92,1.93,k)+Math.sin(k*Math.PI)*.35,-1.0);clubCoin.scale.setScalar(lerp(.72,.16,k));clubCoin.rotation.y=11+(t-1.1)*16;}
      else{clubCoin.visible=false;clubCoinActive=false;}
    }
    const cardCache=new Map();
    function imageFor(src){
      if(!src)return Promise.resolve(null);
      if(cardCache.has(src))return cardCache.get(src);
      const p=new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src.startsWith("fifa17-identity/")?new URL("../visual-assets/"+src,import.meta.url).href:asset(src);});
      cardCache.set(src,p);return p;
    }
    const cardSlug=value=>String(value||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
    let preparedCardKey="",preparedCardAtlas=null,playedCardCues=new Set();
    const cardArtFor=item=>{
      const family=String(item.cardFamily||item.campaignLabel||"Rare Gold").toLowerCase();
      if(/icon|legend|record breaker|award winner|futties winner/.test(family))return cardBlack;
      if(/team of the year|team of the season|tournament|hero|ones to watch|birthday|scream|futties|motm|squad builder|green team|movember/.test(family))return cardBlue;
      if(/silver/.test(family))return cardSilver;
      if(/bronze/.test(family))return cardBronze;
      return cardArt;
    };
    function drawCardVariant(item,fields,final,flag,crest){
      const canvas=document.createElement("canvas");canvas.width=1024;canvas.height=1490;const ctx=canvas.getContext("2d");
      const selectedArt=cardArtFor(item);if(selectedArt.image)ctx.drawImage(selectedArt.image,0,0,1024,1490);
      else{const g=ctx.createLinearGradient(0,0,1024,1490);g.addColorStop(0,"#b88a35");g.addColorStop(.5,"#1a2633");g.addColorStop(1,"#9d712b");ctx.fillStyle=g;ctx.fillRect(0,0,1024,1490);}
      ctx.save();ctx.beginPath();ctx.moveTo(0,110);ctx.lineTo(180,0);ctx.lineTo(844,0);ctx.lineTo(1024,110);ctx.lineTo(1024,1220);ctx.lineTo(512,1490);ctx.lineTo(0,1220);ctx.closePath();ctx.clip();
      const visible=new Set(fields);
      ctx.textAlign="left";ctx.fillStyle="#fff4d6";ctx.shadowColor="#17100a";ctx.shadowBlur=12;
      ctx.font="900 142px Arial";ctx.fillText(final||visible.has("overall")?String(item.overall):"—",92,300);
      ctx.font="800 54px Arial";ctx.fillStyle="#f3d18a";ctx.fillText(final||visible.has("position")?String(item.position||""):"—",100,416);
      if(flag&&(final||visible.has("nation"))){ctx.shadowBlur=8;ctx.drawImage(flag,88,476,112,72);}
      if(crest&&(final||visible.has("club"))){ctx.fillStyle="#f7f5ed";ctx.beginPath();ctx.roundRect(86,650,118,118,16);ctx.fill();ctx.drawImage(crest,101,665,88,88);}
      ctx.textAlign="center";ctx.shadowBlur=0;ctx.fillStyle="#fff0c1";ctx.font="900 66px Arial";ctx.fillText(final?String(item.playerName||"").toUpperCase():"PLAYER",512,890,820);
      ctx.fillStyle="rgba(5,12,20,.88)";ctx.fillRect(112,990,800,370);ctx.strokeStyle="#e4bd68";ctx.lineWidth=3;ctx.strokeRect(112,990,800,370);
      const source=item.goalkeeperStats||item.faceStats||{},keeper=Boolean(item.goalkeeperStats&&!item.faceStats);
      const order=keeper?["DIV","HAN","KIC","REF","SPD","POS"]:["PAC","SHO","PAS","DRI","DEF","PHY"];
      const aliases={DIV:"PAC",HAN:"SHO",KIC:"PAS",REF:"DRI",SPD:"DEF",POS:"PHY"};
      order.forEach((key,i)=>{const x=i<3?170:570,y=1060+(i%3)*90,alias=aliases[key],raw=source[key]??source[key.toLowerCase()]??source[alias]??"—";
        const shown=final||visible.has(key)||visible.has(alias);
        ctx.textAlign="left";ctx.font="800 46px Arial";ctx.fillStyle="#f3e7ce";ctx.fillText(key,x,y);
        ctx.textAlign="right";ctx.font="900 58px Arial";ctx.fillStyle=shown?"#ffe1a0":"#9ba3ad";ctx.fillText(shown?String(raw):"·",x+250,y);
      });
      ctx.restore();
      return canvas;
    }
    async function setCardData(item,fields=[],final=false,stageIndex=0,stageFields=[]){
      host.dataset.cardMesh="updating";host.dataset.cardStage=final?"final":String(stageIndex);
      const clubId=String(item.sourceClubId||"");
      const [flag,crest]=await Promise.all([imageFor("fifa17-identity/nations/"+cardSlug(item.nation||item.nationName)+".png"),imageFor(clubId?(clubId==="112658"?"fifa17-identity/icons/icon-legend.png":"fifa17-identity/clubs/"+clubId+".png"):null)]);
      const nationShown=final||fields.includes("nation");
      roofFlags.forEach(f=>{f.target=nationShown&&flag?1:0;if(f.target)f.mesh.visible=true;});
      if(nationShown&&flag){if(!activeFlagTexture){activeFlagTexture=new T.Texture(flag);activeFlagTexture.colorSpace=T.SRGBColorSpace;activeFlagTexture.needsUpdate=true;}else if(activeFlagTexture.image!==flag){activeFlagTexture.dispose();activeFlagTexture=new T.Texture(flag);activeFlagTexture.colorSpace=T.SRGBColorSpace;activeFlagTexture.needsUpdate=true;}flagMaterial.map=activeFlagTexture;flagMaterial.needsUpdate=true;}
      if(crest&&!clubCoinTexture){const c=document.createElement("canvas");c.width=c.height=512;const x=c.getContext("2d");x.fillStyle="#111216";x.beginPath();x.arc(256,256,245,0,Math.PI*2);x.fill();x.strokeStyle="#f2d07b";x.lineWidth=22;x.stroke();x.fillStyle="#f7f5ed";x.beginPath();x.arc(256,256,174,0,Math.PI*2);x.fill();x.drawImage(crest,128,112,256,288);clubCoinTexture=new T.CanvasTexture(c);clubCoinTexture.colorSpace=T.SRGBColorSpace;clubCoinTexture.anisotropy=aniso;clubCoinFace.map=clubCoinTexture;clubCoinFace.needsUpdate=true;try{renderer.initTexture(clubCoinTexture);}catch(error){}}
      if(fields.includes("overall")&&!playedCardCues.has("overall")){playedCardCues.add("overall");audioFX.play("clue");}
      if(fields.includes("nation")&&!playedCardCues.has("nation")){playedCardCues.add("nation");audioFX.play("nation");}
      if(fields.includes("club")&&!playedCardCues.has("club")){playedCardCues.add("club");audioFX.play("club");clubEffectsStart=elapsed;clubCoinActive=true;clubCoin.visible=true;clubCoinStart=elapsed;sparkBurst(220);confettiBurst(180);beams.forEach(b=>b.material.opacity=.85);fountainLights.forEach(l=>l.intensity=4);}
      const key=String(item.drawId||item.sourceItemId||item.playerName||item.overall)+"|"+clubId+"|"+String(item.nation||item.nationName||"");
      if(key!==preparedCardKey){
        playedCardCues.clear();
        if(preparedCardAtlas){preparedCardAtlas.width=0;preparedCardAtlas.height=0;}
        const cellW=renderer.capabilities.maxTextureSize>=8192&&host.clientWidth>700?1024:512;
        const cellH=Math.round(cellW*745/512),cols=4,rows=2;
        const atlas=document.createElement("canvas");atlas.width=cellW*cols;atlas.height=cellH*rows;
        const atlasCtx=atlas.getContext("2d");
        const stages=Array.from({length:7},(_,i)=>stageFields[i]?.fields||stageFields[i]||[]);
        for(let i=0;i<8;i++){
          const variant=drawCardVariant(item,stages[Math.min(i,6)],i===7,flag,crest);
          atlasCtx.drawImage(variant,(i%cols)*cellW,Math.floor(i/cols)*cellH,cellW,cellH);
          variant.width=0;variant.height=0;
          if(i<7)await new Promise(resolve=>requestAnimationFrame(()=>resolve()));
        }
        preparedCardAtlas=atlas;
        // Replace the GPU texture source rather than mutating CanvasTexture.image in place.
        // WebKit/Firefox can retain the original blank canvas source after initTexture(); a
        // fresh CanvasTexture guarantees the uploaded image is the completed 4x2 atlas.
        cardTexture.dispose();
        cardTexture=new T.CanvasTexture(atlas);
        cardTexture.colorSpace=T.SRGBColorSpace;
        cardTexture.repeat.set(1/cols,1/rows);
        cardTexture.generateMipmaps=true;
        cardTexture.minFilter=T.LinearMipmapLinearFilter;
        cardTexture.magFilter=T.LinearFilter;
        cardTexture.anisotropy=aniso;
        cardTexture.needsUpdate=true;
        cardFaceMat.map=cardTexture;
        cardFaceMat.needsUpdate=true;
        try{renderer.initTexture(cardTexture);}catch(error){console.warn("Card atlas will upload on first use.",error);}
        preparedCardKey=key;
      }
      const index=final?7:Math.max(0,Math.min(6,stageIndex)),col=index%4,row=Math.floor(index/4);
      cardTexture.offset.set(col/4,(1-row)/2);cardTexture.updateMatrix();cardTexture.needsUpdate=true;
      host.dataset.cardMesh="ready";
    }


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
    let opening=null, elapsed=0, lastFrame=performance.now(), pixelRatio=Math.min(window.devicePixelRatio||1,1.1);
    let viewW=1,viewH=1,perfFrames=0,perfMs=0;
    const cardPosition=new T.Vector3(0,1.86,-1.2),lookRest=new T.Vector3(0,2.15,-1.2);
    let bandTop=.9,bandBottom=-.9,qualityStep=0;
    const resize=()=>{
      const w=viewW=Math.max(1,host.clientWidth),h=viewH=Math.max(1,host.clientHeight);
      const hostRect=host.getBoundingClientRect(),topRect=host.parentElement?.querySelector(".round-topline")?.getBoundingClientRect(),bottomRect=host.parentElement?.querySelector("#clue-area")?.getBoundingClientRect();
      const topPx=topRect?Math.max(0,topRect.bottom-hostRect.top+8):8;
      const bottomPx=bottomRect&&!bottomRect.width? h-8 : bottomRect&&bottomRect.height>0?Math.min(h,bottomRect.top-hostRect.top-8):h-8;
      bandTop=1-2*topPx/h;bandBottom=1-2*Math.max(topPx+100,bottomPx)/h;
      const band=Math.max(.28,bandTop-bandBottom),dist=Math.hypot(1.05-cardPosition.y,7.8);
      const fov=Math.max(2*Math.atan(3.5/(dist*band*.96))*180/Math.PI,38);
      camera.fov=Math.min(105,fov);
      const tanH=Math.tan(camera.fov*Math.PI/360);
      lookRest.copy(cardPosition).add(new T.Vector3(0,-(bandTop+bandBottom)/2*tanH*dist-.05,0));
      renderer.setPixelRatio(pixelRatio);renderer.setSize(w,h,false);
      const pw=Math.max(1,Math.floor(w*pixelRatio)),ph=Math.max(1,Math.floor(h*pixelRatio));sceneTarget.setSize(pw,ph);bloomA.forEach((rt,i)=>{const div=bloomDiv*Math.pow(2,i);rt.setSize(Math.max(1,pw/div|0),Math.max(1,ph/div|0));bloomB[i].setSize(Math.max(1,pw/div|0),Math.max(1,ph/div|0));});sparkMat.uniforms.scale.value=ph;
      camera.aspect=w/h;camera.position.set(0,1.05,6.6);
      camera.lookAt(lookRest);camera.updateProjectionMatrix();
    };
    const observer=new ResizeObserver(resize);observer.observe(host);const clueHud=document.getElementById("clue-area");if(clueHud)observer.observe(clueHud);const roundHud=host.parentElement?.querySelector(".round-topline");if(roundHud)observer.observe(roundHud);resize();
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
        if(q.age>1.4){const k=Math.max(0,1-(q.age-1.4)/.5);q.mesh.scale.multiplyScalar(k>0?Math.pow(k,dt*6):0);if(k<=0)q.mesh.visible=false;}
      });
    }
    const camA=new T.Vector3(2.6,1,7.6),camB=new T.Vector3(1.1,.95,6.4),camC=new T.Vector3(.55,1,5.1),camD=new T.Vector3(0,1.05,6.6);
    const lookStand=new T.Vector3(.4,3.2,-30),lookPack=new T.Vector3(0,1.6,-1.2),lookTemp=new T.Vector3();
    function finishOpening(){
      if(!opening)return;
      const current=opening;
      if(!current.burst){
        current.burst=true;audioFX.play("boom");explodePack();sparkBurst(560);confettiBurst(240);
      }
      pack.visible=false;cardGroup.visible=true;cardGroup.position.set(0,1.86,-1.2);cardGroup.rotation.set(0,0,0);cardGroup.scale.setScalar(1.04);
      cardAura.material.opacity=.42;rayMesh.material.opacity=.48;host.dataset.cardVisible="true";camera.position.set(0,1.05,6.6);camera.lookAt(lookRest);
      packMat.emissiveIntensity=0;packLight.intensity=0;cardGlow.intensity=0;
      clearTimeout(current.timer);opening=null;host.dataset.openingStatus="complete";current.resolve();
      try{renderScene();}catch(error){console.warn("Final card render deferred to the next animation frame.",error);}
    }
    function frameLoop(){
      if(!alive)return;
      requestAnimationFrame(frameLoop);
      const now=performance.now(),rawDt=Math.max(0,(now-lastFrame)/1000);lastFrame=now;
      const dt=Math.min(.1,rawDt);elapsed+=dt;
      perfFrames++;perfMs+=Math.min(rawDt,.1)*1000;
      if(perfFrames>=45){
        const avg=perfMs/perfFrames;
        if(!opening){
          const next=avg>65?3:avg>45?2:avg>28?1:avg<16?0:qualityStep;
          if(next!==qualityStep){
            qualityStep=next;
            bloomPasses=[4,3,2,1][qualityStep];bloomDiv=[2,2,4,4][qualityStep];
            const base=Math.min(window.devicePixelRatio||1,1.25);
            pixelRatio=Math.min(base,[1.25,1.1,.98,.85][qualityStep]);
            renderer.shadowMap.enabled=qualityStep<3;sun.castShadow=qualityStep<3;
            resize();
          }
        }
        perfFrames=0;perfMs=0;
      }
      const t=opening?Math.max(0,performance.now()/1000-opening.started):0;
      if(opening){
        // Restore the reference scene's timed landing, charge and fracture cues.
        // These are one-shot cues, so a delayed frame or a manual skip cannot replay them.
        if(t>=1.65&&!opening.sounds.land){opening.sounds.land=true;audioFX.play("land");}
        if(t>=2.3&&!opening.sounds.charge){opening.sounds.charge=true;audioFX.play("charge");}
        if(t>=2.4&&!opening.sounds.crack){opening.sounds.crack=true;audioFX.play("crack");}
        if(t>=2.95&&!opening.sounds.comet){
          opening.sounds.comet=true;audioFX.play("comet");
          // Twin gold comet trails sweep in from the stands and converge on the pack.
          for(const side of [-1,1])for(let i=0;i<90;i++){
            const k=i/90,spread=(Math.random()-.5)*.42;
            emitSpark(side*(7-2.5*k),3.4+spread,1.5+spread,
              -side*(2.5+Math.random()*.35),2.6+Math.random()*.45,-.9,
              i%3===0?[1,.78,.38]:[1,.94,.72],.55+Math.random()*.65,.55+Math.random()*.35);
          }
        }
        // Match the Special Player camera move: low pitch-side approach, then a close-up of the pack.
        if(t<1.6){const k=smooth(t/1.6);camera.position.lerpVectors(camA,camB,k);lookTemp.copy(lookStand).lerp(lookPack,smooth(clamp01((t-.7)/.9)));camera.lookAt(lookTemp);}
        else if(t<3.7){const k=smooth((t-1.6)/2.1);camera.position.lerpVectors(camB,camC,k);camera.lookAt(lookPack);}
        else {const k=smooth((t-3.7)/1.1);camera.position.lerpVectors(camC,camD,k);lookTemp.set(0,1.45,-1.2).lerp(lookRest,k);camera.lookAt(lookTemp);}
        // Restrained, damped impact response at the pack burst; the base camera path is rebuilt each frame.
        const impactAge=Math.max(0,t-3.7),impact=Math.exp(-impactAge*5.2)*clamp01((t-3.66)/.04);
        const chargeShake=smooth((t-2.55)/.9)*(1-smooth((t-3.58)/.12));
        const shake=impact*.052+chargeShake*.006;
        camera.position.x+=Math.sin(t*47)*shake;
        camera.position.y+=Math.cos(t*39)*shake*.62;
        camera.position.z+=Math.sin(t*31)*shake*.28;
        const fall=clamp01((t-.9)/.75),fk=1-Math.pow(1-fall,3);
        pack.visible=t>=.9&&t<3.7;
        if(pack.visible){
          pack.position.set(0,lerp(9,1.78,fk)+Math.sin(t*1.7)*.05*fall,-1.2);
          pack.rotation.set(-.12+(1-fk)*.9,.72*(1-smooth((t-2.2)/1.3)*.45)+Math.sin(t*.6)*.06+(1-fk)*1.6,(1-fk)*.5);
          pack.scale.setScalar(1+.035*Math.sin(t*16)*clamp01((t-2.25)/.2));
        }
        const charge=smooth((t-2.3)/1.4);
        packMat.emissive.setRGB(.45*charge,.27*charge,.08*charge);rayMesh.position.set(0,1.78,-1.62);rayMesh.scale.setScalar(3.5+charge*2.5);rayMesh.material.opacity=charge*charge*.32;rayMesh.rotation.z=t*.5;
        if(t>1.6&&t<3.7&&Math.random()<.9){const a=Math.random()*Math.PI*2,r=.8+Math.random()*.8;emitSpark(Math.cos(a)*r,1.0+Math.random()*1.6,-1.2+Math.sin(a)*r,-Math.sin(a)*1.2,.3+Math.random()*.5,Math.cos(a)*1.2,Math.random()<.6?[1,.84,.48]:[1,.95,.78],.5,.8);}
        packMat.emissiveIntensity=charge*.9;
        crack.material.opacity=clamp01((t-2.4)/.18)*(1-clamp01((t-3.55)/.15));
        crack.scale.x=.05+charge*.12;
        pillar.material.opacity=clamp01((t-2.4)/.45)*(1-clamp01((t-3.55)/.18))*.7;
        pillar.scale.set(.25+charge*.7,18*smooth((t-2.4)/.45),1);
        packLight.intensity=1.5+charge*12;
        cardGlow.intensity=charge*5;
        if(t>=3.7&&!opening.burst){opening.burst=true;audioFX.play("boom");explodePack();sparkBurst(560);confettiBurst(240);pack.visible=false;cardGroup.visible=true;cardGroup.position.set(0,1.22,-1.2);cardGroup.rotation.set(0,Math.PI,0);cardGroup.scale.setScalar(.28);cardAura.material.opacity=.62;rayMesh.material.opacity=.9;beams.forEach(b=>b.material.opacity=0);fountainLights.forEach(l=>l.intensity=0);pillar.material.opacity=0;crack.material.opacity=0;}
        const reveal=smooth((t-3.7)/1.1);if(cardGroup.visible){const e=1-Math.pow(1-reveal,3);cardGroup.position.y=lerp(1.22,1.86,e)+Math.sin(t*2.4)*.025*(1-reveal);cardGroup.rotation.y=Math.PI*(1-e)+Math.sin(t*1.7)*.035*(1-reveal);cardGroup.scale.setScalar(lerp(.28,1.04,e));cardAura.material.opacity=.62-.2*reveal;rayMesh.material.opacity=.9-.35*reveal;}
        if(t>=4.8){audioFX.play("flash");finishOpening();}
      }else{
        if(cardGroup.visible){cardTiltX+=(cardTiltTargetX-cardTiltX)*Math.min(1,dt*7);cardTiltY+=(cardTiltTargetY-cardTiltY)*Math.min(1,dt*7);cardGroup.rotation.x=cardTiltX;cardGroup.rotation.y=Math.sin(elapsed*.55)*.08+cardTiltY;cardGroup.position.y=1.86+Math.sin(elapsed*.9)*.025;cardFoilMat.uniforms.sweep.value=(elapsed*.34)%2.4-.7;cardFoilMat.uniforms.time.value=elapsed;cardAura.rotation.z=elapsed*.035;cardAura.material.opacity=.3+Math.sin(elapsed*1.3)*.08;rayMesh.rotation.z=elapsed*.055;rayMesh.material.opacity=.48+Math.sin(elapsed*.9)*.08;const fxAge=clubEffectsStart<0?99:elapsed-clubEffectsStart,fxFade=1-smooth(fxAge/2.6);beams.forEach((b,i)=>{b.material.opacity=fxFade*Math.max(0,.22+Math.sin(elapsed*.8+i)*.12);});fountainLights.forEach(l=>l.intensity=fxFade*(.8+Math.sin(elapsed*2)*.5));}
        pack.visible=!cardGroup.visible;pack.position.set(0,1.78+Math.sin(elapsed*.75)*.025,-1.2);
        pack.rotation.y=Math.sin(elapsed*.38)*.025;
        packMat.emissiveIntensity=0;crack.material.opacity=0;pillar.material.opacity=0;
      }
      stepChunks(dt);stepFlags(dt);stepClubCoin();
      panoSphere.position.copy(camera.position);
      if(clubEffectsStart>=0&&elapsed-clubEffectsStart<2.6){
        for(const side of [-1,1])if(Math.random()<.9){const a=Math.random()*Math.PI*.8+Math.PI*.1;emitSpark(side*5,.18,-6,Math.cos(a)*side*(1+Math.random()),2.8+Math.random()*2.4,Math.sin(a)*1.2,[1,.78,.38],.55+Math.random()*.8,.7+Math.random()*.7);}
      }
      stepSparks(dt);stepConfetti(dt);renderScene();
    }
    // Compile and warm the visible scene before the user opens the pack. The original
    // Special Player renderer does this deliberately: lazy shader compilation on the
    // first burst is a major source of the hitch the user sees.
    const warmObjects=[...chunks.map(q=>q.mesh),cardGroup,cardAura,rayMesh,clubCoin,confetti,sparkPoints,crack,pillar,...roofFlags.map(f=>f.mesh),...beams];
    const warmVisibility=warmObjects.map(o=>o.visible);
    warmObjects.forEach(o=>{o.visible=true;});
    try {
      if(renderer.compileAsync) await renderer.compileAsync(scene,camera);
      else renderer.compile(scene,camera);
      renderScene();
    } catch(error) { console.warn("Scene shader warm-up fell back to lazy compilation.",error); }
    warmObjects.forEach((o,i)=>{o.visible=warmVisibility[i];});
    frameLoop();
    api={
      unlockAudio(){audioFX.unlock();},
      setCard(item,fields,final=false,stageIndex=0,stageFields=[]){return setCardData(item,fields,final,stageIndex,stageFields);},
      resetPack(){
        const interrupted=opening;if(interrupted?.timer)clearTimeout(interrupted.timer);opening=null;interrupted?.resolve?.();host.dataset.openingStatus="idle";host.dataset.cardVisible="false";cardGroup.visible=false;cardTiltX=cardTiltY=cardTiltTargetX=cardTiltTargetY=0;pointerHeld=false;cardGroup.rotation.set(0,0,0);cardAura.material.opacity=0;rayMesh.material.opacity=0;beams.forEach(b=>b.material.opacity=0);fountainLights.forEach(l=>l.intensity=0);sparksActive=false;burstFlash=0;sparkState.forEach((q,i)=>{q.life=0;sparkAlpha[i]=0;sparkSize[i]=0;});for(const k of ["alpha","size"])sparkGeo.attributes[k].needsUpdate=true;confettiActive=false;confState.forEach(q=>{q.on=false;q.frozen=false;});confState.forEach((q,i)=>{dummy.scale.set(0,0,0);dummy.updateMatrix();confetti.setMatrixAt(i,dummy.matrix);});confetti.instanceMatrix.needsUpdate=true;roofFlags.forEach(f=>{f.target=0;f.drop=0;f.mesh.visible=false;f.mesh.scale.y=.001;});clubCoin.visible=false;clubCoinActive=false;clubEffectsStart=-1;pack.visible=true;pack.rotation.set(0,0,0);pack.scale.setScalar(1);
        pack.position.set(0,1.78,-1.2);packMat.emissiveIntensity=0;packLight.intensity=1.5;cardGlow.intensity=0;
        crack.material.opacity=0;pillar.material.opacity=0;chunks.forEach(q=>{q.mesh.visible=false;q.mesh.scale.setScalar(1);});
        camera.position.set(0,1.05,6.6);camera.lookAt(lookRest);
      },
      openPack(){
        if(opening)return opening.promise;
        audioFX.unlock();audioFX.play("whoosh");
        shuffleBrands();
        chunks.forEach(q=>q.mesh.visible=false);
        pack.visible=true;pack.position.set(0,9,-1.2);pack.rotation.set(-.8,.72,.5);pack.scale.setScalar(1);
        let resolve;const promise=new Promise(done=>resolve=done);
        host.dataset.openingStatus="opening";opening={started:performance.now()/1000,promise,resolve,burst:false,sounds:{},timer:window.setTimeout(finishOpening,6500)};return promise;
      },
      dispose(){alive=false;observer.disconnect();audioFX.dispose();if(preparedCardAtlas){preparedCardAtlas.width=0;preparedCardAtlas.height=0;}renderer.dispose();pmrem?.dispose();environmentTexture?.dispose();sceneTarget.dispose();bloomA.forEach(t=>t.dispose());bloomB.forEach(t=>t.dispose());sparkGeo.dispose();sparkMat.dispose();confGeo.dispose();confMat.dispose();rayTexture.dispose();flagMaterial.dispose();activeFlagTexture?.dispose();roofFlags.forEach(f=>f.mesh.geometry.dispose());beams.forEach(b=>{b.geometry.dispose();b.material.dispose();});fountainLights.forEach(l=>scene.remove(l));rayMesh.geometry.dispose();rayMesh.material.dispose();confetti.dispose();quadGeometry.dispose();brightPass.dispose();blurPass.dispose();compositePass.dispose();adTextures.forEach(t=>t.dispose());adMaterials.forEach(m=>m.dispose());cardTexture.dispose();cardFaceMat.dispose();cardGold.dispose();cardFoilMat.dispose();cardAura.material.dispose();clubCoinTexture?.dispose();clubCoin.geometry.dispose();clubCoinSide.dispose();clubCoinFace.dispose();rayTex.dispose();cardFaceGeo.dispose();cardEdge.geometry.dispose();[pano,left,right,plate,grass,packArt,cardArt,cardBlue,cardBlack,cardSilver,cardBronze].forEach(t=>t.dispose());}
    };
    return true;
  }).catch(error=>{
    console.error("Special Player stadium stage failed to initialize; preserving its original panorama fallback.",error);
    return false;
  });
  return {
    ready,
    resetPack(){api?.resetPack();},
    unlockAudio(){api?.unlockAudio?.();},
    setCard(item,fields,final=false,stageIndex=0,stageFields=[]){return api?.setCard?.(item,fields,final,stageIndex,stageFields);},
    async openPack(){await ready;return api?.openPack?.();},
    dispose(){alive=false;api?.dispose?.();}
  };
}
