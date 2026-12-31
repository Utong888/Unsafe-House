// Configurable search points and temporary per-play-session inventory.
const searchDefaults=[
 {id:'doghouse',name:'狗窝',object:0,x:108,y:185,size:15,range:36,part:'狗窝内部'},
 {id:'flowers',name:'花丛',object:21,x:190,y:470,size:15,range:36,part:'花丛间'},
 {id:'wardrobe',name:'衣柜',object:12,x:315,y:292,size:15,range:36,part:'柜门'},
 {id:'fridge',name:'冰箱',object:13,x:568,y:470,size:15,range:36,part:'冰箱门'},
 {id:'bookshelf',name:'书架',object:2,x:603,y:127,size:15,range:36,part:'书架隔层'}
];
const MAX_SEARCH_HOTSPOTS=24,searchAssetIds=[];
function searchAssetId(p,slot=null,state='closed'){return 'search_'+p.id+(slot===null?'_background':'_'+slot+'_'+state)}
function defaultHotspot(p){return {id:0,name:p.part,x:33,y:28,w:34,h:44,candy:1,type:'search',layer:10,rotation:0,requiresOpen:[],blockedBy:[]}}
function wardrobeHotspots(){
 const h=(id,name,type,x,y,w,ht,layer,extra={})=>({id,name,type,x,y,w,h:ht,layer,rotation:0,candy:0,requiresOpen:[],blockedBy:[],...extra});
 return [
 h(0,'左柜门','toggle',18,0,32,100,80,{openX:0,openY:0,openW:18,openH:100}),
 h(1,'右柜门','toggle',50,0,32,100,80,{openX:82,openY:0,openW:18,openH:100}),
 h(2,'棕色外套','dragX',27,7,17,39,25,{minX:20,maxX:64,minY:7,maxY:7,requiresOpen:[0]}),
 h(3,'米色衬衫','dragX',43,7,16,39,26,{minX:20,maxX:64,minY:7,maxY:7,requiresOpen:[0,1]}),
 h(4,'绿色衬衫','dragX',58,7,17,39,27,{minX:20,maxX:64,minY:7,maxY:7,requiresOpen:[1]}),
 h(5,'格纹抱枕','drag',25,50,19,20,30,{minX:20,maxX:62,minY:46,maxY:55,requiresOpen:[0]}),
 h(6,'米色抱枕','drag',44,54,17,16,31,{minX:20,maxX:63,minY:46,maxY:58,requiresOpen:[0,1]}),
 h(7,'兔子玩偶','drag',64,48,12,22,32,{minX:20,maxX:67,minY:46,maxY:56,requiresOpen:[1]}),
 h(8,'左抽屉','toggle',19,75,30,24,40,{requiresOpen:[0]}),
 h(9,'右抽屉','toggle',51,75,30,24,40,{requiresOpen:[1]}),
 h(10,'玩偶后的糖果','pickup',67,62,5,6,20,{candy:1,requiresOpen:[1],blockedBy:[7,5,6]}),
 h(11,'抽屉里的糖果','pickup',29,83,6,7,50,{candy:1,requiresOpen:[0,8]})
 ];
}
// New close-up layouts only replace untouched legacy placeholders, never custom layouts.
function nearHotspot(id,name,type,x,y,w,h,layer,extra={}){
 return {id,name,type,x,y,w,h,layer,rotation:0,candy:0,requiresOpen:[],blockedBy:[],...extra};
}
function newSearchLayout(p){
 const h=nearHotspot;
 switch(p.id){
  case 'wardrobe':return wardrobeHotspots();
  case 'fridge':return [
   h(0,'冷冻层门','toggle',11,0,51,29,80,{openX:62,openY:0,openW:30,openH:29}),
   h(1,'冷藏层门','toggle',11,29,51,71,80,{openX:62,openY:29,openW:30,openH:71}),
   h(2,'保鲜盒','toggle',30,60,16,13,35,{openX:30,openY:57,openW:16,openH:16,requiresOpen:[1]}),
   h(3,'冷冻层糖果','pickup',45,21,5,4,25,{candy:1,requiresOpen:[0]}),
   h(4,'保鲜盒糖果','pickup',35,63,5,4,45,{candy:1,requiresOpen:[1,2]})
  ];
  case 'bookshelf':return [
   h(0,'上层竖放书组','dragX',8,5,36,40,35,{minX:8,maxX:57,minY:5,maxY:5}),
   h(1,'下层横放书摞','dragX',12,61,33,31,35,{minX:8,maxX:26,minY:61,maxY:61}),
   h(2,'下层竖放书组','dragX',60,52,29,40,35,{minX:60,maxX:67,minY:52,maxY:52}),
   h(3,'上层书后糖果','pickup',13,39,6,5,20,{candy:1,blockedBy:[0]}),
   h(4,'下层书后糖果','pickup',15,86,6,5,20,{candy:1,blockedBy:[1,2]})
  ];
  case 'flowers':return [
   h(0,'左侧花丛','push',0,5,54,95,40,{openX:0,openY:5,openW:37,openH:95}),
   h(1,'右侧花丛','push',46,5,54,95,41,{openX:63,openY:5,openW:37,openH:95}),
   h(2,'左侧糖果','pickup',38,77,6,5,25,{candy:1,requiresOpen:[0]}),
   h(3,'右侧糖果','pickup',56,77,6,5,25,{candy:1,requiresOpen:[1]})
  ];
  case 'doghouse':return [
   h(0,'喂食碗','dragX',32,72,26,20,40,{minX:0,maxX:74,openX:9}),
   h(1,'碗下的糖果','pickup',43,79,7,8,30,{candy:1,blockedBy:[0]}),
   h(2,'狗狗（睡眠 / 怪物 / 喂糖后）','dog',25,17,50,52,15,{openX:0,openY:0,openW:100,openH:100})
  ];
  default:return [defaultHotspot(p)];
 }
}
function defaultSearch(p){return {...p,layoutVersion:2,enabled:true,...(p.id==='doghouse'?{dogStoryVersion:1}:{}),zoom:2.2,zoomMs:600,fadeMs:300,hotspots:newSearchLayout(p)}}
for(const p of searchDefaults){for(const id of [searchAssetId(p),...Array.from({length:MAX_SEARCH_HOTSPOTS},(_,j)=>['closed','open'].map(state=>searchAssetId(p,j,state))).flat()]){searchAssetIds.push(id);materialDefs[id]=[p.name+' · 搜索素材','#584736'];materials[id]=null}}
let searchPoints=searchDefaults.map(defaultSearch),searchProgress={},candyCount=0;
let searchRevision=0,searchMarkerKey='';
const searchMarkerCanvas=document.createElement('canvas');searchMarkerCanvas.width=1120;searchMarkerCanvas.height=720;const sg=searchMarkerCanvas.getContext('2d');
function searchNumber(v,f,min,max){return Number.isFinite(v)?Math.min(max,Math.max(min,v)):f}
function loadSearchPoints(raw){
 searchPoints=searchDefaults.map(d=>{const p=Array.isArray(raw)?raw.find(o=>o?.id===d.id):null;if(!p)return defaultSearch(d);const x=searchNumber(p.x,d.x,50,930),y=searchNumber(p.y,d.y,50,600),old=p.layoutVersion!==2;
 const orig=p.hotspots,untouched=Array.isArray(orig)&&orig.length===1&&orig[0].id===0&&orig[0].name===d.part&&orig[0].x===33&&orig[0].y===28&&orig[0].w===34&&orig[0].h===44&&orig[0].candy===1;
 const dogMigration=d.id==='doghouse'&&p.dogStoryVersion!==1;
 const migrate=dogMigration||(untouched&&['fridge','bookshelf','flowers'].includes(d.id));
 const source=(d.id==='wardrobe'&&old&&(!orig||untouched))||migrate?newSearchLayout(d):Array.isArray(orig)?orig:defaultSearch(d).hotspots;
 const used=new Set();let hotspots=source.slice(0,MAX_SEARCH_HOTSPOTS).filter(h=>Number.isInteger(h?.id)&&h.id>=0&&h.id<MAX_SEARCH_HOTSPOTS&&!used.has(h.id)&&used.add(h.id)).map(h=>{
  const monster=h.type==='dog',bowl=d.id==='doghouse'&&h.id===0,dcandy=d.id==='doghouse'&&h.id===1;
  const x=searchNumber(h.x,33,0,98),y=searchNumber(h.y,28,0,98),w=searchNumber(h.w,Math.min(34,100-x),2,100-x),ht=searchNumber(h.h,Math.min(44,100-y),2,100-y),ox=searchNumber(h.openX,monster?0:x,monster?-150:0,monster?150:98),oy=searchNumber(h.openY,monster?0:y,monster?-150:0,monster?150:98);
  const num=(k,f,min,max)=>searchNumber(h[k],f,min,max),ref=k=>Array.isArray(h[k])?h[k].filter(v=>Number.isInteger(v)&&v>=0&&v<MAX_SEARCH_HOTSPOTS&&v!==h.id):[];
  return {id:h.id,name:String(h.name||'搜索区域').slice(0,48),x,y,w,h:ht,candy:Math.round(num('candy',0,0,99)),type:bowl?'dragX':['search','toggle','push','dragX','drag','pickup','dog'].includes(h.type)?h.type:'search',layer:num('layer',10,1,999),rotation:num('rotation',0,-180,180),openX:ox,openY:oy,openW:num('openW',monster?100:Math.min(w,100-ox),2,monster?300:100-ox),openH:num('openH',monster?100:Math.min(ht,100-oy),2,monster?300:100-oy),minX:bowl&&h.type==='push'?0:num('minX',0,0,100-w),maxX:bowl&&h.type==='push'?100-w:num('maxX',100-w,0,100-w),minY:num('minY',0,0,100-ht),maxY:num('maxY',100-ht,0,100-ht),requiresOpen:dcandy?[]:ref('requiresOpen'),blockedBy:dcandy?[0]:ref('blockedBy'),...(h.type==='dog'?{fedX:num('fedX',x,0,98),fedY:num('fedY',y,0,98),fedW:num('fedW',w,2,100-num('fedX',x,0,98)),fedH:num('fedH',ht,2,100-num('fedY',y,0,98))}:{})};
 });
 return {...d,layoutVersion:2,x,y,size:old?15:searchNumber(p.size,15,2,30),range:searchNumber(p.range,d.range,12,120),enabled:dogMigration?true:p.enabled!==false,...(d.id==='doghouse'?{dogStoryVersion:1}:{}),zoom:searchNumber(p.zoom,2.2,1,4),zoomMs:searchNumber(p.zoomMs,600,0,2000),fadeMs:searchNumber(p.fadeMs,300,0,1500),hotspots};});
 invalidateSearchMarkers();
}
function searchData(){return JSON.parse(JSON.stringify(searchPoints))}
function invalidateSearchMarkers(){searchMarkerKey='';searchRevision++;if(typeof forceGameDraw!=='undefined')forceGameDraw=true}
function searchState(p,h,store=searchProgress){const k=p.id+':'+h.id;return store[k]??={opened:false,collected:false}}
function searchDone(p){if(p.id==='doghouse')return dogSearchDone();const rewards=p.hotspots.filter(h=>h.candy>0&&(h.type==='pickup'||!h.type||h.type==='search'));const targets=rewards.length?rewards:p.hotspots.filter(h=>!h.type||h.type==='search');return targets.length>0&&targets.every(h=>{const s=searchProgress[p.id+':'+h.id];return !!s&&(h.candy>0?s.collected:s.opened)})}
function searchDistance(p){return Math.hypot(player.x-p.x,player.y-p.y)}
function searchPointsAvailable(){return mainStory.started&&mainStory.phase==='search'}
function nearestSearch(){if(!searchPointsAvailable())return null;return searchPoints.filter(p=>p.enabled&&!searchDone(p)&&searchDistance(p)<=p.range).sort((a,b)=>searchDistance(a)-searchDistance(b))[0]}
function updateSearchPrompt(){const prompt=document.getElementById('searchPrompt');if(!prompt)return;const p=nearestSearch();const text=mainStory.phase==='safety'?mainStoryPrompt():mainStoryPrompt()||(p?(p.id==='doghouse'&&dogStory.phase==='safety'?'E · 检查狗狗':'E · 搜索'+p.name):'');if(prompt.textContent!==text)prompt.textContent=text;}
function updateCandyCount(){let el=document.getElementById('candyCount');if(el)el.textContent='糖果 '+candyCount+(dogStory.token?' · 狗窝糖果 1':'');}
function renderSearchMarkers(){const key=JSON.stringify([flat,whitebox,searchRevision,dogStory.phase,searchPointsAvailable(),searchPoints.map(p=>[p.id,p.x,p.y,p.size,p.enabled,searchDone(p)])]);if(key===searchMarkerKey)return searchMarkerCanvas;searchMarkerKey=key;
 sg.clearRect(0,0,1120,720);if(whitebox||!searchPointsAvailable()||dogStory.phase==='safety')return searchMarkerCanvas;
 for(const p of searchPoints){if(!p.enabled||searchDone(p))continue;const [x,y]=project(p.x,p.y,1),radius=p.size*2.15;const g=sg.createRadialGradient(x,y,0,x,y,radius);g.addColorStop(0,'rgba(255,250,230,.80)');g.addColorStop(.22,'rgba(255,250,238,.46)');g.addColorStop(.55,'rgba(250,248,240,.19)');g.addColorStop(1,'rgba(255,255,255,0)');sg.fillStyle=g;sg.fillRect(x-radius,y-radius,radius*2,radius*2);sg.beginPath();sg.ellipse(x,y,p.size*.48,p.size*.40,0,0,Math.PI*2);sg.fillStyle='rgba(255,255,247,.72)';sg.fill();}
 return searchMarkerCanvas;
}
function resetSearchProgress(){searchProgress={};candyCount=0;resetDogStory();resetMainStory();updateCandyCount();invalidateSearchMarkers()}
function searchImage(id){return overrides[id]||null}
function searchFallback(p){if(p.id==='doghouse')return '';let im=materials[furnitureIds[p.object]];return im instanceof HTMLCanvasElement?im.toDataURL():im?.src||''}
let searchTransitionBusy=false;
const searchWait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function searchCamera(p,on){const [x,y]=project(p.x,p.y);const zoom=p.zoom??2.2;for(const c of [canvas,document.getElementById('gpuMap')].filter(Boolean)){c.style.transformOrigin='0 0';c.style.transition='transform '+(p.zoomMs??600)+'ms ease-in-out';c.style.transform=on?'translate('+((50-x/1120*100*zoom))+'%, '+((50-y/720*100*zoom))+'%) scale('+zoom+')':'';}}
function searchRect(h,s){return {x:s.x??(s.opened?h.openX??h.x:h.x),y:s.y??(s.opened?h.openY??h.y:h.y),w:s.opened?h.openW??h.w:h.w,h:s.opened?h.openH??h.h:h.h}}
function searchOverlap(a,b){return Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y))}
function searchPresent(p,h,states){return (h.requiresOpen||[]).every(id=>states[p.id+':'+id]?.opened)&&!(h.type==='pickup'&&searchState(p,h,states).collected)}
function searchVisible(p,h,states){if(!searchPresent(p,h,states))return false;const s=searchState(p,h,states);if(h.type==='pickup'){const r=searchRect(h,s);if(p.id==='doghouse'){const bowl=p.hotspots.find(z=>z.id===0);if(!bowl||Math.abs((searchState(p,bowl,states).x??bowl.x)-bowl.x)<3)return false;}for(const id of h.blockedBy||[]){const b=p.hotspots.find(z=>z.id===id);if(b&&((b.requiresOpen||[]).every(i=>states[p.id+':'+i]?.opened))&&searchOverlap(r,searchRect(b,searchState(p,b,states)))>r.w*r.h*.1)return false}}return true}
async function openSearchDialog(p,preview=false){
 if(!preview&&(!mainStory.started||mainStory.phase==='intro'))return;
 const dialog=$('searchDialog'),title=$('searchTitle'),stage=$('searchStage'),note=$('searchNote'),close=$('searchClose'),fade=$('searchFade');
 if(dialog.open||searchTransitionBusy)return;searchTransitionBusy=true;const wasRunning=running;running=false;keys.clear();const states=preview?{}:searchProgress;const isDog=p.id==='doghouse',story=preview?newDogStory():dogStory;
 title.textContent=preview?'预览':p.name;let closing=false,dogBusy=false,dogRaf=0,dogRemaining=0,dogLast=0;
 function stopDogTimer(){if(dogRaf)cancelAnimationFrame(dogRaf);dogRaf=0}
 function updateDogProgress(ratio){const bar=stage.querySelector('.dog-choice-progress');if(bar){bar.setAttribute('aria-valuenow',String(Math.round(ratio*100)));bar.querySelector('.dog-choice-fill').style.transform='scaleX('+ratio+')';bar.classList.toggle('urgent',ratio<.375)}dialog.style.setProperty('--dog-pressure',String(1-ratio))}
 function startDogTimer(){stopDogTimer();if(preview||!dialog.open||story.status!=='hungry')return;dogRemaining=dogEffects().seconds*1000;dogLast=performance.now();updateDogProgress(1);
  const tick=now=>{if(!dialog.open||story.status!=='hungry'||dogBusy){stopDogTimer();return}const delta=now-dogLast;dogLast=now;if(!document.hidden&&!$('gameCover')?.open)dogRemaining=Math.max(0,dogRemaining-delta);updateDogProgress(Math.max(0,dogRemaining/(dogEffects().seconds*1000)));if(dogRemaining<=0){dogRaf=0;runDogChoice('refuse');return}dogRaf=requestAnimationFrame(tick)};dogRaf=requestAnimationFrame(tick)
 }
 async function runDogChoice(action){if(dogBusy||closing||!dialog.open)return;const from=story.status;const valid=(from==='choice'&&['wake','sleep'].includes(action))||(from==='hungry'&&((action==='feed'&&story.token)||action==='refuse'));if(!valid)return;dogBusy=true;stopDogTimer();
  const transition=action==='wake'||from==='hungry',ms=dogEffects().fadeMs;if(transition){stage.inert=true;dialog.style.setProperty('--search-fade',ms+'ms');dialog.classList.add('search-black');await searchWait(ms)}
  if(!dialog.open){dogBusy=false;stage.inert=false;return}if(chooseDog(story,action)){if(!preview){if(action==='feed'&&story.phase==='search'&&story.status==='fed')unlockAchievement('tamer');if(action==='refuse'&&story.status==='dead')unlockAchievement('dogFood');updateCandyCount();invalidateSearchMarkers()}render()}
  if(transition){await searchWait(20);dialog.classList.remove('search-black');await searchWait(ms);dialog.style.setProperty('--search-fade',f+'ms')}
  stage.inert=false;dogBusy=false;if(story.status==='hungry')startDogTimer()
 }
 if(isDog&&story.phase==='safety'&&story.status==='deferred')story.status='choice';
 function reward(h,s){if(s.collected)return;s.collected=true;
 if(isDog){story.token=true;story.collected=true;story.status='choice';if(!preview){updateCandyCount();invalidateSearchMarkers()}render('找到了碗下的糖果。');return}
 if(!preview){candyCount+=h.candy;updateCandyCount();invalidateSearchMarkers()}render('已拾取 '+h.candy+' 颗糖果。')}
 // Keep each candy on its physical layer behind its blockers. Moving a blocker reveals
 // the candy immediately, without destroying the captured pointer or redrawing the scene.
 function refreshPickupAccess(){
   for(const h of p.hotspots){if(h.type!=='pickup')continue;const b=stage.querySelector('[data-hotspot="'+h.id+'"]');if(!b)continue;
     const available=searchVisible(p,h,states);b.style.pointerEvents=available?'':'none';b.tabIndex=available?0:-1;b.setAttribute('aria-disabled',String(!available));if(isDog)b.style.visibility=available?'visible':'hidden';
   }
 }
 function render(message=''){
   stage.replaceChildren();stage.classList.toggle('dog-whitebox',isDog&&!searchImage(searchAssetId(p)));const bg=searchImage(searchAssetId(p)),demo=!bg;
   stage.classList.toggle('wardrobe-whitebox',demo&&p.id==='wardrobe');
   if(bg||(!isDog&&p.id!=='wardrobe')){let image=document.createElement('img');image.className=bg?'search-background':'search-background search-placeholder';image.src=bg||searchFallback(p);image.alt=p.name;stage.append(image);}
   if(demo){let l=document.createElement('span');l.className='search-temp';l.textContent='交互白模 · 待正式美术';stage.append(l)}
   for(const h of p.hotspots){if(!searchPresent(p,h,states))continue;
     if(isDog&&h.type==='dog'){const d=document.createElement('div');d.className='dog-figure';const state=story.status==='fed'?'fed':(['hungry','dead'].includes(story.status)?'monster':'sleep');const img=searchImage(searchAssetId(p,state==='fed'?3:h.id,state==='monster'?'open':'closed'));
       const dr=state==='monster'?{x:h.openX??h.x,y:h.openY??h.y,w:h.openW??h.w,h:h.openH??h.h}:state==='fed'?{x:h.fedX??h.x,y:h.fedY??h.y,w:h.fedW??h.w,h:h.fedH??h.h}:h;d.style.cssText='left:'+dr.x+'%;top:'+dr.y+'%;width:'+dr.w+'%;height:'+dr.h+'%;z-index:'+(state==='monster'?1000:h.layer)+';transform:rotate('+(h.rotation??0)+'deg)';
       d.dataset.dogState=state;if(img){const im=document.createElement('img');im.src=img;im.alt=state==='sleep'?'熟睡的狗':state==='monster'?'异常的狗':'红眼的狗';d.append(im)}else{d.classList.add('dog-placeholder');d.textContent=state==='sleep'?'狗狗 · 熟睡':state==='monster'?'狗狗 · 怪物形态':'狗狗 · 恢复外形 / 红眼'}stage.append(d);continue}
     const state=searchState(p,h,states),type=h.type||'search',r=searchRect(h,state),b=document.createElement('button');
     b.className='search-hotspot'+(demo?' search-hotspot-demo':'')+' item-'+type+(state.opened?' is-open':'');
     b.dataset.hotspot=h.id;b.style.cssText='left:'+r.x+'%;top:'+r.y+'%;width:'+r.w+'%;height:'+r.h+'%;z-index:'+(h.layer??10)+';transform:rotate('+(h.rotation??0)+'deg)';
     if(type==='pickup'){const blockers=(h.blockedBy||[]).map(id=>p.hotspots.find(z=>z.id===id)).filter(Boolean);if(blockers.length)b.style.zIndex=Math.min(h.layer??10,...blockers.map(z=>(z.layer??10)-1))}
     const art=(isDog&&h.id===0?(searchImage(searchAssetId(p,0,'closed'))||searchImage(searchAssetId(p,0,'open'))):null)||searchImage(searchAssetId(p,h.id,state.opened?'open':'closed'))||(isDog&&type==='pickup'?searchImage('search_wardrobe_10_closed'):null)||((type==='drag'||type==='dragX'||type==='pickup'||type==='push')?searchImage(searchAssetId(p,h.id,'closed')):null);
     if(art){const img=document.createElement('img');img.src=art;img.alt='';img.draggable=false;b.append(img);b.classList.add('has-art')}
     const lab=document.createElement('span');lab.className='search-hotspot-text';lab.textContent=type==='pickup'?(art?'':'🍬'):type==='search'?(state.collected?'已拾取':state.opened?(h.candy?'🍬 拾取 '+h.candy:'空的'):(!art&&demo?h.name:'')):(!art&&(demo||isDog)?h.name+(state.opened?'（开）':''):'');b.append(lab);b.setAttribute('aria-label',h.name);
     // Open one-way foreground sprites are purely visual: their transparent rectangular
     // hitbox must never intercept clicks intended for the revealed candy.
     if(type==='push'&&state.opened){b.style.pointerEvents='none';b.tabIndex=-1;b.setAttribute('aria-disabled','true')}
     if(type==='drag'||type==='dragX'){
       b.style.touchAction='none';let drag=null;
       b.onpointerdown=e=>{if(e.button!==0)return;const sr=stage.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:r.x,sy:r.y,w:sr.width,h:sr.height};b.setPointerCapture(e.pointerId);b.classList.add('dragging');e.preventDefault()};
       b.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const minX=Math.min(h.minX??0,h.maxX??100-h.w),maxX=Math.max(h.minX??0,h.maxX??100-h.w),minY=Math.min(h.minY??0,h.maxY??100-h.h),maxY=Math.max(h.minY??0,h.maxY??100-h.h);state.x=searchNumber(drag.sx+(e.clientX-drag.x)*100/drag.w,drag.sx,Math.max(0,minX),Math.min(100-h.w,maxX));state.y=type==='dragX'?drag.sy:searchNumber(drag.sy+(e.clientY-drag.y)*100/drag.h,drag.sy,Math.max(0,minY),Math.min(100-h.h,maxY));b.style.left=state.x+'%';b.style.top=state.y+'%';refreshPickupAccess()};
       const end=e=>{if(!drag||drag.id!==e.pointerId)return;const tap=e.type==='pointerup'&&Math.abs(e.clientX-drag.x)<4&&Math.abs(e.clientY-drag.y)<4;drag=null;if(isDog&&h.id===0&&tap&&Math.abs((state.x??h.x)-h.x)<3){let candy=p.hotspots.find(z=>z.id===1),left=Math.max(0,h.minX??0),right=Math.min(100-h.w,h.maxX??100-h.w);state.x=candy&&left+h.w<=candy.x?left:right;state.y=h.y}render()};b.onpointerup=end;b.onpointercancel=end;b.onlostpointercapture=end;
     }else if(type==='toggle'||type==='push'){b.onclick=()=>{if(type==='push'&&state.opened)return;state.opened=!state.opened;render()}}
     else if(type==='pickup'){b.onclick=()=>{if(searchVisible(p,h,states))reward(h,state)}}
     else{b.disabled=state.collected||(state.opened&&h.candy===0);b.onclick=()=>{if(!state.opened){state.opened=true;render(h.candy?'找到了糖果！':'');if(!preview)invalidateSearchMarkers()}else if(h.candy>0)reward(h,state)}}
     stage.append(b);
   }
   refreshPickupAccess();note.textContent=message;$('searchCandy').textContent='糖果 '+candyCount+(isDog&&story.token?' · 狗窝糖果 1':'');
   close.disabled=false;close.hidden=false;close.style.display='';
   if(isDog){const e=dogEffects();dialog.style.setProperty('--dog-danger-color',e.dangerColor);dialog.style.setProperty('--dog-danger-opacity',String(e.dangerOpacity/100));dialog.classList.toggle('dog-danger',story.status==='hungry');if(story.status!=='hungry')dialog.style.removeProperty('--dog-pressure');if(dogChoiceLocked(story))for(const b of stage.querySelectorAll('[data-hotspot]')){b.style.pointerEvents='none';b.tabIndex=-1;b.disabled=true}renderDogChoices(stage,story,preview,render,exit,close,runDogChoice);}
 }
 const f=p.fadeMs??300,z=p.zoomMs??600;
 async function exit(endResult=false){const ending=endResult===true;if(closing||dogBusy||!dialog.open||(!ending&&isDog&&dogChoiceLocked(story)))return false;closing=true;stopDogTimer();dialog.classList.remove('dog-danger');dialog.classList.add('search-black');await searchWait(f);if(!preview){fade.style.transition='none';fade.classList.add('black');}dialog.close();if(!preview){searchCamera(p,false);await searchWait(30);fade.style.transition='opacity '+f+'ms';fade.classList.remove('black');await searchWait(Math.max(f,z));}dialog.classList.remove('search-black');running=wasRunning;keys.clear();forceGameDraw=true;updateSearchPrompt();searchTransitionBusy=false;if(!preview){$('hint').textContent=mainStory.phase==='safety'?safetyHint():'已返回房屋探索。';window.updateModuleTestStatus?.();if(!ending)onStorySearchReturn(p)}if(ending)running=false;return true}
 close.onclick=exit;dialog.oncancel=e=>{e.preventDefault();exit()};dialog.onclose=()=>{stopDogTimer();stage.inert=false;dialog.classList.remove('dog-danger');if(!closing){searchCamera(p,false);fade.classList.remove('black');running=wasRunning;keys.clear();searchTransitionBusy=false}};
 if(!preview){searchCamera(p,true);await searchWait(z);fade.style.transition='opacity '+f+'ms';fade.classList.add('black');await searchWait(f)}
 render();dialog.classList.add('search-black');dialog.style.setProperty('--search-fade',f+'ms');dialog.showModal();close.focus();await searchWait(30);dialog.classList.remove('search-black');fade.classList.remove('black');if(isDog&&story.status==='hungry'){await searchWait(f);startDogTimer()}
}
