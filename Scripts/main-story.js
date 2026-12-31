// Shared bubbles + opening flow. Persistent configuration and transient run state are isolated.
const STORY_BUBBLES={
 news:{name:'电视新闻 · 第一段',text:'本台最新消息：近期有一名涉嫌入室连环杀人的在逃犯人出没。',seconds:5,anchor:'tv'},
 news2:{name:'电视新闻 · 第二段',text:'请居民锁好门窗，注意安全。',seconds:4,anchor:'tv'},
 openingThoughtLead:{name:'开场 · 玩家心理（第一段）',text:'真让人不安……不过今天是万圣节，孩子们应该快来敲门了。',seconds:4,anchor:'player'},
 openingThought:{name:'开场 · 玩家心理（第二段）',text:'等等，我把糖果都放哪儿了？得先找齐才行。',seconds:4,anchor:'player'},
 escaped:{name:'狗窝脱身',text:'刚才那究竟是什么东西……还好逃出来了。',seconds:4,anchor:'player'},
 collected:{name:'糖果搜寻完成',text:'糖果终于找齐了……应该可以开始准备接待客人了。',seconds:4,anchor:'player'},
 knock:{name:'访客敲门',text:'咚咚咚！',seconds:3,anchor:'door'},
 knife:{name:'第一位访客离开',text:'刚才电视里说的逃犯……还是找把小刀防身吧。',seconds:5,anchor:'player'},
 armed:{name:'取得小刀',text:'这样应该能稍微安心一点了。',seconds:3,anchor:'player'}
};
const STORY_SKIN={width:225,fontSize:14,opacity:94,background:'#e3d6bd',text:'#30271e',border:'#9e8669',radius:9,offsetY:8};
// Visitor rules from the user's visitor sheet, distinct from editable draft dialogue.
const VISITOR_MONSTERS=new Set([2,4,7]);
const VISITOR_HUMANS=[0,1,3,5,6];
function visitorIsMonster(round){return VISITOR_MONSTERS.has(round)}
function visitorRule(round,action){if(action==='stab')return visitorIsMonster(round)?'safe':'arrested';if(visitorIsMonster(round))return 'dead';return 'safe'}
function recordVisitorChoice(round,action){mainStory.visitorChoices[round]=action;if((action==='give'||action==='play')&&!visitorIsMonster(round)){if(round===1)mainStory.clues.badge=true;if(round===3)mainStory.clues.curfew=true;if(round===6&&VISITOR_HUMANS.every(i=>['give','play'].includes(mainStory.visitorChoices[i]))){mainStory.clues.alarm=true;return true}}return false}
const VISITOR_CALL_DRAFT=[null,'有人吗～','……咚、咚、咚。','请问有人在家吗？','您好，警察。','不给糖就捣蛋！','还有糖果吗？','咚咚咚……'];
const VISITOR_COLORS=['#b77b3e','#78617b','#68745b','#925d50','#626d79','#d0c5ae','#835466','#9c895b'];
const VISITOR_TIME_DRAFT=['17:00','17:40','18:30','19:20','20:10','21:00','21:40','22:45'];
function visitorIntroDraft(i){return [
 [{speaker:'访客',text:'不给糖就捣蛋！',appearance:1},{speaker:'访客',text:'电视上说最近不太安全，你也要小心。',appearance:0}],
 [{speaker:'访客',text:'我爸爸是警察，今天特别忙。听说镇上还有怪物……',appearance:1}],
 [{speaker:'访客',text:'%#@……&*？',appearance:1}],
 [{speaker:'访客',text:'（第四轮开场台词待填写）',appearance:1}],
 [{speaker:'访客',text:'我是警察。你有没有看到奇怪的东西？最近还不安全。',appearance:1}],
 [{speaker:'访客',text:'我是怪物！敢不敢跟我玩个游戏？',appearance:1}],
 [{speaker:'访客',text:'（第七轮开场台词待填写）',appearance:1}],
 [{speaker:'访客',text:'不给糖就捣蛋！',appearance:1}]
 ][i]}
