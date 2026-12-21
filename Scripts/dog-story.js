// Doghouse narrative prototype. Separate from the eight regular candies and saved scene assets.
function newDogStory(){return {phase:'search',status:'unseen',token:false,collected:false,achievement:false,result:null}}
let dogStory=newDogStory();
function resetDogStory(){dogStory=newDogStory();updateDogHUD()}
function updateDogHUD(){const el=document.getElementById('dogPhase');if(el)el.textContent=dogStory.phase==='search'?'17:00 · 搜寻阶段':dogStory.phase==='safety'?'23:00 · 安全检查阶段':'24:00 · 结局测试'}
function dogSearchDone(){return dogStory.phase==='ended'||['fed','dead','refused-night'].includes(dogStory.status)||(dogStory.status==='deferred'&&dogStory.phase==='search')}
function dogChoiceLocked(s){return ['choice','hungry','dead'].includes(s.status)||!!s.result}
function enterDogSafety(){if(dogStory.phase!=='search'||['dead'].includes(dogStory.status))return false;dogStory.phase='safety';updateDogHUD();invalidateSearchMarkers();return true}
function chooseDog(s,action){
 if(s.status==='choice'){
  if(action==='wake'){s.status='hungry';return true}
  if(action==='sleep'){s.status=s.phase==='safety'?'refused-night':'deferred';return true}
 }
 if(s.status==='hungry'){
  if(action==='feed'&&s.token){s.token=false;s.status='fed';return true}
  if(action==='refuse'){s.status='dead';s.achievement=true;s.result='dog-death';return true}
 }
 return false;
}
function simulateDogEnding(burglarReachesYard=true){if(dogStory.phase!=='safety'||dogChoiceLocked(dogStory))return false;dogStory.phase='ended';dogStory.result=dogStory.status==='fed'?(burglarReachesYard?'dog-protects':'dog-ready'):'window-death';updateDogHUD();invalidateSearchMarkers();return true}
function renderDogChoices(stage,s,preview,render,exit,close){
 const lock=dogChoiceLocked(s);close.disabled=lock;close.hidden=lock;close.style.display=lock?'none':'';
 const block=document.createElement('section');block.className='dog-choice';let title='',copy='',buttons=[];
 const add=(label,fn)=>buttons.push([label,fn]);
 const choose=(action)=>{if(!chooseDog(s,action))return;if(!preview){updateCandyCount();invalidateSearchMarkers()}render()};
 if(s.result){
  const result={
   'dog-death':['死亡结局','狗怪物袭击了你。','成就已解锁 · 名称待定'],
   'window-death':['死亡结局','夜晚，后院无人守护。逃犯砸开窗户进入了房间。','后院破窗 · 结局测试'],
   'dog-protects':['特殊剧情','逃犯来到后院，狗怪物吞食了逃犯。','条件演示 · 不代表无条件通关'],
   'dog-ready':['后院安全状态已完成','此次测试中逃犯没有到达后院。','最终结局仍需其余安全条件判定']
  }[s.result];
  title=result[0];copy=result[1];block.classList.add('dog-result');
  const badge=document.createElement('small');badge.textContent=result[2];block.append(badge);
  add(preview?'结束预览':'重新开始本局',()=>{s.result=null;s.status='unseen';if(!preview){resetSearchProgress();player={...MAP.spawn};resetOpenings()}exit()});
 }else if(s.status==='choice'){
  title='狗狗还在睡觉。';copy='要叫醒它吗？';
  add('叫醒狗狗',()=>choose('wake'));add('不叫醒',()=>choose('sleep'));
 }else if(s.status==='hungry'){
  title='它醒了。';copy='它盯着你手里的糖果。';
  add('喂它糖',()=>choose('feed'));add('不喂糖',()=>choose('refuse'));
 }else if(s.status==='deferred'||s.status==='refused-night'){
  title='让它继续睡吧。';add('返回',exit);
 }else if(s.status==='fed'){
  title='它安静下来了。';copy='可是它的眼睛……';add('返回',exit);
 }else return;
 const heading=document.createElement('h2');heading.textContent=title;block.append(heading);
 if(copy){const p=document.createElement('p');p.textContent=copy;block.append(p)}
 const actions=document.createElement('div');actions.className='dog-choice-actions';
 for(const [label,fn] of buttons){const b=document.createElement('button');b.textContent=label;b.onclick=fn;actions.append(b)}
 block.append(actions);stage.append(block);
}
