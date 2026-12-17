// Configurable search points and temporary per-play-session inventory.
const searchDefaults=[
 {id:'doghouse',name:'狗窝',object:0,x:108,y:185,size:8,range:36,part:'狗窝内部'},
 {id:'flowers',name:'花丛',object:21,x:190,y:470,size:8,range:36,part:'花丛间'},
 {id:'wardrobe',name:'衣柜',object:12,x:315,y:292,size:8,range:36,part:'柜门'},
 {id:'fridge',name:'冰箱',object:13,x:568,y:470,size:8,range:36,part:'冰箱门'},
 {id:'bookshelf',name:'书架',object:2,x:603,y:127,size:8,range:36,part:'书架隔层'}
];
const MAX_SEARCH_HOTSPOTS=8,searchAssetIds=[];
function searchAssetId(p,slot=null,state='closed'){return 'search_'+p.id+(slot===null?'_background':'_'+slot+'_'+state)}
function defaultHotspot(p){return {id:0,name:p.part,x:33,y:28,w:34,h:44,candy:1}}
function defaultSearch(p){return {...p,enabled:true,hotspots:[defaultHotspot(p)]}}
for(const p of searchDefaults){for(const id of [searchAssetId(p),...Array.from({length:MAX_SEARCH_HOTSPOTS},(_,j)=>['closed','open'].map(state=>searchAssetId(p,j,state))).flat()]){searchAssetIds.push(id);materialDefs[id]=[p.name+' · 搜索素材','#584736'];materials[id]=null}}
let searchPoints=searchDefaults.map(defaultSearch),searchProgress={},candyCount=0;
let searchRevision=0,searchMarkerKey='';
const searchMarkerCanvas=document.createElement('canvas');searchMarkerCanvas.width=1120;searchMarkerCanvas.height=720;const sg=searchMarkerCanvas.getContext('2d');
function searchNumber(v,f,min,max){return Number.isFinite(v)?Math.min(max,Math.max(min,v)):f}
function loadSearchPoints(raw){
 const prev=searchPoints;
 searchPoints=searchDefaults.map(d=>{const p=Array.isArray(raw)?raw.find(o=>o?.id===d.id):null;if(!p)return defaultSearch(d);const x=searchNumber(p.x,d.x,50,930),y=searchNumber(p.y,d.y,50,600);
 const used=new Set();let hotspots=(Array.isArray(p.hotspots)?p.hotspots:[defaultHotspot(d)]).slice(0,MAX_SEARCH_HOTSPOTS).filter(h=>Number.isInteger(h?.id)&&h.id>=0&&h.id<MAX_SEARCH_HOTSPOTS&&!used.has(h.id)&&used.add(h.id)).map(h=>{let x=searchNumber(h.x,33,0,98),y=searchNumber(h.y,28,0,98);return {id:h.id,name:String(h.name||'搜索区域').slice(0,48),x,y,w:searchNumber(h.w,34,2,100-x),h:searchNumber(h.h,44,2,100-y),candy:Math.round(searchNumber(h.candy,0,0,99))}});
 return {...d,x,y,size:searchNumber(p.size,d.size,2,30),range:searchNumber(p.range,d.range,12,120),enabled:p.enabled!==false,hotspots};});
 invalidateSearchMarkers();
}
function searchData(){return JSON.parse(JSON.stringify(searchPoints))}
function invalidateSearchMarkers(){searchMarkerKey='';searchRevision++;if(typeof forceGameDraw!=='undefined')forceGameDraw=true}
function searchState(p,h,store=searchProgress){const k=p.id+':'+h.id;return store[k]??={opened:false,collected:false}}
function searchDone(p){return p.hotspots.length>0&&p.hotspots.every(h=>{const s=searchProgress[p.id+':'+h.id];return !!s&&(h.candy>0?s.collected:s.opened)})}
function searchDistance(p){return Math.hypot(player.x-p.x,player.y-p.y)}
function nearestSearch(){return searchPoints.filter(p=>p.enabled&&!searchDone(p)&&searchDistance(p)<=p.range).sort((a,b)=>searchDistance(a)-searchDistance(b))[0]}
function updateSearchPrompt(){const prompt=document.getElementById('searchPrompt');if(!prompt)return;const p=nearestSearch();const text=p?'E · 搜索'+p.name:'';if(prompt.textContent!==text)prompt.textContent=text;}
function updateCandyCount(){let el=document.getElementById('candyCount');if(el)el.textContent='糖果 '+candyCount;}
function renderSearchMarkers(){const key=JSON.stringify([flat,whitebox,searchRevision,searchPoints.map(p=>[p.id,p.x,p.y,p.size,p.enabled,searchDone(p)])]);if(key===searchMarkerKey)return searchMarkerCanvas;searchMarkerKey=key;
 sg.clearRect(0,0,1120,720);if(whitebox)return searchMarkerCanvas;
 for(const p of searchPoints){if(!p.enabled||searchDone(p))continue;const [x,y]=project(p.x,p.y,1),radius=p.size*2.15;const g=sg.createRadialGradient(x,y,0,x,y,radius);g.addColorStop(0,'rgba(255,250,230,.80)');g.addColorStop(.22,'rgba(255,250,238,.46)');g.addColorStop(.55,'rgba(250,248,240,.19)');g.addColorStop(1,'rgba(255,255,255,0)');sg.fillStyle=g;sg.fillRect(x-radius,y-radius,radius*2,radius*2);sg.beginPath();sg.ellipse(x,y,p.size*.48,p.size*.40,0,0,Math.PI*2);sg.fillStyle='rgba(255,255,247,.72)';sg.fill();}
 return searchMarkerCanvas;
}
function resetSearchProgress(){searchProgress={};candyCount=0;updateCandyCount();invalidateSearchMarkers()}
function searchImage(id){return overrides[id]||null}
function searchFallback(p){let im=materials[furnitureIds[p.object]];return im instanceof HTMLCanvasElement?im.toDataURL():im?.src||''}
function openSearchDialog(p,preview=false){
 const dialog=$('searchDialog'),title=$('searchTitle'),stage=$('searchStage'),note=$('searchNote'),close=$('searchClose');
 if(dialog.open)return;const wasRunning=running;running=false;keys.clear();let states=preview?{}:searchProgress;title.textContent=(preview?'预览 · ':'')+'搜索'+p.name;
 function render(message='点击可搜索的物件。'){
   stage.replaceChildren();const bg=searchImage(searchAssetId(p));
   let image=document.createElement('img');image.className=bg?'search-background':'search-background search-placeholder';image.src=bg||searchFallback(p);image.alt=p.name+'局部场景';stage.append(image);
   if(!bg){let l=document.createElement('span');l.className='search-temp';l.textContent='临时示意 · 等待正式2D场景美术';stage.append(l)}
   for(const h of p.hotspots){const state=searchState(p,h,states),b=document.createElement('button');b.className='search-hotspot'+(!bg?' search-hotspot-demo':'');b.style.left=h.x+'%';b.style.top=h.y+'%';b.style.width=h.w+'%';b.style.height=h.h+'%';const art=searchImage(searchAssetId(p,h.id,state.opened?'open':'closed'));
     if(art){const img=document.createElement('img');img.src=art;img.alt='';b.append(img)}
     const lab=document.createElement('span');lab.className='search-hotspot-text';lab.textContent=state.collected?'已拾取':state.opened?(h.candy?'🍬 点击拾取 '+h.candy:'空的'):(!bg||!art?h.name:'');b.append(lab);
     b.setAttribute('aria-label',h.name+'，'+(state.collected?'已拾取':state.opened?(h.candy?'拾取糖果':'空的'):'查看'));b.disabled=state.collected||(state.opened&&h.candy===0);
     b.onclick=()=>{if(!state.opened){state.opened=true;render(h.candy?'找到了糖果！点击拾取。':'这里没有糖果。');if(!preview)invalidateSearchMarkers();}
       else if(h.candy>0&&!state.collected){state.collected=true;if(!preview){candyCount+=h.candy;updateCandyCount();invalidateSearchMarkers()}render('已拾取 '+h.candy+' 颗糖果。')}};
     stage.append(b);
   }
   note.textContent=message;
 }
 render();close.onclick=()=>dialog.close();
 dialog.onclose=()=>{running=wasRunning;keys.clear();forceGameDraw=true;updateSearchPrompt();if(!preview)$('hint').textContent='已返回房屋探索。'};
 dialog.showModal();close.focus();
}
