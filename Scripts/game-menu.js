// Player progress is separate from the editor's IndexedDB scene/asset backups.
const RUN_SAVE_KEY='unsafe-house-play-saves-v1',RUN_SLOT_COUNT=6;
const RUN_PHASES=new Set(['intro','search','arriving','knocking','knife','waiting','ready','safety']);
let menuReady=false,menuWasRunning=false,coverResumeRunning=false,coverNested=false;
const copyRun=x=>JSON.parse(JSON.stringify(x));
function restoreRunBubble(b){
 if(!b)return null;
 const done=b.id==='openingThought'?finishGameIntro:b.id==='collected'?finishSearchCollection:null;
 return {...b,done};
}
function encodeRunBubble(b){if(!b)return null;const {done,...data}=b;return copyRun(data)}
function captureGameRun(){
 if(!mainStory.started||mainStory.mode!=='game'||!RUN_PHASES.has(mainStory.phase)||searchTransitionBusy||$('searchDialog').open||$('sleepDialog').open)throw Error('请在正常游戏的地图阶段存档，剧情演出和近景交互结束后再试。');
 const {active,queued,seen,last,...rest}=mainStory;
 return {version:1,savedAt:Date.now(),player:copyRun(player),candyCount,openings:Object.fromEntries(openings.map(o=>[o.id,o.open])),searchProgress:copyRun(searchProgress),dogStory:copyRun(dogStory),story:{...copyRun(rest),seen:[...seen],active:encodeRunBubble(active),queued:queued.map(encodeRunBubble)}};
}
function validateGameRun(s){
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),finite=Number.isFinite;
 if(!obj(s)||s.version!==1||!finite(s.savedAt)||!obj(s.player)||!finite(s.player.x)||!finite(s.player.y)||!Number.isInteger(s.candyCount)||s.candyCount<0||s.candyCount>100||!obj(s.openings)||!openings.every(o=>typeof s.openings[o.id]==='boolean')||!obj(s.searchProgress)||!obj(s.dogStory)||!obj(s.story))throw Error('存档格式不兼容或数据不完整。');
 const r=s.story,bubble=b=>obj(b)&&typeof b.id==='string'&&(Object.hasOwn(STORY_BUBBLES,b.id)||(obj(b.cfg)&&typeof b.cfg.text==='string'&&finite(b.cfg.seconds)))&&(b.remaining===undefined||finite(b.remaining));
 if(r.mode!=='game'||!RUN_PHASES.has(r.phase)||!Number.isInteger(r.round)||r.round<0||r.round>7||!obj(r.visitorChoices)||!obj(r.clues)||!obj(r.safety)||!Array.isArray(r.seen)||!Array.isArray(r.queued)||!r.queued.every(bubble)||(r.active!==null&&!bubble(r.active))||(r.visitorActor!==null&&(!obj(r.visitorActor)||!finite(r.visitorActor.x)||!finite(r.visitorActor.y)||!finite(r.visitorActor.progress)||!Number.isInteger(r.visitorActor.round)||r.visitorActor.round<0||r.visitorActor.round>7||!['in','out','idle'].includes(r.visitorActor.motion))))throw Error('剧情存档数据不完整。');
 if(!['search','safety','ended'].includes(s.dogStory.phase)||!['unseen','choice','hungry','fed','dead','deferred','refused-night'].includes(s.dogStory.status))throw Error('狗窝状态不兼容。');
 if(!Object.values(s.searchProgress).every(obj))throw Error('搜寻状态不完整。');
 return copyRun(s);
}
function getGameSlots(){
 const raw=localStorage.getItem(RUN_SAVE_KEY);
 if(raw===null)return Array(RUN_SLOT_COUNT).fill(null);
 const data=JSON.parse(raw);
 if(data?.version!==1||!Array.isArray(data.slots)||data.slots.length!==RUN_SLOT_COUNT)throw Error('存档列表无法读取，请勿覆盖原数据。');
 return data.slots;
}
function writeGameSlot(index,value){
 if(!Number.isInteger(index)||index<0||index>=RUN_SLOT_COUNT)throw Error('存档位置无效。');
 const slots=getGameSlots();slots[index]=value;
 localStorage.setItem(RUN_SAVE_KEY,JSON.stringify({version:1,slots}));
}
function loadGameRun(saved){
 const s=validateGameRun(saved),r=s.story;
 // Validate everything before replacing the live state.
 const restored={...newMainStory(),...r,started:true,mode:'game',seen:new Set(r.seen),active:restoreRunBubble(r.active),queued:r.queued.map(restoreRunBubble),last:0,safety:{...newSafetyState(),...r.safety}};
 mainStory=restored;player=s.player;candyCount=s.candyCount;searchProgress=s.searchProgress;dogStory={...newDogStory(),...s.dogStory};
 openings.forEach(o=>o.open=s.openings[o.id]);keys.clear();refreshObstacles();
 if(blocked(player.x,player.y))player={...MAP.spawn};
 staticKey=groundKey='';forceGameDraw=true;invalidateSearchMarkers();hideStoryOverlays();updateCandyCount();updateDogHUD();updateMainStoryHUD();
 if(typeof testMode!=='undefined'){testMode='game';window.updateModuleTestStatus?.()}
 $('hint').textContent='已读取存档。';updateSearchPrompt();
}
const RUN_STAGE_LABEL={intro:'开场播报',search:'搜寻糖果',arriving:'访客到访',knocking:'门口访客',knife:'寻找小刀',waiting:'等待访客',ready:'等待访客',safety:'夜间安全检查'};
function gameMenuButton(text,handler,disabled=false){const b=document.createElement('button');b.type='button';b.textContent=text;b.disabled=disabled;b.onclick=handler;return b}
function showGameCover(){
 const d=$('gameCover');if(d.open)return;coverResumeRunning=running;coverNested=$('searchDialog').open||$('sleepDialog').open;running=false;keys.clear();hideStoryOverlays();$('coverContinue').hidden=!mainStory.started||(!coverNested&&!RUN_PHASES.has(mainStory.phase));$('coverStart').disabled=!menuReady||coverNested;$('coverLoad').disabled=!menuReady||coverNested;$('coverDev').disabled=!menuReady||coverNested;d.showModal();
}
function markGameMenuReady(error=''){
 menuReady=true;$('coverAchievements').disabled=false;$('mainMenuBtn').disabled=false;$('coverStart').disabled=false;$('coverLoad').disabled=false;$('coverDev').hidden=!$('devBtn');$('coverDev').disabled=false;
 $('coverStatus').textContent=error;$('gameSavesBtn').disabled=false;
}
function startNewGame(){
 if(!menuReady)return;
 if(mainStory.started&&!confirm('开始新游戏？当前未存档的进度将丢失。'))return;
 if($('gameCover').open)$('gameCover').close();
 resetSearchProgress();player={...MAP.spawn};resetOpenings();
 if(typeof testMode!=='undefined'){testMode='game';window.updateModuleTestStatus?.()}
 running=true;keys.clear();beginMainStory('game');$('hint').textContent='电视正在播报新闻……';forceGameDraw=true;
}
function closeGameSaves(resume=true){
 const d=$('gameSaves');if(d.open)d.close();keys.clear();if(resume)running=menuWasRunning&&!$('gameCover').open;
}
function openGameSaves(){
 if(!menuReady||$('gameSaves').open||searchTransitionBusy||$('searchDialog').open||$('sleepDialog').open||(typeof dev!=='undefined'&&dev))return;
 menuWasRunning=running;running=false;keys.clear();hideStoryOverlays();renderGameSlots();$('gameSaves').showModal();
}
function renderGameSlots(message=''){
 const list=$('gameSlotList'),status=$('gameSaveStatus'),atCover=$('gameCover').open;
 list.replaceChildren();status.textContent=message;
 $('gameSaveTitle').textContent=atCover?'读取存档':'存档 / 读档';
 $('saveReturnCover').hidden=atCover;$('saveReturnCover').disabled=!mainStory.started;
 const canSave=!atCover&&mainStory.started&&mainStory.mode==='game'&&RUN_PHASES.has(mainStory.phase);
 let slots;try{slots=getGameSlots()}catch(e){status.textContent='无法读取存档：'+e.message;return}
 if(!atCover&&!canSave&&!message)status.textContent='仅正常游戏的地图阶段可以保存。';
 slots.forEach((slot,index)=>{
  const row=document.createElement('section');row.className='game-slot';
  const label=document.createElement('div');label.className='game-slot-info';const title=document.createElement('strong');title.textContent='存档 '+String(index+1).padStart(2,'0');label.append(title);
  const detail=document.createElement('small');let valid=false;
  if(slot){try{const s=validateGameRun(slot),r=s.story;valid=true;detail.textContent=new Date(s.savedAt).toLocaleString()+' · '+RUN_STAGE_LABEL[r.phase]+' · 糖果 '+s.candyCount+'/8'+(r.phase==='safety'?' · 23:00':['arriving','knocking','knife','waiting','ready'].includes(r.phase)?' · 第 '+(r.round+1)+' 轮':'')}catch{detail.textContent='存档损坏或版本不兼容'}}else detail.textContent='空存档';
  label.append(detail);row.append(label);
  const actions=document.createElement('div');actions.className='game-slot-actions';
  if(!atCover)actions.append(gameMenuButton('保存',()=>{try{if(getGameSlots()[index]&&!confirm('覆盖存档 '+(index+1)+'？'))return;writeGameSlot(index,captureGameRun());renderGameSlots('已保存到存档 '+(index+1)+'。')}catch(e){status.textContent='保存失败：'+e.message}},!canSave));
  actions.append(gameMenuButton('读取',()=>{try{
   if(mainStory.started&&!confirm('读取存档 '+(index+1)+'？当前未保存的进度将丢失。'))return;
   // Re-read from storage in case another tab changed this slot.
   loadGameRun(getGameSlots()[index]);closeGameSaves(false);if($('gameCover').open)$('gameCover').close();running=true;keys.clear();
  }catch(e){status.textContent='读取失败：'+e.message}},!valid));
  if(slot)actions.append(gameMenuButton('删除',()=>{try{if(!confirm('删除存档 '+(index+1)+'？此操作不可撤销。'))return;writeGameSlot(index,null);renderGameSlots('已删除存档 '+(index+1)+'。')}catch(e){status.textContent=e.message}}));
  row.append(actions);list.append(row);
 });
}
$('coverContinue').onclick=()=>{if(mainStory.started){$('gameCover').close();running=coverNested?coverResumeRunning:true;keys.clear();forceGameDraw=true}};
$('coverStart').onclick=startNewGame;
$('coverLoad').onclick=openGameSaves;
$('coverDev').onclick=()=>{if(typeof setDev==='function'){$('gameCover').close();setDev(true)}};
$('gameSavesBtn').onclick=openGameSaves;
function returnToGameCover(){if(!menuReady||searchTransitionBusy&&!$('searchDialog').open||typeof dev!=='undefined'&&dev||$('searchDialog').classList.contains('search-black')||$('searchStage').inert)return;showGameCover()}
for(const id of ['mainMenuBtn','searchHome','sleepHome'])$(id).onclick=returnToGameCover;
$('saveClose').onclick=()=>closeGameSaves();
$('saveReturnCover').onclick=()=>{closeGameSaves(false);showGameCover()};
$('gameCover').oncancel=e=>e.preventDefault();
$('gameSaves').oncancel=e=>{e.preventDefault();closeGameSaves()};
$('coverDev').hidden=!$('devBtn');
showGameCover();
