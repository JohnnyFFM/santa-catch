/* ---------- 3D: renderer, materials, models, the five worlds ---------- */
const DEG=Math.PI/180,PI=Math.PI;
const cv=$('cv');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
renderer.outputEncoding=THREE.sRGBEncoding;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.5,500);
const C=h=>new THREE.Color(h).convertSRGBToLinear();
const mats={};
function M(c,o){const k=c+'|'+(o?JSON.stringify(o):'');if(mats[k])return mats[k];const p=Object.assign({color:C(c),roughness:.8,metalness:0},o||{});if(p.emissive!==undefined)p.emissive=C(p.emissive);return mats[k]=new THREE.MeshStandardMaterial(p);}
const GEO={sph:new THREE.SphereGeometry(1,24,16),sphL:new THREE.SphereGeometry(1,10,7),box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,18),
  cone:new THREE.ConeGeometry(1,1,20),cone4:new THREE.ConeGeometry(1,1,4),cone7:new THREE.ConeGeometry(1,1,7),cone9:new THREE.ConeGeometry(1,1,9)};
function P(geo,mat,x,y,z,sx,sy,sz,par){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(sx!==undefined)m.scale.set(sx,sy===undefined?sx:sy,sz===undefined?sx:sz);if(par)par.add(m);return m;}
const UP=new THREE.Vector3(0,1,0),_a=new THREE.Vector3(),_b=new THREE.Vector3();
function setLimb(m,ax,ay,az,bx,by,bz,r){_a.set(ax,ay,az);_b.set(bx,by,bz);const l=_a.distanceTo(_b);m.position.copy(_a).add(_b).multiplyScalar(.5);m.scale.set(r,l,r);m.quaternion.setFromUnitVectors(UP,_b.sub(_a).normalize());}
const limb=(mat,ax,ay,az,bx,by,bz,r,par)=>{const m=new THREE.Mesh(GEO.cyl,mat);setLimb(m,ax,ay,az,bx,by,bz,r);if(par)par.add(m);return m;};
const cast=g=>{g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;};

/* textures made on a canvas */
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
const glowTex=canvasTex(128,128,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w);});
const stripeTex=canvasTex(64,8,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#e03434';for(let i=0;i<4;i++)x.fillRect(i*16,0,8,h);});stripeTex.wrapS=THREE.RepeatWrapping;stripeTex.repeat.set(3,1);
const iconCache={};
function iconTex(k){if(iconCache[k])return iconCache[k];return iconCache[k]=canvasTex(160,160,(x,w)=>{x.textAlign='center';x.textBaseline='middle';
  if(k==='x2'){x.font='900 96px "Lilita One","Nunito",sans-serif';x.lineWidth=14;x.strokeStyle='#8a4b00';x.strokeText('×2',w/2,w/2+6);x.fillStyle='#ffe26a';x.fillText('×2',w/2,w/2+6);}
  else{x.font='104px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';x.fillText(PW[k].e,w/2,w/2+8);}});}
function glow(color,size,op){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:new THREE.Color(color),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op===undefined?1:op,fog:false}));s.scale.set(size,size,1);return s;}

/* ---------- lights, sky, snow ---------- */
const hemi=new THREE.HemisphereLight(0xffffff,0x8899bb,.9);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,1);sun.position.set(-5,24,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
{const s=sun.shadow.camera;s.left=-15;s.right=15;s.top=16;s.bottom=-8;s.near=1;s.far=60;sun.shadow.bias=-.0015;sun.shadow.radius=3;}
scene.add(sun);scene.add(sun.target);
scene.fog=new THREE.Fog(0xffffff,30,110);
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 p;uniform vec3 a,b,c;void main(){float h=normalize(p).y;vec3 k=mix(b,a,smoothstep(.02,.6,h));k=mix(c,k,smoothstep(-.12,.1,h));gl_FragColor=vec4(k,1.);}'});
const sky=new THREE.Mesh(new THREE.SphereGeometry(300,24,16),skyMat);sky.renderOrder=-10;scene.add(sky);
const stars=(()=>{const n=420,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=rnd(PI*2),h=rnd(.03,1),r=280;p[i*3]=Math.cos(a)*Math.sqrt(1-h*h)*r;p[i*3+1]=h*r;p[i*3+2]=-Math.abs(Math.sin(a)*Math.sqrt(1-h*h)*r);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,map:glowTex,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));m.renderOrder=-9;scene.add(m);return m;})();
/* particles: one shader for sparkles (additive) and for puffs (normal) */
function makeParts(n,additive){
  const g=new THREE.BufferGeometry(),pos=new Float32Array(n*3),col=new Float32Array(n*3),sa=new Float32Array(n*2);
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('sa',new THREE.BufferAttribute(sa,2));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{k:{value:600}},
    vertexShader:'attribute vec3 color;attribute vec2 sa;varying vec3 vc;varying float va;uniform float k;void main(){vc=color;va=sa.y;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=sa.x*k/-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'varying vec3 vc;varying float va;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,'+(additive?'.05':'.3')+',d)*va;if(a<.01)discard;gl_FragColor=vec4(vc,a);}'});
  const pts=new THREE.Points(g,mat);pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);
  const v=new Float32Array(n*3),life=new Float32Array(n),max=new Float32Array(n),grav=new Float32Array(n),size=new Float32Array(n);let head=0;
  return {mat,emit(x,y,z,vx,vy,vz,l,s,c,gr){const i=head;head=(head+1)%n;pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;v[i*3]=vx;v[i*3+1]=vy;v[i*3+2]=vz;life[i]=max[i]=l;size[i]=s;grav[i]=gr||0;col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;},
    update(dt){for(let i=0;i<n;i++){if(life[i]<=0){sa[i*2+1]=0;continue;}life[i]-=dt;const j=i*3;v[j+1]-=grav[i]*dt;pos[j]+=v[j]*dt;pos[j+1]+=v[j+1]*dt;pos[j+2]+=v[j+2]*dt;const f=Math.max(0,life[i]/max[i]);sa[i*2]=size[i]*(additive?(.4+.6*f):(1.6-.6*f));sa[i*2+1]=additive?f:f*.85;}
      g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=g.attributes.sa.needsUpdate=true;}};
}
const SPK=makeParts(500,true),PUF=makeParts(260,false);
const _c=new THREE.Color();
function burst(x,y,z,hex,n,sp,size){_c.set(hex);for(let i=0;i<n;i++){const a=rnd(PI*2),s=rnd(.3,1)*(sp||5);SPK.emit(x,y,z,Math.cos(a)*s,Math.sin(a)*s+1.5,rnd(-1,1)*s*.4,rnd(.35,.8),(size||.5)*rnd(.6,1.2),_c,7);}}
function puff(x,y,z,hex,n,sp,size){_c.set(hex);for(let i=0;i<n;i++){const a=rnd(PI),s=rnd(.3,1)*(sp||2.5);PUF.emit(x+rnd(-.2,.2),y,z+rnd(-.2,.2),Math.cos(a)*s,Math.sin(a)*s*.9+.4,rnd(-1,1)*s*.5,rnd(.4,.8),(size||.6)*rnd(.7,1.3),_c,3);}}
/* falling snow */
const SNOW=(()=>{const n=520,p=new Float32Array(n*3),sp=new Float32Array(n),ph=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=rnd(-26,26);p[i*3+1]=rnd(0,24);p[i*3+2]=rnd(-22,8);sp[i]=rnd(.8,2.2);ph[i]=rnd(6.3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.22,map:glowTex,transparent:true,opacity:.9,depthWrite:false}));m.frustumCulled=false;m.renderOrder=4;scene.add(m);
  return {m,amt:1,wind:0,update(dt,t){for(let i=0;i<n;i++){const j=i*3;p[j+1]-=sp[i]*dt*1.3;p[j]+=(Math.sin(t*.9+ph[i])*.5+this.wind*3)*dt;if(p[j+1]<0){p[j+1]=24;p[j]=rnd(-26,26);}if(p[j]>26)p[j]-=52;else if(p[j]<-26)p[j]+=52;}g.attributes.position.needsUpdate=true;}};})();