function visitorGiveDraft(i){if(i===1)return [{speaker:'访客',text:'谢谢！我爸爸说，昨天警察的胸章都换成黄色了。',appearance:2}];if(i===3)return [{speaker:'访客',text:'谢谢！镇上通知我们，晚上十点前必须回家。',appearance:2}];if(i===5)return [{speaker:'访客',text:'哈哈，我只是开玩笑。谢谢你的糖！',appearance:2}];if(!visitorIsMonster(i))return [{speaker:'访客',text:'谢谢！万圣节快乐！',appearance:2}];return []}
function visitorGameDraft(win){return win?[
 {speaker:'孩童',text:'啊！居然输了！',appearance:2},{speaker:'玩家',text:'所以，你不打算吃掉我了？',appearance:0},{speaker:'孩童',text:'哈哈哈！当然不会啦！',appearance:0},{speaker:'孩童',text:'你该不会真的相信我是怪物吧？',appearance:0},{speaker:'玩家',text:'……算了，给你一颗糖吧。',appearance:0},{speaker:'孩童',text:'哇！谢谢你！万圣节快乐！',appearance:2}
]:[
 {speaker:'孩童',text:'耶！我赢啦！',appearance:2},{speaker:'孩童',text:'现在，我要吃掉你了！',appearance:0},{speaker:'玩家',text:'……',appearance:0},{speaker:'孩童',text:'噗哈哈哈！骗你的啦！',appearance:0},{speaker:'孩童',text:'不过作为获胜的奖励，可以给我一颗糖吗？',appearance:0},{speaker:'玩家',text:'……拿去吧。',appearance:0},{speaker:'孩童',text:'嘿嘿！谢谢你！',appearance:2}
]}
function visitorDefault(i){return {enabled:true,time:VISITOR_TIME_DRAFT[i],gap:5,doorText:VISITOR_CALL_DRAFT[i],walkSeconds:2.2,overheadColor:VISITOR_COLORS[i],appearanceLayout:Array.from({length:4},()=>({x:25,y:10,w:50,h:82})),choiceAppearance:0,giveAppearance:2,refuseAppearance:visitorIsMonster(i)?2:3,stabAppearance:visitorIsMonster(i)?3:4,stab:[],reward:i===6?[{speaker:'访客',text:'镇上给每户发了家庭报警器，记得看看邮箱。',appearance:0}]:[],playLabel:'玩游戏',stabLabel:'捅一刀',post:i===2?[{text:'刚才那是什么东西！',seconds:4,when:'stab'}]:[],name:i===0?'第一位访客':'第 '+(i+1)+' 位访客（待设计）',intro:visitorIntroDraft(i),give:visitorGiveDraft(i),gameWin:i===5?visitorGameDraft(true):[],gameLose:i===5?visitorGameDraft(false):[],refuse:visitorIsMonster(i)?[]:[{speaker:'访客',text:'好吧……再见。',appearance:3}],giveLabel:'给糖',refuseLabel:'不给糖'};}
for(const [id,title] of [['search_story_bubble','气泡背景'],['search_story_knife','小刀场景图'],...Array.from({length:8},(_,i)=>[['search_visitor_'+(i+1)+'_background','访客 '+(i+1)+' · 全屏近景'],...Array.from({length:4},(_,j)=>['search_visitor_'+(i+1)+'_actor_'+(j+1),'访客 '+(i+1)+' · 外貌 '+(j+1)])]).flat()]){materialDefs[id]=[title,'#6c5440'];materials[id]=null}
// Night interactions: configuration is stored with the scene, runtime flags only in mainStory.
const SAFETY_HINT='夜深了。你可以自由走动，靠近物件按 E 进行房屋安全检查；准备好后，与床交互。';
const SAFETY_PROP_ASSETS={scissors:'search_safety_scissors',alarm:'search_safety_alarm_wall',inventory:'search_safety_alarm_item'};
for(const [id,title] of [[SAFETY_PROP_ASSETS.scissors,'夜间 · 剪刀俯视素材'],[SAFETY_PROP_ASSETS.alarm,'夜间 · 墙面报警器'],[SAFETY_PROP_ASSETS.inventory,'夜间 · 报警器物品图']]){materialDefs[id]=[title,'#6c5440'];materials[id]=null}
const SAFETY_POINT_DEFAULTS=[
 {id:'mailbox',name:'邮箱',x:733,y:114,range:44,text:'邮箱里有一个家庭报警器。',empty:'邮箱里什么也没有。',taken:'报警器已经拿走了。'},
 {id:'alarm',name:'报警器安装位置',x:669,y:319,range:33,z:17,w:21,h:27,text:'报警器装好了。',empty:'这面墙没什么特别的。',taken:'报警器已经安装好了。'},
 {id:'scissors',name:'茶几上的剪刀',x:534,y:219,range:52,z:20,w:24,h:17,text:'就先放在卧室吧。',taken:'已经带回卧室了。'},
 {id:'scissorsKitchen',name:'厨房里的剪刀',x:628,y:410,range:48,z:30,w:24,h:17,text:'还是先放回厨房吧。',taken:'剪刀放回厨房了。'},
 {id:'bed',name:'床',x:310,y:320,range:36,text:''},
 {id:'tv',name:'电视机',x:502,y:110,range:43,text:'这么晚了，电视节目也结束了。'},
 {id:'sofa',name:'沙发',x:470,y:225,range:37,text:'还是回卧室睡吧。'},
 {id:'fridge',name:'冰箱',x:575,y:463,range:32,text:'没什么想吃的。'},
 {id:'wardrobe',name:'衣柜',x:315,y:285,range:34,text:'里面应该没什么东西了。'},
 {id:'bookshelf',name:'书架',x:606,y:130,range:34,text:'今天发生的事情已经够多了……'},
 {id:'bath',name:'浴缸',x:247,y:136,range:36,text:'明天再洗澡吧。'},
 {id:'flowers',name:'花丛',x:190,y:489,range:31,text:'外面太黑了，什么都看不清。'}
];
const SAFETY_OPENING_NAMES={frontDoor:'前门',backDoor:'后门',livingWindow:'客厅窗户',bedroomWindow:'卧室窗户'};
function defaultSafetyConfig(){return {hint:SAFETY_HINT,seconds:3,points:SAFETY_POINT_DEFAULTS.map(p=>({...p,enabled:true})),openingText:Object.fromEntries(Object.entries(SAFETY_OPENING_NAMES).map(([id,name])=>[id,{open:name+'打开了。',closed:name+'关好了。'}]))}}
function loadSafetyConfig(raw){
 const d=defaultSafetyConfig(),num=(v,f,min,max)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):f,text=(v,f)=>typeof v==='string'?v.slice(0,600):f;
 d.hint=text(raw?.hint,d.hint);d.seconds=num(raw?.seconds,d.seconds,1,20);
 d.points=d.points.map(p=>{const a=Array.isArray(raw?.points)?raw.points.find(q=>q?.id===p.id):null;if(!a)return p;const b={...p,x:num(a.x,p.x,40,940),y:num(a.y,p.y,40,610),range:num(a.range,p.range,8,150),enabled:['mailbox','alarm','scissors','scissorsKitchen','bed'].includes(p.id)?true:a.enabled!==false};for(const k of ['text','empty','taken'])if(k in p)b[k]=text(a[k],p[k]);for(const [k,min,max] of [['z',0,150],['w',3,150],['h',3,150]])if(k in p)b[k]=num(a[k],p[k],min,max);if(p.id==='scissors'&&b.text==='还是把这些东西收起来比较好。')b.text=p.text;return b});
 if(!Array.isArray(raw?.points)||!raw.points.some(p=>p?.id==='scissorsKitchen')){const a=d.points.find(p=>p.id==='scissors'),b=d.points.find(p=>p.id==='scissorsKitchen');b.w=a.w;b.h=a.h}
 for(const [id,q] of Object.entries(d.openingText)){q.open=text(raw?.openingText?.[id]?.open,q.open);q.closed=text(raw?.openingText?.[id]?.closed,q.closed)}return d;
}
function newSafetyState(){return {alarmTaken:false,alarmInstalled:false,scissorsStored:false,scissorsLocation:'table',dogInitial:null,snapshot:null,review:null}}
function defaultMainStoryConfig(){return {skin:{...STORY_SKIN},bubbles:Object.fromEntries(Object.entries(STORY_BUBBLES).map(([id,b])=>[id,{text:b.text,seconds:b.seconds}])),knife:{x:608,y:465,range:38,size:28},visitors:Array.from({length:8},(_,i)=>visitorDefault(i)),safety:defaultSafetyConfig()}}
let mainStoryConfig=defaultMainStoryConfig();
function mainStoryData(){return JSON.parse(JSON.stringify(mainStoryConfig))}
function splitOpeningNews(text){
 const t=String(text||'').trim();if(!t)return ['', ''];
 const breaks=[...t.matchAll(/[。！？；!?;]/g)].map(m=>m.index+1).filter(i=>i<t.length);
 if(!breaks.length)return [t,''];
 const i=breaks.sort((a,b)=>Math.abs(a-t.length/2)-Math.abs(b-t.length/2))[0];return [t.slice(0,i).trim(),t.slice(i).trim()];
}
function loadMainStory(raw){
 const cfg=defaultMainStoryConfig(),num=(v,f,min,max)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):f;
 for(const [k,min,max] of [['width',95,500],['fontSize',10,32],['opacity',10,100],['radius',0,30],['offsetY',-50,80]])cfg.skin[k]=num(raw?.skin?.[k],cfg.skin[k],min,max);
 for(const k of ['background','text','border'])if(/^#[0-9a-f]{6}$/i.test(raw?.skin?.[k]||''))cfg.skin[k]=raw.skin[k];
 for(const [id,b] of Object.entries(cfg.bubbles)){const r=raw?.bubbles?.[id];if(typeof r?.text==='string')b.text=r.text.slice(0,600);b.seconds=num(r?.seconds,b.seconds,1,20)}
 if(cfg.bubbles.openingThought.text==='居然发生了这种事……还是先把糖果找齐吧。')cfg.bubbles.openingThought.text=STORY_BUBBLES.openingThought.text;
 // Migrate previously authored one-part news without losing the text.
 if(!raw?.bubbles?.news2&&typeof raw?.bubbles?.news?.text==='string'){
  const old=raw.bubbles.news.text.trim(),parts=splitOpeningNews(old);
  if(parts[0])cfg.bubbles.news.text=parts[0];
  if(parts[1])cfg.bubbles.news2.text=parts[1];
  if(old===STORY_BUBBLES.news.text+STORY_BUBBLES.news2.text){cfg.bubbles.news.seconds=5;cfg.bubbles.news2.seconds=4}
 }
 for(const [k,min,max] of [['x',40,940],['y',40,600],['range',12,100],['size',12,90]])cfg.knife[k]=num(raw?.knife?.[k],cfg.knife[k],min,max);
 cfg.safety=loadSafetyConfig(raw?.safety);
 cfg.visitors=cfg.visitors.map((v,i)=>{const r=raw?.visitors?.[i];if(!r||typeof r!=='object')return v;if(i!==0&&typeof r.enabled==='boolean')v.enabled=r.enabled;
  if(typeof r.time==='string'&&/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(r.time))v.time=(i===6&&r.time==='22:10')?'21:40':r.time;
  v.gap=num(r.gap,v.gap,0,120);
  if(typeof r.doorText==='string')v.doorText=r.doorText.slice(0,200);else if(r.doorText===null)v.doorText=null;
  v.walkSeconds=num(r.walkSeconds,v.walkSeconds,0.5,12);
  if(/^#[0-9a-f]{6}$/i.test(r.overheadColor||''))v.overheadColor=r.overheadColor;for(const k of ['choiceAppearance','giveAppearance','refuseAppearance','stabAppearance'])v[k]=Math.round(num(r[k],v[k],0,4));
  v.appearanceLayout=v.appearanceLayout.map((a,j)=>{const q=r.appearanceLayout?.[j];return {x:num(q?.x,a.x,-100,100),y:num(q?.y,a.y,-100,100),w:num(q?.w,a.w,1,250),h:num(q?.h,a.h,1,250)}});
  if(Array.isArray(r.post))v.post=r.post.slice(0,20).map(q=>({text:typeof q?.text==='string'?q.text.slice(0,600):'',seconds:num(q?.seconds,4,1,20),when:['all','give','refuse','stab','play','win','lose'].includes(q?.when)?q.when:'all'}));
  for(const k of ['name','giveLabel','refuseLabel','stabLabel','playLabel'])if(typeof r[k]==='string'&&r[k].trim())v[k]=r[k].slice(0,100);
  for(const k of ['intro','give','refuse','stab','reward','gameWin','gameLose'])if(Array.isArray(r[k]))v[k]=r[k].slice(0,40).map(a=>({speaker:typeof a?.speaker==='string'?a.speaker.slice(0,100):'',text:typeof a?.text==='string'?a.text.slice(0,1000):'',appearance:Math.round(num(a?.appearance,0,0,4))}));
  if(!Object.hasOwn(r,'stabAppearance')){if(i===2&&Array.isArray(r.post)&&!r.post.length)v.post=[{text:'刚才那是什么东西！',seconds:4,when:'stab'}];if(i>0&&r.intro?.length===1&&r.intro[0].text==='（待填写对话）')v.intro=visitorIntroDraft(i);if(i>0&&Array.isArray(r.give)&&!r.give.length)v.give=visitorGiveDraft(i);if(i>0&&!visitorIsMonster(i)&&Array.isArray(r.refuse)&&!r.refuse.length)v.refuse=[{speaker:'访客',text:'好吧……再见。',appearance:3}];if(visitorIsMonster(i)&&r.refuseAppearance===3)v.refuseAppearance=2}
  // Migrate an existing authored common game result to BOTH branches, never discard it.
  if(i===5&&Array.isArray(r.give)&&JSON.stringify(r.give)!==JSON.stringify(visitorGiveDraft(5))){
   for(const k of ['gameWin','gameLose'])if(!Array.isArray(r[k]))v[k]=v.give.map(line=>({...line}));
  }
  return v});mainStoryConfig=cfg;
}
function newMainStory(){return {mode:'game',phase:'search',started:false,round:0,continuous:false,visitorChoices:{},clues:{badge:false,curfew:false,alarm:false},ending:null,waitRemaining:0,hasKnife:false,firstDeparture:false,queued:[],active:null,seen:new Set(),knockElapsed:0,last:0,visitorActor:null,safety:newSafetyState()}}
let mainStory=newMainStory();
function resetMainStory(){mainStory=newMainStory();hideStoryOverlays();updateMainStoryHUD()}
function beginMainStory(mode='game',round=0,continuous=true){
 resetMainStory();mainStory.mode=mode;mainStory.started=true;mainStory.round=Math.max(0,Math.min(7,round));mainStory.continuous=!!continuous;
 if(mode==='visitor'){mainStory.hasKnife=round>0;mainStory.firstDeparture=round>0;startVisitorArrival(mainStory.round)}
 else if(mode==='safety'){mainStory.hasKnife=true;resetOpenings(true);beginSafetyPhase()}
 else if(mode==='game'||mode==='search'){
  mainStory.phase='intro';invalidateSearchMarkers();updateMainStoryHUD();
  queueStoryBubble('news');queueStoryBubble('news2');queueStoryBubble('openingThoughtLead');queueStoryBubble('openingThought',finishGameIntro);
 }
}
function finishGameIntro(){
 if(mainStory.phase!=='intro')return;mainStory.phase='search';invalidateSearchMarkers();updateMainStoryHUD();$('hint').textContent='寻找藏在屋内和院子里的糖果。';
}
function finishSearchCollection(){if(mainStory.mode==='search'){mainStory.phase='search-complete';$('hint').textContent='模块1完成，可在开发者模式直接开始模块2。'}else{startVisitorArrival(0)}updateMainStoryHUD()}
function queueStoryBubble(id,done,cfg=null){if(mainStory.seen.has(id))return false;mainStory.seen.add(id);mainStory.queued.push({id,done,cfg});return true}
function queueVisitorThoughts(round,action,gameOutcome=null){const v=mainStoryConfig.visitors[round];v.post.forEach((q,i)=>{if(q.text.trim()&&(q.when==='all'||q.when===action||q.when===gameOutcome))queueStoryBubble('visitor-post-'+round+'-'+i,null,{text:q.text,seconds:q.seconds,anchor:'player'})})}
// The visitor uses the actual front-door centre and the existing horizontal path.
function visitorRoute(){
 const door=openings.find(o=>o.id==='frontDoor'),seg=door?.segment||[768,212,768,260],path=MAP.rooms.find(r=>r[0]==='步道');
 const x=(seg[0]+seg[2])/2,y=(seg[1]+seg[3])/2;
 return {startX:(path?path[1]+path[3]:940)+12,endX:x+38,y};
}
function startVisitorArrival(round){
 const route=visitorRoute();mainStory.round=round;mainStory.phase='arriving';mainStory.visitorActor={round,x:route.startX,y:route.y,progress:0,motion:'in'};mainStory.knockElapsed=0;
 $('hint').textContent='有访客正沿步道走来……';updateMainStoryHUD();
}
function leaveVisitor(killed=false){
 if(killed){mainStory.visitorActor=null;forceGameDraw=true;return}
 const a=mainStory.visitorActor;if(a){a.motion='out';a.progress=0;a.x=visitorRoute().endX;}
}
function advanceVisitorActor(dt){
 const a=mainStory.visitorActor;if(!a||a.motion==='idle')return;
 const r=visitorRoute(),v=mainStoryConfig.visitors[a.round];
 a.progress=Math.min(1,a.progress+dt/(v.walkSeconds*1000));
 a.x=a.motion==='in'?r.startX+(r.endX-r.startX)*a.progress:r.endX+(r.startX-r.endX)*a.progress;a.y=r.y;
 if(a.progress>=1){if(a.motion==='out')mainStory.visitorActor=null;else{a.motion='idle';mainStory.phase='knocking';$('hint').textContent='访客在门口等候。';updateMainStoryHUD();}}
}
function visibleVisitor(){return mainStory.started&&mainStory.phase!=='visiting'&&mainStory.phase!=='ended'?mainStory.visitorActor:null}
function visitorBounce(a){return a&&a.motion!=='idle'?Math.abs(Math.sin(a.progress*10*Math.PI))*2.5:0}
function visitorFrameKey(){const a=visibleVisitor();return a?[a.round,a.x.toFixed(2),a.y,a.motion,visitorBounce(a).toFixed(2),mainStoryConfig.visitors[a.round].overheadColor].join('/'):'none'}
function visitorCall(){const v=mainStoryConfig.visitors[mainStory.round];return {text:v.doorText??mainStoryConfig.bubbles.knock.text,anchor:'visitor'}}
function scheduleNextVisitor(round){
 mainStory.phase='waiting';mainStory.waitRemaining=mainStoryConfig.visitors[round].gap*1000;
 $('hint').textContent='等待下一位访客……';updateMainStoryHUD();
}
function advanceVisitorWait(dt){
 if(mainStory.phase!=='waiting'||mainStory.active||mainStory.queued.length)return;
 const next=mainStory.round+1,single=mainStory.mode==='visitor'&&!mainStory.continuous;
 if(next>=8||single||(mainStory.mode==='game'&&!mainStoryConfig.visitors[next].enabled)){
  if(mainStory.visitorActor)return;
  if(next>=8&&!single){beginSafetyPhase()}
  else {mainStory.phase='ready';$('hint').textContent=single?'单轮测试已完成。如需接待下一位，请在模块2勾选连续测试后续轮次。':'第 '+(next+1)+' 位访客未启用，请到访客素材页启用对应轮次并保存。';}
  updateMainStoryHUD();return;
 }
 mainStory.waitRemaining=Math.max(0,mainStory.waitRemaining-dt);
 if(mainStory.waitRemaining<=0&&!mainStory.visitorActor)startVisitorArrival(next);
 else if(mainStory.mode==='visitor'){const msg=mainStory.waitRemaining>0?'下一位访客将在 '+Math.ceil(mainStory.waitRemaining/1000)+' 秒后出发（测试提示）':'等待上一位访客走出步道……';if($('hint').textContent!==msg)$('hint').textContent=msg;}
}
function visitorAsset(round,appearance){return 'search_visitor_'+(round+1)+'_actor_'+appearance}
function visitorBackground(round){for(let i=round;i>=0;i--){const url=overrides['search_visitor_'+(i+1)+'_background'];if(url)return url}return null}

function onStorySearchReturn(p){
 if(!mainStory.started||mainStory.phase!=='search'&&mainStory.phase!=='safety')return;
 if(p.id==='doghouse'&&dogStory.status==='fed'&&(mainStory.phase!=='safety'||mainStory.safety.dogInitial!=='fed'))queueStoryBubble('escaped');
 if(mainStory.phase!=='search'||mainStory.mode==='dog')return;
 if(candyCount>=8&&searchPoints.every(searchDone)&&dogStory.status!=='dead'&&!mainStory.seen.has('collected')){
  queueStoryBubble('collected',finishSearchCollection)
 }
}
function storyOverlay(){let root=document.getElementById('storyOverlay');if(root)return root;root=document.createElement('div');root.id='storyOverlay';root.innerHTML='<div id="storyBubble" role="status" aria-live="polite" hidden></div><div id="storyKnife" hidden><img alt=""><span>✦</span></div>';$('game').append(root);return root}
function hideStoryOverlays(){const root=document.getElementById('storyOverlay');if(root)root.hidden=true}
function updateMainStoryHUD(){const clock=$('houseClock');if(clock)clock.textContent=['safety','sleep-pending','night-ending'].includes(mainStory.phase)?'23:00':['intro','search','search-complete'].includes(mainStory.phase)?'17:00':mainStoryConfig.visitors[mainStory.round].time;const el=document.getElementById('knifeHUD');if(el){el.hidden=!mainStory.hasKnife;el.textContent=mainStory.hasKnife?'小刀 ✓':''}const phase=document.getElementById('mainPhase');if(phase){const v=mainStoryConfig.visitors[mainStory.round];const stage=({intro:'开场播报','sleep-pending':'睡眠问询','night-ending':'夜间结局',arriving:'访客正在走来',knocking:'访客到访',visiting:'访客对话',knife:'寻找小刀',waiting:'等待访客',ended:'本局结束',ready:mainStory.mode==='visitor'&&!mainStory.continuous?'单轮测试完成':'下一轮未启用','search-complete':'搜寻完成'})[mainStory.phase];phase.textContent=mainStory.phase==='safety'?'23:00 · 安全检查':mainStory.phase==='sleep-pending'?'23:00 · 睡眠问询':mainStory.phase==='night-ending'?'23:00 · 夜间结局':stage?(['intro','search-complete'].includes(mainStory.phase)?stage:v.time+' · 第 '+(mainStory.round+1)+'/8 轮 · '+stage):'';const dogHUD=document.getElementById('dogPhase');if(dogHUD)dogHUD.hidden=mainStory.phase==='safety'||!!stage&&mainStory.phase!=='search-complete'}}
function anchorStory(kind){if(kind==='visitor'){const a=mainStory.visitorActor;if(a)return project(a.x,a.y,flat?0:31+visitorBounce(a));kind='door'}if(kind==='player')return project(player.x,player.y,flat?0:32);if(kind==='tv'){const o=MAP.objects[1];return project(o[1]+o[3]/2,o[2],flat?0:o[5])}if(kind==='door'){const o=openings.find(x=>x.id==='frontDoor');return project((o.segment[0]+o.segment[2])/2,(o.segment[1]+o.segment[3])/2,flat?0:26)}return [0,0]}
function placeStoryElement(el,coord,offset=0){const view=window.gpuActive?document.getElementById('gpuMap'):canvas,vr=(view||canvas).getBoundingClientRect(),gr=$('game').getBoundingClientRect();const x=vr.left-gr.left+coord[0]*vr.width/1120,y=vr.top-gr.top+(coord[1]-offset)*vr.height/720;el.style.left=x+'px';el.style.top=y+'px'}
function paintStoryBubble(id,cfg=mainStoryConfig.bubbles[id]){const b=$('storyBubble'),s=mainStoryConfig.skin,kind=cfg?.anchor||STORY_BUBBLES[id]?.anchor||'player'; if(!cfg?.text.trim()){b.hidden=true;return}b.hidden=false;b.dataset.kind=kind; if(b.textContent!==cfg.text)b.textContent=cfg.text;
 Object.assign(b.style,{width:s.width+'px',fontSize:s.fontSize+'px',color:s.text,borderColor:s.border,borderRadius:s.radius+'px',backgroundColor:s.background,backgroundImage:overrides.search_story_bubble?'url("'+overrides.search_story_bubble+'")':'none',opacity:s.opacity/100});
 placeStoryElement(b,anchorStory(kind),s.offsetY);b.classList.toggle('knocking',id==='knock');
 // Keep every bubble inside the actual map. Flip below a high anchor (TV).
 b.dataset.side='above';
 const view=(window.gpuActive?$('gpuMap'):canvas)||canvas,vr=view.getBoundingClientRect(),gr=$('game').getBoundingClientRect(),br=b.getBoundingClientRect();
 const pad=8,half=br.width/2;
 const cx=Math.max(vr.left+half+pad,Math.min(vr.right-half-pad,br.left+half));
 b.style.left=(cx-gr.left)+'px';
 if(br.top<vr.top+pad){b.dataset.side='below';const anchorY=parseFloat(b.style.top)+gr.top;b.style.top=(Math.max(vr.top+pad,Math.min(vr.bottom-br.height-pad,anchorY+12))-gr.top)+'px';}

}
function updateMainStoryFrame(now){
 paintSafetyProps();
 if(!mainStory.started||!running||searchTransitionBusy||document.hidden){mainStory.last=now;hideStoryOverlays();return}
 if(!mainStory.active&&mainStory.queued.length){const q=mainStory.queued.shift();mainStory.active={...q,remaining:(q.cfg||mainStoryConfig.bubbles[q.id]).seconds*1000}}
 const dt=mainStory.last?Math.min(100,Math.max(0,now-mainStory.last)):0;mainStory.last=now;const hadBubble=!!mainStory.active||mainStory.queued.length>0;
 if(mainStory.active){mainStory.active.remaining-=dt;if(mainStory.active.remaining<=0){const done=mainStory.active.done;mainStory.active=null;done?.()}}
 if(!mainStory.active&&mainStory.queued.length){const q=mainStory.queued.shift();mainStory.active={...q,remaining:(q.cfg||mainStoryConfig.bubbles[q.id]).seconds*1000}}
 advanceVisitorActor(dt);advanceVisitorWait(hadBubble?0:dt);
 const showKnock=mainStory.phase==='knocking',showKnife=mainStory.phase==='knife';
 const id=mainStory.active?.id||(showKnock?'knock':showKnife?'knife':null);
 if(!id&&!showKnife){hideStoryOverlays();return}
 const root=storyOverlay();root.hidden=false;
 if(id)paintStoryBubble(id,mainStory.active?.cfg||(id==='knock'?visitorCall():mainStoryConfig.bubbles[id]));else $('storyBubble').hidden=true;
 const k=$('storyKnife');k.hidden=!showKnife;if(showKnife){const cfg=mainStoryConfig.knife;placeStoryElement(k,project(cfg.x,cfg.y));k.style.width=cfg.size+'px';k.style.height=cfg.size+'px';const img=k.querySelector('img');const art=overrides.search_story_knife;if(art){if(img.getAttribute('src')!==art)img.src=art;img.hidden=false}else img.hidden=true}
}
// Close the front door under the dialogue fade; leave every other opening untouched.
function closeVisitorFrontDoor(){
 const door=openings.find(o=>o.id==='frontDoor');if(!door?.open)return;
 const [a,b,w,h]=openingCollider(door),px=player.x,py=player.y;
 const dx=px-Math.max(a,Math.min(a+w,px)),dy=py-Math.max(b,Math.min(b+h,py));
 const overlaps=dx*dx+dy*dy<R*R;
 door.open=false;refreshObstacles();
 // If the player opened the dialogue while standing in the aperture, move just clear
 // of the now-solid door, preferring the side they were already standing on.
 if(overlaps&&blocked(px,py)){
  const vertical=door.segment[0]===door.segment[2],center=vertical?a+w/2:b+h/2;
  const normal=vertical?px:py,side=normal<=center?-1:1,clear=(vertical?w:h)/2+R+1;
  const candidates=[];
  for(const sign of [side,-side])for(let extra=0;extra<=24;extra+=4)for(const offset of [0,-4,4,-8,8,-12,12,-16,16]){
   const n=center+sign*(clear+extra);candidates.push(vertical?[n,py+offset]:[px+offset,n]);
  }
  const free=candidates.find(([x,y])=>!blocked(x,y));if(free){[player.x,player.y]=free;}
 }
 staticKey=groundKey='';forceGameDraw=true;
}
function storyInteract(){
 if(!mainStory.started)return true;
 if(mainStory.phase==='intro')return true;
 if(mainStory.phase==='safety')return interactSafety();
 if(mainStory.phase==='knocking'){const door=openings.find(o=>o.id==='frontDoor');if(door&&openingDistance(door)<=door.config.range){if(!door.open){door.open=true;refreshObstacles();staticKey=groundKey='';forceGameDraw=true}openVisitorDialog(mainStory.round);return true}}
 if(mainStory.phase==='knife'){const k=mainStoryConfig.knife;if(Math.hypot(player.x-k.x,player.y-k.y)<=k.range){mainStory.hasKnife=true;if(mainStory.active?.id==='knife')mainStory.active=null;mainStory.queued=mainStory.queued.filter(q=>q.id!=='knife');queueStoryBubble('armed');scheduleNextVisitor(mainStory.round);return true}}
 return false
}
function mainStoryPrompt(){if(mainStory.phase==='safety'){if(mainStory.safety.scissorsLocation==='carryingKitchen')return nearScissorsKitchen()?'E · 放回剪刀':'';return nearestSafetyTarget()?.id==='bed'?'E · 与床交互':'';}if(mainStory.phase==='knocking'){const o=openings.find(o=>o.id==='frontDoor');if(o&&openingDistance(o)<=o.config.range)return 'E · 开门接待访客'}if(mainStory.phase==='knife'){const k=mainStoryConfig.knife;if(Math.hypot(player.x-k.x,player.y-k.y)<=k.range)return 'E · 拿起小刀'}return ''}
function shouldCloseVisitorDoor(round,result){return round!==7||result!=='safe'}
async function openVisitorDialog(round=0,preview=false){
 const d=$('searchDialog'),stage=$('searchStage'),close=$('searchClose');if(d.open||searchTransitionBusy)return;
 searchTransitionBusy=true;d.classList.add('visitor-dialog');const wasRunning=running;running=false;keys.clear();hideStoryOverlays();if(!preview)mainStory.phase='visiting';updateMainStoryHUD();const v=mainStoryConfig.visitors[round];let page=0,phase='intro',locked=false,closed=false,appearance=1,renderedAppearance=0,chosen=null,gameOutcome=null,result=null,rewardAvailable=false,rewardPlayed=false,guessGame=null;
 $('searchTitle').textContent=(preview?'预览 · ':'')+v.time+' · '+v.name;$('searchNote').textContent='';close.hidden=true;close.disabled=true;close.style.display='none';stage.inert=false;
 function render(){const seq=(['give','refuse','stab','gameWin','gameLose'].includes(phase)&&!v[phase].length)?[{speaker:'',text:'（结果演出待填写）',appearance:0}]:(v[phase]||[]);if(phase==='intro'&&page>=seq.length){phase='choice';page=0;if(v.choiceAppearance)appearance=v.choiceAppearance;render();return}
  if(['give','refuse','stab','reward','gameWin','gameLose'].includes(phase)&&page>=seq.length){
   if(phase!=='reward'&&rewardAvailable&&!rewardPlayed){rewardPlayed=true;phase='reward';page=0;render();return}
   if(result&&result!=='safe'){phase='ending';render();return}finish();return}
  if(!['choice','game','ending'].includes(phase)&&seq[page]?.appearance)appearance=seq[page].appearance;
  stage.replaceChildren();stage.classList.remove('dog-whitebox','wardrobe-whitebox');stage.classList.add('visitor-stage');const art=visitorBackground(round);if(art){const im=document.createElement('img');im.className='search-background';im.src=art;im.alt=v.name;stage.append(im)}
  const actual=overrides[visitorAsset(round,appearance)]?appearance:overrides[visitorAsset(round,1)]?1:0;
  if(actual){const im=document.createElement('img'),r=v.appearanceLayout[actual-1];im.className='visitor-actor'+(renderedAppearance!==appearance?' actor-enter':'');im.src=overrides[visitorAsset(round,actual)];im.alt=v.name;im.dataset.appearance=appearance;im.dataset.assetAppearance=actual;Object.assign(im.style,{left:r.x+'%',top:r.y+'%',width:r.w+'%',height:r.h+'%'});stage.append(im)}
  else if(!art){const temp=document.createElement('div');temp.className='visitor-placeholder';temp.textContent='访客近景 · 待替换美术';temp.dataset.appearance=appearance;stage.append(temp)}
  renderedAppearance=appearance;
  $('searchCandy').textContent='糖果 '+candyCount;
  if(phase==='ending'){if(!preview){if(result==='dead'&&chosen==='give')unlockAchievement('monsterLove');mainStory.phase='ended';mainStory.ending=result;updateMainStoryHUD()}renderStoryDialogue(stage,'visitor.ending',{load:()=>openEndingSaves(()=>finish(false,true)),restart:()=>finish(true)},{result:true,preview,content:{title:result==='dead'?'死亡结局':'游戏结束',body:result==='dead'?'你遭遇了怪物。':'你伤害了真正的孩童，被警察抓走。',choices:preview?{restart:'结束预览'}:{load:'读取存档',restart:'重新开始'}}});return}
  if(phase==='game'){renderNumberGame(stage,guessGame,completeGame);return}
  if(phase==='choice'){
   const choices=round===5?{play:v.playLabel}:{give:v.giveLabel,refuse:v.refuseLabel};
   const armed=round>0&&(preview||mainStory.hasKnife);if(armed)choices.stab=v.stabLabel;
   const handlers=Object.fromEntries(Object.keys(choices).map(k=>[k,()=>choose(k)]));
   const block=renderStoryDialogue(stage,'visitor.choice',handlers,{content:{title:'',body:'',choices}});
   const buttons=[...block.querySelectorAll('.story-actions button')],stab=block.querySelector('[data-choice=stab]');
   const enable=()=>{if(closed||phase!=='choice'||!block.isConnected)return;locked=false;buttons.forEach(b=>b.disabled=b.dataset.choice==='give'&&!preview&&candyCount<=0)};
   if(stab){locked=true;buttons.forEach(b=>b.disabled=true);stab.classList.add('visitor-stab-hidden');
    setTimeout(()=>{if(closed||phase!=='choice'||!block.isConnected)return;stab.classList.remove('visitor-stab-hidden');stab.classList.add('visitor-stab-reveal');setTimeout(enable,1000)},700);
   }else enable();
   return
  }
  const line=seq[page];renderStoryDialogue(stage,'visitor.line',{}, {content:{title:line.speaker,body:line.text,choices:{}},advance:()=>{if(locked||closed)return;page++;render()}})
 }
 function completeGame(outcome){if(phase!=='game'||!['win','lose'].includes(outcome))return;gameOutcome=outcome;if(!preview&&candyCount>0){candyCount--;updateCandyCount()}chosen='play';result='safe';if(!preview){recordVisitorChoice(round,'play');if(outcome==='win')unlockAchievement('numberGenius')}phase=outcome==='win'?'gameWin':'gameLose';page=0;appearance=v.giveAppearance||appearance;render()}
 function choose(action){if(phase!=='choice'||locked||closed)return;if(action==='play'){guessGame=createNumberGame();phase='game';render();return}if(action==='give'&&!preview){if(candyCount<=0)return;candyCount--;updateCandyCount()}chosen=action;result=visitorRule(round,action);if(!preview&&round===1&&action==='stab')unlockAchievement('youClicked');rewardAvailable=preview?round===6&&action==='give':recordVisitorChoice(round,action);phase=action;page=0;const target=v[action+'Appearance'];if(target)appearance=target;
  render();if(!preview&&round===7&&action==='stab'&&result==='safe')checkMonsterHunter()}

 async function finish(restart=false,loadEnding=false){if(closed)return false;closed=true;locked=true;d.classList.add('search-black');stage.inert=true;await searchWait(250);if(!preview&&shouldCloseVisitorDoor(round,result))closeVisitorFrontDoor();d.onclose=null;d.close();d.classList.remove('search-black','visitor-dialog');stage.classList.remove('visitor-stage');stage.inert=false;running=wasRunning;keys.clear();searchTransitionBusy=false;forceGameDraw=true;
  if(loadEnding){running=false;hideStoryOverlays();return true}
  if(!preview&&restart){const mode=mainStory.mode,wasContinuous=mainStory.continuous;if(mode==='visitor'&&typeof setModuleTest==='function'){setDev(true);setModuleTest('visitor',testDogState,null,round,wasContinuous,testPriorGood)}else{resetSearchProgress();player={...MAP.spawn};resetOpenings();beginMainStory('game')}return}
  if(!preview){leaveVisitor(chosen==='stab'&&visitorIsMonster(round));queueVisitorThoughts(round,chosen||phase,gameOutcome);if(round===0&&!mainStory.firstDeparture){mainStory.firstDeparture=true;mainStory.phase='knife';queueStoryBubble('knife');$('hint').textContent='第一位访客已离开。前往厨房寻找小刀。'}else scheduleNextVisitor(round);updateMainStoryHUD()}updateSearchPrompt()
 }
 close.onclick=()=>{};d.oncancel=e=>{e.preventDefault();if(preview)finish()};d.onclose=()=>{d.classList.remove('visitor-dialog');stage.classList.remove('visitor-stage');stage.inert=false;running=wasRunning;searchTransitionBusy=false;hideStoryOverlays()};
 d.style.setProperty('--search-fade','250ms');d.classList.remove('dog-danger');d.classList.add('search-black');d.showModal();render();await searchWait(30);d.classList.remove('search-black');if(preview){close.hidden=false;close.disabled=false;close.style.display='';close.onclick=finish}
}

// Visitor 6: one hidden integer per play session. Invalid submissions do not consume attempts.
function createNumberGame(random=Math.random){
 return {target:Math.floor(random()*100)+1,attempts:0,history:[],outcome:null};
}
function submitNumberGuess(game,value){
 if(game.outcome)return null;
 if(!Number.isInteger(value)||value<1||value>100)return null;
 game.attempts++;
 const feedback=value===game.target?'猜对了！':value>game.target?'太大啦！':'太小啦！';
 game.history.push({value,feedback});
 if(value===game.target)game.outcome='win';else if(game.attempts>=6)game.outcome='lose';
 return feedback;
}
function renderNumberGame(stage,game,complete){
 const block=renderStoryDialogue(stage,'visitor.game',{}, {content:{title:'猜数字',body:'我想好了一个 1～100 的整数。你有 6 次机会，猜猜看！',choices:{}}});
 const panel=block.querySelector('.story-panel');
 const info=document.createElement('div');info.className='guess-status';info.setAttribute('role','status');info.setAttribute('aria-live','polite');panel.append(info);
 const history=document.createElement('div');history.className='guess-history';panel.append(history);
 const form=document.createElement('form');form.className='guess-form';
 const input=document.createElement('input');input.type='number';input.min='1';input.max='100';input.step='1';input.required=true;input.inputMode='numeric';input.placeholder='1～100';input.setAttribute('aria-label','猜测的整数');
 const actions=document.createElement('div');actions.className='story-actions';
 const button=document.createElement('button');button.type='submit';button.textContent='猜一猜';actions.append(button);form.append(input,actions);panel.append(form);
 function refresh(){
  const last=game.history.at(-1);
  info.textContent=game.outcome==='win'?'猜对了！':game.outcome==='lose'?'机会用完啦！答案是 '+game.target+'。':(last?last.value+'：'+last.feedback+'　':'')+'剩余 '+(6-game.attempts)+'/6 次';
  history.replaceChildren();
  for(const entry of game.history){const item=document.createElement('span');item.textContent=entry.value+' · '+entry.feedback;history.append(item)}
  if(game.outcome){form.remove();const end=document.createElement('div');end.className='story-actions';const next=document.createElement('button');next.type='button';next.textContent='继续对话';next.onclick=()=>complete(game.outcome);end.append(next);panel.append(end);next.focus()}
 }
 form.onsubmit=e=>{e.preventDefault();if(!input.value.trim())return;if(submitNumberGuess(game,Number(input.value))===null)return;input.value='';refresh();if(!game.outcome)input.focus()};
 refresh();
}
// Module 3: use a shared nearest-target rule. No glows, even for the required targets.
function safetyHint(){return mainStoryConfig.safety.hint}
function checkMonsterHunter(){
 const choices=mainStory.visitorChoices;
 if(mainStory.mode==='game'&&Array.from({length:8},(_,i)=>i).every(i=>Object.hasOwn(choices,i))&&[...VISITOR_MONSTERS].every(i=>choices[i]==='stab'))unlockAchievement('hunter');
}
function beginSafetyPhase(){
 const choices=mainStory.visitorChoices;if(mainStory.mode==='game'&&Array.from({length:8},(_,i)=>i).every(i=>Object.hasOwn(choices,i))){if(VISITOR_HUMANS.every(i=>['give','play'].includes(choices[i])))unlockAchievement('candyGiver');checkMonsterHunter()}
 mainStory.phase='safety';mainStory.safety.dogInitial=dogStory.status;enterDogSafety();invalidateSearchMarkers();$('hint').textContent=safetyHint();updateMainStoryHUD();
}
function safetyPoint(id){return mainStoryConfig.safety.points.find(p=>p.id===id)}
function nearestSafetyTarget(){
 const candidates=[];
 for(const o of openings){const distance=openingDistance(o);if(distance<=o.config.range)candidates.push({id:o.id,kind:'opening',distance,opening:o})}
 const dog=searchPoints.find(p=>p.id==='doghouse');
 if(dog?.enabled){const distance=searchDistance(dog);if(distance<=dog.range)candidates.push({id:'doghouse',kind:'dog',distance,point:dog})}
 for(const p of mainStoryConfig.safety.points){if(p.id==='scissors'&&mainStory.safety.scissorsLocation!=='table'||p.id==='scissorsKitchen'&&!['kitchen','carryingKitchen'].includes(mainStory.safety.scissorsLocation))continue;const distance=Math.hypot(player.x-p.x,player.y-p.y);if(p.enabled&&distance<=p.range)candidates.push({id:p.id,kind:'point',point:p,distance})}
 return candidates.sort((a,b)=>a.distance-b.distance)[0];
}
function nearSafetyBed(){return nearestSafetyTarget()?.id==='bed'}
function showSafetyBubble(text){
 if(!text?.trim())return;
 const cfg={text,seconds:mainStoryConfig.safety.seconds,anchor:'player'};
 mainStory.active={id:'safety-interaction',cfg,remaining:cfg.seconds*1000};
}
function safetySnapshot(){const s=mainStory.safety;return {openings:Object.fromEntries(openings.map(o=>[o.id,!o.open])),dogReady:dogStory.status==='fed',alarmEligible:mainStory.clues.alarm,alarmTaken:s.alarmTaken,alarmInstalled:s.alarmInstalled,scissorsStored:s.scissorsStored,scissorsLocation:s.scissorsLocation,alarmReady:s.alarmInstalled&&s.scissorsStored}}
// The order is part of the ending logic; answers are narrative only.
const SLEEP_CHECKS=[
 {id:'frontDoor',passed:s=>s.openings.frontDoor===true},
 {id:'backDoor',passed:s=>s.openings.backDoor===true},
 {id:'livingWindow',passed:s=>s.openings.livingWindow===true},
 {id:'bedroomWindow',passed:s=>s.openings.bedroomWindow===true},
 {id:'dog',passed:s=>s.dogReady===true},
 {id:'alarm',passed:s=>s.alarmInstalled===true},
 {id:'scissors',passed:s=>s.scissorsStored===true}
];
function newSleepReview(snapshot){
 const checks=SLEEP_CHECKS.map(c=>({id:c.id,passed:c.passed(snapshot)}));
 return {checks,index:0,answers:[],finished:false,firstFailure:null,outcome:null};
}
function answerSleepReview(review,answer){
 if(review.finished||!['yes','no'].includes(answer))return;
 const check=review.checks[review.index];
 review.answers.push({id:check.id,answer});
 if(!check.passed){review.firstFailure=check.id;review.finished=true;review.outcome='failure';return}
 review.index++;
 if(review.index===review.checks.length){review.finished=true;review.outcome='passed'}
}
function renderSleepReview(stage,review,close){
 stage.replaceChildren();
 if(review.finished){searchCamera(safetyPoint('bed'),false);startNightEnding(stage,mainStory.safety.snapshot,close);return}
 const index=review.index;
 const answer=value=>{
  if(review.finished||review.index!==index)return;
  const actual=review.checks[index]?.passed;if(typeof actual==='boolean'&&(value==='yes')!==actual)unlockAchievement('liar');
  answerSleepReview(review,value);renderSleepReview(stage,review,close);
 };
 renderStoryDialogue(stage,'safety.check.'+review.checks[index].id,{yes:()=>answer('yes'),no:()=>answer('no')});
}
function nearScissorsKitchen(){const p=safetyPoint('scissorsKitchen');return !!p&&Math.hypot(player.x-p.x,player.y-p.y)<=p.range}
function interactSafety(){
 const safety=mainStory.safety;
 if(safety.scissorsLocation==='carryingKitchen'){
  if(nearScissorsKitchen()){safety.scissorsLocation='kitchen';showSafetyBubble(safetyPoint('scissorsKitchen').taken||'剪刀放回厨房了。');updateMainStoryHUD()}
  else showSafetyBubble('还是先放回厨房吧。');
  return true;
 }
 const t=nearestSafetyTarget();if(!t){$('hint').textContent=safetyHint();return true}
 if(t.kind==='opening'){if(changeOpening(t.opening))showSafetyBubble(mainStoryConfig.safety.openingText[t.id][t.opening.open?'open':'closed']);return true}
 if(t.kind==='dog'){openSearchDialog(t.point);return true}
 const p=t.point,s=mainStory.safety;
 if(p.id==='bed'){openSleepConfirmation();return true}
 if(p.id==='mailbox'){
  if(s.alarmTaken||s.alarmInstalled)showSafetyBubble(p.taken);
  else if(mainStory.clues.alarm){s.alarmTaken=true;showSafetyBubble(p.text);updateMainStoryHUD()}
  else showSafetyBubble(p.empty);
 }else if(p.id==='alarm'){
  if(s.alarmInstalled)showSafetyBubble(p.taken);
  else if(s.alarmTaken){s.alarmInstalled=true;showSafetyBubble(p.text);updateMainStoryHUD()}
  else showSafetyBubble(p.empty);
 }else if(p.id==='scissors'||p.id==='scissorsKitchen'){
  openScissorsConfirmation(p);
 }else showSafetyBubble(p.text);
 return true;
}
// Separate visual layer from the interaction ranges; works in Canvas and GPU modes.
function paintSafetyProps(){
 const root=$('safetyProps');if(!root)return;
 const visible=(running||$('sleepDialog')?.open)&&!$('sleepDialog')?.classList.contains('sleep-zoom')&&!searchTransitionBusy&&!document.hidden;
 root.hidden=!visible;if(!visible)return;
 const s=mainStory.safety,items=[['scissors',!s.scissorsStored&&s.scissorsLocation!=='carryingKitchen'],['alarm',s.alarmInstalled]];
 const view=window.gpuActive?$('gpuMap'):canvas,scale=(view||canvas).getBoundingClientRect().width/1120;
 for(const [id,show] of items){
  const node=$('safetyProp-'+id),p=safetyPoint(id==='scissors'&&s.scissorsLocation==='kitchen'?'scissorsKitchen':id);node.hidden=!show;if(!show)continue;
  const url=overrides[SAFETY_PROP_ASSETS[id]]||'';
  if(node.dataset.art!==url){node.dataset.art=url;node.replaceChildren();if(url){const im=document.createElement('img');im.src=url;im.alt='';node.append(im)}else{node.textContent=id==='scissors'?'✂':'▣';}}
  node.style.width=p.w*scale+'px';node.style.height=p.h*scale+'px';node.style.fontSize=Math.min(p.w,p.h)*scale+'px';placeStoryElement(node,project(p.x,p.y,flat?0:p.z))
 }
 const hint=$('safetyAlarmHint'),alarm=safetyPoint('alarm');if(hint){hint.hidden=!(mainStory.phase==='safety'&&s.alarmTaken&&!s.alarmInstalled&&s.scissorsLocation!=='carryingKitchen');if(!hint.hidden){const size=15*scale;hint.style.width=size+'px';hint.style.height=size+'px';placeStoryElement(hint,project(alarm.x,alarm.y,flat?0:alarm.z))}}
 const kitchenHint=$('safetyScissorsHint'),kitchen=safetyPoint('scissorsKitchen');
 if(kitchenHint){kitchenHint.hidden=!(mainStory.phase==='safety'&&s.scissorsLocation==='carryingKitchen');if(!kitchenHint.hidden){const size=15*scale;kitchenHint.style.width=size+'px';kitchenHint.style.height=size+'px';placeStoryElement(kitchenHint,project(kitchen.x,kitchen.y,flat?0:kitchen.z))}}
 const inventory=$('alarmHUD');if(inventory){inventory.hidden=!s.alarmTaken||s.alarmInstalled;const img=inventory.querySelector('img'),url=overrides[SAFETY_PROP_ASSETS.inventory]||'';img.hidden=!url;if(url&&img.getAttribute('src')!==url)img.src=url}
}
function safetyModal(node,handlers,afterClose){
 const d=$('sleepDialog');if(!d||d.open||searchTransitionBusy||!running)return;
 const wasRunning=running;running=false;keys.clear();hideStoryOverlays();
 const stage=$('sleepStage');let closed=false;
 function close(){if(closed)return;closed=true;d.classList.remove('sleep-review','sleep-zoom','sleep-dark','night-ending');searchCamera(safetyPoint('bed'),false);d.close();running=wasRunning;keys.clear();$('hint').textContent=safetyHint();updateMainStoryHUD();afterClose?.()}
 d.classList.remove('sleep-review');d.oncancel=e=>{e.preventDefault();if(!$('sleepDialog').classList.contains('sleep-review'))close()};d.onclose=()=>{if(closed)return;d.classList.remove('sleep-review','sleep-zoom','sleep-dark','night-ending');searchCamera(safetyPoint('bed'),false);if(!closed){closed=true;running=wasRunning;keys.clear();afterClose?.()}};
 stage.replaceChildren();renderStoryDialogue(stage,node,handlers(close,stage));d.showModal();
}
function openScissorsConfirmation(p){
 safetyModal('safety.scissors',close=>({bedroom:()=>{mainStory.safety.scissorsStored=true;mainStory.safety.scissorsLocation='bedroom';close();showSafetyBubble(safetyPoint('scissors').text)},kitchen:()=>{mainStory.safety.scissorsStored=false;mainStory.safety.scissorsLocation='carryingKitchen';close();showSafetyBubble('还是先放回厨房吧。')}}));
}
function openSleepConfirmation(){
 safetyModal('safety.sleep',(close,stage)=>({yes:async()=>{
   mainStory.safety.snapshot=safetySnapshot();
   if(Object.values(mainStory.safety.snapshot.openings).some(v=>!v))unlockAchievement('careless');
   mainStory.safety.review=newSleepReview(mainStory.safety.snapshot);
   mainStory.phase='sleep-pending';updateMainStoryHUD();
   const d=$('sleepDialog'),bed={...safetyPoint('bed'),zoom:2.2,zoomMs:650};
   d.classList.add('sleep-review','sleep-zoom');stage.replaceChildren();
   searchCamera(bed,true);await searchWait(650);
   if(!d.open)return;d.classList.add('sleep-dark');await searchWait(950);
   if(!d.open)return;renderSleepReview(stage,mainStory.safety.review,close);
 },no:close}),()=>{mainStory.phase='safety';mainStory.safety.snapshot=null;mainStory.safety.review=null;updateMainStoryHUD()});
}
