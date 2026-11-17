/* ---------- the game ---------- */
const G={on:false,demo:false,paused:false,lv:0,cfg:null,t:0,score:0,goal:1,hearts:3,hits:0,streak:0,fs:0,items:[],birds:[],decals:[],pow:{},spawnT:0,birdT:0,powT:0,heartT:0,fever:0,
  ended:0,endT:0,inv:0,first:true,started:false,introT:0,lastX:0,boss:null,giftN:0};
const DEMO={g:1e9,fall:3.3,gap:.75,birds:[],bg:0,pw:[],gold:.12};
const SS=1.25,IS=1.2;   // Santa and the falling things are drawn a little larger than modelled
const santa=makeSanta();santa.g.scale.setScalar(SS);scene.add(santa.g);
const SA={x:0,tx:0,vx:0,keys:0,drag:false,moved:false};
const POOL={};
function getObj(key,make){const p=POOL[key]||(POOL[key]=[]);const o=p.pop()||make();o.userData.key=key;o.scale.setScalar(1);scene.add(o);return o;}
function freeObj(o){scene.remove(o);(POOL[o.userData.key]||(POOL[o.userData.key]=[])).push(o);}
const mouthY=()=>(.45+.95*(santa.sack?santa.sack.scale.y:1))*SS;

/* ---------- HUD ---------- */
const HUD={chips:{},
  goal(){$('hGoal').textContent=Math.min(G.score,G.goal)+'/'+G.goal;$('hBar').style.width=(clamp(G.score/G.goal,0,1)*100).toFixed(1)+'%';},
  hearts(hit){const h=$('hHearts');h.innerHTML='';for(let i=0;i<3;i++){const s=document.createElement('span');s.textContent='❤️';if(i>=G.hearts)s.className='off';h.append(s);}if(hit){h.classList.remove('hit');void h.offsetWidth;h.classList.add('hit');}},
  pow(){for(const k in PW){const on=G.pow[k]>0;let c=HUD.chips[k];
      if(on&&!c){c=HUD.chips[k]=document.createElement('div');c.className='chip';c.style.setProperty('--c',PW[k].c);c.innerHTML='<span>'+(k==='x2'?'×2':PW[k].e)+'</span>';if(k==='x2')c.firstChild.style.cssText='font-family:"Lilita One",sans-serif;color:#c98a00';$('hPow').append(c);}
      if(!on&&c){c.remove();delete HUD.chips[k];}
      if(on){c.style.setProperty('--p',(G.pow[k]/PW[k].d).toFixed(3));c.classList.toggle('low',G.pow[k]<2);}}},
  streak(pop){const s=$('hStreak');s.classList.toggle('on',G.streak>=3);s.textContent=G.streak>=3?'🔥 '+G.streak:'';if(pop&&G.streak>=3){s.classList.remove('pop');void s.offsetWidth;s.classList.add('pop');}},
  clear(){for(const k in HUD.chips){HUD.chips[k].remove();delete HUD.chips[k];}$('hStreak').classList.remove('on');}};
let bannerT=0;
function banner(top,main,dur,cls){const b=$('banner');$('bnTop').textContent=top||'';$('bnMain').textContent=main;b.className='on '+(cls||'');bannerT=dur||1.6;}
function tint(css,op){const t=$('tint');t.style.background=css;t.style.opacity=op;}

