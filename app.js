import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x82908a); scene.fog=new THREE.FogExp2(0x89938c,.0095);
const camera=new THREE.PerspectiveCamera(74,innerWidth/innerHeight,.08,180); camera.rotation.order='YXZ';
const renderer=new THREE.WebGLRenderer({canvas:$('#world'),antialias:true,powerPreference:'high-performance'}); renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12;
scene.add(new THREE.HemisphereLight(0xdce8df,0x454239,2.0)); const sun=new THREE.DirectionalLight(0xffe7c1,3.0); sun.position.set(-35,54,26); sun.castShadow=true; sun.shadow.mapSize.set(1536,1536); sun.shadow.camera.left=-65;sun.shadow.camera.right=65;sun.shadow.camera.top=65;sun.shadow.camera.bottom=-65;sun.shadow.bias=-.0002; scene.add(sun);
const mat=(color,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const materials={sand:mat(0x837d68),ground:mat(0x686957),concrete:mat(0x77786f),dark:mat(0x353d39),olive:mat(0x626b50),container1:mat(0x59634e),container2:mat(0x765445),rust:mat(0x665c4d),metal:mat(0x4b5149,.56,.48),glass:mat(0x27383a,.34,.25),accent:mat(0xbdc476),};
const boxGeo=new THREE.BoxGeometry(1,1,1); const cylinderGeo=new THREE.CylinderGeometry(1,1,1,10); const colliders=[];
function box(x,y,z,sx,sy,sz,material,opts={}){const m=new THREE.Mesh(boxGeo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=opts.shadow!==false;m.receiveShadow=true;scene.add(m); if(opts.collide)colliders.push({x,z,hx:sx/2,hz:sz/2,top:y+sy/2});return m}
function groundPatch(x,z,w,d,color,rotation=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat(color));m.rotation.x=-Math.PI/2;m.rotation.z=rotation;m.position.set(x,.018,z);scene.add(m);return m}
// Baked-looking, deliberately readable military outpost layout
const floor=new THREE.Mesh(new THREE.PlaneGeometry(150,150),materials.ground);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.position.y=-.08;scene.add(floor);
// sandy roads, tire-worn lanes
for(let z=-55;z<=55;z+=11)groundPatch(0,z,7,10,0x77745f);
for(let x=-50;x<=50;x+=10)groundPatch(x,0,9,7,0x77745f,Math.PI/2);
// perimeter low walls and defensive concrete blocks
for(let x=-51;x<=51;x+=6){box(x,.65,-52,5.6,1.3,.8,materials.concrete,{collide:true});box(x,.65,52,5.6,1.3,.8,materials.concrete,{collide:true})}
for(let z=-46;z<=46;z+=6){box(-52,.65,z,.8,1.3,5.6,materials.concrete,{collide:true});box(52,.65,z,.8,1.3,5.6,materials.concrete,{collide:true})}
// watchtowers and buildings
function building(x,z,w,d,h,color=materials.concrete){box(x,h/2,z,w,h,d,color,{collide:true});box(x,h+.22,z,w+.45,.44,d+.45,materials.dark);for(let i=-1;i<=1;i++){box(x+i*w*.26,h*.56,z-d/2-.02,w*.12,.7,.06,materials.glass);box(x+i*w*.26,h*.56,z+d/2+.02,w*.12,.7,.06,materials.glass)}box(x,h*.72,z-d/2-.09,w*.54,.12,.12,materials.dark);box(x,h*.72,z+d/2+.09,w*.54,.12,.12,materials.dark);}
building(-27,-27,15,13,6.5);building(26,-31,17,12,7,materials.olive);building(-31,28,13,16,6.8,materials.olive);building(30,29,18,14,7);
function tower(x,z){box(x,3.9,z,5.6,7.8,5.6,materials.dark,{collide:true});box(x,7.9,z,7.4,.5,7.4,materials.olive);box(x,9.3,z,5.8,2.4,5.8,materials.concrete);box(x,10.65,z,6.8,.35,6.8,materials.dark);box(x,11.9,z,4.6,2.2,4.6,materials.olive);box(x,13.15,z,6.1,.35,6.1,materials.dark);for(const dx of [-2.4,2.4])box(x+dx,3.8,z, .25,7.5,.25,materials.rust)}
tower(-42,-4);tower(42,3);
// containers with corrugated ribs
function container(x,z,color){box(x,1.35,z,12,2.7,3,color,{collide:true});for(let i=-5.5;i<=5.5;i+=.62){box(x+i,1.35,z-1.53,.045,2.5,.06,materials.metal,{shadow:false});box(x+i,1.35,z+1.53,.045,2.5,.06,materials.metal,{shadow:false})}for(let s of [-1,1]){box(x+s*6.03,1.35,z,.12,2.7,.16,materials.rust);box(x+s*5.87,.18,z, .4,.3,3.2,materials.dark)}}
container(-12,-27,materials.container1);container(13,-19,materials.container2);container(-16,19,materials.container2);container(14,33,materials.container1);container(-37,9,materials.container1);container(36,-13,materials.container2);
// varied cover, crates, jersey barriers, sandbags
for(const [x,z,w,d] of [[-10,-8,5,2],[9,-3,5,2],[-24,4,3,5],[24,11,4,2],[-5,29,5,2],[4,-35,4,2],[38,-30,2,6],[-40,36,2,5]]){box(x,.78,z,w,1.56,d,materials.concrete,{collide:true});box(x,.08,z,w+.15,.16,d+.15,materials.dark)}
for(const [x,z] of [[-6,6],[6,9],[-20,-13],[22,1],[-2,39],[39,20]]){for(let i=0;i<4;i++)box(x+(i%2)*.62,.34+Math.floor(i/2)*.38,z,.66,.55,.6,materials.olive,{collide:i===0})}
// scattered scrub, poles, lamps and wreckage
for(let i=0;i<65;i++){const x=(Math.random()-.5)*98,z=(Math.random()-.5)*98;if(Math.abs(x)<7&&Math.abs(z)<7)continue;const stem=new THREE.Mesh(cylinderGeo,materials.olive);stem.position.set(x,.28,z);stem.scale.set(.08,.45,.08);scene.add(stem);for(let j=0;j<3;j++){const leaf=new THREE.Mesh(new THREE.DodecahedronGeometry(.28,0),materials.olive);leaf.position.set(x+(Math.random()-.5)*.3,.4+Math.random()*.3,z+(Math.random()-.5)*.3);leaf.scale.y=.48;scene.add(leaf)}}
for(const [x,z] of [[-34,-16],[34,17],[0,-47],[0,47]]){box(x,3,z,.2,6,.2,materials.dark);box(x,5.8,z,.7,.25,.7,materials.accent);const lamp=new THREE.PointLight(0xffca72,1.2,11);lamp.position.set(x,5.5,z);scene.add(lamp)}
// Player rifle, detailed handmade low-cost first-person model
const weaponRig=new THREE.Group();camera.add(weaponRig);scene.add(camera);
const gunMat=mat(0x303833,.42,.5),gunEdge=mat(0x596259,.48,.45),gunWood=mat(0x525c44),gunDark=mat(0x1a211e,.5,.3);
function gunBox(x,y,z,sx,sy,sz,m){const o=new THREE.Mesh(boxGeo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;weaponRig.add(o);return o}
gunBox(.35,-.3,-.8,.24,.27,.68,gunMat);gunBox(.35,-.49,-.65,.3,.34,.22,gunWood);gunBox(.35,-.24,-1.35,.105,.11,.9,gunMat);gunBox(.35,-.2,-1.82,.15,.14,.13,gunDark);gunBox(.35,-.1,-.85,.17,.16,.33,gunEdge);gunBox(.35,-.015,-.9,.04,.07,.06,gunDark);gunBox(.35,-.05,-1.61,.04,.055,.05,gunDark);gunBox(.35,-.19,-.95,.31,.085,.16,gunDark);gunBox(.35,-.32,-1.03,.085,.16,.12,gunEdge);gunBox(.35,-.34,-.27,.25,.22,.22,gunWood);
const flash=new THREE.Group();flash.position.set(.35,-.2,-1.91);weaponRig.add(flash);const flashLight=new THREE.PointLight(0xffa75a,0,7);flash.add(flashLight);const flashMesh=new THREE.Mesh(new THREE.ConeGeometry(.16,.52,8),new THREE.MeshBasicMaterial({color:0xffbb62,transparent:true,opacity:.9}));flashMesh.rotation.x=-Math.PI/2;flashMesh.position.z=-.24;flash.add(flashMesh);flash.visible=false;
const muzzlePoint=new THREE.Vector3(.35,-.2,-1.9);

const weaponDefs={rifle:{name:'AR-4',cls:'ASSAULT RIFLE',damage:34,rate:115,mag:30,reserve:150,reload:1.6,recoil:.014,spread:.014,automatic:true},smg:{name:'VTX-9',cls:'SUBMACHINE GUN',damage:21,rate:78,mag:36,reserve:216,reload:1.4,recoil:.02,spread:.025,automatic:true},sniper:{name:'M-98',cls:'SNIPER RIFLE',damage:105,rate:760,mag:5,reserve:35,reload:2.1,recoil:.05,spread:.002,automatic:false},shotgun:{name:'BREACH',cls:'COMBAT SHOTGUN',damage:17,rate:570,mag:8,reserve:56,reload:1.8,recoil:.065,spread:.09,pellets:8,automatic:false},pistol:{name:'MK23',cls:'SIDEARM',damage:32,rate:250,mag:15,reserve:90,reload:1.15,recoil:.022,spread:.014,automatic:false}};
let selectedWeapon='rifle',ammo=30,reserve=150,reloading=false,reloadAt=0,lastShot=0,fireHeld=false,aiming=false,flashTime=0;let mode='survival';
const state={active:false,paused:false,over:false,health:100,armor:60,kills:0,xp:0,coins:0,level:1,wave:0,elapsed:0,accuracy:0,shots:0,hits:0};
const saved=JSON.parse(localStorage.getItem('royal-strike-save')||'{}');state.xp=saved.xp||0;state.coins=saved.coins||0;state.level=saved.level||1;
const keys={};let yaw=0,pitch=0,velY=0,onGround=true,crouched=false,sprinting=false,playerPos=new THREE.Vector3(0,0,7),lastEnemyAttack=0;
const raycaster=new THREE.Raycaster();raycaster.far=100;const direction=new THREE.Vector3(),bots=[],effects=[];let waveRemaining=0,waveSpawnTimer=0,matchTarget=20,trainingSpawn=0;
let audioCtx=null,masterGain=null;
function sound(type){try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();masterGain??=audioCtx.createGain();masterGain.gain.value=Number($('#volume').value);masterGain.connect(audioCtx.destination);const now=audioCtx.currentTime,osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.connect(gain);gain.connect(masterGain);if(type==='shot'){osc.type='sawtooth';osc.frequency.setValueAtTime(90,now);osc.frequency.exponentialRampToValueAtTime(30,now+.13);gain.gain.setValueAtTime(.18,now);gain.gain.exponentialRampToValueAtTime(.001,now+.17);osc.start(now);osc.stop(now+.18)}else if(type==='hit'){osc.type='sine';osc.frequency.setValueAtTime(690,now);osc.frequency.exponentialRampToValueAtTime(330,now+.08);gain.gain.setValueAtTime(.08,now);gain.gain.exponentialRampToValueAtTime(.001,now+.1);osc.start(now);osc.stop(now+.11)}else if(type==='reload'){osc.type='square';osc.frequency.value=240;gain.gain.setValueAtTime(.025,now);gain.gain.exponentialRampToValueAtTime(.001,now+.12);osc.start(now);osc.stop(now+.13)}else if(type==='damage'){osc.type='triangle';osc.frequency.value=70;gain.gain.setValueAtTime(.12,now);gain.gain.exponentialRampToValueAtTime(.001,now+.25);osc.start(now);osc.stop(now+.26)}}catch{}}
function save(){localStorage.setItem('royal-strike-save',JSON.stringify({xp:state.xp,coins:state.coins,level:state.level}))}

const bodyMat=mat(0x4b5847),enemyMat=mat(0x55453c),helmetMat=mat(0x343c33),skinMat=mat(0x88765f),visorMat=mat(0x252d2b,.25,.4),dummyMat=mat(0xb7a66d);
function addPart(group,geo,material,x,y,z,sx,sy,sz){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;group.add(m);return m}
function createBot(x,z,options={}){const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);const team=options.team||'enemy',boss=!!options.boss,dummy=!!options.dummy,scale=boss?1.55:1;const uniform=dummy?dummyMat:(team==='enemy'?enemyMat:bodyMat), head=addPart(group,new THREE.SphereGeometry(.22,12,10),skinMat,0,1.65*scale,0,.92,1.05,.85);head.userData.part='head';const helmet=addPart(group,new THREE.SphereGeometry(.24,10,8),dummy?dummyMat:helmetMat,0,1.78*scale,0,1,.5,.9);helmet.userData.part='head';const torso=addPart(group,new THREE.BoxGeometry(1,1,1),uniform,0,1.12*scale,0,.67*scale,.8*scale,.38*scale);torso.userData.part='body';for(const side of [-1,1]){const arm=addPart(group,new THREE.BoxGeometry(1,1,1),uniform,side*.48*scale,1.18*scale,-.02,.2*scale,.68*scale,.22*scale);arm.rotation.z=side*.15;arm.userData.part='body';const leg=addPart(group,new THREE.BoxGeometry(1,1,1),helmetMat,side*.19*scale,.42*scale,0,.23*scale,.72*scale,.26*scale);leg.userData.part='body';}const pack=addPart(group,new THREE.BoxGeometry(1,1,1),helmetMat,0,1.2*scale,.26,.42*scale,.58*scale,.18*scale);pack.userData.part='body';const rifle=addPart(group,new THREE.BoxGeometry(1,1,1),gunMat,.27*scale,1.04*scale,-.39,.11,.11,.68);rifle.userData.part='body';const meshes=[];group.traverse(o=>{if(o.isMesh){o.userData.bot=group;meshes.push(o)}});const hp=options.hp||(boss?900:dummy?1:100+Math.floor(state.wave/3)*12);const bot={group,meshes,hp,maxHp:hp,team,boss,dummy,alive:true,attackAt:performance.now()+1200+Math.random()*1000,speed:boss?1.65:dummy?0:2+Math.random()*.55,movePhase:Math.random()*6.28,hitFlash:0,stagger:0,phase:1};group.userData.bot=bot;bots.push(bot);if(boss){$('#boss-bar').classList.remove('hidden');$('#boss-name').textContent='WARLORD';$('#boss-fill').style.width='100%';}return bot}
function spawnEnemy(options={}){let x,z;for(let attempt=0;attempt<24;attempt++){const a=Math.random()*Math.PI*2,r=options.boss?39:25+Math.random()*19;x=Math.sin(a)*r;z=playerPos.z+Math.cos(a)*r;if(Math.abs(x)<12&&Math.abs(z)<13)continue;if(!colliders.some(c=>Math.abs(x-c.x)<c.hx+1&&Math.abs(z-c.z)<c.hz+1))break}return createBot(x,z,options)}
function spawnTrainingTargets(){for(const b of [...bots])removeBot(b);for(const [x,z] of [[-16,-19],[15,-25],[-31,0],[27,4],[0,35],[37,37]])createBot(x,z,{dummy:true,hp:1});trainingSpawn=performance.now()}
function removeBot(bot){scene.remove(bot.group);const i=bots.indexOf(bot);if(i>=0)bots.splice(i,1);if(bot.boss)$('#boss-bar').classList.add('hidden')}
function clearBots(){for(const b of [...bots])removeBot(b)}
function makeWave(){state.wave++;waveRemaining=4+state.wave*2;waveSpawnTimer=0;notify(state.wave%10===0?`BOSS INBOUND — WAVE ${String(state.wave).padStart(2,'0')}`:`WAVE ${String(state.wave).padStart(2,'0')} — HOSTILES APPROACHING`);$('#wave-label').innerHTML=`WAVE <b>${String(state.wave).padStart(2,'0')}</b>`;if(state.wave%10===0){spawnEnemy({boss:true,hp:900+state.wave*70});waveRemaining=0}else spawnEnemy()}
function addEffect(a,b,color=0xffaa5b,lifetime=.13){const g=new THREE.BufferGeometry().setFromPoints([a.clone(),b.clone()]);const line=new THREE.Line(g,new THREE.LineBasicMaterial({color,transparent:true,opacity:.9}));scene.add(line);effects.push({obj:line,at:performance.now(),life:lifetime})}
function hitFeedback(){const h=$('#hitmarker');h.style.opacity=1;clearTimeout(hitFeedback.t);hitFeedback.t=setTimeout(()=>h.style.opacity=0,130)}
let toastTimer;function notify(text){const t=$('#toast');t.textContent=text;t.style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.style.opacity=0,1900)}
function setWeapon(id){if(!weaponDefs[id])return;selectedWeapon=id;const w=weaponDefs[id];ammo=w.mag;reserve=w.reserve;reloading=false;weaponRig.rotation.set(0,0,0);$('#weapon-name').innerHTML=`${w.name} <span>◆</span>`;$('#weapon-class').textContent=w.cls;$$('.weapon-option').forEach(b=>b.classList.toggle('selected',b.dataset.weapon===id));updateHud()}
function updateHud(){const w=weaponDefs[selectedWeapon];$('#ammo').textContent=String(ammo).padStart(2,'0');$('#reserve').textContent=String(reserve).padStart(3,'0');$('#health-fill').style.width=`${state.health}%`;$('#health-number').textContent=Math.ceil(state.health);$('#armor-fill').style.width=`${state.armor/60*100}%`;$('#armor-number').textContent=Math.ceil(state.armor);$('#kills').textContent=String(state.kills).padStart(2,'0');$('#xp').textContent=String(state.xp).padStart(3,'0');$('#coins').textContent=String(state.coins).padStart(3,'0');$('#level').textContent=String(state.level).padStart(2,'0');$('#boss-fill').style.width=`${Math.max(0,(bots.find(b=>b.boss)?.hp||0)/(bots.find(b=>b.boss)?.maxHp||1)*100)}%`}
function reload(){if(reloading||ammo===weaponDefs[selectedWeapon].mag||reserve<=0||!state.active||state.paused)return;reloading=true;reloadAt=performance.now()+weaponDefs[selectedWeapon].reload*1000;$('#reload-indicator').style.opacity=1;sound('reload');weaponRig.position.y=-.12;setTimeout(()=>weaponRig.position.y=0,220)}
function startFire(){fireHeld=true;shoot()}
function stopFire(){fireHeld=false}
function shoot(){if(!state.active||state.paused||state.over||reloading)return;const w=weaponDefs[selectedWeapon],now=performance.now();if(now-lastShot<w.rate)return;if(ammo<=0){reload();return}lastShot=now;ammo--;state.shots++;sound('shot');flash.visible=true;flashTime=now+55;flashLight.intensity=5;weaponRig.position.z=.08;weaponRig.rotation.x=-w.recoil*1.5;setTimeout(()=>{weaponRig.position.z=0;weaponRig.rotation.x=0},65);yaw+=(Math.random()-.5)*w.recoil*.12;pitch=Math.min(1.4,pitch+w.recoil*.42);updateHud();camera.getWorldDirection(direction);const origin=camera.position.clone();const pellets=w.pellets||1;let didHit=false;
  for(let i=0;i<pellets;i++){const spread=w.spread*(aiming?.36:1);const shotDir=direction.clone().add(new THREE.Vector3((Math.random()-.5)*spread,(Math.random()-.5)*spread,0)).normalize();raycaster.set(origin,shotDir);const targets=bots.filter(b=>b.alive&&!(b.team==='ally'));const hits=raycaster.intersectObjects(targets.flatMap(b=>b.meshes),false);const obstacleHits=raycaster.intersectObjects(scene.children.filter(o=>o.isMesh&&o!==floor&&!o.parent?.userData.bot),false);let maxDist=75;const obstacle=obstacleHits.find(h=>h.distance>0.05);if(obstacle)maxDist=obstacle.distance;if(hits.length&&hits[0].distance<maxDist){const obj=hits[0].object,bot=obj.userData.bot;if(bot?.alive){const head=obj.userData.part==='head';const damage=w.damage*(head?2.4:1)*(w.pellets?1:1);bot.hp-=damage;bot.stagger=performance.now()+260;bot.hitFlash=performance.now()+100;for(const m of bot.meshes)m.material.emissive?.setHex(0x48221a);didHit=true;state.hits++;hitFeedback();sound('hit');addEffect(hits[0].point,hits[0].point.clone().add(new THREE.Vector3(0,.12,0)),head?0xffd26b:0xffaa5b,.16);if(bot.boss)$('#boss-fill').style.width=`${Math.max(0,bot.hp/bot.maxHp*100)}%`;if(bot.hp<=0)killBot(bot,head)}}}
  let shotDistance=35;
  if(obstacleHitsDistance(origin,direction)>0)shotDistance=Math.min(35,obstacleHitsDistance(origin,direction));
  const end=origin.clone().add(direction.clone().multiplyScalar(shotDistance));
  const muzzleWorld=camera.localToWorld(muzzlePoint.clone());
  addEffect(muzzleWorld,end,0xffbb68,.065);
  if(ammo===0)setTimeout(()=>{if(state.active&&!state.paused)reload()},300);
  if(w.automatic&&fireHeld)setTimeout(()=>{if(fireHeld)shoot()},w.rate)}