/* ---------- Santa, after the children's drawing: egg head, purple mask band and nose, flared coat, floating pompom ---------- */
function makeSanta(o){
  o=o||{};const g=new THREE.Group(),body=new THREE.Group();g.add(body);
  const red=M(0xd83a33,{roughness:.7}),dred=M(0x9c231f),white=M(0xffffff,{roughness:.95}),skin=M(0xfff3e6),purple=M(0x9a5cab),dpurple=M(0x6a3d7d),boot=M(0x2e2e36,{roughness:.5}),leg=M(0x5a5a66),black=M(0x1c1c22,{roughness:.3});
  const mkLeg=s=>{const p=new THREE.Group();p.position.set(.2*s,.62,0);P(GEO.cyl,leg,0,-.24,0,.09,.48,.09,p);P(GEO.sph,boot,0,-.5,.07,.17,.12,.25,p);body.add(p);return p;};
  const legL=mkLeg(-1),legR=mkLeg(1);
  const coat=new THREE.Mesh(new THREE.CylinderGeometry(.36,.66,1,24),red);coat.position.y=1;body.add(coat);
  const hem=P(new THREE.TorusGeometry(.66,.1,10,28),white,0,.52,0,1,1,1,body);hem.rotation.x=PI/2;
  [[.76,.585],[1,.51],[1.24,.44]].forEach(b=>P(GEO.sph,dred,0,b[0],b[1]+.015,.06,.06,.04,body));
  const head=new THREE.Group();head.position.set(0,1.82,0);body.add(head);
  P(GEO.sph,skin,0,0,0,.46,.38,.4,head);
  P(GEO.sph,purple,0,.07,.19,.41,.125,.27,head);
  for(const s of [-1,1]){P(GEO.sph,black,.15*s,.085,.435,.055,.055,.04,head);P(GEO.sph,white,.165*s,.105,.47,.018,.018,.012,head);}
  P(GEO.sph,dpurple,0,-.07,.41,.085,.075,.08,head);
  const smile=P(new THREE.TorusGeometry(.13,.024,8,16,PI*.7),dpurple,0,-.1,.375,1,1,1,head);smile.rotation.z=-PI*.85;
  const hat=new THREE.Group();hat.position.set(0,.27,0);head.add(hat);
  const cone=P(GEO.cone,red,.07,.4,0,.37,.82,.37,hat);cone.rotation.z=-.13;
  const brim=P(new THREE.TorusGeometry(.38,.085,10,24),white,0,.02,0,1,1,1,hat);brim.rotation.x=PI/2;
  const pom=P(GEO.sph,white,.19,1.0,0,.13,.13,.13,hat);
  /* Rudolph mode: antlers and a glowing nose */
  const ant=new THREE.Group();hat.add(ant);ant.visible=false;const am=M(0x8a5a2b);
  for(const s of [-1,1]){limb(am,.3*s,.1,0,.52*s,.6,0,.035,ant);limb(am,.42*s,.36,0,.62*s,.44,0,.03,ant);limb(am,.48*s,.5,0,.4*s,.72,0,.028,ant);}
  const rnose=P(GEO.sph,M(0xff2a2a,{emissive:0xff0000,emissiveIntensity:1.2}),0,-.07,.42,.11,.11,.11,head);rnose.visible=false;const rglow=glow(0xff3020,1.3,.8);rglow.position.set(0,-.07,.5);rnose.add(rglow);rglow.scale.set(9,9,1);
  const splat=P(GEO.sph,M(0x7a4a22,{roughness:.5}),-.05,.36,.12,.3,.12,.26,hat);splat.visible=false;
  /* arms; with the sack the hands hold its rim */
  const armL=new THREE.Mesh(GEO.cyl,red),armR=new THREE.Mesh(GEO.cyl,red),handL=P(GEO.sph,red,0,0,0,.1),handR=P(GEO.sph,red,0,0,0,.1);body.add(armL,armR,handL,handR);
  const cuffL=P(GEO.sph,white,0,0,0,.11,.06,.11),cuffR=P(GEO.sph,white,0,0,0,.11,.06,.11);body.add(cuffL,cuffR);
  let sack=null;
  if(!o.noSack){
    sack=new THREE.Group();sack.position.set(0,.45,.62);body.add(sack);
    const sm=M(0xb9824c,{side:THREE.DoubleSide,roughness:.95});
    sack.add(new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.3,.02],[.5,.2],[.57,.48],[.5,.74],[.5,.86],[.6,.95]].map(p=>new THREE.Vector2(p[0],p[1])),24),sm));
    const hole=P(new THREE.CircleGeometry(.5,24),M(0x3a2413),0,.82,0,1,1,1,sack);hole.rotation.x=-PI/2;
    const rim=P(new THREE.TorusGeometry(.6,.05,8,24),M(0xd9a468),0,.95,0,1,1,1,sack);rim.rotation.x=PI/2;
    P(GEO.box,M(0x8c5a30),.18,.42,.53,.2,.2,.03,sack).rotation.z=.2;
  }
  /* umbrella (the shield) */
  const umb=new THREE.Group();umb.position.set(0,3.25,.2);g.add(umb);umb.visible=false;
  const can=new THREE.Mesh(new THREE.SphereGeometry(1.7,10,6,0,PI*2,0,PI*.36),M(0xb98cff,{side:THREE.DoubleSide,roughness:.5,flatShading:true}));can.position.y=-1.0;umb.add(can);
  P(GEO.cyl,M(0x6a4a2b),0,-.55,0,.035,1.9,.035,umb);P(GEO.sph,M(0xffe26a),0,.72,0,.09,.09,.09,umb);
  const ring=P(new THREE.TorusGeometry(1,.035,6,32),new THREE.MeshBasicMaterial({color:0xff7a8a,transparent:true,opacity:.7,fog:false}),0,1.2,.62,1,1,1,g);ring.rotation.x=PI/2;ring.visible=false;
  cast(g);umb.traverse(m=>{m.castShadow=false;});
  const S={g,body,head,hat,pom,legL,legR,sack,umb,ant,rnose,splat,ring,ph:0,sackS:1,pulse:0,jump:0,
    /* vx sideways speed, big 0..1 grown sack */
    pose(dt,t,vx,big){
      const sp=Math.abs(vx),amp=Math.min(1,sp/6);S.ph+=sp*dt*1.5+dt*.5*amp;
      const sw=Math.sin(S.ph)*.75*amp;legL.rotation.x=sw;legR.rotation.x=-sw;
      body.rotation.z=clamp(-vx*.018,-.3,.3);body.rotation.y=clamp(vx*.05,-.6,.6);
      S.jump=Math.max(0,S.jump-dt*1.6);const j=S.jump>0?Math.sin(clamp(1-S.jump,0,1)*PI)*1.2:0;
      body.position.y=Math.abs(Math.sin(S.ph))*.07*amp+Math.sin(t*2.2)*.012+j;
      head.rotation.x=-.12+Math.sin(t*1.7)*.03;head.rotation.z=Math.sin(t*1.3)*.04-body.rotation.z*.6;
      pom.position.y=1.0+Math.sin(t*3)*.05;pom.position.x=.19-clamp(vx*.012,-.12,.12);
      S.pulse=Math.max(0,S.pulse-dt*4);
      let rx=.6,ry=1.4,rz=.62;
      if(sack){S.sackS=lerp(S.sackS,1+big*.42,Math.min(1,dt*8));const q=1+Math.sin(S.pulse*PI)*.18;sack.scale.set(S.sackS*q,(1+(S.sackS-1)*.2)/q,S.sackS*q);rx=.6*S.sackS*q;ry=.45+.95*sack.scale.y;}
      else{rx=.42;ry=1.05;rz=.5;}
      setLimb(armL,-.36,1.36,.05,-rx,ry,rz,.085);setLimb(armR,.36,1.36,.05,rx,ry,rz,.085);
      handL.position.set(-rx,ry,rz);handR.position.set(rx,ry,rz);cuffL.position.set(-rx*.93,ry-.02,rz-.08);cuffR.position.set(rx*.93,ry-.02,rz-.08);
    }};
  return S;
}

