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
function renderDogChoices(stage,s,preview,render,exit,close,runChoice){
 const lock=dogChoiceLocked(s);close.disabled=lock;close.hidden=lock;close.style.display=lock?'none':'';
 const choose=runChoice||((action)=>{if(!chooseDog(s,action))return;if(!preview){updateCandyCount();invalidateSearchMarkers()}render()});
 if(s.phase==='safety'&&s.status==='fed'&&!s.result)return;
 if(s.result){
  const failed=['dog-death','window-death'].includes(s.result);
  if(failed&&!preview){mainStory.phase='ended';mainStory.ending=s.result;updateMainStoryHUD()}
  renderStoryDialogue(stage,s.result,{load:()=>openEndingSaves(()=>exit(true)),restart:async()=>{if(await exit(true)===false)return;if(!preview){const mode=typeof testMode!=='undefined'?testMode:'game';resetSearchProgress();player={...MAP.spawn};resetOpenings();beginMainStory(mode);running=true}}},{result:true,preview});return;
 }
 const nodes={choice:'dog.wake',hungry:'dog.hungry',deferred:'dog.defer','refused-night':'dog.refused-night',fed:'dog.fed'};
 if(!nodes[s.status])return;
 renderStoryDialogue(stage,nodes[s.status],{wake:()=>choose('wake'),sleep:()=>choose('sleep'),feed:()=>choose('feed'),refuse:()=>choose('refuse'),back:exit});
}