function obstacleHitsDistance(origin,dir){
  raycaster.set(origin,dir);
  const solids=scene.children.filter(o=>o.isMesh&&o!==floor&&!o.parent?.userData.bot);
  const hits=raycaster.intersectObjects(solids,false);
  return hits.length?Math.max(.05,Math.min(35,hits[0].distance)):35;
}
function killBot(bot,headshot=false){if(!bot.alive)return;bot.alive=false;const death=new THREE.Group();while(bot.group.children.length){const part=bot.group.children[0];bot.group.remove(part);death.add(part)}death.position.copy(bot.group.position);scene.add(death);scene.remove(bot.group);const fallStart=performance.now();effects.push({obj:death,at:fallStart,life:520,death:true});const i=bots.indexOf(bot);if(i>=0)bots.splice(i,1);if(bot.dummy){state.kills++;notify(headshot?'HEADSHOT — TARGET DOWN':'TARGET DOWN');setTimeout(()=>{if(mode==='training'&&state.active&&!state.paused)createBot((Math.random()-.5)*65,(Math.random()-.5)*65,{dummy:true,hp:1})},1100);updateHud();return}state.kills++;state.xp+=bot.boss?1000:100;state.coins+=bot.boss?500:25;if(state.xp>=state.level*500){state.xp-=state.level*500;state.level++;notify(`PROMOTION — FIELD LEVEL ${state.level}`)}if(bot.boss){state.coins+=1000;notify('WARLORD ELIMINATED — BONUS +1000 XP');}else if(headshot)notify('HEADSHOT — HOSTILE ELIMINATED');if(mode==='tdm'&&state.kills>=matchTarget)finish(true);if(mode==='survival'&&waveRemaining===0&&!bots.some(b=>!b.dummy)){notify(`WAVE ${state.wave} CLEARED — BONUS +${100+state.wave*25} XP`);state.xp+=100+state.wave*25;state.coins+=50+state.wave*10;waveSpawnTimer=performance.now()+2600}updateHud();save()}