/* ---------- things that fall ---------- */
const GIFT_COL=[[0xe84a4a,0xffe26a],[0x39b56a,0xffffff],[0x3d8be0,0xffe26a],[0x9a5cab,0xffffff],[0xff8a3d,0xffffff],[0x23b5b0,0xffe26a],[0xff6fa5,0xffffff]];
function makeGift(i,gold){
  const g=new THREE.Group(),[c,r]=GIFT_COL[i%GIFT_COL.length],[w,h,d]=[[.62,.62,.62],[.82,.46,.6],[.5,.78,.5]][i%3];
  const bm=gold?M(0xffc93a,{metalness:.55,roughness:.28,emissive:0x8a5a00,emissiveIntensity:.6}):M(c,{roughness:.55}),rm=gold?M(0xffffff,{roughness:.4}):M(r,{roughness:.5});
  P(GEO.box,bm,0,0,0,w,h,d,g);P(GEO.box,rm,0,0,0,w*1.03,h*1.03,d*.2,g);P(GEO.box,rm,0,0,0,w*.2,h*1.03,d*1.03,g);
  for(const s of [-1,1])P(GEO.sph,rm,.12*s,h/2+.07,0,.14,.09,.1,g).rotation.z=.5*s;
  P(GEO.sph,rm,0,h/2+.05,0,.06,.06,.06,g);
  if(gold){const s=glow(0xffd24a,2.2,.55);g.add(s);}
  return cast(g);
}
function makeBauble(i){const g=new THREE.Group();P(GEO.sph,M([0xe84a4a,0x3d8be0,0x39b56a,0xb04acb][i%4],{metalness:.5,roughness:.22}),0,0,0,.34,.34,.34,g);P(GEO.cyl,M(0xffc93a,{metalness:.6,roughness:.3}),0,.36,0,.09,.1,.09,g);
  const r=P(new THREE.TorusGeometry(.06,.015,6,12),M(0xffc93a,{metalness:.6,roughness:.3}),0,.45,0,1,1,1,g);return cast(g);}
