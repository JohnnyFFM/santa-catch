'use strict';
const VERSION='0.1.2',BUILT='2026-12-25 10:31 UTC';
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const back=t=>{t=clamp(t,0,1);const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);};
const ANDROID=/Android/i.test(navigator.userAgent);

/* ---------- saved state ---------- */
const SAVE=(()=>{let s={};try{s=JSON.parse(localStorage.getItem('santaCatch2')||'{}')||{};}catch(e){}
  return Object.assign({stars:[],best:[],intro:false,done:false,sound:true,music:true,voice:true,lang:''},s);})();
const persist=()=>{try{localStorage.setItem('santaCatch2',JSON.stringify(SAVE));}catch(e){}};
const LANG=(()=>{const q=(location.search.match(/[?&]lang=([a-z]{2})/)||[])[1];
  for(const l of [q,SAVE.lang].concat(navigator.languages||[navigator.language||'en'])){const c=String(l||'').slice(0,2).toLowerCase();if(c==='en'||c==='de')return c;}return 'en';})();

/* ---------- texts ---------- */
const TXT={
en:{hold:'Parents: press and hold for 3 seconds',play:'Play',story:'Story',settings:'Settings',sub:'The Great Present Rescue',pick:'Choose a level',back:'Back',next:'Next level',again:'Play again',map:'Levels',
  paused:'Pause',resume:'Keep playing',restart:'Start over',sound:'Sound',music:'Music',voice:'Voice',lang:'Language',on:'On',off:'Off',skip:'Skip ▶',
  presents:'presents',level:'Level',go:'Go!',ready:'Ready?',hint:'Slide to move Santa',
  win:['Wonderful!','Super, Santa!','What a catch!','Hooray!'],lose:'Oops! Too much bird poo',loseSub:'Try again, you can do it!',
  clean:'Squeaky clean!',one:'Only one splat!',some:'A bit smelly, but done!',
  worlds:['Snowy Village','Whispering Woods','Sleepy Town','Frosty Peaks','Above the Clouds'],
  pw:{big:'Big sack!',mag:'Magnet!',umb:'Umbrella!',slow:'Slow motion!',auto:'Go, Rudolph!',x2:'Double points!',fast:'Turbo boots!'},
  fever:'Jingle Fever!',ew:['Eww!','Yuck!','Oh no!'],boing:'Boing!',end:'The End',endSub:'Merry Christmas!',finale:'Watch the ending',presentsBy:'presents',tap:'Tap to start'},
de:{hold:'Eltern: 3 Sekunden gedrückt halten',play:'Spielen',story:'Geschichte',settings:'Einstellungen',sub:'Die große Geschenke-Rettung',pick:'Wähle ein Level',back:'Zurück',next:'Nächstes Level',again:'Nochmal',map:'Level',
  paused:'Pause',resume:'Weiterspielen',restart:'Neu starten',sound:'Töne',music:'Musik',voice:'Stimme',lang:'Sprache',on:'An',off:'Aus',skip:'Weiter ▶',
  presents:'Geschenke',level:'Level',go:'Los!',ready:'Bereit?',hint:'Wische, um den Weihnachtsmann zu bewegen',
  win:['Wunderbar!','Super, Weihnachtsmann!','Toll gefangen!','Hurra!'],lose:'Huch! Zu viel Vogelkacka',loseSub:'Versuch es nochmal, du schaffst das!',
  clean:'Blitzsauber!',one:'Nur ein Klecks!',some:'Ein bisschen stinkig, aber geschafft!',
  worlds:['Schneedorf','Flüsterwald','Schlummerstadt','Frostgipfel','Über den Wolken'],
  pw:{big:'Riesensack!',mag:'Magnet!',umb:'Regenschirm!',slow:'Zeitlupe!',auto:'Los, Rudolf!',x2:'Doppelte Punkte!',fast:'Turbostiefel!'},
  fever:'Glöckchen-Fieber!',ew:['Iiih!','Igitt!','Oh nein!'],boing:'Boing!',end:'Ende',endSub:'Frohe Weihnachten!',finale:'Das Ende ansehen',presentsBy:'präsentiert',tap:'Tippen zum Starten'}};