function collides(x,z,r=.38){return colliders.some(c=>Math.abs(x-c.x)<c.hx+r&&Math.abs(z-c.z)<c.hz+r)}
function movePlayer(dt){let forward=0,strafe=0;if(keys.KeyW||keys.ArrowUp)forward++;if(keys.KeyS||keys.ArrowDown)forward--;if(keys.KeyD||keys.ArrowRight)strafe++;if(keys.KeyA||keys.ArrowLeft)strafe--;if(joyX||joyY){strafe+=joyX;forward-=joyY}const mag=Math.hypot(forward,strafe);if(mag>1){forward/=mag;strafe/=mag}const speed=sprinting?8.2:crouched?2.2:5.3;const dx=(Math.sin(yaw)*forward+Math.cos(yaw)*strafe)*speed*dt,dz=(-Math.cos(yaw)*forward+Math.sin(yaw)*strafe)*speed*dt;const r=.38;if(!collides(playerPos.x+dx,playerPos.z,r))playerPos.x+=dx;if(!collides(playerPos.x,playerPos.z+dz,r))playerPos.z+=dz;if(!onGround){velY-=19*dt;playerPos.y+=velY*dt;if(playerPos.y<=0){playerPos.y=0;velY=0;onGround=true}}camera.position.set(playerPos.x,playerPos.y+(crouched?1.08:1.68),playerPos.z);camera.rotation.set(pitch,yaw,0);const moving=mag>.1;const bob=moving&&onGround?Math.sin(performance.now()*.012*(sprinting?1.4:1))*(sprinting?.035:.018):0;weaponRig.position.y=bob+(reloading?-.1:0);weaponRig.position.x=Math.sin(performance.now()*.006)*.008*(moving?1:0);}
function enemyThink(dt,now){
  for(const b of [...bots]){
    if(b.dummy)continue;

    const dx=playerPos.x-b.group.position.x;
    const dz=playerPos.z-b.group.position.z;
    const dist=Math.hypot(dx,dz);
    if(dist>150)continue;

    if(dist>7){
      const step=b.speed*dt;
      const nx=b.group.position.x+dx/dist*step;
      const nz=b.group.position.z+dz/dist*step;
      if(!collides(nx,nz,.44)){
        b.group.position.x=nx;
        b.group.position.z=nz;
      }else{
        const side=Math.random()>.5?1:-1;
        const sx=b.group.position.x+(-dz/dist)*step*side;
        const sz=b.group.position.z+(dx/dist)*step*side;
        if(!collides(sx,sz,.44)){
          b.group.position.x=sx;
          b.group.position.z=sz;
        }
      }
    }

    b.group.rotation.y=Math.atan2(dx,dz);
    if(b.stagger>now)continue;

    if(dist<(b.boss?25:31)&&now>b.attackAt){
      b.attackAt=now+(b.boss?1050:1700+Math.random()*600);
      const clear=!colliders.some(c=>segmentHitsRect(playerPos.x,playerPos.z,b.group.position.x,b.group.position.z,c));
      if(clear&&Math.random()<(b.boss?.82:.62)){
        const start=b.group.position.clone().add(new THREE.Vector3(0,1.25,0));
        const end=camera.position.clone();
        addEffect(start,end,0xff6147,.12);
        damagePlayer(b.boss?16:9+state.wave*.65);
      }
    }

    if(b.hitFlash>now){
      for(const m of b.meshes)if(m.material.emissive)m.material.emissive.setHex(0x35130d);
    }else{
      for(const m of b.meshes)if(m.material.emissive)m.material.emissive.setHex(0x000000);
    }
  }
}
function segmentHitsRect(x1,z1,x2,z2,c){const steps=14;for(let i=1;i<steps;i++){const t=i/steps,x=x1+(x2-x1)*t,z=z1+(z2-z1)*t;if(Math.abs(x-c.x)<c.hx&&Math.abs(z-c.z)<c.hz)return true}return false}
function damagePlayer(amount){if(mode==='training'||state.over)return;const absorbed=Math.min(state.armor,amount*.65);state.armor-=absorbed;state.health=Math.max(0,state.health-(amount-absorbed));const f=$('#damage-flash');f.style.boxShadow='inset 0 0 100px rgba(255,50,30,.56)';setTimeout(()=>f.style.boxShadow='inset 0 0 90px rgba(255,50,30,0)',170);sound('damage');updateHud();if(state.health<=0)finish(false)}
function updateGame(dt,now){if(!state.active||state.paused||state.over)return;state.elapsed+=dt;const sec=Math.floor(state.elapsed);$('#timer').textContent=`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;movePlayer(dt);enemyThink(dt,now);if(mode==='survival'){if(state.wave===0)makeWave();if(waveRemaining>0&&now>waveSpawnTimer&&bots.filter(b=>!b.dummy&&!b.boss).length<5){spawnEnemy();waveRemaining--;waveSpawnTimer=now+850}if(waveRemaining===0&&!bots.some(b=>!b.dummy)&&now>waveSpawnTimer)makeWave()}else if(mode==='tdm'){if(now>trainingSpawn){if(bots.filter(b=>b.team==='enemy').length<5)spawnEnemy({team:'enemy'});trainingSpawn=now+1800}if(sec>=300)finish(state.kills>9)}if(reloading&&now>=reloadAt){const need=weaponDefs[selectedWeapon].mag-ammo,take=Math.min(need,reserve);ammo+=take;reserve-=take;reloading=false;$('#reload-indicator').style.opacity=0;sound('reload');updateHud()}if(fireHeld&&!weaponDefs[selectedWeapon].automatic){}if(flashTime&&now>flashTime){flash.visible=false;flashLight.intensity=0;flashTime=0}for(let i=effects.length-1;i>=0;i--){const e=effects[i],age=now-e.at;if(e.death){e.obj.rotation.x=Math.min(1.4,age/e.life*1.5);e.obj.position.y=-Math.min(.48,age/e.life*.55)}if(age>e.life){scene.remove(e.obj);e.obj.geometry?.dispose();if(e.obj.material?.dispose)e.obj.material.dispose();effects.splice(i,1)}}}
function finish(won){if(state.over)return;state.over=true;fireHeld=false;stopFire();const reward=won?250+state.kills*20:Math.max(50,state.kills*12);state.xp+=reward;state.coins+=Math.floor(reward/5);save();$('#end-title').innerHTML=won?'SECTOR<br><em>SECURED.</em>':'OPERATOR<br><em>DOWN.</em>';$('#end-copy').textContent=won?'The outpost is back in friendly hands. Excellent work, operator.':'The operation has ended. Regroup and redeploy.';$('#end-kills').textContent=state.kills;$('#end-reward').textContent=`+${reward} XP`;$('#end-screen').classList.remove('hidden');if(document.pointerLockElement)document.exitPointerLock()}
function setPaused(value){if(!state.active||state.over)return;state.paused=value;$('#pause-screen').classList.toggle('hidden',!value);if(value){fireHeld=false;if(document.pointerLockElement)document.exitPointerLock()}else if(!isTouch)$('#world').requestPointerLock?.()}
function resetGame(){clearBots();state.health=100;state.armor=60;state.kills=0;state.elapsed=0;state.wave=0;state.over=false;state.paused=false;state.shots=0;state.hits=0;state.active=true;playerPos.set(0,0,7);yaw=0;pitch=0;velY=0;onGround=true;setWeapon(selectedWeapon);$('#end-screen').classList.add('hidden');$('#pause-screen').classList.add('hidden');$('#hud').classList.remove('hidden');$('#mission-label').textContent=mode==='survival'?'OPERATION: LAST STAND':mode==='tdm'?'OPERATION: SQUAD SHOWDOWN':'OPERATION: ZERO HOUR';$('#objective-text').textContent=mode==='survival'?'ELIMINATE HOSTILES':mode==='tdm'?'REACH 20 ELIMINATIONS':'CONFIRM TARGETS';$('#wave-label').innerHTML=mode==='training'?'<b>FIRING RANGE</b>':mode==='tdm'?'<b>20 KILLS</b>':'WAVE <b>01</b>';$('#boss-bar').classList.add('hidden');trainingSpawn=performance.now()+1000;if(mode==='training')spawnTrainingTargets();else if(mode==='tdm'){for(let i=0;i<4;i++)spawnEnemy({team:'enemy'});trainingSpawn=performance.now()+2500}else makeWave();updateHud();if(!isTouch)$('#world').requestPointerLock?.()}

const isTouch=('ontouchstart'in window)||navigator.maxTouchPoints>0;let joyX=0,joyY=0,joyPointer=null,aimPointer=null,aimLastX=0,aimLastY=0;
$('#deploy').addEventListener('click',()=>{if(audioCtx?.state==='suspended')audioCtx.resume();$('#menu').classList.add('hidden');mode=$('.mode-card.active')?.dataset.mode||'survival';resetGame()});
$$('.mode-card').forEach(b=>b.addEventListener('click',()=>{$$('.mode-card').forEach(x=>x.classList.remove('active'));b.classList.add('active')}));
$$('.weapon-option').forEach(b=>b.addEventListener('click',()=>{$$('.weapon-option').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');selectedWeapon=b.dataset.weapon}));
$('#world').addEventListener('click',()=>{if(state.active&&!state.paused&&!isTouch&&!document.pointerLockElement)$('#world').requestPointerLock?.()});
document.addEventListener('pointerlockchange',()=>{if(state.active&&!state.paused&&!document.pointerLockElement&&!isTouch)fireHeld=false});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement&&state.active&&!state.paused){const sensitivity=Number($('#sensitivity').value);yaw-=e.movementX*.0022*sensitivity;pitch=Math.max(-1.25,Math.min(1.25,pitch-e.movementY*.0022*sensitivity))}});
document.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(!e.repeat){if(e.code==='Escape'){if(state.active&&!state.over)setPaused(!state.paused)}if(e.code==='Space'&&state.active&&!state.paused&&onGround){velY=7.2;onGround=false}if(e.code==='KeyC')crouched=true;if(e.code==='ShiftLeft'||e.code==='ShiftRight')sprinting=true;if(e.code==='KeyR')reload();const n=Number(e.key);if(n>=1&&n<=5&&state.active){setWeapon(['rifle','smg','sniper','shotgun','pistol'][n-1])}}});
document.addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyC')crouched=false;if(e.code==='ShiftLeft'||e.code==='ShiftRight')sprinting=false});
document.addEventListener('mousedown',e=>{if(e.button===0&&state.active&&!state.paused){startFire()}if(e.button===2){aiming=true;camera.fov=48;camera.updateProjectionMatrix()}});document.addEventListener('mouseup',e=>{if(e.button===0)stopFire();if(e.button===2){aiming=false;camera.fov=74;camera.updateProjectionMatrix()}});document.addEventListener('contextmenu',e=>e.preventDefault());
function bindHold(el,down,up=()=>{}){el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture?.(e.pointerId);down(e)});el.addEventListener('pointerup',e=>{e.preventDefault();up(e)});el.addEventListener('pointercancel',up)}
const joy=$('#joystick'),knob=$('#joy-knob');bindHold(joy,e=>{joyPointer=e.pointerId;updateJoy(e)},()=>{joyPointer=null;joyX=joyY=0;knob.style.transform='translate(-50%,-50%)'});function updateJoy(e){if(joyPointer!==e.pointerId)return;const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=48,len=Math.min(max,Math.hypot(dx,dy)),ang=Math.atan2(dy,dx),x=Math.cos(ang)*len,y=Math.sin(ang)*len;joyX=x/max;joyY=y/max;knob.style.transform=`translate(calc(-50% + ${x}px),calc(-50% + ${y}px))`}
joy.addEventListener('pointermove',e=>updateJoy(e));const aimZone=$('#aim-zone');aimZone.addEventListener('pointerdown',e=>{aimPointer=e.pointerId;aimLastX=e.clientX;aimLastY=e.clientY;aimZone.setPointerCapture(e.pointerId)});aimZone.addEventListener('pointermove',e=>{if(aimPointer!==e.pointerId)return;const sens=Number($('#sensitivity').value)*.0032;yaw-=(e.clientX-aimLastX)*sens;pitch=Math.max(-1.25,Math.min(1.25,pitch-(e.clientY-aimLastY)*sens));aimLastX=e.clientX;aimLastY=e.clientY});aimZone.addEventListener('pointerup',()=>aimPointer=null);aimZone.addEventListener('pointercancel',()=>aimPointer=null);
bindHold($('#touch-fire'),startFire,stopFire);$('#touch-reload').addEventListener('click',reload);$('#touch-jump').addEventListener('click',()=>{if(onGround){velY=7.2;onGround=false}});$('#touch-crouch').addEventListener('click',()=>crouched=!crouched);$('#touch-sprint').addEventListener('pointerdown',()=>sprinting=true);$('#touch-sprint').addEventListener('pointerup',()=>sprinting=false);$('#touch-next').addEventListener('click',()=>{const arr=Object.keys(weaponDefs);setWeapon(arr[(arr.indexOf(selectedWeapon)+1)%arr.length])});$('#touch-aim').addEventListener('click',()=>{aiming=!aiming;camera.fov=aiming?48:74;camera.updateProjectionMatrix()});
$('#pause-btn').addEventListener('click',()=>setPaused(true));$('#resume').addEventListener('click',()=>setPaused(false));$('#restart').addEventListener('click',resetGame);$('#exit-menu').addEventListener('click',()=>{state.active=false;state.paused=false;clearBots();$('#hud').classList.add('hidden');$('#menu').classList.remove('hidden');$('#pause-screen').classList.add('hidden');if(document.pointerLockElement)document.exitPointerLock()});$('#play-again').addEventListener('click',resetGame);$('#end-menu').addEventListener('click',()=>{$('#end-screen').classList.add('hidden');$('#exit-menu').click()});
$('#sensitivity').addEventListener('input',e=>$('#sens-value').textContent=`${Number(e.target.value).toFixed(1)}×`);$('#volume').addEventListener('input',e=>{const value=Number(e.target.value);$('#volume-value').textContent=`${Math.round(value*100)}%`;if(masterGain)masterGain.gain.value=value});$('#quality').addEventListener('change',e=>{const q=e.target.value;renderer.setPixelRatio(Math.min(devicePixelRatio,q==='low'?1:q==='medium'?1.35:1.8));renderer.shadowMap.enabled=q!=='low';sun.shadow.mapSize.setScalar(q==='high'?2048:1024);sun.shadow.needsUpdate=true;renderer.setSize(innerWidth,innerHeight)});
let lastFrame=performance.now();function frame(now){requestAnimationFrame(frame);const dt=Math.min(.04,(now-lastFrame)/1000);lastFrame=now;updateGame(dt,now);if(!state.active){camera.position.set(Math.sin(now*.00012)*2,2.4,7);camera.rotation.set(-.04,Math.sin(now*.00012)*-.12,0)}renderer.render(scene,camera)}
camera.position.set(0,1.7,7);requestAnimationFrame(frame);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