function makeCane(){const g=new THREE.Group(),cv3=new THREE.CatmullRomCurve3([[0,-.45,0],[0,.18,0],[.04,.36,0],[.18,.45,0],[.31,.37,0],[.35,.22,0]].map(p=>new THREE.Vector3(p[0]-.15,p[1],p[2])));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(cv3,24,.075,8),new THREE.MeshStandardMaterial({map:stripeTex,roughness:.4})));return cast(g);}
function makeHeart(){const s=new THREE.Shape();s.moveTo(0,-.42);s.bezierCurveTo(-.62,.02,-.5,.5,-.2,.5);s.bezierCurveTo(-.06,.5,0,.4,0,.3);s.bezierCurveTo(0,.4,.06,.5,.2,.5);s.bezierCurveTo(.5,.5,.62,.02,0,-.42);
  const geo=new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:3});geo.translate(0,0,-.08);
  const g=new THREE.Group();g.add(new THREE.Mesh(geo,M(0xff3358,{emissive:0x7a0018,emissiveIntensity:.7,roughness:.3})));g.add(glow(0xff4466,2,.5));return cast(g);}
function makePoo(){const g=new THREE.Group(),b=M(0x7a4a22,{roughness:.55}),w=M(0xffffff),k=M(0x1c1c22);
  P(GEO.sph,b,0,0,0,.34,.2,.34,g);P(GEO.sph,b,0,.2,0,.25,.17,.25,g);P(GEO.sph,b,0,.37,0,.16,.13,.16,g);P(GEO.cone,b,.03,.52,0,.07,.16,.07,g).rotation.z=-.3;
  for(const s of [-1,1]){P(GEO.sph,w,.1*s,.2,.215,.065,.075,.04,g);P(GEO.sph,k,.1*s,.19,.25,.03,.035,.02,g);}
  return cast(g);}
function makePow(k){const g=new THREE.Group(),c=PW[k].c;g.add(glow(c,2.6,.6));
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:iconTex(k),transparent:true,depthWrite:false,fog:false}));sp.scale.set(.8,.8,1);g.add(sp);
  const b=P(GEO.sph,new THREE.MeshStandardMaterial({color:C(c),transparent:true,opacity:.3,roughness:.08,metalness:.1,depthWrite:false}),0,0,0,.56,.56,.56,g);b.castShadow=true;
  P(GEO.sph,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false}),-.2,.24,.42,.09,.06,.03,g);
  return g;}
