// Profile-wide unlocks, entirely separate from run saves and project data.
const ACHIEVEMENTS=[
 ['tamer','驯兽师','至少它现在愿意听你的话。','♧'],
 ['monsterLove','怪物的喜爱','喜欢你，所以想永远和你在一起。','♥'],
 ['youClicked','有选项你真点啊？','选项存在，不代表你应该选择它。','!'],
 ['candyGiver','糖果派送员','没有一个孩子空手而归。','✿'],
 ['hunter','怪物猎人','伪装骗不过你的眼睛。','✦'],
 ['careless','粗心大意','出门前检查，睡觉前也要检查。','⌂'],
 ['survivor','幸存者','早上好，万圣节结束了。','☀'],
 ['guardDog','护卫犬','即使变成了怪物，它也没有忘记自己的职责。','♜'],
 ['dogFood','狗粮？','原来狗粮指的是你。','×'],
 ['numberGenius','数字天才','至少这次，你猜对了。','#'],
 ['almost','功亏一篑','明明只差最后一步。','…'],
 ['liar','睁眼说瞎话','你可以骗过自己，但骗不过黑夜。','?'],
 ['master','万圣节专家','这栋房子的秘密，你已经全部知晓。','★']
].map(([id,name,description,glyph])=>({id,name,description,glyph}));
const ACHIEVEMENT_KEY='unsafe-house-achievements-v1';
const achievementAssetId=id=>'search_achievement_'+id;
function achievementDefaultImage(id){
 const a=ACHIEVEMENTS.find(x=>achievementAssetId(x.id)===id);if(!a)return null;
 const c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d');
 const bg=g.createRadialGradient(96,75,12,96,96,125);bg.addColorStop(0,'#715437');bg.addColorStop(1,'#211812');g.fillStyle=bg;g.fillRect(0,0,192,192);
 g.strokeStyle='#b99456';g.lineWidth=3;g.strokeRect(8,8,176,176);g.lineWidth=2;g.beginPath();g.arc(96,96,67,0,Math.PI*2);g.stroke();
 g.strokeStyle='#a17c45';g.beginPath();g.arc(96,96,59,0,Math.PI*2);g.stroke();g.fillStyle='#e4c48b';g.font='bold 73px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(a.glyph,96,103);return c;
}
for(const a of ACHIEVEMENTS){const id=achievementAssetId(a.id);materialDefs[id]=['成就 · '+a.name,'#60482e'];materials[id]=achievementDefaultImage(id)}
let achievementMemory={},achievementStorageAvailable=true,achievementToastQueue=[],achievementToasts=[];
const ACHIEVEMENT_TOAST_MAX=3;
function readAchievements(){
 try{const data=JSON.parse(localStorage.getItem(ACHIEVEMENT_KEY)||'null');const list=data?.version===1?data.unlocked:null;achievementMemory=Object.fromEntries(ACHIEVEMENTS.filter(a=>Number.isFinite(list?.[a.id])&&list[a.id]>0).map(a=>[a.id,list[a.id]]));achievementStorageAvailable=true}catch{achievementStorageAvailable=false}
 return {...achievementMemory};
}
function saveAchievements(unlocked){achievementMemory={...unlocked};try{localStorage.setItem(ACHIEVEMENT_KEY,JSON.stringify({version:1,unlocked}));achievementStorageAvailable=true}catch{achievementStorageAvailable=false}}
function unlockAchievement(id){
 if(!ACHIEVEMENTS.some(a=>a.id===id)||id==='master')return false;
 const current=readAchievements();if(current[id])return false;
 current[id]=Date.now();const unlocked=[id];
 if(!current.master&&ACHIEVEMENTS.every(a=>a.id==='master'||current[a.id])){current.master=Date.now();unlocked.push('master')}
 saveAchievements(current);for(const key of unlocked)queueAchievementToast(key);if($('achievementDialog').open)renderAchievements();return true;
}
function achievementImage(a){const im=document.createElement('img'),id=achievementAssetId(a.id);im.src=overrides[id]||(materials[id] instanceof HTMLCanvasElement?materials[id].toDataURL():materials[id]?.src)||'';im.alt='';return im}
function achievementToastHost(){return [...document.querySelectorAll('dialog[open]')].sort((a,b)=>{const rank=x=>x.id==='achievementDialog'?4:x.id==='gameSaves'?3:x.id==='gameCover'?2:1;return rank(a)-rank(b)}).pop()||document.body}
// Keep notifications on the active modal's top layer, even during a scene fade.
// An older browser without the Popover API uses the same positioned card in the modal.
function placeAchievementToast(){
 const host=achievementToastHost();
 let offset=22;
 // Newest occupies the bottom-right corner. Previous active notifications stay
 // visible above it rather than delaying a new achievement.
 for(const item of [...achievementToasts].reverse()){
  const t=item.node;
  if(t.parentNode!==host){
   if(typeof t.hidePopover==='function'&&t.hasAttribute('popover')&&t.matches(':popover-open'))t.hidePopover();
   host.append(t);
  }
  if(typeof t.showPopover==='function'&&t.hasAttribute('popover')&&!t.matches(':popover-open')){
   try{t.showPopover()}catch{t.removeAttribute('popover')}
  }
  t.style.bottom=offset+'px';
  offset+=Math.max(82,t.getBoundingClientRect().height)+10;
 }
}
function queueAchievementToast(id,test=false){
 achievementToastQueue.push({id,test});showNextAchievementToast();
}
function showNextAchievementToast(){
 while(achievementToasts.length<ACHIEVEMENT_TOAST_MAX&&achievementToastQueue.length){
  const entry=achievementToastQueue.shift(),a=ACHIEVEMENTS.find(x=>x.id===entry.id);
  if(!a)continue;
  const t=document.createElement('div');t.className='achievement-toast';t.setAttribute('role','status');
  if(typeof t.showPopover==='function')t.setAttribute('popover','manual');
  const copy=document.createElement('div'),label=document.createElement('small'),title=document.createElement('strong');
  label.textContent=entry.test?'成就提示 · 测试':'成就已解锁';title.textContent=a.name;copy.append(label,title);
  try{t.append(achievementImage(a))}catch{}
  t.append(copy);
  const item={node:t,timer:0};achievementToasts.push(item);placeAchievementToast();
  item.timer=setTimeout(()=>{
   t.remove();achievementToasts=achievementToasts.filter(x=>x!==item);placeAchievementToast();showNextAchievementToast();
  },4500);
 }
}
new MutationObserver(placeAchievementToast).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
function renderAchievements(){
 const data=readAchievements(),grid=$('achievementGrid');grid.replaceChildren();$('achievementProgress').textContent='已解锁 '+Object.keys(data).length+' / '+ACHIEVEMENTS.length+(achievementStorageAvailable?'':' · 当前浏览器无法保存');
 for(const a of ACHIEVEMENTS){const item=document.createElement('article');item.className='achievement-card'+(data[a.id]?' unlocked':' locked');if(data[a.id]){const h=document.createElement('h3'),p=document.createElement('p');h.textContent=a.name;p.textContent=a.description;item.append(achievementImage(a),h,p)}else{const l=document.createElement('span');l.className='achievement-lock';l.setAttribute('aria-hidden','true');const p=document.createElement('p');p.textContent='未解锁';item.append(l,p)}grid.append(item)}
}
function openAchievements(){renderAchievements();$('achievementDialog').showModal()}
function resetAchievements(){if(!confirm('重置全部成就？六个游戏存档、场景配置和美术素材不会受到影响。'))return false;saveAchievements({});achievementToastQueue=[];for(const item of achievementToasts){clearTimeout(item.timer);item.node.remove()}achievementToasts=[];if($('achievementDialog').open)renderAchievements();return true}
function achievementEditorPanel(){const v=$('fileView');$('fileTitle').textContent='成就管理';v.replaceChildren();const info=document.createElement('p');info.textContent='当前浏览器：'+Object.keys(readAchievements()).length+' / '+ACHIEVEMENTS.length+' 已解锁。成就独立保存；以下图片可单独替换。';const reset=document.createElement('button');reset.textContent='重置全部成就';reset.onclick=()=>{if(resetAchievements())achievementEditorPanel()};const test=document.createElement('button');test.textContent='测试右下角成就提示';test.onclick=()=>queueAchievementToast('numberGenius',true);v.append(info,reset,test);for(const a of ACHIEVEMENTS){const b=document.createElement('button');b.textContent='替换图片 · '+a.name;b.onclick=()=>assetPanel(achievementAssetId(a.id));v.append(b)}}
$('coverAchievements').onclick=openAchievements;
$('achievementClose').onclick=()=>$('achievementDialog').close();
window.addEventListener('storage',e=>{if(e.key===ACHIEVEMENT_KEY&&$('achievementDialog').open)renderAchievements()});
