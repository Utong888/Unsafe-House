let selectedOpening=0,openingPreviewState='closed';
function openingPanel(){
 const v=$('fileView');v.replaceChildren();$('fileTitle').textContent='Openings / 门窗编辑器';
 const o=openings[selectedOpening],state=openingPreviewState;
 const el=(tag,text,parent=v)=>{const e=document.createElement(tag);if(text)e.textContent=text;parent.append(e);return e};
 const intro=el('p','沿墙调整开口位置及宽度，墙体和碰撞自动更新。开、关两张图独立调整；紫框为图片，黄框为墙体开口，绿框为碰撞。');
 const toolbar=el('div');toolbar.className='editor-toolbar';let choose=el('select','',toolbar);openings.forEach((x,i)=>{let opt=el('option',x.name,choose);opt.value=i});choose.value=selectedOpening;choose.onchange=()=>{selectedOpening=+choose.value;openingPanel()};
 for(const [s,name] of [['closed','预览关闭'],['open','预览打开']]){let b=el('button',name,toolbar);b.disabled=state===s;b.onclick=()=>{openingPreviewState=s;openingPanel()}}
 const preview=el('img');preview.id='scenePreview';preview.alt='门窗场景预览';
 const status=el('p','修改即时预览，完成后点击保存。');status.id='openingStatus';
 const geom=el('h3','墙体开口 / 交互范围');const grid=el('div');grid.className='editor-fields';
 function refresh(){const before=o.open;o.open=state==='open';refreshObstacles();staticKey='';draw();ctx.save();let [x,y,a,b]=o.segment,p=project(x,y),q=project(a,b);ctx.strokeStyle='#f4ce77';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke();const col=openingCollider(o),u=project(col[0],col[1]),w=project(col[0]+col[2],col[1]+col[3]);ctx.strokeStyle='#65e4bd';ctx.setLineDash([5,4]);ctx.lineWidth=2;ctx.strokeRect(...u,w[0]-u[0],w[1]-u[1]);if(overrides[openingAssetId(o,state)]){ctx.setLineDash([]);ctx.strokeStyle='#f1a5ef';let corners=openingSpriteCorners(o,state);ctx.beginPath();corners.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.stroke()}ctx.restore();preview.src=canvas.toDataURL();o.open=before;refreshObstacles();staticKey='';forceGameDraw=true;}
 function mark(t='已修改，尚未保存。'){status.textContent=t}
 function commit(next){try{editOpeningConfig(o,next);openingPanel();$('openingStatus').textContent='已修改，墙体开口及碰撞已同步。请保存。'}catch(e){mark(e.message)}}
 const wallLabel=el('label','安装墙面',grid),wallSelect=el('select','',wallLabel);for(const w of openingWalls){let opt=el('option',w[1],wallSelect);opt.value=w[0]}wallSelect.value=o.config.wall;wallSelect.onchange=()=>{let w=openingWalls.find(w=>w[0]===wallSelect.value);commit({...o.config,wall:w[0],center:wallLength(w)/2})};
 function field(parent,label,value,min,max,step,fn){const l=el('label',label,parent),i=el('input','',l);i.type='number';i.min=min;i.max=max;i.step=step;i.value=+Number(value).toFixed(2);i.onchange=()=>{if(i.value!==''&&Number.isFinite(+i.value))fn(clampOpening(+i.value,min,max));else i.value=value};return i}
 let w=openingWall(o),vert=w[2]===w[4],length=wallLength(w),mid=atWall(w,o.config.center);
 const fixed=el('label',vert?'X 坐标（由墙面决定）':'Y 坐标（由墙面决定）',grid),fi=el('input','',fixed);fi.disabled=true;fi.value=vert?mid[0]:mid[1];
 field(grid,vert?'Y 坐标（开口中心）':'X 坐标（开口中心）',vert?mid[1]:mid[0],(vert?w[3]:w[2])+8+o.config.width/2,(vert?w[5]:w[4])-8-o.config.width/2,1,n=>commit({...o.config,center:n-(vert?w[3]:w[2])}));
 field(grid,'墙体开口宽度',o.config.width,o.kind==='door'?32:24,length-16,1,n=>commit({...o.config,width:n}));
 for(const [key,label,min,max] of [['thickness','碰撞厚度',4,36],['padding','碰撞两端扩展',0,12],['range','交互距离',20,90]])field(grid,label,o.config[key],min,max,1,n=>commit({...o.config,[key]:n}));
 const heading=el('h3',(state==='open'?'打开':'关闭')+'状态 · 独立美术');const id=openingAssetId(o,state),art=o.config.art[state],m=openingMetrics(o,state);
 const asset=el('div');const thumb=el('img','',asset);thumb.style.maxHeight='145px';thumb.style.maxWidth='220px';if(overrides[id])thumb.src=overrides[id];else thumb.hidden=true;
 el('p',overrides[id]?'当前素材：'+formatBytes(dataBytes(overrides[id])):'暂无自定义图片，使用程序默认门窗。',asset);
 const uploadLabel=el('label','替换当前状态图片（PNG / JPEG / WebP）',asset),upload=el('input','',uploadLabel);upload.type='file';upload.accept='image/png,image/jpeg,image/webp';
 const keepLabel=el('label','',asset),keep=el('input','',keepLabel);keep.type='checkbox';keepLabel.append(' 保留原图（不优化）');
 upload.onchange=async()=>{const file=upload.files[0];if(!file)return;if(file.size>20*1024*1024){mark('最大 20 MB');return}try{await applyMaterial(id,await optimizeImage(file,id,keep.checked));if(art.lock){const ratio=materials[id].width/materials[id].height;if(art.w!==null)art.h=clampOpening(art.w/ratio,4,1000);else art.h=null;}await saveAllConfig();openingPanel();$('openingStatus').textContent='图片已替换并保存。'}catch(e){mark('替换失败：'+e.message)}};
 const ag=el('div');ag.className='editor-fields';
 function editArt(fn){fn();openingPanel();$('openingStatus').textContent='图片参数已修改，尚未保存。'}
 function size(axis,n){const old=openingMetrics(o,state);art.w=axis==='w'?n:old.w;art.h=axis==='h'?n:old.h;if(art.lock){if(axis==='w')art.h=n/old.r;else art.w=n*old.r;const k=Math.min(1,1000/art.w,1000/art.h);art.w*=k;art.h*=k} }
 field(ag,'图片宽度',m.w,4,1000,.1,n=>editArt(()=>size('w',n)));
 field(ag,'图片高度',m.h,4,1000,.1,n=>editArt(()=>size('h',n)));
 for(const [key,label,min,max,step] of [['rotation','图片旋转 °',-180,180,1],['offsetX','图片偏移 X',-250,250,1],['offsetY','图片偏移 Y',-250,250,1],['pivotX','锚点 X',0,1,.01],['pivotY','锚点 Y',0,1,.01]])field(ag,label,art[key],min,max,step,n=>editArt(()=>art[key]=n));
 const locked=el('label','',ag),check=el('input','',locked);check.type='checkbox';check.checked=art.lock;locked.append(' 保持图片原始比例');check.onchange=()=>editArt(()=>{art.lock=check.checked;if(art.lock){art.w=m.w;art.h=m.w/m.r}});
 const actions=el('div');actions.className='editor-toolbar';function button(name,fn){const b=el('button',name,actions);b.onclick=fn;return b}
 button('等比适配开口',()=>editArt(()=>{art.w=art.h=null;art.lock=true}));
 button('图片放大 10%',()=>editArt(()=>size('w',Math.min(1000,m.w*1.1))));
 button('图片缩小 10%',()=>editArt(()=>size('w',Math.max(4,m.w/1.1))));
 button('恢复当前状态默认图片',async()=>{if(!confirm('恢复此状态的程序默认图片？'))return;delete overrides[id];materials[id]=null;o.config.art[state]=openingArtDefaults();try{await saveAllConfig();openingPanel();$('openingStatus').textContent='已恢复默认图片。'}catch(e){mark(e.message)}});
 button('保存门窗与素材',async()=>{try{await saveAllConfig();mark('已保存到当前浏览器。')}catch(e){mark('保存失败：'+e.message)}});
 button('导出完整工程 / 配置',configPanel);
 button('返回游戏',()=>setDev(false));
 preview.onclick=e=>{const r=preview.getBoundingClientRect(),scale=Math.min(r.width/canvas.width,r.height/canvas.height),px=(e.clientX-r.left-(r.width-canvas.width*scale)/2)/scale,py=(e.clientY-r.top-(r.height-canvas.height*scale)/2)/scale;const worldX=px-75,worldY=(py-65)/(flat?.98:.88);let closest=openings.map((o,i)=>({i,d:openingDistance(o,worldX,worldY)})).sort((a,b)=>a.d-b.d)[0];if(closest.d<36){selectedOpening=closest.i;openingPanel()}};
 refresh();
}