/* ---------- birds ---------- */
const BIRD={pig:{b:0x8d9bb5,w:0x6c7a97,h:0x7f8dab,k:0xf2a43a,s:1},gull:{b:0xffffff,w:0xaeb9c9,h:0xffffff,k:0xffb02e,s:1.15},crow:{b:0x2e2e3a,w:0x1f1f29,h:0x2e2e3a,k:0x55555f,s:1.05},plop:{b:0xffffff,w:0x9aa7ba,h:0xffffff,k:0xff9a1e,s:2.3}};
function makeBird(type){
  const c=BIRD[type],g=new THREE.Group(),n=new THREE.Group();g.add(n);n.scale.setScalar(c.s);
  const bm=M(c.b),wm=M(c.w),hm=M(c.h),km=M(c.k),w=M(0xffffff),k=M(0x1c1c22);
  P(GEO.sph,bm,0,0,0,.5,.34,.36,n);P(GEO.sph,hm,.42,.2,0,.23,.23,.23,n);
  P(GEO.cone,km,.7,.17,0,.08,.22,.08,n).rotation.z=-PI/2;
  for(const s of [-1,1]){P(GEO.sph,w,.52,.27,.17*s,.065,.065,.05,n);P(GEO.sph,k,.55,.27,.2*s,.034,.034,.03,n);P(GEO.cyl,km,.05,-.36,.1*s,.02,.12,.02,n);}
  P(GEO.box,wm,-.55,.06,0,.34,.05,.3,n).rotation.z=.35;
  const wings=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(-.02,.12,.28*s);P(GEO.box,wm,0,0,.34*s,.44,.045,.68,p);n.add(p);return p;});
  if(type==='plop'){const bk=M(0x1c1c22,{roughness:.4});P(GEO.cyl,bk,.4,.43,0,.34,.03,.34,n);P(GEO.cyl,bk,.4,.52,0,.19,.16,.19,n);P(GEO.sph,M(0xffffff),.5,.53,.17,.045,.045,.02,n);
    P(GEO.sph,bk,.55,.27,.2,.06,.06,.035,n);const sc=P(new THREE.TorusGeometry(.2,.05,6,14),M(0xe03434),.3,.02,0,1,1,1,n);sc.rotation.y=PI/2;sc.rotation.x=.3;}
  cast(g);return {g,wings,type};
}
/* ---------- reindeer and sleigh (films) ---------- */
function makeDeer(rud){
  const g=new THREE.Group(),br=M(0xa06e3e),dk=M(0x5e3d1f),cr=M(0xe9d3b0);
  P(GEO.sph,br,0,1,0,.66,.38,.36,g);P(GEO.sph,cr,-.05,.9,0,.5,.26,.3,g);
  limb(br,.42,1.12,0,.74,1.58,0,.15,g);P(GEO.sph,br,.84,1.7,0,.25,.21,.2,g);P(GEO.sph,br,1.04,1.63,0,.15,.12,.13,g);
  const nose=P(GEO.sph,rud?M(0xff2a2a,{emissive:0xff0000,emissiveIntensity:1.3}):dk,1.18,1.65,0,rud?.09:.06,rud?.09:.06,rud?.09:.06,g);if(rud){const s=glow(0xff3020,1.6,.9);s.position.copy(nose.position);g.add(s);}
  for(const s of [-1,1]){P(GEO.sph,M(0x1c1c22),.98,1.76,.15*s,.04,.045,.03,g);P(GEO.sph,br,.74,1.86,.2*s,.06,.12,.04,g).rotation.x=.5*s;
    limb(dk,.8,1.86,.1*s,.7,2.3,.26*s,.03,g);limb(dk,.74,2.08,.18*s,.9,2.3,.3*s,.025,g);limb(dk,.72,2.2,.23*s,.56,2.42,.3*s,.022,g);}
  P(GEO.sph,cr,-.66,1.1,0,.1,.12,.1,g);
  const legs=[[.38,.16],[.38,-.16],[-.4,.16],[-.4,-.16]].map(q=>{const p=new THREE.Group();p.position.set(q[0],.85,q[1]);P(GEO.cyl,br,0,-.36,0,.06,.72,.06,p);P(GEO.cyl,dk,0,-.76,0,.07,.1,.07,p);g.add(p);return p;});
  const band=P(new THREE.TorusGeometry(.24,.04,6,16),M(0xd83a33),.5,1.3,0,1,1,1,g);band.rotation.y=PI/2;band.rotation.x=.6;P(GEO.sph,M(0xffc93a,{metalness:.7,roughness:.3}),.6,1.12,0,.06,.06,.06,g);
  cast(g);return {g,legs};
}
function makeSleigh(){
  const g=new THREE.Group(),red=M(0xc62f2f,{roughness:.35}),gold=M(0xffc93a,{metalness:.7,roughness:.3}),dk=M(0x7a1f1f);
  P(GEO.box,red,0,.72,0,2.5,.55,1.3,g);P(GEO.box,red,-1.15,1.3,0,.22,1.2,1.3,g);P(GEO.box,dk,.1,.95,0,1.9,.1,1.05,g);
  const fr=P(GEO.cyl,red,1.25,1.0,0,.52,1.3,.52,g);fr.rotation.x=PI/2;P(GEO.box,gold,0,1.0,.66,2.5,.07,.04,g);P(GEO.box,gold,0,1.0,-.66,2.5,.07,.04,g);
  for(const s of [-1,1]){P(GEO.box,gold,-.1,.14,.52*s,3,.08,.1,g);const c=P(new THREE.TorusGeometry(.32,.045,6,14,PI),gold,1.4,.46,.52*s,1,1,1,g);c.rotation.z=-PI/2;limb(gold,-.8,.14,.52*s,-.8,.5,.52*s,.035,g);limb(gold,.6,.14,.52*s,.6,.5,.52*s,.035,g);}
  /* the sack on the back with presents peeking out */
  const sk=new THREE.Group();sk.position.set(-.5,.95,0);g.add(sk);
  sk.add(new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.45,.03],[.7,.3],[.78,.7],[.66,1.05],[.7,1.2]].map(p=>new THREE.Vector2(p[0],p[1])),20),M(0xb9824c,{side:THREE.DoubleSide,roughness:.95})));
  const top=new THREE.Group();top.position.y=1.15;sk.add(top);
  [[-.25,.05,.1,0],[.22,.1,-.12,2],[0,.3,.05,4],[.05,.02,.3,1]].forEach(q=>{const p=makeGift(q[3]);p.position.set(q[0],q[1],q[2]);p.rotation.set(rnd(-.4,.4),rnd(3),rnd(-.4,.4));p.scale.setScalar(.8);top.add(p);});
  cast(g);return {g,sack:sk,top};
}

/* ---------- scenery pieces ---------- */
function pine(h,par,x,z,snowy){const g=new THREE.Group(),gm=M(0x2f7d4f,{flatShading:true}),sm=M(0xffffff,{flatShading:true});P(GEO.cyl,M(0x6b4a2b),0,h*.12,0,h*.05,h*.24,h*.05,g);
  for(let k=0;k<3;k++){const r=h*.3*(1-k*.24),y=h*(.36+k*.2),hh=h*.36;P(GEO.cone9,gm,0,y,0,r,hh,r,g);if(snowy!==false)P(GEO.cone9,sm,0,y+hh*.21,0,r*.6,hh*.6,r*.6,g);}
  g.position.set(x,0,z);g.rotation.y=rnd(6);par.add(g);return g;}
function house(par,x,z,w,h,col,lit,rot){const g=new THREE.Group();P(GEO.box,M(col),0,h/2,0,w,h,w*.9,g);
  const rf=P(GEO.cone4,M(0x8f4a3a),0,h+w*.3,0,w*.82,w*.6,w*.76,g);rf.rotation.y=PI/4;const sn=P(GEO.cone4,M(0xffffff),0,h+w*.42,0,w*.6,w*.44,w*.56,g);sn.rotation.y=PI/4;
  const wm=M(0xffd97a,{emissive:0xffb347,emissiveIntensity:lit?1.5:.3});for(const s of [-1,1])P(GEO.box,wm,w*.24*s,h*.6,w*.455,w*.2,h*.22,.04,g);
  P(GEO.box,M(0x6b3f24),0,h*.2,w*.455,w*.2,h*.4,.04,g);P(GEO.box,M(0x9a5a48),w*.25,h+w*.5,-.1,w*.13,w*.4,w*.13,g);P(GEO.box,M(0xffffff),w*.25,h+w*.71,-.1,w*.17,.08,w*.17,g);
  if(lit){const s=glow(0xffc060,w*2.2,.35);s.position.set(0,h*.6,w*.6);g.add(s);}
  g.position.set(x,0,z);g.rotation.y=rot||0;par.add(g);return g;}
