let selectedSearch=0,selectedHotspot=0;
function searchPanel(){
 const v=$('fileView');v.replaceChildren();$('fileTitle').textContent='Search / 糖果交互点编辑器';
 const p=searchPoints[selectedSearch];
 const el=(tag,t,parent=v)=>{let e=document.createElement(tag);if(t)e.textContent=t;parent.append(e);return e};
 el('p','选中交互点后，可点击地图重新定位。点位显示大小与 E 键触发范围分别调整。');
 const bar=el('div');bar.className='editor-toolbar';let sel=el('select','',bar);searchPoints.forEach((x,i)=>{let op=el('option',x.name,sel);op.value=i});sel.value=selectedSearch;sel.onchange=()=>{selectedSearch=+sel.value;selectedHotspot=0;searchPanel()};
 const preview=el('img');preview.id='scenePreview';const status=el('p','调整即时预览，保存后随场景导出。');status.id='searchStatus';
 function msg(t='已修改，尚未保存。'){status.textContent=t}
 function refresh(){invalidateSearchMarkers();draw();ctx.save();let a=project(p.x,p.y);ctx.strokeStyle='#f4ce77';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.beginPath();ctx.ellipse(a[0],a[1],p.range,p.range*(flat?.98:.88),0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.strokeStyle='#ffffff';ctx.beginPath();ctx.arc(...a,p.size+3,0,Math.PI*2);ctx.stroke();ctx.restore();preview.src=canvas.toDataURL()}
 function edit(fn){fn();refresh();msg()}
 function field(parent,label,val,min,max,step,fn){const l=el('label',label,parent),i=el('input','',l);i.type='number';i.min=min;i.max=max;i.step=step;i.value=+Number(val).toFixed(2);i.onchange=()=>{if(i.value===''||!Number.isFinite(+i.value))return;i.value=searchNumber(+i.value,val,min,max);fn(+i.value)};return i}
 const g=el('div');g.className='editor-fields';
 for(const [key,label,min,max] of [['x','X 坐标',50,930],['y','Y 坐标',50,600],['size','白色光点大小',2,30],['range','E 键触发范围',12,120]])field(g,label,p[key],min,max,1,n=>edit(()=>p[key]=n));
 const l=el('label','',g),c=el('input','',l);c.type='checkbox';c.checked=p.enabled;l.append(' 启用此交互点');c.onchange=()=>edit(()=>p.enabled=c.checked);
 preview.onclick=e=>{const r=preview.getBoundingClientRect(),scale=Math.min(r.width/canvas.width,r.height/canvas.height),x=(e.clientX-r.left-(r.width-canvas.width*scale)/2)/scale,y=(e.clientY-r.top-(r.height-canvas.height*scale)/2)/scale;p.x=searchNumber((x-75),p.x,50,930);p.y=searchNumber((y-65)/(flat?.98:.88),p.y,50,600);searchPanel();$('searchStatus').textContent='交互点已移动，请保存。'};
 el('h3','2D 弹窗背景');
 function assetInput(parent,id,label){let holder=el('div','',parent);let lab=el('label',label,holder),input=el('input','',lab);input.type='file';input.accept='image/png,image/jpeg,image/webp';let note=el('p',overrides[id]?'已导入 '+formatBytes(dataBytes(overrides[id])):'使用临时默认素材',holder);
 const kl=el('label','',holder),keep=el('input','',kl);keep.type='checkbox';kl.append(' 保留原图（不优化）');
 input.onchange=async()=>{let file=input.files[0];if(!file)return;if(file.size>20*1024*1024){msg('图片最大 20 MB');return}try{await applyMaterial(id,await optimizeImage(file,id,keep.checked));await saveAllConfig();searchPanel();$('searchStatus').textContent='已替换并保存。'}catch(e){msg(e.message)}};
 const rm=el('button','恢复此图片默认',holder);rm.onclick=async()=>{if(!overrides[id]||!confirm('移除此自定义图片？'))return;delete overrides[id];materials[id]=null;try{await saveAllConfig();searchPanel()}catch(e){msg(e.message)}};
 }
 assetInput(v,searchAssetId(p),'替换 2D 放大场景背景（推荐 16:10）');
 el('h3','弹窗内点击区域');
 const stage=el('div');stage.className='search-stage editor-search-stage';
 function renderZones(){stage.replaceChildren();const im=el('img','',stage);let src=searchImage(searchAssetId(p));im.className=src?'search-background':'search-background search-placeholder';im.src=src||searchFallback(p);p.hotspots.forEach((h,i)=>{let b=el('button',h.name,stage);b.className='search-hotspot editor-zone'+(i===selectedHotspot?' selected':'');Object.assign(b.style,{left:h.x+'%',top:h.y+'%',width:h.w+'%',height:h.h+'%'});b.onclick=e=>{e.stopPropagation();selectedHotspot=i;searchPanel()}})}
 const zbar=el('div');zbar.className='editor-toolbar';let zs=el('select','',zbar);p.hotspots.forEach((h,i)=>{let op=el('option',h.name,zs);op.value=i});selectedHotspot=Math.max(0,Math.min(selectedHotspot,p.hotspots.length-1));zs.value=selectedHotspot;zs.onchange=()=>{selectedHotspot=+zs.value;searchPanel()};let add=el('button','新增点击区',zbar);add.disabled=p.hotspots.length>=MAX_SEARCH_HOTSPOTS;add.onclick=()=>{let id=Array.from({length:MAX_SEARCH_HOTSPOTS},(_,i)=>i).find(i=>!p.hotspots.some(h=>h.id===i));if(id===undefined)return;p.hotspots.push({id,name:'新容器',x:10,y:10,w:25,h:25,candy:0});selectedHotspot=p.hotspots.length-1;searchPanel()};
 const h=p.hotspots[selectedHotspot];
 if(h){
  const hf=el('div');hf.className='editor-fields';const nl=el('label','名称',hf),ni=el('input','',nl);ni.value=h.name;ni.onchange=()=>{h.name=ni.value.slice(0,48)||'搜索区域';renderZones();msg()};
  for(const [key,label,min,max] of [['x','区域左 X %',0,100-h.w],['y','区域上 Y %',0,100-h.h],['w','区域宽度 %',2,100-h.x],['h','区域高度 %',2,100-h.y],['candy','藏匿糖果数量（0 为空）',0,99]])field(hf,label,h[key],min,max,1,n=>{h[key]=n;renderZones();msg()});
  stage.onclick=e=>{let r=stage.getBoundingClientRect();h.x=searchNumber((e.clientX-r.left)/r.width*100-h.w/2,h.x,0,100-h.w);h.y=searchNumber((e.clientY-r.top)/r.height*100-h.h/2,h.y,0,100-h.h);searchPanel();$('searchStatus').textContent='点击区域已移动，请保存。'};
  assetInput(v,searchAssetId(p,h.id,'closed'),'关闭状态图片（可选）');assetInput(v,searchAssetId(p,h.id,'open'),'打开状态图片（可选）');
  const del=el('button','删除选中点击区',v);del.onclick=()=>{if(!confirm('删除该点击区及其两张状态素材？'))return;for(let state of ['closed','open']){let id=searchAssetId(p,h.id,state);delete overrides[id];materials[id]=null}p.hotspots.splice(selectedHotspot,1);selectedHotspot=0;searchPanel()};
 }
 const actions=el('div');actions.className='editor-toolbar';function btn(label,fn){let b=el('button',label,actions);b.onclick=fn}
 btn('预览实际搜索弹窗',()=>openSearchDialog(p,true));
 btn('保存交互点与素材',async()=>{try{await saveAllConfig();msg('交互点及素材已保存。')}catch(e){msg(e.message)}});
 btn('重置本局糖果测试',()=>{resetSearchProgress();refresh();msg('糖果计数与拾取状态已清零。')});btn('导出完整工程',configPanel);btn('返回游戏',()=>setDev(false));
 refresh();renderZones();
}
