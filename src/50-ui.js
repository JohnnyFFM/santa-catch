/* ---------- screens, input, start ---------- */
let mode='splash',TT=0,lastT=performance.now();
const SCREENS=['title','map','card','pause','settings'];
function show(name){for(const s of SCREENS)$(s).hidden=s!==name;}
const unlocked=i=>i===0||(SAVE.stars[i-1]||0)>0;
const frontier=()=>{let i=0;while(i<NLV-1&&(SAVE.stars[i]||0)>0)i++;return i;};
function logoInto(el,text){el.innerHTML='';text.split('').forEach((ch,i)=>{const s=document.createElement('span');s.textContent=ch===' '?' ':ch;s.style.animationDelay=(i*.07)+'s';if(i>=6)s.className='g';el.append(s);});}

function toTitle(){
  mode='title';MUS.want='title';startLevel(frontier(),true);show('title');logoInto($('tLogo'),'Santa Catch');
  $('tSub').textContent=T.sub;$('tPlay').textContent='▶ '+T.play;$('tStory').textContent=T.story;$('tSet').setAttribute('aria-label',T.hold);$('tVer').textContent='v'+VERSION+(BUILT?'  ·  '+BUILT:'');
}
function openMap(){
  mode='map';show('map');$('mapH').textContent=T.pick;$('mapBack').textContent=T.back;const g=$('mapGrid');g.innerHTML='';const fr=frontier();
  WORLDS.forEach((w,wi)=>{const d=document.createElement('div');d.className='world';d.style.background='linear-gradient(160deg,'+w.col+','+w.col+'cc)';if(!unlocked(wi*3))d.style.filter='saturate(.35) brightness(.8)';
    d.innerHTML='<div class="wi">'+w.ico+'</div><div class="wn">'+T.worlds[wi]+'</div>';const r=document.createElement('div');r.className='lv';
    for(let k=0;k<3;k++){const i=wi*3+k,b=document.createElement('button'),st=SAVE.stars[i]||0;b.className='lvb'+(unlocked(i)?'':' lock')+(i===fr&&!st?' next':'');
      b.innerHTML=unlocked(i)?(i+1)+(st?'<small>'+'⭐'.repeat(st)+'</small>':''):'🔒';if(unlocked(i))b.addEventListener('click',()=>{initAudio();sfx('ui');play(i);});r.append(b);}
    d.append(r);g.append(d);});
}
function play(i){mode='play';show(null);startLevel(i,false);}
function showCard(won){
  mode='card';show('card');$('hud').hidden=true;const lv=G.lv,st=won?(G.hits===0?3:G.hits===1?2:1):0;
  $('cFace').textContent=won?'🎅':'💩';$('cH').textContent=won?pick(T.win):T.lose;$('cSub').textContent=won?(G.hits===0?T.clean:G.hits===1?T.one:T.some):T.loseSub;
  const s=$('cStars');s.innerHTML='';s.hidden=!won;
  if(won)for(let i=0;i<3;i++){const e=document.createElement('span');e.textContent='⭐';s.append(e);if(i<st)setTimeout(()=>{if(mode==='card'){e.className='on';sfx('star',i);}},500+i*380);}
  const last=lv===NLV-1;$('cNext').hidden=!won;$('cNext').textContent=last?T.finale:T.next;$('cAgain').textContent=T.again;$('cMap').textContent=T.map;
  $('cAgain').className=won?'btn':'btn big';
  VO.say(won?'w'+(Math.random()*4|0):'l0',0);startLevel(lv,true);MUS.want='title';mode='card';
}
function pause(on){if(mode!=='play'&&!on)return;if(on){if(mode!=='play'||!G.on||G.ended)return;G.paused=true;mode='pause';show('pause');$('pH').textContent=T.paused;$('pResume').textContent='▶ '+T.resume;$('pRestart').textContent=T.restart;$('pMap').textContent=T.map;$('pVer').textContent='v'+VERSION;if(AC)AC.suspend();}}
function resume(){if(AC)AC.resume();G.paused=false;mode='play';show(null);}
function openSettings(){
  show('settings');$('sH').textContent=T.settings;$('sBack').textContent=T.back;$('sVer').textContent='Santa Catch v'+VERSION+(BUILT?' · '+BUILT:'');const l=$('sList');l.innerHTML='';
  const row=(label,get,flip)=>{const r=document.createElement('div');r.className='srow';const s=document.createElement('span');s.textContent=label;const b=document.createElement('button');const up=()=>{const v=get();b.textContent=v===true?T.on:v===false?T.off:v;b.className=v===false?'off':'';};b.addEventListener('click',()=>{initAudio();flip();persist();up();sfx('ui');});up();r.append(s,b);l.append(r);};
  row(T.sound,()=>SAVE.sound,()=>{SAVE.sound=!SAVE.sound;});
  row(T.music,()=>SAVE.music,()=>{SAVE.music=!SAVE.music;});
  row(T.voice,()=>SAVE.voice,()=>{SAVE.voice=!SAVE.voice;if(!SAVE.voice)VO.stop();else VO.keep();});
  row(T.lang,()=>LANG==='de'?'Deutsch':'English',()=>{SAVE.lang=LANG==='de'?'en':'de';persist();location.reload();});
}
$('tPlay').addEventListener('click',()=>{initAudio();sfx('ui');if(frontier()===0&&!(SAVE.stars[0]>0))play(0);else openMap();});
$('tStory').addEventListener('click',()=>{initAudio();sfx('ui');show(null);mode='movie';MOVIE.play('intro',toTitle);});
/* the settings are for parents: only holding the gear for three seconds opens them, a tap does nothing */
{const b=$('tSet');let t=0;const off=()=>{clearTimeout(t);t=0;b.classList.remove('on');};
  b.addEventListener('pointerdown',()=>{off();b.classList.add('on');t=setTimeout(()=>{off();if(mode==='title'){sfx('ui');openSettings();}},3000);});
  for(const e of ['pointerup','pointercancel','pointerleave'])b.addEventListener(e,off);}