function snowman(par,x,z){const g=new THREE.Group(),w=M(0xffffff),k=M(0x1c1c22);P(GEO.sph,w,0,.5,0,.55,.52,.55,g);P(GEO.sph,w,0,1.2,0,.4,.38,.4,g);P(GEO.sph,w,0,1.75,0,.28,.28,.28,g);
  P(GEO.cone,M(0xff8a3d),0,1.75,.36,.05,.28,.05,g).rotation.x=PI/2;for(const s of [-1,1])P(GEO.sph,k,.1*s,1.83,.25,.035,.035,.035,g);
  const sc=P(new THREE.TorusGeometry(.26,.07,6,16),M(0xe03434),0,1.5,0,1,1,1,g);sc.rotation.x=PI/2;P(GEO.cyl,k,0,2.0,0,.3,.04,.3,g);P(GEO.cyl,k,0,2.16,0,.19,.3,.19,g);
  const am=M(0x6b4a2b);limb(am,.35,1.25,0,.85,1.6,.1,.03,g);limb(am,-.35,1.25,0,-.85,1.5,.1,.03,g);g.position.set(x,0,z);par.add(g);return g;}
function lamp(par,x,z){const g=new THREE.Group();P(GEO.cyl,M(0x2b2b36),0,1.5,0,.06,3,.06,g);P(GEO.sph,M(0xffe9a8,{emissive:0xffc860,emissiveIntensity:2}),0,3.1,0,.22,.22,.22,g);const s=glow(0xffc860,3.2,.6);s.position.y=3.1;g.add(s);g.position.set(x,0,z);par.add(g);return g;}
function cloud(par,x,y,z,s,col){const g=new THREE.Group(),m=M(col||0xffffff,{roughness:1,emissive:col||0xffffff,emissiveIntensity:.18});const n=4+(Math.random()*3|0);
  for(let i=0;i<n;i++)P(GEO.sphL,m,(i-n/2+.5)*.9+rnd(-.2,.2),rnd(-.15,.3),rnd(-.4,.4),rnd(.7,1.15),rnd(.5,.8),rnd(.6,.9),g);g.position.set(x,y,z);g.scale.setScalar(s);par.add(g);return g;}
function mountain(par,x,z,r,h,col){const g=new THREE.Group();P(GEO.cone7,M(col,{flatShading:true}),0,h/2,0,r,h,r,g);P(GEO.cone7,M(0xffffff,{flatShading:true}),0,h*.8,0,r*.41,h*.41,r*.41,g);g.position.set(x,0,z);g.rotation.y=rnd(6);par.add(g);return g;}
function ground(par,col,bumps){const geo=new THREE.PlaneGeometry(140,70,56,28);geo.rotateX(-PI/2);const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)-24;const k=ss(-3.5,-12,z);p.setY(i,k*bumps*(Math.sin(x*.21+1.3)*Math.cos(z*.17)*1.1+Math.sin(x*.07+z*.11)*1.6+.6));}
  geo.computeVertexNormals();const m=new THREE.Mesh(geo,M(col,{roughness:.95}));m.position.z=-24;m.receiveShadow=true;par.add(m);return m;}
function moon(par,x,y,z,r){const m=new THREE.Mesh(GEO.sph,new THREE.MeshBasicMaterial({color:0xfff6d8,fog:false}));m.position.set(x,y,z);m.scale.setScalar(r);par.add(m);const s=glow(0xcfe0ff,r*7,.5);s.position.set(x,y,z+1);par.add(s);return m;}