/* ---------- things that fall ---------- */
function addItem(kind,x,y,o){
  o=o||{};let obj,pts=0,gold=false;
  if(kind==='good'){
    const n=G.giftN++;gold=o.gold||(G.fever<=0&&Math.random()<G.cfg.gold);const r=Math.random();
    if(gold){obj=getObj('gold'+n%3,()=>makeGift(n%3,true));pts=5;}
    else if(r<.13){obj=getObj('bauble'+n%4,()=>makeBauble(n%4));pts=1;}
    else if(r<.23){obj=getObj('cane',makeCane);pts=2;}
    else{obj=getObj('gift'+n%7,()=>makeGift(n%7));pts=1;}
  }else if(kind==='heart')obj=getObj('heart',makeHeart);
  else if(kind==='pow')obj=getObj('pow_'+o.pw,()=>makePow(o.pw));
  else obj=getObj('poo',makePoo);
  const fall=G.cfg.fall*(kind==='poo'?.82:kind==='pow'||kind==='heart'?1.15:1),vy=Math.max(1.5,(y-1.6)/fall)*(o.fast||rnd(.92,1.1));
  const it={kind,pw:o.pw,obj,x,y,vx:o.vx||0,vy,pts,gold,state:0,t:0,sx:rnd(-1.6,1.6),sy:rnd(-2,2),sz:rnd(-1.6,1.6)};
  if(kind==='pow'||kind==='heart'){it.sx=0;it.sz=0;it.sy=kind==='heart'?2.4:0;obj.rotation.set(0,0,0);}else if(kind==='poo'){it.sx=0;it.sz=rnd(-.6,.6);it.sy=rnd(-2,2);obj.rotation.set(0,0,0);}else obj.rotation.set(rnd(6),rnd(6),rnd(6));
  obj.position.set(x,y,.62);obj.scale.setScalar(IS);G.items.push(it);return it;
}
function dropItem(i){freeObj(G.items[i].obj);G.items.splice(i,1);}
function spawnGood(){
  const hw=VIEW.hw-.5,x=clamp(G.lastX+rnd(-1,1)*hw*.85,-hw,hw);G.lastX=x;addItem('good',x,VIEW.top+.9);
}
function activate(k,x,y){
  G.pow[k]=PW[k].d;sfx('pow');VO.say('p_'+k,2);FT.add(T.pw[k],x,y+.8,.6,'pw');burst(x,y,.6,PW[k].c,22,7,.6);
  if(k==='slow')tint('radial-gradient(circle,rgba(120,220,255,.0) 40%,rgba(90,190,255,.45) 100%)',1);
  if(k==='auto')sfx('bells');
}
function powEnd(k){if(k==='slow')tint('',0);}
function catchIt(it){
  it.state=1;it.t=0;santa.pulse=1;
  if(it.kind==='good'){
    let p=it.pts;if(G.fever>0&&!it.gold)p=2;if(G.pow.x2>0)p*=2;
    G.score+=p;G.streak++;G.fs++;sfx(it.gold?'gold':'catch',G.streak);
    burst(it.x,it.y,.7,it.gold?0xffd24a:0xfff2c0,it.gold?20:9,it.gold?7:4.5,.5);FT.add('+'+p,it.x,it.y+.6,.7,it.gold||p>2?'gold':'');
    if(!G.demo){HUD.goal();HUD.streak(true);
      if(G.score>=G.goal){win();return;}
      if(G.fever<=0&&G.fs>=(G.cfg.fever||12)){G.fs=0;G.fever=6.5;banner('',T.fever,2,'fever');sfx('fever');VO.say('p_fever',2);MUS.fast=1.22;}}
  }else if(it.kind==='heart'){G.hearts=Math.min(3,G.hearts+1);sfx('heart');burst(it.x,it.y,.7,0xff4466,16,5,.55);FT.add('+❤️',it.x,it.y+.6,.7);HUD.hearts();}
  else if(it.kind==='pow'){activate(it.pw,it.x,it.y);HUD.pow();}
}
function pooHit(it){
  it.state=3;G.hearts--;G.hits++;G.inv=1.7;G.streak=0;G.fs=0;VIEW.shake=.5;santa.splat.visible=true;
  sfx('poo');VO.say('x'+(G.hits-1)%3,2);FT.add(pick(T.ew),SA.x,4,.7,'bad');puff(it.x,it.y,.8,0x7a4a22,14,4,.55);
  tint('radial-gradient(circle,rgba(122,74,34,0) 35%,rgba(122,74,34,.75) 100%)',1);setTimeout(()=>{if(!(G.pow.slow>0))tint('',0);else tint('radial-gradient(circle,rgba(120,220,255,.0) 40%,rgba(90,190,255,.45) 100%)',1);},350);
  HUD.hearts(true);HUD.streak();
  if(G.hearts<=0)lose();
}
function splatDecal(x){
  let d=G.decals.find(q=>q.t<=0);if(!d){if(G.decals.length>10)return;d={m:new THREE.Mesh(new THREE.CircleGeometry(.5,14),new THREE.MeshBasicMaterial({color:0x6e4220,transparent:true,depthWrite:false})),t:0};d.m.rotation.x=-PI/2;G.decals.push(d);scene.add(d.m);}
  d.t=4;d.m.visible=true;d.m.position.set(x,.03+Math.random()*.01,.62);d.m.scale.set(rnd(.9,1.4),rnd(.7,1.1),1);
}