const T=TXT[LANG];
/* every spoken line: id -> [text, speaker]; nar = narrator, san = Santa. voice-lines.js reads this block (it must stay plain JSON). */
/*VOICE-START*/
const VL={
"en":{
"m0":["It is Christmas Eve. Santa is flying through the night, with a sack full of presents.","nar"],
"m1":["But look! Here come Captain Plop and his cheeky seagulls.","nar"],
"m2":["They think the sack is full of fish!","nar"],
"m3":["Hey! Stop that! Those are not fish!","san"],
"m4":["Rip! Oh no. The presents are tumbling down, all over the world.","nar"],
"m5":["Quick, Santa! Grab your sack and catch them all.","nar"],
"m6":["Ho ho ho! Let's go!","san"],
"m7":["The very last present is back in the sack. Well done!","nar"],
"m8":["And Captain Plop? He was only hungry.","nar"],
"m9":["Here you go, Captain. A present for you, too.","san"],
"m10":["A big, wrapped fish! Now the seagulls help to pull the sleigh.","nar"],
"m11":["And so every child gets a present, just in time.","nar"],
"m12":["Ho ho ho! Merry Christmas!","san"],
"o0":["Slide your finger to move Santa. Catch the presents in your sack!","nar"],
"o1":["Careful! That pigeon needs the toilet. Do not catch the bird poo!","nar"],
"o2":["Catch the bubble with the big sack. Then catching is easy!","nar"],
"o3":["Into the woods! The magnet pulls the presents right to you.","nar"],
"o4":["Golden presents count five times. And the umbrella keeps you clean!","nar"],
"o5":["Seagulls! They drop three at once. Watch out!","nar"],
"o6":["The town is fast asleep. The clock makes everything slow.","nar"],
"o7":["Rudolph wants to help. Catch his red nose and he steers for you!","nar"],
"o8":["The crows aim really well. Keep moving, Santa!","nar"],
"o9":["Up into the mountains. The wind blows the presents sideways!","nar"],
"o10":["Lightning boots make Santa super fast.","nar"],
"o11":["So many birds! Remember your umbrella.","nar"],
"o12":["Above the clouds! We are nearly there.","nar"],
"o13":["Catch lots in a row, and the jingle fever begins!","nar"],
"o14":["There is Captain Plop! Catch the last presents and stay clean!","nar"],
"w0":["Wonderful! All caught!","nar"],
"w1":["Super, Santa!","nar"],
"w2":["What a catch!","nar"],
"w3":["Hooray! On we go!","nar"],
"l0":["Oops, that was a lot of bird poo. Try again!","nar"],
"p_big":["Big sack!","san"],
"p_mag":["Magnet!","san"],
"p_umb":["Umbrella!","san"],
"p_slow":["Slow motion!","san"],
"p_auto":["Go, Rudolph!","san"],
"p_x2":["Double points!","san"],
"p_fast":["Turbo boots!","san"],
"p_fever":["Jingle fever!","san"],
"x0":["Eww!","san"],
"x1":["Yuck! Bird poo!","san"],
"x2":["Oh no!","san"],
"t0":["Ho ho ho! Santa Catch!","san"]
},
"de":{
"m0":["Es ist Heiligabend. Der Weihnachtsmann fliegt durch die Nacht, mit einem Sack voller Geschenke.","nar"],
"m1":["Aber schau! Da kommen Käpt'n Klecks und seine frechen Möwen.","nar"],
"m2":["Sie glauben, im Sack sind lauter Fische!","nar"],
"m3":["Hey! Lasst das! Das sind doch keine Fische!","san"],
"m4":["Ratsch! Oh nein. Die Geschenke purzeln hinunter, überall auf die Welt.","nar"],
"m5":["Schnell, Weihnachtsmann! Nimm deinen Sack und fang sie alle auf.","nar"],
"m6":["Ho ho ho! Los geht's!","san"],
"m7":["Das allerletzte Geschenk ist wieder im Sack. Gut gemacht!","nar"],
"m8":["Und Käpt'n Klecks? Der hatte nur Hunger.","nar"],
"m9":["Hier, Käpt'n. Ein Geschenk auch für dich.","san"],
"m10":["Ein großer, eingepackter Fisch! Jetzt helfen die Möwen, den Schlitten zu ziehen.","nar"],
"m11":["Und so bekommt jedes Kind sein Geschenk, gerade noch rechtzeitig.","nar"],
"m12":["Ho ho ho! Frohe Weihnachten!","san"],
"o0":["Wische mit dem Finger, um den Weihnachtsmann zu bewegen. Fang die Geschenke mit dem Sack!","nar"],
"o1":["Vorsicht! Die Taube muss mal. Fang bloß nicht die Vogelkacka!","nar"],
"o2":["Fang die Blase mit dem Riesensack. Dann ist das Fangen ganz leicht!","nar"],
"o3":["Ab in den Wald! Der Magnet zieht die Geschenke direkt zu dir.","nar"],
"o4":["Goldene Geschenke zählen fünffach. Und der Regenschirm hält dich sauber!","nar"],
"o5":["Möwen! Die lassen gleich drei auf einmal fallen. Pass auf!","nar"],
"o6":["Die Stadt schläft tief und fest. Die Uhr macht alles ganz langsam.","nar"],
"o7":["Rudolf will helfen. Fang seine rote Nase, dann lenkt er für dich!","nar"],
"o8":["Die Krähen zielen richtig gut. Bleib in Bewegung, Weihnachtsmann!","nar"],
"o9":["Hinauf in die Berge. Der Wind pustet die Geschenke zur Seite!","nar"],
"o10":["Die Blitzstiefel machen den Weihnachtsmann superschnell.","nar"],
"o11":["So viele Vögel! Denk an deinen Regenschirm.","nar"],
"o12":["Über den Wolken! Wir sind fast da.","nar"],
"o13":["Fang ganz viele hintereinander, dann beginnt das Glöckchen-Fieber!","nar"],
"o14":["Da ist Käpt'n Klecks! Fang die letzten Geschenke und bleib sauber!","nar"],
"w0":["Wunderbar! Alles gefangen!","nar"],
"w1":["Super, Weihnachtsmann!","nar"],
"w2":["Toll gefangen!","nar"],
"w3":["Hurra! Weiter geht's!","nar"],
"l0":["Huch, das war aber viel Vogelkacka. Versuch es nochmal!","nar"],
"p_big":["Riesensack!","san"],
"p_mag":["Magnet!","san"],
"p_umb":["Regenschirm!","san"],
"p_slow":["Zeitlupe!","san"],
"p_auto":["Los, Rudolf!","san"],
"p_x2":["Doppelte Punkte!","san"],
"p_fast":["Turbostiefel!","san"],
"p_fever":["Glöckchen-Fieber!","san"],
"x0":["Iiih!","san"],
"x1":["Igitt! Vogelkacka!","san"],
"x2":["Oh nein!","san"],
"t0":["Ho ho ho! Santa Catch!","san"]
}};
/*VOICE-END*/
const VT=VL[LANG];