/* ---------- the five worlds ---------- */
const WORLDS=[
 {sky:[0x3f97e3,0xa9d9f5,0xf0f9ff],fog:0xe4f3fc,hemi:[0xffffff,0xb4c8e6,.62],sun:[0xfff1dc,.62],snow:1,stars:0,ico:'🏠',col:'#3d9be0',
  build(g){ground(g,0xe9f1fc,1);
    house(g,-9,-9,4.2,3,0xd9534a,false,.25);house(g,-2.5,-12,4.6,3.3,0x4f9a6a,false,-.1);house(g,6,-10,4,3,0xe7b34a,false,-.3);house(g,14,-13,4.4,3.2,0x4d86c9,false,.1);house(g,-17,-13,4.4,3.2,0xc77fb3,false,.2);
    for(let i=0;i<26;i++)pine(rnd(2.6,5.5),g,rnd(-34,34),rnd(-34,-15));
    for(const x of [-13.5,-6,1.8,10,19,-22])pine(rnd(2.4,3.4),g,x+rnd(-.6,.6),rnd(-8,-6));
    snowman(g,-5.2,-4.6).rotation.y=.4;snowman(g,10.6,-5.5).rotation.y=-.5;
    const t=pine(7.5,g,2.2,-7.2);const cols=[0xff4a4a,0xffe26a,0x4ad2ff,0xff7ad9];for(let i=0;i<16;i++){const a=i*2.4,k=i/16,r=2.1*(1-k*.85);P(GEO.sph,M(cols[i%4],{emissive:cols[i%4],emissiveIntensity:1.2}),Math.cos(a)*r,2.4+k*4.6,Math.sin(a)*r,.13,.13,.13,t);}
    const st=glow(0xffe26a,2.6,1);st.position.set(0,7.7,0);t.add(st);
    for(let i=0;i<5;i++)mountain(g,-44+i*22+rnd(-4,4),rnd(-58,-50),rnd(12,18),rnd(10,17),0xb9d2ee);
    for(let i=0;i<6;i++)cloud(g,rnd(-40,40),rnd(15,24),rnd(-50,-35),rnd(1.6,3));}},
 {sky:[0x5466c4,0xf5a3b6,0xffe6cf],fog:0xf7cdc8,hemi:[0xffe0e6,0x9aa0d4,.62],sun:[0xffc7a0,.66],snow:.7,stars:0,ico:'🌲',col:'#2f9a62',
  build(g){ground(g,0xfff1f1,1.2);
    for(let i=0;i<60;i++)pine(rnd(4,10),g,rnd(-40,40),rnd(-44,-9));
    for(const x of [-15,-10.5,-6.5,6.8,11,16,21,-21])pine(rnd(5,8.5),g,x+rnd(-.8,.8),rnd(-7.5,-5));
    for(let i=0;i<4;i++){const l=P(GEO.cyl,M(0x7a5232),rnd(-12,12),.3,rnd(-5,-3.4),.3,rnd(1.6,2.6),.3,g);l.rotation.z=PI/2;l.rotation.y=rnd(-.5,.5);P(GEO.sph,M(0xffffff),l.position.x,.6,l.position.z,.9,.14,.34,g);}
    for(let i=0;i<5;i++)mountain(g,-48+i*24+rnd(-5,5),rnd(-62,-54),rnd(14,20),rnd(12,20),0xc79ac0);
    const s=glow(0xffd0a0,60,.55);s.position.set(14,10,-70);g.add(s);
    for(let i=0;i<5;i++)cloud(g,rnd(-40,40),rnd(16,25),rnd(-52,-38),rnd(1.6,3),0xffd9e0);}},
 {sky:[0x070d2e,0x1d2c6c,0x4558a8],fog:0x26357a,hemi:[0xa9bbff,0x424a80,.8],sun:[0xc4d3ff,.5],snow:.8,stars:1,ico:'🌙',col:'#5a55b8',
  build(g){ground(g,0xdfe6ff,.5);
    const cols=[0x8a5a6e,0x5c6f9a,0x7a6a55,0x5f8a7a,0x94627a,0x66709f];
    for(let i=0;i<9;i++)house(g,-26+i*6.5+rnd(-.6,.6),rnd(-11.5,-9),rnd(4.4,5.4),rnd(3.4,6.2),cols[i%6],true,rnd(-.08,.08));
    for(let i=0;i<10;i++)house(g,-34+i*7.5,rnd(-22,-18),rnd(5,6.5),rnd(6,10),cols[(i+2)%6],true,0);
    for(const x of [-12,-4,4,12,20,-20])lamp(g,x,-5.4);
    for(let i=0;i<7;i++)pine(rnd(2.6,4.2),g,rnd(-24,24),rnd(-7,-5.8));
    moon(g,-16,24,-90,5.5);
    for(let i=0;i<5;i++)cloud(g,rnd(-45,45),rnd(18,28),rnd(-70,-50),rnd(2,3.4),0x5d6bb0);}},
 {sky:[0x0c1a48,0x2a66a6,0xa9e8e0],fog:0x86bfd3,hemi:[0xc8ecff,0x6c82b8,.64],sun:[0xeaf7ff,.6],snow:1.4,stars:1,ico:'🏔️',col:'#2b9db0',
  build(g,w){ground(g,0xeefaff,1.6);
    for(let i=0;i<7;i++)mountain(g,-54+i*18+rnd(-4,4),rnd(-36,-26),rnd(10,15),rnd(15,26),0x7fa3cf);
    for(let i=0;i<6;i++)mountain(g,-50+i*20+rnd(-4,4),rnd(-62,-50),rnd(16,22),rnd(24,38),0x6485bd);
    for(let i=0;i<12;i++)pine(rnd(2.4,4.6),g,rnd(-30,30),rnd(-16,-6.5));
    const ice=M(0xbfefff,{roughness:.12,metalness:.2,emissive:0x3a8fb8,emissiveIntensity:.45,flatShading:true});
    for(let i=0;i<14;i++){const c=P(GEO.cone4,ice,rnd(-22,22),rnd(.6,1.4),rnd(-6.5,-4.2),rnd(.25,.55),rnd(1.4,3.2),rnd(.25,.55),g);c.rotation.z=rnd(-.25,.25);c.rotation.y=rnd(3);}
    /* northern lights */
    w.aur=[];for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(150,26,48,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,
      uniforms:{t:{value:0},c:{value:new THREE.Color([0x3dffb0,0x58c8ff,0xb06aff][i])},o:{value:i*2.1}},
      vertexShader:'uniform float t,o;varying vec2 u;void main(){u=uv;vec3 p=position;p.z+=sin(p.x*.06+t*.5+o)*6.;p.y+=sin(p.x*.11+t*.8+o)*2.2;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader:'uniform vec3 c;uniform float t,o;varying vec2 u;void main(){float r=.5+.5*sin(u.x*60.+t*1.3+o*3.);float a=smoothstep(0.,.25,u.y)*smoothstep(1.,.2,u.y)*(.25+.5*r)*smoothstep(0.,.1,u.x)*smoothstep(1.,.9,u.x);gl_FragColor=vec4(c*a*.75,a);}'}));
      m.position.set(rnd(-10,10),40+i*5,-110-i*8);g.add(m);w.aur.push(m);}},
  tick(w,t){if(w.aur)for(const m of w.aur)m.material.uniforms.t.value=t;}},
 {sky:[0x17134c,0x6a4cad,0xffb8d2],fog:0xcaa6dc,hemi:[0xffe9f6,0x9088d6,.66],sun:[0xfff0e2,.6],snow:.35,stars:1,ico:'☁️',col:'#b765c9',
  build(g,w){const m=new THREE.Mesh(new THREE.PlaneGeometry(160,70),M(0xffffff,{roughness:1,emissive:0xd9c8ff,emissiveIntensity:.25}));m.rotation.x=-PI/2;m.position.z=-24;m.receiveShadow=true;g.add(m);
    w.puffs=[];for(let i=0;i<34;i++){const c=cloud(g,rnd(-34,34),rnd(-.2,.5),rnd(-30,-3.2),rnd(1.3,3.2),i%3?0xffffff:0xffe3f1);w.puffs.push(c);}
    for(let i=0;i<9;i++)cloud(g,-18+i*4.6+rnd(-.5,.5),-.35,rnd(2.2,3.4),rnd(1.1,1.5));
    for(let i=0;i<10;i++)cloud(g,rnd(-50,50),rnd(8,26),rnd(-75,-40),rnd(2.4,5),0xffd4ea);
    moon(g,17,26,-95,9);
    w.shoot=glow(0xffffff,1.6,1);g.add(w.shoot);},
  tick(w,t){if(w.puffs)for(let i=0;i<w.puffs.length;i++)w.puffs[i].position.y+=Math.sin(t*.6+i)*.0015;if(w.shoot){const k=(t*.25)%1;w.shoot.position.set(-60+k*150,34-k*16,-100);w.shoot.material.opacity=k<.25?Math.sin(k*4*PI):0;}}}
];
let worldNow=-1;const worldG=[];
function setWorld(i){
  if(i===worldNow)return;const w=WORLDS[i];
  if(worldNow>=0&&worldG[worldNow])scene.remove(worldG[worldNow]);
  if(!worldG[i]){const g=new THREE.Group();w.build(g,w);worldG[i]=g;}
  scene.add(worldG[i]);worldNow=i;
  skyMat.uniforms.a.value.set(w.sky[0]);skyMat.uniforms.b.value.set(w.sky[1]);skyMat.uniforms.c.value.set(w.sky[2]);
  scene.fog.color.copy(C(w.fog));hemi.color.copy(C(w.hemi[0]));hemi.groundColor.copy(C(w.hemi[1]));hemi.intensity=w.hemi[2];sun.color.copy(C(w.sun[0]));sun.intensity=w.sun[1];
  SNOW.amt=w.snow;SNOW.m.material.opacity=Math.min(.95,.6+w.snow*.3);SNOW.m.visible=w.snow>0;stars.visible=!!w.stars;
}

