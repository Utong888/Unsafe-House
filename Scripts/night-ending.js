// The ending is a stylized, non-interactive replay on the fictional house map.
// All branches are determined by the frozen bedtime snapshot, never the answers.
function buildNightEnding(snapshot,layout){
 const {front,living,bedroom,back,dog,bed,alarm}=layout;
 const yard=layout.yard||[40,40,640,570];
 const [yardX,yardY,yardW,yardH]=yard,insideY=yardY+yardH-12;
 const yardPoint=([x,y])=>[Math.max(yardX+12,Math.min(yardX+yardW-16,x)),Math.max(yardY+12,Math.min(yardY+yardH-12,y))];
 const actions=[];let position=[950,front[1]];
 const move=(points,speed=72)=>{actions.push({type:'move',actor:'intruder',from:position,points,speed});position=points.at(-1)};
 const pause=(point,cue='',sound='',duration=1050)=>actions.push({type:'pause',point,cue,sound,duration});
 const finish=(id)=>({actions,id});
 const enter=(point)=>{const hall=point[1]>380?[[505,point[1]],[505,355]]:[];move([point,...hall,[480,325],[390,297],[325,297],bed],68);pause(bed,'','impact',900)};
 const closed=id=>snapshot.openings[id]===true;
 actions.push({type:'dark',duration:350});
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
 // The dog notices the visitor before the chase. The lower cinematic loop
 // remains distinct from the upper, slow inspection loop.
 const dogStart=yardPoint(dog);
 pause(dogStart,'！','',850);
 const retreat=[[back[0]-25,insideY],[800,insideY],[800,front[1]],[front[0]+22,front[1]]];
 const dogPoints=[[155,200],[155,410],[back[0]-55,back[1]],[back[0]-25,insideY],[yardX+yardW-16,insideY]].map(yardPoint);
 actions.push({type:'chase',from:position,points:retreat,speed:185,intruderDelay:650,dogFrom:dogStart,dogPoints,dogSpeed:225});
 position=retreat.at(-1);
 pause(front,'砰！','impact',1300);
 // A cinematic transition at the door, no tool-use mechanic.
 move([front,[front[0]-45,front[1]]],68);
 if(snapshot.alarmInstalled){
  pause(alarm,'嗡——嗡——！','alarm',2200);
  if(snapshot.scissorsStored){
   move([[front[0]+25,front[1]],[950,front[1]]],185);return finish('night.safe');
  }
  if(snapshot.scissorsLocation==='kitchen'&&layout.kitchen){
   move([alarm,[530,345],[505,365],[505,420],layout.kitchen]);
   pause(layout.kitchen,'……','',850);
   move([[505,420],[505,365],[530,345],alarm]);
  }
  pause(alarm,'咔嚓！','alarm-off',1100);enter(alarm);return finish('night.scissors');
 }
 enter([front[0]-45,front[1]]);return finish('night.alarm');
}
function nightLayout(){
 const midpoint=id=>{const [x,y,a,b]=openings.find(o=>o.id===id).segment;return [(x+a)/2,(y+b)/2]};
 const kennel=MAP.objects.find(o=>o[0]==='狗窝'),bed=MAP.objects.find(o=>o[0]==='床');
 const alarm=safetyPoint('alarm'),kitchen=safetyPoint('scissorsKitchen');
 return {front:midpoint('frontDoor'),living:midpoint('livingWindow'),bedroom:midpoint('bedroomWindow'),back:midpoint('backDoor'),dog:[kennel[1]+kennel[3]/2,kennel[2]+kennel[4]],bed:[bed[1]+bed[3]/2,bed[2]+bed[4]/2],alarm:[alarm.x,alarm.y],alarmZ:alarm.z||0,kitchen:[kitchen.x,kitchen.y],yard:MAP.rooms?.find(r=>r[0]==='后院')?.slice(1,5)||[40,40,640,570]};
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
function nightTrailAlpha(age,lifetime){
 const hold=220;
 if(age<=hold)return 1;
 return Math.max(0,1-(age-hold)/(lifetime-hold));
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
  else if(kind==='snip'){tone(900,.065,0,'triangle',.08,260);tone(430,.10,.06,'triangle',.04,120)}
 },close(){stop();if(audio)audio.close().catch(()=>{})}};
}
function startNightEnding(stage,snapshot,close){
 const layout=nightLayout(),plan=buildNightEnding(snapshot,layout),audio=nightSoundEngine(),dialog=$('sleepDialog'),mode=mainStory.mode;
 mainStory.phase='night-ending';mainStory.active=null;mainStory.queued=[];updateMainStoryHUD();keys.clear();
 dialog.classList.add('night-ending');dialog.classList.remove('sleep-zoom','sleep-dark');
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
 const tracks={intruder:[],dog:[]},stepIndex={intruder:0,dog:0};let index=0,started=null,lastTime=null,elapsed=0,clock=0,action=null,path=null,dogPath=null,nextStep=0,nextDogStep=0,nextBark=0,nextAlarm=0,alarmOn=false,dark=1,done=false;
 const add=(actor,p,speed,born)=>{
  if(!p)return;
  const list=tracks[actor],last=list.at(-1);
  if(last&&Math.hypot(last.x-p.x,last.y-p.y)<5)return;
  const lifetime=actor==='dog'||speed>150?1050:1750;
  list.push({...p,born,lifetime,step:stepIndex[actor]++});
 };
 function setup(a){if(a.type==='chase')unlockAchievement('guardDog');action=a;elapsed=0;nextStep=0;nextDogStep=0;path=a.points?nightPath(a.from,a.points):null;dogPath=a.dogPoints?nightPath(a.dogFrom,a.dogPoints):null;if(a.sound==='alarm'){alarmOn=true;nextAlarm=clock}
  else if(a.sound==='alarm-off'){alarmOn=false;audio.play('silence');audio.play('snip');if(plan.id==='night.scissors')unlockAchievement('almost')}
  else if(a.sound)audio.play(a.sound);nextBark=0}
 function cue(point,label){if(!label||!point)return;const [x,y]=project(...point);g.save();g.font=label==='！'?'bold 38px system-ui':'bold 21px system-ui';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#180d0d';g.strokeText(label,x,y-25);g.fillStyle=label==='！'?'#ffd47d':'#edc9a6';g.fillText(label,x,y-25);g.restore()}
 function paint(){
  g.clearRect(0,0,1120,720);g.drawImage(still,0,0);g.globalAlpha=dark;g.drawImage(unlit,0,0);g.globalAlpha=1;g.fillStyle='rgba(5,8,17,'+(.40*dark)+')';g.fillRect(0,0,1120,720);
  for(const [actor,points] of Object.entries(tracks)){
   tracks[actor]=points.filter(p=>clock-p.born<p.lifetime);
   for(const p of tracks[actor])nightFootprint(g,p,actor,p.step,nightTrailAlpha(clock-p.born,p.lifetime));
  }
  if(alarmOn){
   const [x,y]=project(layout.alarm[0],layout.alarm[1],flat?0:layout.alarmZ),pulse=.67+.33*Math.sin(clock/115);
   const glow=g.createRadialGradient(x,y,2,x,y,57);glow.addColorStop(0,'rgba(255,52,33,'+pulse+')');glow.addColorStop(.32,'rgba(238,24,17,'+(.36*pulse)+')');glow.addColorStop(1,'rgba(170,0,0,0)');
   g.save();g.fillStyle=glow;g.fillRect(x-57,y-57,114,114);g.fillStyle='#ff493d';g.beginPath();g.arc(x,y,3.8,0,Math.PI*2);g.fill();g.restore();
  }
  if(action?.type==='pause')cue(action.point,action.cue);
  if(action?.type==='chase'&&dogPath){
   const dogDuration=dogPath.total/action.dogSpeed*1000;
   if(elapsed<dogDuration+350){
    const p=nightPoint(dogPath,Math.min(dogPath.total,elapsed*action.dogSpeed/1000));
    if(p)cue([p.x,p.y],'汪！汪！');
   }
  }
 }
 function restart(){
  audio.close();dialog.classList.remove('night-ending');close();
  if(mode==='safety'&&typeof setModuleTest==='function'&&typeof setDev==='function'){setDev(true);setModuleTest('safety',testDogState,null,testRound,testContinuous,testPriorGood)}
  else{resetSearchProgress();player={...MAP.spawn};resetOpenings();beginMainStory('game')}
 }
 function finish(){if(plan.id==='night.safe')unlockAchievement('survivor');done=true;audio.close();mainStory.phase='ended';mainStory.ending=plan.id;updateMainStoryHUD();film.classList.add('night-finished');renderStoryDialogue(stage,plan.id,{load:()=>openEndingSaves(()=>{audio.close();dialog.classList.remove('night-ending');close();running=false;return true}),restart});}
 function frame(now){
  if(done||!film.isConnected||!dialog.open){audio.close();return}
  if($('gameCover')?.open){lastTime=now;requestAnimationFrame(frame);return}
  if(started===null){started=now;lastTime=now;setup(plan.actions[0])}
  const dt=Math.min(80,Math.max(0,now-lastTime));lastTime=now;elapsed+=dt;clock+=dt;
  if(alarmOn&&clock>=nextAlarm){audio.play('alarm');nextAlarm=clock+2100}
  if(path){
   const delay=action.intruderDelay||0,travelTime=Math.max(0,elapsed-delay),dist=Math.min(path.total,travelTime*action.speed/1000);
   const spacing=action.speed>150?23:20;
   if(elapsed>=delay)while(nextStep<=dist){
    add('intruder',nightPoint(path,nextStep),action.speed,clock-elapsed+delay+nextStep/action.speed*1000);nextStep+=spacing;
   }
   if(dogPath){
    const dogSpeed=action.dogSpeed,d=Math.min(dogPath.total,elapsed*dogSpeed/1000),dogDuration=dogPath.total/dogSpeed*1000;
    while(nextDogStep<=d){add('dog',nightPoint(dogPath,nextDogStep),dogSpeed,clock-elapsed+nextDogStep/dogSpeed*1000);nextDogStep+=19}
    if(elapsed<dogDuration&&elapsed>=nextBark){audio.play('bark');nextBark=elapsed+1350}
   }
  }
  paint();
  const duration=path?Math.max(path.total/action.speed*1000+(action.intruderDelay||0),dogPath?dogPath.total/action.dogSpeed*1000:0):action.duration;
  if(elapsed>=duration){index++;if(index>=plan.actions.length){finish();return}setup(plan.actions[index])}
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