/* ---------- birds ---------- */
function spawnBird(type){
  const dir=Math.random()<.5?1:-1,key='bird_'+type;let b=(POOL[key]||(POOL[key]=[])).pop()||makeBird(type);scene.add(b.g);
  b.dir=dir;b.x=-dir*(VIEW.hw+4.5);b.y=Math.max(8.6,VIEW.top-1.7-rnd(0,1.2));b.sp=type==='crow'?4.6:type==='gull'?3.9:3.4;b.ph=rnd(6);b.drops=[];b.aim=0;
  const hw=VIEW.hw-.8,late=G.lv>=9;
  if(type==='pig'){b.drops.push(rnd(-hw,hw));if(late)b.drops.push(rnd(-hw,hw));}
  else if(type==='gull'){const c=rnd(-hw+2.4,hw-2.4);b.drops.push(c-2.4,c,c+2.4);}
  else{b.aim=late?2:1;}
  b.drops.sort((p,q)=>(p-q)*dir);b.g.rotation.y=dir>0?0:PI;sfx(type==='crow'?'caw':'squawk');G.birds.push(b);
}
function birdPoo(b,vx){addItem('poo',clamp(b.x,-VIEW.hw,VIEW.hw),b.y-.45,{vx:vx||0});sfx('pop');puff(b.x,b.y-.4,.62,0xffffff,4,1.5,.3);}
function spawnBoss(){const b=makeBird('plop');scene.add(b.g);G.boss={b,x:0,y:VIEW.top+3,ty:Math.min(VIEW.top-2.3,11.5),t:2.5,n:0,warn:0,ph:0};}
function clearBoss(){if(G.boss){scene.remove(G.boss.b.g);G.boss=null;}}

/* ---------- start and end ---------- */
function clearLevel(){
  for(let i=G.items.length-1;i>=0;i--)dropItem(i);
  for(const b of G.birds){scene.remove(b.g);POOL['bird_'+b.type].push(b);}G.birds.length=0;
  for(const d of G.decals){d.t=0;d.m.visible=false;}
  clearBoss();for(const k in G.pow)G.pow[k]=0;HUD.clear();HUD.pow();tint('',0);FT.clear();MUS.fast=1;
  santa.splat.visible=false;santa.g.visible=true;santa.g.rotation.set(0,0,0);santa.g.position.set(0,0,0);santa.g.scale.setScalar(SS);
}
function startLevel(i,demo){
  clearLevel();G.lv=i;G.cfg=demo?DEMO:LEVELS[i];G.demo=!!demo;setWorld(worldOf(i));
  Object.assign(G,{on:true,paused:false,t:0,score:0,goal:G.cfg.g,hearts:3,hits:0,streak:0,fs:0,spawnT:.4,birdT:G.cfg.bg*.55,powT:3.5,heartT:11,fever:0,ended:0,endT:0,inv:0,first:true,started:!!demo,introT:demo?0:2.3,lastX:0});
  SA.x=SA.tx=SA.vx=0;SA.moved=false;SNOW.wind=0;
  $('hud').hidden=!!demo;$('hint').hidden=true;
  if(!demo){HUD.goal();HUD.hearts();HUD.streak();MUS.want='game';banner(T.level+' '+(i+1),T.worlds[worldOf(i)],2);
    const lv=i;setTimeout(()=>{if(G.on&&!G.demo&&G.lv===lv&&!G.ended)VO.say('o'+lv,0);},500);
    if(G.cfg.boss)spawnBoss();
    if(i===0){$('hintTx').textContent=T.hint;$('hint').hidden=false;}}
}
function finish(kind){
  G.ended=kind;G.endT=kind===1?1.5:1.3;for(const k in G.pow)G.pow[k]=0;HUD.pow();tint('',0);G.fever=0;MUS.fast=1;$('hint').hidden=true;
  for(let i=G.items.length-1;i>=0;i--){const it=G.items[i];if(kind===1)burst(it.x,it.y,.6,it.kind==='poo'?0xb98cff:0xffe9a8,8,4,.45);dropItem(i);}
}
function win(){
  finish(1);santa.jump=1;sfx('win');burst(SA.x,2.4,.8,0xffe26a,50,10,.7);
  const st=G.hits===0?3:G.hits===1?2:1;SAVE.stars[G.lv]=Math.max(SAVE.stars[G.lv]||0,st);if(G.lv===NLV-1)SAVE.done=true;persist();
}
function lose(){finish(2);sfx('lose');}