/* ---------- levels: 5 worlds of 3 ----------
   g goal in points, fall seconds a present needs from the top, gap seconds between presents, birds that may appear, bg seconds between birds,
   pw power-ups on offer (the first one is this level's new toy and comes early), gold chance of a golden present, wind sideways drift */
const LEVELS=[
 {g:15,fall:3.5,gap:1.20,birds:[],bg:0,pw:[],gold:0},
 {g:20,fall:3.4,gap:1.12,birds:['pig'],bg:7.5,pw:[],gold:0},
 {g:25,fall:3.3,gap:1.05,birds:['pig'],bg:7,pw:['big'],gold:0},
 {g:30,fall:3.2,gap:1.00,birds:['pig'],bg:6.5,pw:['mag','big'],gold:.05},
 {g:35,fall:3.1,gap:.95,birds:['pig'],bg:6,pw:['umb','mag','big'],gold:.12},
 {g:40,fall:3.0,gap:.90,birds:['gull','pig'],bg:6,pw:['umb','big','mag'],gold:.1},
 {g:45,fall:3.0,gap:.86,birds:['pig','gull'],bg:5.6,pw:['slow','umb','big'],gold:.1},
 {g:50,fall:2.9,gap:.82,birds:['pig','gull'],bg:5.4,pw:['auto','slow','mag'],gold:.1},
 {g:55,fall:2.8,gap:.80,birds:['crow','pig'],bg:5.2,pw:['x2','umb','auto','big'],gold:.1},
 {g:60,fall:2.8,gap:.78,birds:['pig','gull'],bg:5.2,pw:['mag','x2','umb'],gold:.12,wind:1},
 {g:65,fall:2.7,gap:.74,birds:['crow','gull'],bg:5,pw:['fast','slow','x2','big'],gold:.12,wind:.6},
 {g:70,fall:2.6,gap:.70,birds:['pig','gull','crow'],bg:4.2,pw:['umb','fast','auto','mag'],gold:.12,wind:1},
 {g:75,fall:2.6,gap:.68,birds:['gull','crow'],bg:4.6,pw:['big','x2','umb','slow','fast'],gold:.14},
 {g:80,fall:2.5,gap:.62,birds:['pig','gull','crow'],bg:4.6,pw:['mag','x2','auto','umb','big'],gold:.14,fever:8},
 {g:80,fall:2.5,gap:.64,birds:[],bg:0,pw:['umb','big','mag','slow','x2'],gold:.16,boss:1}
];
const NLV=LEVELS.length,worldOf=i=>i/3|0;
const PW={big:{e:'👜',c:'#ffb14a',d:10},mag:{e:'🧲',c:'#ff5d6c',d:9},umb:{e:'☂️',c:'#b98cff',d:9},slow:{e:'⏰',c:'#59d4ff',d:7},auto:{e:'🦌',c:'#ff7a59',d:8},x2:{e:'✖️2',c:'#ffe26a',d:10},fast:{e:'⚡',c:'#fff06a',d:10}};
