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
 function field(parent,label,val,min,max,step,fn){const l=el('label',label,parent),i=el('input','',l);i.type='number';i.min=min;i.max=max;i.step=step;i.value=+Number(val).toFixed(2);i.onchange=()=>{if(i.value===''||!Number.isFinite(+i.value))return;i.value=searchNumber(+i.value,val,Number(i.min),Number(i.max));fn(+i.value)};return i}
 const g=el('div');g.className='editor-fields';
 for(const [key,label,min,max] of [['x','X 坐标',50,930],['y','Y 坐标',50,600],['size','白色光点大小',2,30],['range','E 键触发范围',12,120]])field(g,label,p[key],min,max,1,n=>edit(()=>p[key]=n));
 const l=el('label','',g),c=el('input','',l);c.type='checkbox';c.checked=p.enabled;l.append(' 启用此交互点');c.onchange=()=>edit(()=>p.enabled=c.checked);
 preview.onclick=e=>{const r=preview.getBoundingClientRect(),scale=Math.min(r.width/canvas.width,r.height/canvas.height),x=(e.clientX-r.left-(r.width-canvas.width*scale)/2)/scale,y=(e.clientY-r.top-(r.height-canvas.height*scale)/2)/scale;p.x=searchNumber((x-75),p.x,50,930);p.y=searchNumber((y-65)/(flat?.98:.88),p.y,50,600);searchPanel();$('searchStatus').textContent='交互点已移动，请保存。'};
 el('h3','镜头转场');const cameraFields=el('div');cameraFields.className='editor-fields';for(const [key,label,min,max,step] of [['zoom','镜头拉近倍率',1,4,.1],['zoomMs','拉近时长 ms',0,2000,50],['fadeMs','黑屏渐变时长 ms',0,1500,50]])field(cameraFields,label,p[key]??(key==='zoom'?2.2:key==='zoomMs'?600:300),min,max,step,n=>edit(()=>p[key]=n));el('h3','全屏 2D 场景背景');
 function assetInput(parent,id,label){let holder=el('div','',parent);let lab=el('label',label,holder),input=el('input','',lab);input.type='file';input.accept='image/png,image/jpeg,image/webp';let note=el('p',overrides[id]?'已导入 '+formatBytes(dataBytes(overrides[id])):'使用临时默认素材',holder);
 const kl=el('label','',holder),keep=el('input','',kl);keep.type='checkbox';kl.append(' 保留原图（不优化）');
 input.onchange=async()=>{let file=input.files[0];if(!file)return;if(file.size>20*1024*1024){msg('图片最大 20 MB');return}try{await applyMaterial(id,await optimizeImage(file,id,keep.checked));await saveAllConfig();searchPanel();$('searchStatus').textContent='已替换并保存。'}catch(e){msg(e.message)}};
 const rm=el('button','恢复此图片默认',holder);rm.onclick=async()=>{if(!overrides[id]||!confirm('移除此自定义图片？'))return;delete overrides[id];materials[id]=null;try{await saveAllConfig();searchPanel()}catch(e){msg(e.message)}};
 }
 assetInput(v,searchAssetId(p),'替换 2D 放大场景背景（推荐 16:10）');
 el('h3','近景交互物件');
 const stage=el('div');stage.className='search-stage editor-search-stage';
 function renderZones(){stage.replaceChildren();const im=el('img','',stage);let src=searchImage(searchAssetId(p));im.className=src?'search-background':'search-background search-placeholder';if(src||p.id!=='doghouse')im.src=src||searchFallback(p);else im.remove();p.hotspots.forEach((h,i)=>{let b=el('button','#'+h.id+' '+h.name,stage);b.className='search-hotspot editor-zone'+(i===selectedHotspot?' selected':'');Object.assign(b.style,{left:h.x+'%',top:h.y+'%',width:h.w+'%',height:h.h+'%',zIndex:i===selectedHotspot?1000:h.layer??10,transform:'rotate('+(h.rotation??0)+'deg)'});b.onclick=e=>{e.stopPropagation();selectedHotspot=i;searchPanel()}})}
 const zbar=el('div');zbar.className='editor-toolbar';let zs=el('select','',zbar);p.hotspots.forEach((h,i)=>{let op=el('option','#'+h.id+' '+h.name,zs);op.value=i});selectedHotspot=Math.max(0,Math.min(selectedHotspot,p.hotspots.length-1));zs.value=selectedHotspot;zs.onchange=()=>{selectedHotspot=+zs.value;searchPanel()};let add=el('button','新增点击区',zbar);add.disabled=p.id==='doghouse'||p.hotspots.length>=MAX_SEARCH_HOTSPOTS;add.onclick=()=>{let id=Array.from({length:MAX_SEARCH_HOTSPOTS},(_,i)=>i).find(i=>!p.hotspots.some(h=>h.id===i));if(id===undefined)return;p.hotspots.push({id,name:'新物件',x:10,y:10,w:25,h:25,candy:0,type:'toggle',layer:10,rotation:0,requiresOpen:[],blockedBy:[]});selectedHotspot=p.hotspots.length-1;searchPanel()};
 const h=p.hotspots[selectedHotspot];
 if(h){
  const hf=el('div');hf.className='editor-fields';const nl=el('label','名称',hf),ni=el('input','',nl);ni.value=h.name;ni.onchange=()=>{h.name=ni.value.slice(0,48)||'搜索区域';renderZones();msg()};
  for(const [key,label,min,max] of [['x','区域左 X %',0,100-h.w],['y','区域上 Y %',0,100-h.h],['w','区域宽度 %',2,100-h.x],['h','区域高度 %',2,100-h.y],['candy','藏匿糖果数量（0 为空）',0,99]]){const inp=field(hf,label,h[key],min,max,1,n=>{h[key]=n;renderZones();msg()});if(p.id==='doghouse'&&key==='candy')inp.disabled=true}
  const typeLabel=el('label','交互类型',hf),typeSelect=el('select','',typeLabel);for(const [t,n] of [['search','旧版搜索（点击、拾取）'],['toggle','开关状态'],['push','点击拨开（仅一次）'],['dragX','横向拖动'],['drag','自由拖动'],['pickup','糖果拾取'],['dog','狗狗剧情形象（不可点击）']]){if(t==='dog'&&p.id!=='doghouse')continue;let op=el('option',n,typeSelect);op.value=t}typeSelect.value=h.type||'search';typeSelect.disabled=p.id==='doghouse';typeSelect.onchange=()=>{h.type=typeSelect.value;searchPanel();$('searchStatus').textContent='已修改，尚未保存。'};
  for(const [k,label,f,min,max,step] of [['layer','渲染层级',10,1,999,1],['rotation','旋转 °',0,-180,180,1]])field(hf,label,h[k]??f,min,max,step,n=>{h[k]=n;renderZones();msg()});
  if(h.type==='toggle'||h.type==='push'||h.type==='search'||h.type==='dog'){el('h4',h.type==='dog'?'怪物形态位置 / 尺寸':'打开后图像位置 / 尺寸');const of=el('div');of.className='editor-fields';const openedInputs={};function syncOpenedBounds(){for(const [pos,dim] of [['openX','openW'],['openY','openH']]){const coord=h[pos]??(pos==='openX'?h.x:h.y),limit=100-coord,input=openedInputs[dim];input.max=limit;const size=h[dim]??(dim==='openW'?h.w:h.h);if(size>limit){h[dim]=limit;input.value=limit}}}for(const [k,label,f,min,max] of [['openX','打开后 X %',h.x,0,98],['openY','打开后 Y %',h.y,0,98],['openW','打开后宽度 %',h.w,2,100-(h.openX??h.x)],['openH','打开后高度 %',h.h,2,100-(h.openY??h.y)]])openedInputs[k]=field(of,label,h[k]??f,min,max,1,n=>{h[k]=n;syncOpenedBounds();msg()})}
  if(h.type==='dog'){el('h4','喂糖后红眼形态位置 / 尺寸');const df=el('div');df.className='editor-fields';const ff={};for(const [k,label,f,min,max] of [['fedX','红眼 X %',h.x,0,98],['fedY','红眼 Y %',h.y,0,98],['fedW','红眼宽度 %',h.w,2,100-(h.fedX??h.x)],['fedH','红眼高度 %',h.h,2,100-(h.fedY??h.y)]])ff[k]=field(df,label,h[k]??f,min,max,1,n=>{h[k]=n;for(const [pos,dim] of [['fedX','fedW'],['fedY','fedH']]){const lim=100-(h[pos]??(pos==='fedX'?h.x:h.y));ff[dim].max=lim;if((h[dim]??(dim==='fedW'?h.w:h.h))>lim){h[dim]=lim;ff[dim].value=lim}}msg()})}
  if(h.type==='dragX'||h.type==='drag'){el('h4','拖动边界（物件左上角坐标）');const df=el('div');df.className='editor-fields';for(const [k,label,f,min,max] of [['minX','最小 X %',0,0,100-h.w],['maxX','最大 X %',100-h.w,0,100-h.w],['minY','最小 Y %',0,0,100-h.h],['maxY','最大 Y %',100-h.h,0,100-h.h]])field(df,label,h[k]??f,min,max,1,n=>{h[k]=n;msg()})}
  function relation(label,key,filter){let lab=el('label',label,v),sel=el('select','',lab);sel.multiple=true;sel.size=Math.min(5,Math.max(2,p.hotspots.length-1));p.hotspots.filter(x=>x.id!==h.id&&filter(x)).forEach(x=>{let o=el('option','#'+x.id+' '+x.name,sel);o.value=x.id;o.selected=(h[key]||[]).includes(x.id)});sel.disabled=p.id==='doghouse';sel.onchange=()=>{h[key]=Array.from(sel.selectedOptions,o=>+o.value);msg()};el('p','按住 Ctrl 可多选；未选表示无依赖。',lab)}
  relation('必须先打开的物件','requiresOpen',x=>x.type==='toggle'||x.type==='push'||x.type==='search');
  if(h.type==='pickup')relation('可能遮挡此糖果的物件','blockedBy',x=>x.type==='drag'||x.type==='dragX'||x.type==='toggle'||x.type==='push');
  stage.onclick=e=>{let r=stage.getBoundingClientRect();h.x=searchNumber((e.clientX-r.left)/r.width*100-h.w/2,h.x,0,100-h.w);h.y=searchNumber((e.clientY-r.top)/r.height*100-h.h/2,h.y,0,100-h.h);searchPanel();$('searchStatus').textContent='点击区域已移动，请保存。'};
  assetInput(v,searchAssetId(p,h.id,'closed'),h.type==='dog'?'狗狗熟睡形象（透明底）':h.type==='pickup'?'糖果图片（透明底，默认复用衣柜糖果）':'物件图片 / 初始状态');if(h.type==='dog'){assetInput(v,searchAssetId(p,h.id,'open'),'怪物形态（透明底）');assetInput(v,searchAssetId(p,3,'closed'),'喂糖后恢复外形、血红双眼（透明底）')}if(h.type==='toggle'||h.type==='push'||!h.type||h.type==='search')assetInput(v,searchAssetId(p,h.id,'open'),'打开状态图片（可选）');
  const del=el('button','删除选中点击区',v);del.disabled=p.id==='doghouse';del.onclick=()=>{if(!confirm('删除该点击区及其两张状态素材？'))return;for(let state of ['closed','open']){let id=searchAssetId(p,h.id,state);delete overrides[id];materials[id]=null}p.hotspots.splice(selectedHotspot,1);for(const other of p.hotspots){other.requiresOpen=(other.requiresOpen||[]).filter(id=>id!==h.id);other.blockedBy=(other.blockedBy||[]).filter(id=>id!==h.id)}selectedHotspot=0;searchPanel()};
 }
 const actions=el('div');actions.className='editor-toolbar';function btn(label,fn){let b=el('button',label,actions);b.onclick=fn}
 btn('预览实际全屏交互',()=>openSearchDialog(p,true));
 if(p.id==='doghouse'){
  const h=el('h3','狗窝剧情测试（仅开发版）');el('p','当前：'+(dogStory.phase==='search'?'开局搜寻':dogStory.phase==='safety'?'23:00 安全检查':'结局测试')+' / '+({unseen:'未搜索',choice:'等待选择',deferred:'未叫醒（可补救）',hungry:'索要糖果',fed:'已喂糖',dead:'狗窝死亡','refused-night':'睡前仍拒绝'}[dogStory.status]||dogStory.status)+'。狗窝糖果暂独立于8颗访客糖果，不能重复拾取。');
  const test=el('div');test.className='editor-toolbar';
  let advance=el('button','进入 23:00 安全检查',test);advance.disabled=dogStory.phase!=='search';advance.onclick=()=>{if(enterDogSafety()){setDev(false);$('hint').textContent='测试阶段：23:00 · 重新检查狗窝。'}};
  let final=el('button','测试 24:00 后院结局',test);final.disabled=dogStory.phase!=='safety';final.onclick=()=>{if(simulateDogEnding()){setDev(false);openSearchDialog(p)}else msg('请先完成当前剧情选择。')};
  let reset=el('button','重置本局剧情与糖果',test);reset.onclick=()=>{resetSearchProgress();searchPanel()};
 }
 btn('保存交互点与素材',async()=>{try{await saveAllConfig();msg('交互点及素材已保存。')}catch(e){msg(e.message)}});
 btn('重置本局糖果测试',()=>{resetSearchProgress();refresh();msg('糖果计数与拾取状态已清零。')});btn('导出完整工程',configPanel);btn('返回游戏',()=>setDev(false));
 refresh();renderZones();
}