/* ---------- Santa ---------- */
function autoTarget(){
  let best=null,bt=1e9;const sp=G.pow.fast>0?36:17;
  for(const it of G.items){if(it.state||it.kind==='poo'||it.y<1.6)continue;const tt=(it.y-1.6)/it.vy;if(Math.abs(it.x-SA.x)>sp*tt+1.2)continue;if(tt<bt){bt=tt;best=it;}}
  let x=best?best.x:SA.tx;
  if(G.demo)return best?x:lerp(SA.tx,0,.01);
  for(const it of G.items)if(it.kind==='poo'&&!it.state&&it.y<5&&Math.abs(it.x-x)<1.2)x=it.x+(x>=it.x?1.5:-1.5);
  return x;
}
function santaMove(dt,t){
  const sp=G.pow.fast>0?36:17,hw=VIEW.hw;
  if(G.ended===1)SA.tx=SA.x;
  else if(G.pow.auto>0||G.demo)SA.tx=autoTarget();
  else if(SA.keys){SA.tx=SA.x+SA.keys*sp*.25;SA.moved=true;}
  SA.tx=clamp(SA.tx,-hw,hw);
  SA.vx=clamp((SA.tx-SA.x)*14,-sp,sp);SA.x+=SA.vx*dt;
  santa.g.position.x=SA.x;santa.pose(dt,t,SA.vx,G.pow.big>0?1:0);
  santa.umb.visible=G.pow.umb>0;if(santa.umb.visible){santa.umb.rotation.z=clamp(-SA.vx*.012,-.2,.2);santa.umb.scale.setScalar(G.pow.umb<1.5&&Math.sin(t*22)>0?.94:1);}
  santa.ant.visible=santa.rnose.visible=G.pow.auto>0;
  santa.ring.visible=G.pow.mag>0;if(santa.ring.visible){const k=(t*1.1)%1;santa.ring.scale.setScalar(2.6-k*2);santa.ring.material.opacity=.15+k*.6;santa.ring.position.y=mouthY()/SS+.1;}
  G.inv=Math.max(0,G.inv-dt);santa.g.visible=G.inv>0?(t*13|0)%2===0:true;if(G.inv<=0)santa.splat.visible=false;
  if(G.pow.fast>0&&Math.abs(SA.vx)>3&&Math.random()<.7){_c.set(0xfff06a);SPK.emit(SA.x+rnd(-.2,.2),rnd(.1,.5),.3,-SA.vx*.15,rnd(.5,2),0,rnd(.3,.5),.4,_c,0);}
  if(G.fever>0&&Math.random()<.5){_c.set(pick([0xffe26a,0xff7ad9,0x7ad9ff]));SPK.emit(rnd(-hw,hw),VIEW.top,rnd(-1,1),rnd(-1,1),-rnd(3,6),0,rnd(.8,1.4),.35,_c,0);}
}