/* ---------- camera and screen ---------- */
const VIEW={w:20,h:12,hw:8,top:11,bot:-1.5,d:16,cy:4.5,shake:0,cx:0};
let W=1,H=1,PRX=1;
function resize(){
  W=innerWidth;H=innerHeight;PRX=Math.min(devicePixelRatio||1,QUAL.dpr);renderer.setPixelRatio(PRX);renderer.setSize(W,H,false);cam.aspect=W/H;
  const t=Math.tan(cam.fov/2*DEG),needH=11.2,needW=9;VIEW.d=Math.max(needH,needW/cam.aspect)/(2*t);VIEW.h=2*t*VIEW.d;VIEW.w=VIEW.h*cam.aspect;
  VIEW.hw=Math.min(9.5,VIEW.w/2-1.05);VIEW.bot=-VIEW.h*.115;VIEW.top=VIEW.bot+VIEW.h;VIEW.cy=VIEW.bot+VIEW.h/2;
  cam.updateProjectionMatrix();scene.fog.near=VIEW.d+12;scene.fog.far=VIEW.d+95;
  const k=H*PRX/(2*t);SPK.mat.uniforms.k.value=k;PUF.mat.uniforms.k.value=k;
}
/* graphics quality: steps down by itself when frames run long, and remembers it */
const QUAL={dpr:2,lv:0,acc:0,n:0,
  set(lv){QUAL.lv=lv;QUAL.dpr=[2,1.5,1.15,1][lv];renderer.shadowMap.enabled=lv<3;sun.castShadow=lv<3;resize();try{localStorage.setItem('santaQ',lv);}catch(e){}},
  feed(dt){if(document.hidden)return;QUAL.acc+=dt;QUAL.n++;if(QUAL.n>=90){const ft=QUAL.acc/QUAL.n;QUAL.acc=QUAL.n=0;if(ft>.024&&QUAL.lv<3)QUAL.set(QUAL.lv+(ft>.036?2:1)>3?3:QUAL.lv+(ft>.036?2:1));}}};
const _v=new THREE.Vector3();
function toScreen(x,y,z){_v.set(x,y,z).project(cam);return [(_v.x*.5+.5)*W,(.5-_v.y*.5)*H];}
/* floating words (+1, Eww!) */
const FT=(()=>{const pool=[];for(let i=0;i<14;i++){const d=document.createElement('div');d.className='ft';$('float').append(d);pool.push({d,t:0,x:0,y:0,z:0});}let k=0;
  return {add(tx,x,y,z,cls){const f=pool[k++%pool.length];f.d.textContent=tx;f.d.className='ft '+(cls||'');f.t=1;f.x=x;f.y=y;f.z=z||0;},
    update(dt){for(const f of pool){if(f.t<=0)continue;f.t-=dt*1.1;f.y+=dt*1.6;const [sx,sy]=toScreen(f.x,f.y,f.z),a=clamp(f.t*2.5,0,1);f.d.style.opacity=f.t<=0?0:a;f.d.style.transform='translate('+sx.toFixed(1)+'px,'+sy.toFixed(1)+'px) translate(-50%,-50%) scale('+(.6+back(1-f.t)*.5).toFixed(3)+')';}},
    clear(){for(const f of pool){f.t=0;f.d.style.opacity=0;}}};})();
