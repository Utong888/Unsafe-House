const canvas=document.querySelector('#map'),keys=new Set();let ctx=canvas.getContext('2d');let player={...MAP.spawn},running=true,flat=false,debug=false;const R=10;
const $=id=>document.getElementById(id); const project=(x,y,z=0)=>[75+x,65+y*(flat?0.98:0.88)-(flat?0:z)];
function poly(points,color,stroke){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
function rect(x,y,w,h,c){poly([project(x,y),project(x+w,y),project(x+w,y+h),project(x,y+h)],c)}
function line(x,y,a,b,c,width=2,z=0){ctx.beginPath();ctx.moveTo(...project(x,y,z));ctx.lineTo(...project(a,b,z));ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke()}
function txt(t,x,y,c='#253033',size=13,z=0){let p=project(x,y,z);ctx.fillStyle=c;ctx.font=`${size}px system-ui`;ctx.textAlign='center';ctx.fillText(t,p[0],p[1])}
function box(x,y,w,h,z,c='#e3e3df'){if(flat)z=0;poly([project(x,y+h),project(x+w,y+h),project(x+w,y+h,z),project(x,y+h,z)],'#8c9699','#657074');poly([project(x+w,y),project(x+w,y+h),project(x+w,y+h,z),project(x+w,y,z)],'#aab2b4','#657074');poly([project(x,y,z),project(x+w,y,z),project(x+w,y+h,z),project(x,y+h,z)],c,'#7f898c')}
function segmentRect(s,t=7){let [x,y,a,b]=s;return [Math.min(x,a)-t/2,Math.min(y,b)-t/2,Math.abs(a-x)+t,Math.abs(b-y)+t]}
let obstacles=[...MAP.walls.map(s=>segmentRect(s,9)),...MAP.fences.map(s=>segmentRect(s,7)),...openingObstacles(),...MAP.objects.flatMap((o,i)=>objectCollider(i)?[objectCollider(i)]:[])];
function refreshObstacles(){obstacles=[...MAP.walls.map(s=>segmentRect(s,9)),...MAP.fences.map(s=>segmentRect(s,7)),...openingObstacles(),...MAP.objects.flatMap((o,i)=>objectCollider(i)?[objectCollider(i)]:[])]}
function walkable(x,y){return MAP.rooms.some(r=>x>=r[1]+R&&x<=r[1]+r[3]-R&&y>=r[2]+R&&y<=r[2]+r[4]-R)||MAP.rooms.some(r=>x>=r[1]&&x<=r[1]+r[3]&&y>=r[2]&&y<=r[2]+r[4])}
function blocked(x,y){if(x<50||x>930||y<50||y>600||!walkable(x,y))return true;return obstacles.some(([a,b,w,h])=>{let dx=x-Math.max(a,Math.min(x,a+w)),dy=y-Math.max(b,Math.min(y,b+h));return dx*dx+dy*dy<R*R})}
function rebuildGround(){ctx.clearRect(0,0,1120,720);ctx.fillStyle='#262e30';ctx.fillRect(0,0,1120,720);if(whitebox){for(const [n,x,y,w,h,c] of MAP.rooms)rect(x,y,w,h,c);for(let x=40;x<=940;x+=20)line(x,40,x,610,'#ffffff0e',1);for(let y=40;y<=610;y+=20)line(40,y,940,y,'#ffffff0e',1);
// 室内地面覆盖细网格，让白模房间边界更清晰。
for(const [n,x,y,w,h,c] of MAP.rooms.slice(2,7)){rect(x,y,w,h,c);for(let i=x;i<x+w;i+=20)line(i,y,i,y+h,'#59676a22',1);for(let j=y;j<y+h;j+=20)line(x,j,x+w,j,'#59676a22',1)}
}else{MAP.rooms.forEach(([n,x,y,w,h,c],i)=>floorMaterial(roomMaterials[i],x,y,w,h));}
groundCtx.clearRect(0,0,canvas.width,canvas.height);groundCtx.drawImage(canvas,0,0);}
// Cache static terrain, fences, and openings. Rebuild only after visual settings or images change.
const groundCache=document.createElement('canvas');groundCache.width=canvas.width;groundCache.height=canvas.height;
const groundCtx=groundCache.getContext('2d');let groundKey='',groundImages=[];
// Static depth layers: rasterize scenery only when settings, assets or depth band change.
function layerCanvas(){let c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;return c}
const backLayer=layerCanvas(),frontLayer=layerCanvas(),labelLayer=layerCanvas();
let staticKey='',staticImages=[],staticEntries=[],depthBand=-1,groundDirty=true,lastFrameKey='',forceGameDraw=true;
let perfFrames=0,perfDraws=0,perfSum=0,perfStart=performance.now(),perfRebuilds=0;
function withLayer(c,fn){const original=ctx;ctx=c.getContext('2d');try{ctx.clearRect(0,0,c.width,c.height);fn()}finally{ctx=original}}
function fencePieces(s){const [x,y,a,b]=s,L=Math.hypot(a-x,b-y),n=Math.max(1,Math.ceil(L/45));return Array.from({length:n},(_,i)=>[x+(a-x)*i/n,y+(b-y)*i/n,x+(a-x)*(i+1)/n,y+(b-y)*(i+1)/n])}
function drawFence(s){const [x,y,a,b]=s,vertical=x===a,H=flat?0:20,id=vertical?'fence_vertical':'fence_horizontal';if(whitebox||flat){line(...s,'#a29279',6);return}const p=project(x,y),q=project(a,b);if(overrides[id]&&materials[id]){const l=Math.min(p[0],q[0]),t=Math.min(p[1],q[1]),w=vertical?18:Math.abs(q[0]-p[0])+2,h=vertical?Math.abs(q[1]-p[1])+H:H+8;ctx.drawImage(materials[id],l-(vertical?9:1),t-H,w,h);return}
 const z=H;poly([project(x,y),project(a,b),project(a,b,z),project(x,y,z)],'#70523a','#493623');line(x,y,a,b,'#a18a64',5,z-1);line(x,y,a,b,'#463527',3,5);const n=Math.max(1,Math.round(Math.hypot(a-x,b-y)/12));for(let i=0;i<=n;i++){const t=i/n,px=x+(a-x)*t,py=y+(b-y)*t,P=project(px,py),Q=project(px,py,z+3);ctx.strokeStyle='#98744d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(...P);ctx.lineTo(...Q);ctx.stroke();ctx.fillStyle='#b09570';ctx.fillRect(Q[0]-2,Q[1]-1,4,3)}}
function rebuildStatic(){staticEntries=MAP.walls.map(s=>({y:Math.max(s[1],s[3])+4.5,draw:()=>drawWall(s)}));for(const s of MAP.fences)staticEntries.push({y:Math.max(s[1],s[3]),draw:()=>fencePieces(s).forEach(drawFence)});for(const o of openings)staticEntries.push({y:Math.max(o.segment[1],o.segment[3])+5,draw:()=>drawOpening(o)});for(const [i,o] of MAP.objects.entries()){if(!objectSettings[i]?.hidden)staticEntries.push({y:o[2]+o[4]+(objectSettings[i]?.layer||0),draw:()=>drawFurniture(i)})}staticEntries.sort((a,b)=>a.y-b.y);depthBand=-1;
withLayer(labelLayer,()=>{for(const [n,x,y,w,h] of MAP.rooms){let p=n==='后院'?[245,485]:n.includes('前院')?[855,360]:n==='客厅'?[515,350]:n==='卧室'?[265,366]:n==='浴室'?[270,205]:n==='厨房'?[570,530]:n==='前廊'?[724,245]:[855,245];txt(n,...p,whitebox?'#354447':'#e9d8bb',15)}

ctx.textAlign='left';ctx.fillStyle='#c6d1d2';ctx.font='12px system-ui';ctx.fillText(whitebox?'白模 / 可交互门窗':'',24,28);});}
function drawPlayer(p=player){let [x,y]=project(p.x,p.y);ctx.fillStyle='#26323855';ctx.beginPath();ctx.ellipse(x,y,12,6,0,0,7);ctx.fill();ctx.fillStyle='#558ca7';ctx.strokeStyle='#173d54';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y-(flat?0:12),10,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#e8e6d9';ctx.beginPath();ctx.arc(x,y-(flat?0:24),7,0,7);ctx.fill();txt('玩家',p.x,p.y+19,'#153b4e',11)}
function drawVisitor(a=visibleVisitor()){
 if(!a)return;const [x,y]=project(a.x,a.y),b=visitorBounce(a),color=mainStoryConfig.visitors[a.round].overheadColor;
 ctx.fillStyle='#26323855';ctx.beginPath();ctx.ellipse(x,y,10,5,0,0,7);ctx.fill();
 ctx.fillStyle=color;ctx.strokeStyle='#392c24';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y-(flat?0:11)-b,9,0,7);ctx.fill();ctx.stroke();
 ctx.fillStyle='#e8d9c4';ctx.beginPath();ctx.arc(x,y-(flat?0:22)-b,6.5,0,7);ctx.fill();
}
function draw(force=true){const start=performance.now();const ids=materialKeys;const key=JSON.stringify([flat,whitebox,ids.map(id=>materialConfig(id))]);const images=ids.map(id=>materials[id]);
if(key!==groundKey||images.some((im,i)=>im!==groundImages[i])){rebuildGround();groundKey=key;groundImages=images;groundDirty=true;}
const sk=JSON.stringify([flat,whitebox,MAP.walls,openings.map(o=>[o.open,o.config]),MAP.objects,objectSettings]);const si=["fence_horizontal","fence_vertical",...furnitureIds,...openings.flatMap(o=>[openingAssetId(o,"closed"),openingAssetId(o,"open")])].map(id=>materials[id]);
if(sk!==staticKey||si.length!==staticImages.length||si.some((im,i)=>im!==staticImages[i])){staticKey=sk;staticImages=si;rebuildStatic();groundDirty=true;}
let band=0;while(band<staticEntries.length&&staticEntries[band].y<=player.y+R)band++;
if(band!==depthBand||groundDirty){withLayer(backLayer,()=>{ctx.drawImage(groundCache,0,0);for(let i=0;i<band;i++)staticEntries[i].draw()});withLayer(frontLayer,()=>{for(let i=band;i<staticEntries.length;i++)staticEntries[i].draw()});depthBand=band;groundDirty=false;force=true;perfRebuilds++;}
const frameKey=JSON.stringify([player.x,player.y,debug,flat,whitebox,lightingPreview,lightRevision,searchRevision,visitorFrameKey()]);if(!force&&!forceGameDraw&&frameKey===lastFrameKey)return;
lastFrameKey=frameKey;forceGameDraw=false;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(backLayer,0,0);drawPlayer();ctx.drawImage(frontLayer,0,0);drawVisitor();ctx.drawImage(buildLightTexture(),0,0);ctx.drawImage(renderSearchMarkers(),0,0);ctx.drawImage(labelLayer,0,0);
if(debug){for(const [x,y,w,h] of obstacles)rect(x,y,w,h,'#e85d5260');let p=project(player.x,player.y);ctx.strokeStyle='#39d2ed';ctx.beginPath();ctx.ellipse(...p,R,R*(flat?.98:.88),0,0,7);ctx.stroke()}

const positionLabel=`坐标 ${Math.round(player.x)}, ${Math.round(player.y)}`;if($('pos').textContent!==positionLabel)$('pos').textContent=positionLabel;perfDraws++;perfSum+=performance.now()-start;}
function updatePerf(now){perfFrames++;if(now-perfStart<1000)return;const el=$('perf');if(el)el.textContent=`${window.gpuActive?"PixiJS / WebGL":"Canvas 2D"} · FPS ${Math.round(perfFrames*1000/(now-perfStart))} · 绘制 ${perfDraws? (perfSum/perfDraws).toFixed(1):'0.0'} ms · 图层重建 ${perfRebuilds}`;perfStart=now;perfFrames=perfDraws=perfSum=perfRebuilds=0;}
// Preserve 145 world units/second even when rendering briefly slows down.
const MOVE_SPEED=145,MAX_STEP=1/120;let last=performance.now();
function tick(now){let dt=Math.min(Math.max((now-last)/1000,0),.25);last=now;if(running){let x=Number(keys.has('d')||keys.has('ArrowRight'))-Number(keys.has('a')||keys.has('ArrowLeft')),y=Number(keys.has('s')||keys.has('ArrowDown'))-Number(keys.has('w')||keys.has('ArrowUp'));if(x||y){let norm=Math.hypot(x,y);let steps=Math.max(1,Math.ceil(dt/MAX_STEP));let dx=x/norm*MOVE_SPEED*dt/steps,dy=y/norm*MOVE_SPEED*dt/steps;for(let i=0;i<steps;i++){if(dx&&!blocked(player.x+dx,player.y))player.x+=dx;if(dy&&!blocked(player.x,player.y+dy))player.y+=dy;}}if(!window.renderGPUFrame?.())draw(false);updateSearchPrompt();updatePerf(now)}updateMainStoryFrame(now);requestAnimationFrame(tick)}
document.addEventListener('visibilitychange',()=>{keys.clear();last=performance.now()});
function inspect(){if(!running||!mainStory.started)return;if(storyInteract())return;const target=openings.filter(o=>openingDistance(o)<=o.config.range).sort((a,b)=>openingDistance(a)-openingDistance(b))[0];const search=nearestSearch();if(search&&(!target||searchDistance(search)<openingDistance(target))){openSearchDialog(search);return}if(target){changeOpening(target);return}let entries=[...MAP.objects.filter((o,i)=>!objectSettings[i]?.hidden).map(o=>[o[0],o[1],o[2],o[3],o[4]]),...MAP.doors.map(d=>[d[0],...segmentRect(d.slice(1),4)]),...MAP.windows.map(d=>[d[0],...segmentRect(d.slice(1),4)])];let near=entries.map(([n,x,y,w,h])=>[n,Math.hypot(player.x-Math.max(x,Math.min(player.x,x+w)),player.y-Math.max(y,Math.min(player.y,y+h)))]).sort((a,b)=>a[1]-b[1])[0];$('hint').textContent=near[1]<45?`交互测试：${near[0]}（正式逻辑待开发）`:'附近没有可检查物件。'}
window.addEventListener('keydown',e=>{if(!running)return;let k=e.key.length===1?e.key.toLowerCase():e.key;if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','e'].includes(k)){e.preventDefault();keys.add(k);if(k==='e'&&!e.repeat)inspect()}});window.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));window.addEventListener('blur',()=>keys.clear());document.querySelectorAll('[data-move]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.move)};b.onpointerup=b.onpointercancel=()=>keys.delete(b.dataset.move)});$('interact').onclick=inspect;$('reset').onclick=()=>{player={...MAP.spawn};resetOpenings(mainStory.phase==='safety');$('hint').textContent='已重置玩家位置及门窗状态。'};$('collision').onchange=e=>debug=e.target.checked;$('flat').onchange=e=>flat=e.target.checked;requestAnimationFrame(tick);

$('whitebox').onchange=e=>whitebox=e.target.checked;

$('lightingToggle').onchange=e=>{lightingPreview=e.target.checked;invalidateLight();};
