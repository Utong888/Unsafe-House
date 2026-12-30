// The ending is a stylized, non-interactive replay on the fictional house map.
// All branches are determined by the frozen bedtime snapshot, never the answers.
function buildNightEnding(snapshot,layout){
 const {front,living,bedroom,back,dog,bed,alarm}=layout;
 const actions=[];let position=[950,front[1]];
 const move=(points,speed=125)=>{actions.push({type:'move',actor:'intruder',from:position,points,speed});position=points.at(-1)};
 const pause=(point,cue='',sound='',duration=1050)=>actions.push({type:'pause',point,cue,sound,duration});
 const finish=(id)=>({actions,id});
 const enter=(point)=>{const hall=point[1]>380?[[505,point[1]],[505,355]]:[];move([point,...hall,[480,325],[390,297],[325,297],bed],145);pause(bed,'','impact',900)};
 const closed=id=>snapshot.openings[id]===true;
 actions.push({type:'dark',duration:1500});
 move([[front[0]+22,front[1]]]);pause(front,'咔哒……','knock');
 if(!closed('frontDoor')){enter(front);return finish('night.front')}
 move([[800,front[1]],[800,50],[living[0],50]]);pause(living,'……','knock');
 if(!closed('livingWindow')){enter(living);return finish('night.living')}
 move([[160,50],[155,390],[bedroom[0],390]]);pause(bedroom,'……','knock');
 if(!closed('bedroomWindow')){move([bedroom,bed]);pause(bed,'','impact',900);return finish('night.bedroom')}
 move([[back[0]-25,390],[back[0]-25,back[1]]]);pause(back,'咔哒、咔哒！','knock',1500);
 if(!closed('backDoor')){enter(back);return finish('night.back')}
 if(!snapshot.dogReady){
  // Previous agreed story branch: unguarded backyard.
  move([[bedroom[0],390]]);pause(bedroom,'砰！','impact');move([bedroom,bed]);pause(bed,'','impact',900);return finish('night.dog');
 }
 const retreat=[[160,440],[155,50],[650,50],[800,50],[800,front[1]],[front[0]+22,front[1]]];
 actions.push({type:'chase',from:position,points:retreat,speed:235,dogFrom:dog,dogPoints:[[155,200],[155,410],[back[0]-55,back[1]],[160,440],[155,100],[650,50]]});
 position=retreat.at(-1);
 pause(front,'砰！','impact',1300);
 // A cinematic transition at the door, no tool-use mechanic.
 move([front,[front[0]-45,front[1]]],100);
 if(snapshot.alarmInstalled){
  pause(alarm,'嗡——嗡——！','alarm',2200);
  if(snapshot.scissorsStored){
   move([[front[0]+25,front[1]],[950,front[1]]],230);return finish('night.safe');
  }
  pause(alarm,'……','silence',1100);enter([front[0]-45,front[1]]);return finish('night.scissors');
 }
 enter([front[0]-45,front[1]]);return finish('night.alarm');
}
function nightLayout(){
 const midpoint=id=>{const [x,y,a,b]=openings.find(o=>o.id===id).segment;return [(x+a)/2,(y+b)/2]};
 const kennel=MAP.objects.find(o=>o[0]==='狗窝'),bed=MAP.objects.find(o=>o[0]==='床');
 const alarm=safetyPoint('alarm');
 return {front:midpoint('frontDoor'),living:midpoint('livingWindow'),bedroom:midpoint('bedroomWindow'),back:midpoint('backDoor'),dog:[kennel[1]+kennel[3]/2,kennel[2]+kennel[4]],bed:[bed[1]+bed[3]/2,bed[2]+bed[4]/2],alarm:[alarm.x,alarm.y]};
}
function nightPath(from,points){
 const segments=[];let total=0,p=from;
 for(const next of points){const len=Math.hypot(next[0]-p[0],next[1]-p[1]);if(len){segments.push({p,next,len,start:total});total+=len}p=next}
 return {segments,total};
}
function nightPoint(path,distance){
 const d=Math.max(0,Math.min(distance,path.total)),seg=path.segments.find(s=>d<=s.start+s.len)||path.segments.at(-1);
 if(!seg)return null;
 const t=(d-seg.start)/seg.len,p=seg.p,q=seg.next;
 return {x:p[0]+(q[0]-p[0])*t,y:p[1]+(q[1]-p[1])*t,angle:Math.atan2((q[1]-p[1])*(flat?.98:.88),q[0]-p[0])};
}
function nightFootprint(g,p,actor,i,alpha){
 const [x,y]=project(p.x,p.y),paw=actor==='dog';g.save();g.translate(x,y);g.rotate(p.angle+Math.PI/2);g.translate((i%2===0?-1:1)*(paw?5:5.5),0);g.globalAlpha=alpha;
 g.fillStyle=paw?'#e8bb79':'#ef433d';g.shadowColor=paw?'#f6c16f':'#f03229';g.shadowBlur=5;
 const oval=(x,y,rx,ry)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()};
 if(paw){oval(0,3,4,3.5);for(const [tx,ty] of [[-5,-3],[-2,-6],[2,-6],[5,-3]])oval(tx,ty,1.7,2.1)}
 else {oval(0,-3,3.3,5.3);oval(0,5,2.4,2.6)}
 g.restore();
}
function nightSoundEngine(){
 let audio=null;try{const A=window.AudioContext||window.webkitAudioContext;if(A){audio=new A();audio.resume().catch(()=>{})}}catch{}
 let live=[];
 const stop=()=>{for(const n of live){try{n.stop()}catch{}}live=[]};
 function tone(freq,duration,at=0,type='triangle',volume=.055,end=freq){
  if(!audio)return;const t=audio.currentTime+at,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(volume,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+duration+.02);live.push(o);o.onended=()=>{live=live.filter(n=>n!==o)};
 }
 return {play(kind){
  if(kind==='silence'){stop();return}
  if(kind==='alarm'){for(let i=0;i<6;i++)tone(760,.30,i*.35,'square',.035,560)}
  else if(kind==='bark'){for(let i=0;i<4;i++){tone(175,.17,i*.32,'sawtooth',.07,76);tone(320,.12,i*.32,'triangle',.035,100)}}
  else if(kind==='knock'){tone(96,.15,0,'triangle',.065,45);tone(95,.12,.24,'triangle',.05,45)}
  else if(kind==='impact'){tone(70,.35,0,'triangle',.10,28)}
 },close(){stop();if(audio)audio.close().catch(()=>{})}};
}
function startNightEnding(stage,snapshot,close){
 const plan=buildNightEnding(snapshot,nightLayout()),audio=nightSoundEngine(),dialog=$('sleepDialog'),mode=mainStory.mode;
 mainStory.phase='night-ending';mainStory.active=null;mainStory.queued=[];updateMainStoryHUD();keys.clear();
 dialog.classList.add('night-ending');
 const film=document.createElement('canvas');film.width=1120;film.height=720;film.className='night-film';film.setAttribute('aria-label','夜间结局动画');stage.append(film);
 const g=film.getContext('2d'),still=document.createElement('canvas');still.width=1120;still.height=720;
 // Use the same renderer and configured scene assets, even when the live view uses WebGL.
 const unlit=document.createElement('canvas');unlit.width=1120;unlit.height=720;
 const priorPlayer=player,priorDebug=debug,priorLight=lightingConfig,priorPreview=lightingPreview;player={x:nightLayout().bed[0],y:nightLayout().bed[1]};debug=false;
 try{
  draw(true);still.getContext('2d').drawImage(canvas,0,0);
  lightingPreview=true;lightingConfig={...priorLight,enabled:true,indoor:.48,outdoor:.52,pumpkin:false,lights:priorLight.lights.map(l=>({...l,enabled:false}))};invalidateLight();draw(true);
  unlit.getContext('2d').drawImage(canvas,0,0);
 }finally{player=priorPlayer;debug=priorDebug;lightingConfig=priorLight;lightingPreview=priorPreview;invalidateLight();forceGameDraw=true}
 const tracks={intruder:[],dog:[]};let index=0,started=null,lastTime=null,elapsed=0,action=null,path=null,dogPath=null,nextStep=0,nextDogStep=0,dark=0,done=false;
 const add=(actor,p)=>{if(!p)return;tracks[actor].push(p);if(tracks[actor].length>70)tracks[actor].shift()};
 function setup(a){action=a;elapsed=0;nextStep=0;nextDogStep=0;path=a.points?nightPath(a.from,a.points):null;dogPath=a.dogPoints?nightPath(a.dogFrom,a.dogPoints):null;if(a.sound)audio.play(a.sound);if(a.type==='chase')audio.play('bark')}
 function cue(point,label){if(!label||!point)return;const [x,y]=project(...point);g.save();g.font='bold 21px system-ui';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#180d0d';g.strokeText(label,x,y-25);g.fillStyle='#edc9a6';g.fillText(label,x,y-25);g.restore()}
 function paint(){
  g.clearRect(0,0,1120,720);g.drawImage(still,0,0);g.globalAlpha=dark;g.drawImage(unlit,0,0);g.globalAlpha=1;g.fillStyle='rgba(5,8,17,'+(.40*dark)+')';g.fillRect(0,0,1120,720);
  for(const [actor,points] of Object.entries(tracks))points.forEach((p,i)=>nightFootprint(g,p,actor,i,Math.max(.13,1-(points.length-1-i)*.038)));
  if(action?.type==='pause')cue(action.point,action.cue);
  if(action?.type==='chase'&&dogPath){const p=nightPoint(dogPath,Math.min(dogPath.total,elapsed*.19));if(p)cue([p.x,p.y],'汪！汪！')}
 }
 function restart(){
  audio.close();dialog.classList.remove('night-ending');close();
  if(mode==='safety'&&typeof setModuleTest==='function'&&typeof setDev==='function'){setDev(true);setModuleTest('safety',testDogState,null,testRound,testContinuous,testPriorGood)}
  else{resetSearchProgress();player={...MAP.spawn};resetOpenings();beginMainStory('game')}
 }
 function finish(){done=true;audio.close();mainStory.phase='ended';mainStory.ending=plan.id;updateMainStoryHUD();film.classList.add('night-finished');renderStoryDialogue(stage,plan.id,{restart});}
 function frame(now){
  if(done||!film.isConnected||!dialog.open){audio.close();return}
  if(started===null){started=now;lastTime=now;setup(plan.actions[0])}
  const dt=Math.min(80,Math.max(0,now-lastTime));lastTime=now;elapsed+=dt;
  if(action.type==='dark')dark=Math.min(1,elapsed/action.duration);
  if(path){
   const dist=Math.min(path.total,elapsed*action.speed/1000);while(nextStep<=dist){add('intruder',nightPoint(path,nextStep));nextStep+=15}
   if(dogPath){const d=Math.min(dogPath.total,elapsed*.19);while(nextDogStep<=d){add('dog',nightPoint(dogPath,nextDogStep));nextDogStep+=13}}
  }
  paint();
  const duration=path?Math.max(path.total/action.speed*1000,dogPath?dogPath.total/.19:0):action.duration;
  if(elapsed>=duration){index++;if(index>=plan.actions.length){finish();return}setup(plan.actions[index])}
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