$('mapBack').addEventListener('click',()=>{sfx('ui');toTitle();});
$('cNext').addEventListener('click',()=>{sfx('ui');VO.stop();if(G.lv===NLV-1){show(null);mode='movie';MOVIE.play('ending',toTitle);}else play(G.lv+1);});
$('cAgain').addEventListener('click',()=>{sfx('ui');VO.stop();play(G.lv);});
$('cMap').addEventListener('click',()=>{sfx('ui');VO.stop();openMap();});
$('hPause').addEventListener('click',e=>{e.stopPropagation();initAudio();pause(true);});
$('pResume').addEventListener('click',()=>{resume();sfx('ui');});
$('pRestart').addEventListener('click',()=>{if(AC)AC.resume();sfx('ui');play(G.lv);});
$('pMap').addEventListener('click',()=>{if(AC)AC.resume();sfx('ui');G.paused=false;openMap();startLevel(G.lv,true);MUS.want='title';mode='map';});
$('sBack').addEventListener('click',()=>{sfx('ui');show('title');});

/* ---------- input: Santa follows the finger (or the mouse); arrow keys work too ---------- */
const aim=x=>{SA.tx=((x/W)*2-1)*VIEW.w/2+VIEW.cx;SA.moved=true;};
window.addEventListener('pointerdown',e=>{initAudio();if(MOVIE.on){MOVIE.tap();return;}if(mode==='play'&&!G.paused&&e.target===cv){SA.drag=true;aim(e.clientX);}});
window.addEventListener('pointermove',e=>{if(mode==='play'&&!G.paused&&(SA.drag||e.pointerType==='mouse'))aim(e.clientX);});
window.addEventListener('pointerup',()=>{SA.drag=false;});window.addEventListener('pointercancel',()=>{SA.drag=false;});
const KEYS={ArrowLeft:-1,a:-1,A:-1,ArrowRight:1,d:1,D:1};let kl=0,kr=0;
window.addEventListener('keydown',e=>{if(MOVIE.on){if(e.key==='Escape'||e.key===' '||e.key==='Enter')MOVIE.tap();return;}
  if(KEYS[e.key]===-1)kl=1;else if(KEYS[e.key]===1)kr=1;else if((e.key==='Escape'||e.key==='p')&&mode==='play')pause(true);else if(e.key==='Escape'&&mode==='pause')resume();SA.keys=kr-kl;});
window.addEventListener('keyup',e=>{if(KEYS[e.key]===-1)kl=0;else if(KEYS[e.key]===1)kr=0;SA.keys=kr-kl;});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play')pause(true);else if(AC)AC.suspend();}else if(AC&&mode!=='pause')AC.resume();});
window.addEventListener('resize',resize);window.addEventListener('orientationchange',()=>setTimeout(resize,250));
document.addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- the loop ---------- */
function frame(now){
  requestAnimationFrame(frame);const raw=(now-lastT)/1000;lastT=now;if(document.hidden)return;const dt=Math.min(.05,raw);TT+=dt;QUAL.feed(Math.min(.1,raw));
  music();
  if(MOVIE.on)MOVIE.update(dt,TT);else{gameUpdate(dt,TT);camUpdate(dt,TT);}
  const w=WORLDS[worldNow];if(w&&w.tick)w.tick(w,TT);
  SNOW.update(dt,TT);SPK.update(dt);PUF.update(dt);FT.update(dt);
  renderer.render(scene,cam);
}

/* ---------- start ---------- */
{let q=0;try{q=+localStorage.getItem('santaQ')||0;}catch(e){}QUAL.lv=clamp(q,0,3);QUAL.dpr=[2,1.5,1.15,1][QUAL.lv];renderer.shadowMap.enabled=sun.castShadow=QUAL.lv<3;}
resize();setWorld(0);startLevel(frontier(),true);camUpdate(0,0);requestAnimationFrame(frame);
$('spSub').textContent=T.presentsBy;
{const sp=$('splash');let done=false;
  const fin=()=>{if(done)return;done=true;initAudio();VO.pre(['m0','m1','t0']);sp.classList.add('out');setTimeout(()=>{sp.hidden=true;},950);
    const h=location.hash;
    if(/^#lv\d+/.test(h))play(clamp(+h.slice(3)-1,0,NLV-1));else if(h==='#intro'||h==='#ending'){mode='movie';show(null);MOVIE.play(h.slice(1),toTitle);}else if(h==='#map'){openMap();}
    else if(!SAVE.intro){SAVE.intro=true;persist();mode='movie';show(null);MOVIE.play('intro',toTitle);}
    else{toTitle();setTimeout(()=>VO.say('t0',0),600);}};
  sp.addEventListener('click',fin);window.addEventListener('keydown',fin,{once:true});
  /* where the browser lets sound start without a tap (the installed app on Android), the logo blends straight into the game */
  setTimeout(()=>{if(done)return;let pr=null;try{pr=new (window.AudioContext||window.webkitAudioContext)();if(pr.state!=='running')pr.resume().catch(()=>{});}catch(e){return;}
    const t0=performance.now(),end=()=>{try{pr.close();}catch(e){}},chk=()=>{if(done){end();return;}if(pr.state==='running'&&!document.hidden){end();sp.classList.add('auto');setTimeout(fin,Math.max(0,2400-performance.now()));}else if(performance.now()-t0<1200)setTimeout(chk,100);else end();};chk();},300);}
if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{});});