/* ---------- one step ---------- */
function gameUpdate(dt,t){
  if(bannerT>0){bannerT-=dt;if(bannerT<=0)$('banner').className='';}
  if(!G.on||G.paused)return;
  const cfg=G.cfg,wdt=dt*(G.pow.slow>0?.42:1),hw=VIEW.hw;G.t+=dt;
  let chip=false;for(const k in G.pow)if(G.pow[k]>0){G.pow[k]-=dt;chip=true;if(G.pow[k]<=0){G.pow[k]=0;powEnd(k);}}
  if(chip&&!G.demo)HUD.pow();
  santaMove(dt,t);
  if(!G.started){G.introT-=dt;if(G.introT<=0){G.started=true;banner('',T.go,.7);sfx('ui');}}
  const wind=cfg.wind?Math.sin(G.t*.55)*1.5*cfg.wind:0;SNOW.wind=lerp(SNOW.wind,wind*.6,dt*2);
  if(G.started&&!G.ended){
    G.spawnT-=wdt;if(G.spawnT<=0){G.spawnT=cfg.gap*(G.fever>0?.33:1)*rnd(.85,1.15);spawnGood();}
    if(cfg.birds.length&&G.fever<=0){G.birdT-=wdt;if(G.birdT<=0){G.birdT=cfg.bg*rnd(.8,1.25);spawnBird(pick(cfg.birds));}}
    if(cfg.pw.length){G.powT-=dt;if(G.powT<=0){G.powT=rnd(9,12.5);const free=cfg.pw.filter(k=>!(G.pow[k]>0)),k=G.first?cfg.pw[0]:pick(free.length?free:cfg.pw);G.first=false;addItem('pow',rnd(-hw+1,hw-1),VIEW.top+.9,{pw:k});}}
    if(!G.demo){G.heartT-=dt;if(G.heartT<=0){G.heartT=rnd(10,14);if(G.hearts<3)addItem('heart',rnd(-hw+1,hw-1),VIEW.top+.9);}}
    if(G.fever>0){G.fever-=dt;if(G.fever<=0)MUS.fast=1;}
  }
  /* falling things */
  const shield=G.pow.umb>0||G.pow.auto>0,R=G.pow.big>0?2.05:1.2,mag=G.pow.mag>0,my=mouthY();
  for(let i=G.items.length-1;i>=0;i--){
    const it=G.items[i],o=it.obj;
    if(it.state===1){it.t+=dt;const k=Math.min(1,it.t/.15);o.position.set(lerp(it.x,SA.x,k),lerp(it.y,my-.15,k),.62);o.scale.setScalar((1-k*.85)*IS);if(k>=1)dropItem(i);continue;}
    if(it.state===2){it.vy-=20*dt;it.x+=it.vx*dt;it.y+=it.vy*dt;o.rotation.z+=dt*9;o.position.set(it.x,it.y,.62);if(it.y<-1.5||Math.abs(it.x)>hw+8)dropItem(i);continue;}
    if(it.state===3){dropItem(i);continue;}
    it.y-=it.vy*wdt;it.x+=(it.vx+(it.kind==='poo'?wind*.4:wind))*wdt;
    if(mag&&it.kind!=='poo'&&it.y<VIEW.top-1){const dx=SA.x-it.x;it.x+=clamp(dx*2.4,-8,8)*wdt;}
    it.x=clamp(it.x,-hw-.3,hw+.3);
    o.rotation.x+=it.sx*wdt;o.rotation.y+=it.sy*wdt;o.rotation.z+=it.sz*wdt;
    if(it.kind==='pow'){o.position.set(it.x+Math.sin(G.t*2.4+it.sy)*.25,it.y,.62);const q=1+Math.sin(G.t*6)*.06;o.scale.setScalar(q*IS);}
    else if(it.kind==='poo'){o.position.set(it.x,it.y,.62);o.rotation.z=Math.sin(G.t*7+it.sy)*.2;}
    else o.position.set(it.x,it.y,.62);
    if(it.gold&&Math.random()<.35){_c.set(0xffe26a);SPK.emit(it.x+rnd(-.3,.3),it.y+rnd(-.3,.3),.7,0,rnd(.3,1),0,.5,.3,_c,0);}
    const dx=it.x-SA.x;
    if(it.kind==='poo'){
      if(shield&&!G.ended&&Math.abs(dx)<2.1&&it.y<4.7&&it.y>1.4){it.state=2;it.vx=(dx>=0?1:-1)*rnd(5,8);it.vy=rnd(6,9);sfx('boing');FT.add(T.boing,it.x,it.y+.3,.7,'pw');burst(it.x,it.y,.7,0xb98cff,8,4,.4);continue;}
      if(!G.ended&&!G.demo&&G.inv<=0&&Math.abs(dx)<.9&&it.y<2.85&&it.y>.6){pooHit(it);if(G.ended)break;continue;}
    }else if(!G.ended&&Math.abs(dx)<R&&it.y<my+.8&&it.y>.8){catchIt(it);if(G.ended)break;continue;}
    if(it.y<=.32){
      if(it.kind==='poo'){splatDecal(it.x);sfx('splat');puff(it.x,.2,.62,0x7a4a22,6,2,.4);}
      else{puff(it.x,.2,.62,0xffffff,7,2.4,.5);if(it.kind==='good'&&!G.demo){if(G.streak>=3)sfx('miss');G.streak=0;G.fs=0;HUD.streak();}}
      dropItem(i);
    }
  }
  /* birds */
  for(let i=G.birds.length-1;i>=0;i--){
    const b=G.birds[i];b.x+=b.dir*b.sp*wdt*(G.ended?3:1);b.ph+=wdt*11;
    b.g.position.set(b.x,b.y+Math.sin(b.ph*.35)*.25+(G.ended?(G.endT<1.5?(1.5-G.endT)*3:0):0),.62);
    const f=Math.sin(b.ph)*.75;b.wings[0].rotation.x=f;b.wings[1].rotation.x=-f;
    if(!G.ended){
      while(b.drops.length&&(b.x-b.drops[0])*b.dir>=0){b.drops.shift();birdPoo(b);}
      if(b.aim&&Math.abs(b.x-SA.x)<.5&&Math.abs(b.x)<hw){b.aim--;birdPoo(b);if(b.aim)b.drops.push(clamp(b.x+b.dir*3,-hw,hw));}
    }
    if((b.x-(hw+6)*b.dir)*b.dir>0){scene.remove(b.g);POOL['bird_'+b.type].push(b);G.birds.splice(i,1);}
  }
  /* Captain Plop */
  if(G.boss){const B=G.boss,b=B.b;B.ph+=wdt;
    if(G.ended){B.y+=dt*(G.ended===1?5:0);}
    else{B.y=lerp(B.y,B.ty,Math.min(1,dt*1.5));const want=SA.x+Math.sin(B.ph*.9)*2.2;B.x+=clamp(want-B.x,-1,1)*2.6*wdt;B.x=clamp(B.x,-hw+.8,hw-.8);
      if(G.started){B.t-=wdt;
        if(B.t<=.55&&!B.warn){B.warn=1;sfx('squawk');}
        if(B.t<=0){B.warn=0;B.n++;const tri=B.n%3===0;B.t=G.fever>0?3:rnd(1.9,2.6);
          if(tri){for(const v of [-2.4,0,2.4])addItem('poo',B.x,B.y-1,{vx:v});sfx('pop');}else addItem('poo',B.x,B.y-1);}}}
    const f=Math.sin(B.ph*(B.warn?26:9))*(B.warn?.5:.8);b.wings[0].rotation.x=f;b.wings[1].rotation.x=-f;
    b.g.position.set(B.x,B.y+Math.sin(B.ph*2)*.2,.62);b.g.rotation.y=-PI/2;b.g.rotation.z=B.warn?Math.sin(B.ph*40)*.12:0;}
  for(const d of G.decals)if(d.t>0){d.t-=dt;d.m.material.opacity=clamp(d.t/1.5,0,1)*.8;if(d.t<=0)d.m.visible=false;}
  if(G.ended){if(G.ended===1&&Math.random()<.4)burst(SA.x+rnd(-4,4),rnd(3,8),rnd(-1,1),pick([0xffe26a,0xff7ad9,0x7ad9ff,0x9aff9a]),6,5,.5);
    if(G.endT>0){G.endT-=dt;if(G.endT<=0){G.on=false;showCard(G.ended===1);}}}
  if(!G.demo&&G.lv===0&&SA.moved&&!$('hint').hidden)$('hint').hidden=true;
}
function camUpdate(dt,t){
  VIEW.cx=lerp(VIEW.cx,SA.x*.1,Math.min(1,dt*3));VIEW.shake=Math.max(0,VIEW.shake-dt*1.4);const s=VIEW.shake*VIEW.shake*1.2;
  cam.position.set(VIEW.cx+Math.sin(t*61)*s,VIEW.cy+1.7+Math.cos(t*53)*s,VIEW.d);cam.lookAt(VIEW.cx,VIEW.cy,0);
}
