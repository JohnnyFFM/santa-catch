/* ---------- the films: intro and ending, played in the engine ---------- */
const MOVIE=(()=>{
  const A={};let built=false,mg=null,name='',mt=0,shot=-1,done=null,D=null,skipT=0,subNow=-1,endT=0;
  const el={root:$('mv'),sub:$('mvSub'),title:$('mvTitle'),logo:$('mvLogo'),tsub:$('mvTSub'),skip:$('mvSkip'),fade:$('mvFade')};
  const look=new THREE.Vector3(),pos=new THREE.Vector3();
  function build(){
    built=true;mg=new THREE.Group();scene.add(mg);
    A.rig=new THREE.Group();mg.add(A.rig);
    A.sl=makeSleigh();A.rig.add(A.sl.g);
    A.san=makeSanta({noSack:true});A.san.g.position.set(.5,.62,0);A.san.g.rotation.y=PI/2;A.san.g.scale.setScalar(.92);A.sl.g.add(A.san.g);
    A.deer=[makeDeer(true),makeDeer(false)];A.deer[0].g.position.set(5.4,.1,0);A.deer[1].g.position.set(3.4,.1,0);for(const d of A.deer)A.rig.add(d.g);
    const rein=M(0x5e3d1f);for(const z of [-.2,.2])limb(rein,1.6,1.25,z,5.6,1.4,z*.5,.02,A.rig);
    A.gulls=[makeBird('plop'),makeBird('gull'),makeBird('gull'),makeBird('gull')];for(const b of A.gulls)mg.add(b.g);
    A.gifts=[];for(let i=0;i<18;i++){const g=makeGift(i,i%6===5);mg.add(g);A.gifts.push({g,vx:rnd(-3,3),vy:rnd(3,8),vz:rnd(-2,2),r:rnd(-3,3),ph:rnd(6),x:rnd(-9,9),z:rnd(-5,1)});}
    /* the wrapped fish for Captain Plop */
    const f=new THREE.Group(),bl=M(0x3d8be0,{roughness:.5}),yl=M(0xffe26a);P(GEO.sph,bl,0,0,0,.6,.3,.22,f);P(GEO.cone,bl,-.72,0,0,.26,.4,.12,f).rotation.z=-PI/2;P(GEO.box,yl,.05,0,0,.1,.63,.46,f);P(GEO.sph,yl,.05,.36,0,.12,.08,.08,f);cast(f);mg.add(f);A.fish=f;
  }
  const flap=(b,t,sp)=>{const f=Math.sin(t*(sp||10))*.8;b.wings[0].rotation.x=f;b.wings[1].rotation.x=-f;};
  const gallop=(d,t)=>{d.legs.forEach((l,i)=>{l.rotation.z=Math.sin(t*9+(i<2?0:PI)+i*.5)*.7;});d.g.position.y=.1+Math.abs(Math.sin(t*9))*.12;};
  function rigAt(x,y,t,shake){A.rig.visible=true;A.rig.position.set(x,y+Math.sin(t*1.7)*.18+(shake?Math.sin(t*40)*.05*shake:0),0);A.rig.rotation.z=Math.sin(t*1.3)*.03+(shake?Math.sin(t*33)*.02*shake:0);
    for(const d of A.deer)gallop(d,t);A.san.pose(.016,t,0,0);}
  const hideAll=()=>{A.rig.visible=false;for(const b of A.gulls)b.g.visible=false;for(const q of A.gifts)q.g.visible=false;A.fish.visible=false;santa.g.visible=false;A.sl.top.visible=true;A.san.g.rotation.y=PI/2;};
  function camSet(px,py,pz,lx,ly,lz){const k=Math.max(1,1.25/cam.aspect);look.set(lx,ly,lz);pos.set(px,py,pz).sub(look).multiplyScalar(k).add(look);cam.position.copy(pos);cam.lookAt(look);}
  const title=(a,b)=>{el.logo.innerHTML='';a.split('').forEach((ch,i)=>{const s=document.createElement('span');s.textContent=ch===' '?' ':ch;s.style.animationDelay=(i*.07)+'s';if(i>=6)s.className='g';el.logo.append(s);});el.tsub.textContent=b;el.title.style.opacity=1;};

  /* shots: [seconds, world, play(u,t,first)]; subs: [shot, from, to, line]. The German lines are longer, so those shots run longer. */
  const K=LANG==='de',t3=K?4.5:3.7,t6=K?7.3:4.7,d4=K?11.2:7.8;
  const DEF={
   intro:{shots:[
    [K?9.2:7.4,4,(u,t)=>{const x=-8+u*1.5;rigAt(x,7,t);camSet(x+4.5,8.6,13.5-u*.35,x+1.8,7.7,0);}],
    [K?7:6.4,4,(u,t,f)=>{const x=3+u*1.5;rigAt(x,7,t);if(f)sfx('squawk');
       A.gulls.forEach((b,i)=>{const k=ss(0,5.4,u+i*.25);b.g.visible=true;b.g.position.set(lerp(x-13-i*2.5,x-1.8-i*1.1,k),lerp(15+i*1.4,9.9+(i%2)*.8,k)+Math.sin(t*3+i)*.25,lerp(-26+i*3,-.8+i*.5,k));b.g.rotation.set(0,0,0);flap(b,t+i,11);});
       camSet(x-7.5,9.6,9.5,x-1.5,8.4,0);}],
    [K?9.9:7.6,4,(u,t,f)=>{const x=12.5+u*1.5;rigAt(x,7,t,u<t3-.3?.6:1.2);if(f)sfx('squawk');
       A.gulls.forEach((b,i)=>{b.g.visible=true;const a=i*1.6+t*.5;b.g.position.set(x-.5+Math.cos(a)*1.7,9.9+Math.abs(Math.sin(t*7+i*1.3))*.45+(i?0:.7),Math.sin(a)*1.2);b.g.rotation.set(0,-a+PI,-.5);flap(b,t+i,14);});
       A.san.g.rotation.y=PI/2-ss(t3-.3,t3+.4,u)*2.1;camSet(x+2,10,8.6,x-.3,8.7,0);}],
    [K?9:7,4,(u,t,f)=>{const x=24+u*1.5;rigAt(x,7,t,u<1?2:.3);if(f){sfx('rip');VIEW.shake=.5;}A.sl.top.visible=false;A.san.g.rotation.y=PI/2-2.1;
       A.gulls.forEach((b,i)=>{b.g.visible=true;b.g.position.set(x-.5+(i-1.5)*1.8-u*(1.5+i*.5),10+u*(1.2+i*.3),(i-1.5)*1.2);b.g.rotation.set(0,PI,.3);flap(b,t+i,15);});
       const x0=24.3,v=Math.max(0,u-.15);A.gifts.forEach((q,i)=>{q.g.visible=u>.15;const e=1-Math.exp(-v*1.4);q.g.position.set(x0-.5+q.vx*e*1.5+v*.5,9.4+q.vy*.32*e-1.05*v,q.vz*e*1.3);q.g.rotation.set(t*q.r,t*q.r*.7,i);});
       camSet(x+3-u*.9,10.5-u*.3,11.5,x-.5-u*1.3,8.8-u*.55,0);}],
    [d4,0,(u,t,f)=>{santa.g.visible=true;santa.g.position.set(0,0,0);santa.g.rotation.y=.25;santa.pose(.016,t,0,0);santa.head.rotation.x=-.5+ss(t6-.5,t6+.1,u)*.4;
       if(u>t6&&!A.j){A.j=1;santa.jump=1;sfx('hoho');}if(f)A.j=0;
       A.gifts.forEach((q,i)=>{q.g.visible=true;const y=((22+i*3.1-u*3.2)%22+22)%22;q.g.position.set(q.x,y+3,q.z-3);q.g.rotation.set(t*q.r*.5,t*q.r*.4,i);});
       camSet(2.6-u*.12,2.5,8.6,-.1,2.35+ss(0,6,u)*.5,0);}],
    [4.6,0,(u,t,f)=>{if(f){title('Santa Catch',T.sub);sfx('win');}santa.g.visible=true;santa.pose(.016,t,0,0);
       A.gifts.forEach((q,i)=>{q.g.visible=true;const y=((22+i*3.1-(u+d4)*3.2)%22+22)%22;q.g.position.set(q.x,y+3,q.z-3);q.g.rotation.set(t*q.r*.5,t*q.r*.4,i);});
       const k=ss(0,3,u);camSet(lerp(1.7,0,k),lerp(2.5,VIEW.cy+1.7,k),lerp(8.6,VIEW.d,k),0,lerp(2.85,VIEW.cy,k),0);}]],
    subs:[[0,.6,K?8.8:6.9,'m0'],[1,.4,K?6.6:5.9,'m1'],[2,.3,t3-.3,'m2'],[2,t3,K?9.6:7.2,'m3'],[3,.5,K?8.6:6.6,'m4'],[4,.5,t6-.3,'m5'],[4,t6,d4-.3,'m6']]},
   ending:{shots:[
    [K?7:6.4,4,(u,t,f)=>{santa.g.visible=true;santa.g.position.set(-1,0,0);santa.g.rotation.y=.2;santa.pose(.016,t,0,1);if(f){santa.jump=1;sfx('win');}if(u>2.6&&!A.j){A.j=1;santa.jump=1;}if(f)A.j=0;
       if(Math.random()<.5)burst(-1+rnd(-3,3),rnd(2,6),rnd(-1,1),pick([0xffe26a,0xff7ad9,0x7ad9ff]),5,4,.5);camSet(1.6,2.7,8.2-u*.1,-.7,2.1,0);}],
    [5.6,4,(u,t)=>{santa.g.visible=true;santa.g.position.set(-1,0,0);santa.g.rotation.y=.9;santa.pose(.016,t,0,1);
       A.gulls.forEach((b,i)=>{b.g.visible=true;b.g.position.set(3+i*1.25,i?.6:1.05,i?-.8-i*.3:0);b.g.rotation.set(0,PI,-.28+Math.sin(t*2+i)*.04);b.wings[0].rotation.x=b.wings[1].rotation.x=0;});
       camSet(2.2+u*.1,2.3,7.4,2.9,1.3,0);}],
    [7,4,(u,t,f)=>{santa.g.visible=true;santa.g.position.set(-1,0,0);santa.g.rotation.y=.9;santa.pose(.016,t,0,1);if(f)A.j=0;
       const k=ss(2.6,4,u);A.fish.visible=u>2.4;A.fish.position.set(lerp(-.6,2.3,k),1.5+Math.sin(k*PI)*1.8+(k>=1?.25:0),.5);A.fish.rotation.z=Math.sin(t*5)*.15;A.fish.scale.setScalar(ss(2.4,2.8,u));
       if(k>=1&&!A.j){A.j=1;sfx('gold');burst(2.4,1.8,.5,0xffe26a,30,7,.6);}
       A.gulls.forEach((b,i)=>{b.g.visible=true;const hop=k>=1?Math.abs(Math.sin(t*8+i))*.5:0;b.g.position.set(3+i*1.25,(i?.6:1.05)+hop,i?-.8-i*.3:0);b.g.rotation.set(0,PI,k>=1?.1:-.2);if(k>=1)flap(b,t+i,16);});
       camSet(1,2.5,8.6-u*.12,1,1.7,0);}],
    [K?8.6:7,4,(u,t,f)=>{const x=-9+u*2;rigAt(x,7,t);if(f)sfx('bells');
       A.gulls.forEach((b,i)=>{b.g.visible=true;b.g.position.set(x+8+(i?.0:1.6)-(i>1?1.4:0),7.9+Math.sin(t*3+i)*.2+(i?0:.4),i===0?0:(i===1?0:(i===2?1.6:-1.6)));b.g.rotation.set(0,0,0);flap(b,t+i,11);});
       camSet(x+8.5,9.2,13,x+3.6,7.9,0);}],
    [7.2,2,(u,t)=>{const x=-17+u*4.6;rigAt(x,12.5,t);A.rig.position.z=-7;
       A.gulls.forEach((b,i)=>{b.g.visible=true;b.g.position.set(x+8+(i?0:1.6)-(i>1?1.4:0),13.4+Math.sin(t*3+i)*.2,-7+(i<2?0:(i===2?1.6:-1.6)));b.g.rotation.set(0,0,0);flap(b,t+i,11);});
       A.gifts.forEach((q,i)=>{const s=(u*.9+i*.37)%3;q.g.visible=i<10&&s<2.4;q.g.position.set(x-1-s*2.2+i*.2,13-s*s*1.9,-7+q.vz*.4);q.g.rotation.set(t*q.r,t,i);q.g.scale.setScalar(.8);
         if(q.g.visible&&Math.random()<.3){_c.set(0xffe26a);SPK.emit(q.g.position.x,q.g.position.y,q.g.position.z,0,.5,0,.6,.4,_c,0);}});
       camSet(0,4.6,17,x*.25,9,-7);}],
    [9,2,(u,t,f)=>{const x=8+u*1.2;rigAt(x,12.5,t);A.rig.position.z=-7;A.san.g.rotation.y=PI/2-1.6;if(u>.6&&!A.j){A.j=1;sfx('hoho');}if(f)A.j=0;
       if(u>4.6&&!A.k){A.k=1;title(T.end,T.endSub);sfx('win');}if(f)A.k=0;
       camSet(x+.6,13.9,-1.2,x+.5,13.55,-7);}]],
    subs:[[0,.5,K?6.4:5.6,'m7'],[1,.4,5.2,'m8'],[2,.4,5.8,'m9'],[3,.4,K?8.2:6.4,'m10'],[4,.5,6.5,'m11'],[5,.5,4.6,'m12']]}};
  function compile(k){const d=DEF[k];if(d.t0)return d;let t=0;d.t0=[];for(const s of d.shots){d.t0.push(t);t+=s[0];}d.dur=t;for(const s of d.subs){s[1]+=d.t0[s[0]];s[2]+=d.t0[s[0]];}return d;}
  const api={on:false,
    play(k,cb){
      if(!built)build();D=compile(k);name=k;mt=0;shot=-1;done=cb||null;subNow=-1;skipT=0;endT=0;api.on=true;
      G.on=false;clearLevel();$('hud').hidden=true;$('hint').hidden=true;$('banner').className='';hideAll();mg.visible=true;
      el.root.hidden=false;el.title.style.opacity=0;el.sub.style.opacity=0;el.skip.textContent=T.skip;el.skip.style.opacity=0;el.skip.style.pointerEvents='none';el.fade.style.opacity=1;
      MUS.want='movie';VO.stop();VO.pre(D.subs.map(s=>s[3]));
    },
    update(dt,t){
      if(endT>0){endT-=dt;el.fade.style.opacity=clamp(1-endT/.5,0,1);if(endT<=0)api.stop();return;}
      mt+=dt;if(mt>=D.dur){endT=.5;return;}
      let si=0;while(si<D.shots.length-1&&mt>=D.t0[si+1])si++;
      const first=si!==shot;if(first){shot=si;hideAll();setWorld(D.shots[si][1]);}
      const u=mt-D.t0[si],sh=D.shots[si];sh[2](u,t,first);
      const fa=Math.max(1-u/.45,si<D.shots.length-1?1-(sh[0]-u)/.3:0,0);el.fade.style.opacity=clamp(fa,0,1);
      let sb=-1;for(let i=0;i<D.subs.length;i++)if(mt>=D.subs[i][1]&&mt<D.subs[i][2]){sb=i;break;}
      if(sb!==subNow){subNow=sb;if(sb>=0){const id=D.subs[sb][3];el.sub.textContent=VT[id][0];el.sub.className=VT[id][1]==='san'?'san':'';el.sub.style.opacity=1;VO.say(id,1);}else el.sub.style.opacity=0;}
      if(skipT>0){skipT-=dt;if(skipT<=0){el.skip.style.opacity=0;el.skip.style.pointerEvents='none';}}
    },
    tap(){if(!api.on)return;skipT=3;el.skip.style.opacity=1;el.skip.style.pointerEvents='auto';},
    stop(){if(!api.on)return;api.on=false;el.root.hidden=true;hideAll();mg.visible=false;santa.g.visible=true;santa.g.rotation.set(0,0,0);santa.g.position.set(0,0,0);VO.stop();const cb=done;done=null;if(cb)cb();}
  };
  el.skip.addEventListener('click',e=>{e.stopPropagation();sfx('ui');api.stop();});
  return api;
})();
