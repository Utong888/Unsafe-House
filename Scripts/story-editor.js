// Developer-only editor for shared overhead bubbles, story pickup, and visitor dialogue sequences.
let storyEditorRound=0,storyEditorAppearance=1,storyEditorTab='lines',storyEditorBranch='intro';
function mainStoryPanel(){
 const root=$('fileView');root.replaceChildren();let v=root;$('fileTitle').textContent='Story / 主线气泡与访客编辑器';
 const el=(tag,t,parent=v)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;parent.append(n);return n};

 const top=el('div',undefined,root);top.className='story-editor-top';
 const tabs=el('div',undefined,top);tabs.className='story-editor-tabs';
 const actions=el('div',undefined,top);actions.className='editor-toolbar';
 const status=el('p','修改后点击保存，或替换素材时自动保存。',top);status.className='story-save-status';
 const sections={},tabButtons={};let visitorToolbar;
 function section(key){const n=el('section',undefined,root);n.className='story-editor-section';n.dataset.storyTab=key;sections[key]=n;v=n;return n}
 function selectTab(key){storyEditorTab=key;for(const [k,n] of Object.entries(sections))n.hidden=k!==key;for(const [k,b] of Object.entries(tabButtons)){b.classList.toggle('active',k===key);b.setAttribute('aria-pressed',String(k===key))}visitorToolbar.hidden=!['lines','art','thoughts','arrival'].includes(key)}
 
 function dirty(){status.textContent='已修改，尚未保存。'}
 function button(t,fn,p=v){const n=el('button',t,p);n.onclick=fn;return n}
 async function save(){try{await saveAllConfig('保存主线气泡与访客对话');status.textContent='已保存，刷新及完整工程导出后有效。'}catch(err){status.textContent='保存失败：'+err.message}}
 function input(p,label,val,fn,type='text',min,max){const l=el('label',label,p),i=el('input',undefined,l);i.type=type;i.value=val;if(type==='number'){i.min=min;i.max=max;i.onchange=()=>{if(!i.value||!Number.isFinite(+i.value))return;i.value=Math.max(min,Math.min(max,+i.value));fn(+i.value);dirty();refreshBubblePreview()}}else{i.oninput=()=>{fn(i.value);dirty();refreshBubblePreview()}}return i}
 function asset(p,id,label){let div=el('div',undefined,p);div.className='dialogue-asset-row';const l=el('label',label,div),i=el('input',undefined,l);i.type='file';i.accept='image/png,image/jpeg,image/webp';i.setAttribute('aria-label',label);if(overrides[id]){const im=el('img',undefined,div);im.src=overrides[id];im.alt=label}i.onchange=async()=>{try{const f=i.files[0];if(!f)return;if(f.size>20*1024*1024)throw Error('图片最大 20 MB');await applyMaterial(id,await optimizeImage(f,id,false));await saveAllConfig('替换主线素材');mainStoryPanel()}catch(err){status.textContent='导入失败：'+err.message}};const rm=button('恢复默认素材',async()=>{if(!confirm('恢复该素材默认表现？'))return;delete overrides[id];materials[id]=null;await save();mainStoryPanel()},div);rm.disabled=!overrides[id]}
 for(const [key,label] of [['lines','访客台词'],['art','访客素材'],['arrival','到访与间隔'],['thoughts','离开后气泡'],['bubbles','公共气泡'],['skin','气泡样式'],['knife','小刀点位']])tabButtons[key]=button(label,()=>selectTab(key),tabs);
 button('保存主线与访客配置',save,actions);button('预览当前访客（不消耗糖果）',()=>openVisitorDialog(storyEditorRound,true),actions);button('返回模块测试',moduleTestPanel,actions);
 visitorToolbar=el('div',undefined,top);visitorToolbar.className='story-visitor-toolbar';const sel=el('select',undefined,visitorToolbar);sel.setAttribute('aria-label','编辑访客轮次');for(let i=0;i<8;i++){const o=el('option',String(i+1).padStart(2,'0')+' · '+mainStoryConfig.visitors[i].name,sel);o.value=i}sel.value=storyEditorRound;sel.onchange=()=>{storyEditorRound=+sel.value;mainStoryPanel()};
 const r=mainStoryConfig.visitors[storyEditorRound];
 section('skin');el('h3','气泡样式');
 el('p','玩家气泡跟随角色，访客喊话跟随门口小人，电视气泡固定在电视位置。剧情气泡按顺序播放。');
 const bprev=el('div');bprev.style.cssText='background:#151c20;padding:22px;min-height:90px;display:grid;place-items:center;';const bubble=el('div','气泡预览',bprev);
 function refreshBubblePreview(){const s=mainStoryConfig.skin;Object.assign(bubble.style,{width:s.width+'px',maxWidth:'100%',fontSize:s.fontSize+'px',backgroundColor:s.background,color:s.text,border:'1px solid '+s.border,borderRadius:s.radius+'px',padding:'10px',textAlign:'center',opacity:s.opacity/100,backgroundImage:overrides.search_story_bubble?'url("'+overrides.search_story_bubble+'")':'none',backgroundSize:'100% 100%'});bubble.textContent=mainStoryConfig.bubbles.collected.text}
 refreshBubblePreview();const fields=el('div');fields.className='editor-fields';
 for(const [k,label,min,max] of [['width','气泡宽度 px',95,500],['fontSize','字体大小 px',10,32],['opacity','整体透明度 %',10,100],['radius','圆角',0,30],['offsetY','距锚点高度',-50,80]])input(fields,label,mainStoryConfig.skin[k],val=>mainStoryConfig.skin[k]=val,'number',min,max);
 for(const [k,label] of [['background','背景色'],['text','文字颜色'],['border','边框颜色']])input(fields,label,mainStoryConfig.skin[k],val=>mainStoryConfig.skin[k]=val,'color');
 asset(v,'search_story_bubble','统一气泡背景（选填）');
 section('bubbles');el('h3','公共气泡文案');
 for(const [id,def] of Object.entries(STORY_BUBBLES)){const wrap=el('div');wrap.className='module-test-card';el('strong',def.name,wrap);const l=el('label','文案',wrap),ta=el('textarea',undefined,l);ta.rows=2;ta.value=mainStoryConfig.bubbles[id].text;ta.style.cssText='display:block;width:100%;background:#171b1e;color:#eee;padding:8px;border:1px solid #667;border-radius:4px';ta.oninput=()=>{mainStoryConfig.bubbles[id].text=ta.value;dirty();refreshBubblePreview()};if(id!=='knock')input(wrap,'显示时间（秒）',mainStoryConfig.bubbles[id].seconds,val=>mainStoryConfig.bubbles[id].seconds=val,'number',1,20);else el('p','公共敲门文案：访客未填写专属文案时使用；持续至玩家开门。',wrap)}
 section('knife');el('h3','小刀场景交互');
 el('p','第一位访客结束后才出现；靠近按 E 获取，小刀点位和素材均可调节。未上传图片时使用白色交互提示。');
 const kf=el('div');kf.className='editor-fields';for(const [k,label,min,max] of [['x','世界 X',40,940],['y','世界 Y',40,600],['range','交互范围',12,100],['size','尺寸 px',12,90]])input(kf,label,mainStoryConfig.knife[k],val=>mainStoryConfig.knife[k]=val,'number',min,max);
 asset(v,'search_story_knife','小刀俯视素材（选填）');
 section('art');el('h3','访客背景与四种外貌');
 input(v,'访客名称',r.name,val=>{if(val.trim())r.name=val;sel.options[storyEditorRound].textContent=r.name});
 const enabled=el('label','',v),check=el('input',undefined,enabled);check.type='checkbox';check.checked=r.enabled;check.disabled=storyEditorRound===0;check.onchange=()=>{r.enabled=check.checked;dirty()};enabled.append(document.createTextNode(' 正常游戏启用本轮（首轮固定启用）'));button('启用全部八轮',()=>{mainStoryConfig.visitors.forEach(q=>q.enabled=true);check.checked=true;dirty()},v);
 const time=input(v,'剧情时钟（HH:MM，仅显示，不控制实际间隔）',r.time,()=>{},'time');time.onchange=()=>{if(/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(time.value)){r.time=time.value;dirty()}};

 asset(v,'search_visitor_'+(storyEditorRound+1)+'_background','访客全屏近景（建议 16:10）');el('p','未上传本轮背景时沿用前一轮最近的背景；可按黄昏、入夜、深夜分别替换。背景建议不含访客人物。');
 el('h4','角色四种外貌（透明 PNG / WebP）');
 const aBar=el('div');aBar.className='editor-toolbar';const aSelect=el('select',undefined,aBar);aSelect.setAttribute('aria-label','预览外貌');for(let j=1;j<=4;j++){const o=el('option','外貌 '+j,aSelect);o.value=j}aSelect.value=storyEditorAppearance;aSelect.onchange=()=>{storyEditorAppearance=+aSelect.value;mainStoryPanel()};
 const aPreview=el('div');aPreview.className='visitor-appearance-preview';
 function refreshActor(){aPreview.replaceChildren();const bg=visitorBackground(storyEditorRound);if(bg){const im=el('img',undefined,aPreview);im.src=bg;im.style.cssText='width:100%;height:100%;inset:0;object-fit:contain'}const slot=storyEditorAppearance,id=visitorAsset(storyEditorRound,slot);const url=overrides[id];if(url){const ar=r.appearanceLayout[slot-1],im=el('img',undefined,aPreview);im.src=url;im.style.cssText='object-fit:contain;left:'+ar.x+'%;top:'+ar.y+'%;width:'+ar.w+'%;height:'+ar.h+'%'}else{const t=el('p','外貌 '+slot+' 待上传',aPreview);t.style.cssText='text-align:center;position:absolute;top:40%;width:100%'}}
 refreshActor();
 asset(v,visitorAsset(storyEditorRound,storyEditorAppearance),'外貌 '+storyEditorAppearance+' · 角色素材');
 const aFields=el('div');aFields.className='editor-fields';const ar=r.appearanceLayout[storyEditorAppearance-1];for(const [k,label,min,max] of [['x','当前外貌 X %',-100,100],['y','当前外貌 Y %',-100,100],['w','当前外貌宽度 %',1,250],['h','当前外貌高度 %',1,250]])input(aFields,label,ar[k],val=>{ar[k]=val;refreshActor()},'number',min,max);
 function appearanceInput(parent,label,value,fn){const l=el('label',label,parent);const select=el('select',undefined,l);select.setAttribute('aria-label',label);for(let j=0;j<=4;j++){const o=el('option',j===0?'保持原外貌':'外貌 '+j,select);o.value=j}select.value=value||0;select.onchange=()=>{fn(+select.value);dirty()};return select}
 section('lines');el('h3','对话与选项');
 el('p',storyEditorRound===5?'本轮：玩猜数字游戏或捅一刀；游戏输赢均安全，分别配置两套结果对话。':visitorIsMonster(storyEditorRound)?'本轮机制：给糖或不给糖均触发死亡，捅一刀安全。':'本轮机制：给糖 / 不给糖安全；取得小刀后误伤孩童触发抓捕。');
 const options=el('details');options.className='story-advanced';el('summary','选项文字与默认外貌（可展开）',options);
 appearanceInput(options,'进入选择时的外貌',r.choiceAppearance,val=>r.choiceAppearance=val);appearanceInput(options,storyEditorRound===5?'游戏结束后默认外貌':'给糖后默认外貌',r.giveAppearance,val=>r.giveAppearance=val);if(storyEditorRound!==5)appearanceInput(options,'不给糖后默认外貌',r.refuseAppearance,val=>r.refuseAppearance=val);if(storyEditorRound>0)appearanceInput(options,'捅一刀后默认外貌',r.stabAppearance,val=>r.stabAppearance=val);

 const seqTabs=el('div');seqTabs.className='story-editor-tabs';const sequences={},seqButtons={};
 function selectSeq(key){storyEditorBranch=key;for(const [k,node] of Object.entries(sequences))node.hidden=k!==key;for(const [k,b] of Object.entries(seqButtons)){b.classList.toggle('active',k===key);b.setAttribute('aria-pressed',String(k===key))}}
 function sequence(key,title){seqButtons[key]=button(title,()=>selectSeq(key),seqTabs);const wrap=el('div');sequences[key]=wrap;wrap.dataset.storyBranch=key;wrap.className='module-test-card';el('h4',title,wrap);const content=el('div',undefined,wrap);
  function list(){content.replaceChildren();r[key].forEach((line,i)=>{const row=el('div',undefined,content);row.className='story-line-editor';const who=el('input',undefined,row);who.value=line.speaker;who.placeholder='说话人';who.setAttribute('aria-label',title+' '+(i+1)+' 说话人');who.oninput=()=>{line.speaker=who.value;dirty()};const text=el('textarea',undefined,row);text.rows=2;text.value=line.text;text.placeholder='对话内容';text.setAttribute('aria-label',title+' '+(i+1)+' 内容');text.oninput=()=>{line.text=text.value;dirty()};appearanceInput(row,title+' '+(i+1)+' 外貌',line.appearance,val=>line.appearance=val);button('↑',()=>{if(i>0){[r[key][i-1],r[key][i]]=[r[key][i],r[key][i-1]];dirty();list()}},row).disabled=i===0;button('↓',()=>{if(i<r[key].length-1){[r[key][i+1],r[key][i]]=[r[key][i],r[key][i+1]];dirty();list()}},row).disabled=i===r[key].length-1;button('删除',()=>{r[key].splice(i,1);dirty();list()},row)});if(!r[key].length)el('p','暂无对话段落',content)}
  list();button('添加'+title,()=>{if(r[key].length>=40)return;r[key].push({speaker:'',text:'',appearance:0});dirty();list()},wrap)
 }
 sequence('intro','开场对话');if(storyEditorRound===5){input(options,'玩游戏按钮文案',r.playLabel,val=>{if(val.trim())r.playLabel=val});sequence('gameWin','玩家获胜后对话');sequence('gameLose','玩家失败后对话')}else{input(options,'给糖按钮文案',r.giveLabel,val=>{if(val.trim())r.giveLabel=val});input(options,'不给糖按钮文案',r.refuseLabel,val=>{if(val.trim())r.refuseLabel=val});sequence('give','给糖后对话');sequence('refuse','不给糖后对话')}if(storyEditorRound>0){input(options,'捅一刀按钮文案',r.stabLabel,val=>{if(val.trim())r.stabLabel=val});sequence('stab','捅一刀后对话')}if(storyEditorRound===6)sequence('reward','隐藏报警器线索对话');selectSeq(sequences[storyEditorBranch]?storyEditorBranch:'intro');
 section('arrival');el('h3','访客到访 · 俯视视角');
 el('p','本轮离开后，所有心理气泡播完才开始计时。第一轮必须拿到小刀并播完取得小刀气泡。随后下一位访客从步道入口走来，抵达门口才可按 E 接待。');
 const arrivalFields=el('div');arrivalFields.className='editor-fields';
 if(storyEditorRound<7)input(arrivalFields,'本轮气泡结束后 → 下一轮等待（秒）',r.gap,val=>r.gap=val,'number',0,120);
 const walk=input(arrivalFields,'本轮走过步道的时间（秒）',r.walkSeconds,val=>r.walkSeconds=val,'number',0.5,12);walk.step='0.1';
 input(arrivalFields,'俯视小人服装颜色',r.overheadColor,val=>r.overheadColor=val,'color');
 const call=el('label','本轮门口喊话（抵达后持续至开门）'),callText=el('textarea',undefined,call);callText.rows=2;callText.maxLength=200;callText.value=r.doorText??mainStoryConfig.bubbles.knock.text;callText.placeholder='留空则不显示气泡';callText.setAttribute('aria-label','本轮门口喊话');callText.oninput=()=>{r.doorText=callText.value;dirty()};
 button('使用公共敲门文案',()=>{r.doorText=null;callText.value=mainStoryConfig.bubbles.knock.text;dirty()},v);
 el('p','每轮的小人默认使用与玩家一致的简化形式，并按服装颜色区分。',v);
 section('thoughts');const thought=el('div');thought.className='module-test-card';el('h4','访客离开后的玩家心理气泡',thought);el('p','回到俯视视角才显示；可按给糖 / 不给糖条件分别添加，留空则不显示。所有气泡播完后才开始等待下一轮。第一轮结束仍先找小刀。',thought);const thoughtList=el('div',undefined,thought);
 function renderThoughts(){thoughtList.replaceChildren();r.post.forEach((q,i)=>{const row=el('div',undefined,thoughtList);row.className='module-test-card';const when=el('select',undefined,row);when.setAttribute('aria-label','气泡 '+(i+1)+' 触发条件');for(const [val,t] of [['all','无论选择'],['give','仅给糖'],['refuse','仅不给糖'],['stab','仅捅一刀'],['play','仅玩游戏'],...(storyEditorRound===5?[['win','仅游戏获胜'],['lose','仅游戏失败']]:[])]){const o=el('option',t,when);o.value=val}when.value=q.when;when.onchange=()=>{q.when=when.value;dirty()};const ta=el('textarea',undefined,row);ta.rows=2;ta.value=q.text;ta.placeholder='玩家心理活动（留空跳过）';ta.setAttribute('aria-label','离开后气泡 '+(i+1));ta.style.cssText='display:block;width:100%;min-height:62px;background:#171b1e;color:#eee;padding:8px';ta.oninput=()=>{q.text=ta.value;dirty()};input(row,'显示时间（秒）',q.seconds,val=>q.seconds=val,'number',1,20);button('上移',()=>{if(i>0){[r.post[i-1],r.post[i]]=[r.post[i],r.post[i-1]];dirty();renderThoughts()}},row).disabled=i===0;button('下移',()=>{if(i<r.post.length-1){[r.post[i+1],r.post[i]]=[r.post[i],r.post[i+1]];dirty();renderThoughts()}},row).disabled=i===r.post.length-1;button('删除',()=>{r.post.splice(i,1);dirty();renderThoughts()},row)});if(!r.post.length)el('p','当前未配置气泡。',thoughtList)}
 renderThoughts();button('添加离开后气泡',()=>{if(r.post.length>=20)return;r.post.push({text:'',seconds:4,when:'all'});dirty();renderThoughts()},thought);
 selectTab(storyEditorTab);
}

// Night-only map/config inspector. Physical door/window and doghouse coordinates
// remain linked to their existing scene editors, never duplicated.
let safetyEditorSelection='scissors';
function safetyEditorPanel(){
 const root=$('fileView');root.replaceChildren();$('fileTitle').textContent='Scene / 夜间安全检查编辑器';
 const cfg=mainStoryConfig.safety,el=(tag,text,parent=root)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;parent.append(n);return n};
 const toolbar=el('div');toolbar.className='editor-toolbar';
 const status=el('p','可在地图上点击设置位置，或者直接填写坐标；修改后保存。');
 const dirty=()=>status.textContent='已修改，尚未保存。';
 const button=(t,fn,parent=toolbar)=>{const b=el('button',t,parent);b.onclick=fn;return b};
 async function save(){try{await saveAllConfig('保存夜间安全检查配置');status.textContent='已保存到浏览器，完整工程导出时会一起保留。'}catch(e){status.textContent='保存失败：'+e.message}}
 button('保存夜间配置',save);button('返回模块测试',moduleTestPanel);
 const sel=el('select',undefined,toolbar);sel.setAttribute('aria-label','夜间交互点');
 const choices=[...cfg.points.map(p=>[p.id,p.name]),['doghouse','狗窝'],...Object.entries(SAFETY_OPENING_NAMES)];
 for(const [id,name] of choices){const o=el('option',name,sel);o.value=id}sel.value=safetyEditorSelection;sel.onchange=()=>{safetyEditorSelection=sel.value;safetyEditorPanel()};
 const point=cfg.points.find(p=>p.id===safetyEditorSelection),opening=openings.find(o=>o.id===safetyEditorSelection),dog=searchPoints.find(p=>p.id==='doghouse');
 const preview=el('img');preview.className='safety-map-preview';preview.alt='夜间交互点位预览';const fieldWrap=el('div');fieldWrap.className='editor-fields';
 const numeric={};
 function number(parent,label,value,min,max,fn,key){const l=el('label',label,parent),i=el('input',undefined,l);i.type='number';i.min=min;i.max=max;i.step='1';i.value=value;i.onchange=()=>{if(!i.value.trim()||!Number.isFinite(+i.value))return;i.value=Math.max(min,Math.min(max,+i.value));fn(+i.value);dirty();refreshMap()};if(key)numeric[key]=i;return i}
 function area(parent,label,value,onChange){const l=el('label',label,parent),t=el('textarea',undefined,l);t.rows=2;t.maxLength=600;t.value=value;t.oninput=()=>{onChange(t.value);dirty()};return t}
 function drawRange(x,y,range,selected,enabled=true){const a=project(x,y);ctx.beginPath();ctx.ellipse(a[0],a[1],range,range*(flat?.98:.88),0,0,Math.PI*2);ctx.fillStyle=selected?'#e8be6740':'#aaaaaa12';ctx.strokeStyle=selected?'#f4ce77':enabled?'#d8d6c180':'#9995';ctx.lineWidth=selected?3:1;ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(a[0],a[1],selected?4:2,0,Math.PI*2);ctx.fillStyle=selected?'#fff0b0':'#b9b7a7';ctx.fill()}
 function refreshMap(){
  draw(true);ctx.save();
  for(const p of cfg.points)drawRange(p.x,p.y,p.range,p===point,p.enabled);
  if(dog)drawRange(dog.x,dog.y,dog.range,safetyEditorSelection==='doghouse',dog.enabled);
  for(const o of openings){const [a,b,c,d]=o.segment;ctx.beginPath();ctx.moveTo(...project(a,b));ctx.lineTo(...project(c,d));ctx.strokeStyle=o===opening?'#f4ce77':'#d8d6c180';ctx.lineWidth=o.config.range*2;ctx.globalAlpha=.15;ctx.lineCap='round';ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=o===opening?4:2;ctx.stroke()}
  for(const id of ['scissors','scissorsKitchen','alarm']){const p=safetyPoint(id),asset=SAFETY_PROP_ASSETS[id==='scissorsKitchen'?'scissors':id],a=project(p.x,p.y,flat?0:p.z),im=materials[asset];if(im&&overrides[asset])ctx.drawImage(im,a[0]-p.w/2,a[1]-p.h/2,p.w,p.h);else{ctx.font=p.h+'px system-ui';ctx.fillStyle='#b2a995';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(id!=='alarm'?'✂':'▣',...a)}}
  ctx.restore();preview.src=canvas.toDataURL();
 }
 if(point){
  el('p','地图上黄色范围为选中点。点击地图移动交互中心；红绿标记只用于策划，游戏内不显示范围。');
  for(const [k,label,min,max] of [['x','世界 X',40,940],['y','世界 Y',40,610],['range','交互范围',8,150],['z','美术高度（不影响交互）',0,150],['w','素材宽度',3,150],['h','素材高度',3,150]])if(k in point)number(fieldWrap,label,point[k],min,max,v=>point[k]=v,k);
  preview.onclick=e=>{
   const r=preview.getBoundingClientRect(),scale=Math.min(r.width/1120,r.height/720),lx=(e.clientX-r.left-(r.width-1120*scale)/2)/scale,ly=(e.clientY-r.top-(r.height-720*scale)/2)/scale;
   if(lx<0||lx>1120||ly<0||ly>720)return;
   point.x=Math.max(40,Math.min(940,Math.round(lx-75)));point.y=Math.max(40,Math.min(610,Math.round((ly-65)/(flat?.98:.88))));
   numeric.x.value=point.x;numeric.y.value=point.y;dirty();refreshMap()
  };
  if(!['mailbox','alarm','scissors','scissorsKitchen','bed'].includes(point.id)){const l=el('label','',root),check=el('input',undefined,l);check.type='checkbox';check.checked=point.enabled;l.append(document.createTextNode(' 启用此非关键交互'));check.onchange=()=>{point.enabled=check.checked;dirty();refreshMap()}}
  for(const [k,label] of [['text','正常交互气泡'],['empty','未获得资格 / 未携带道具时'],['taken','已经完成时']])if(k in point&&point.id!=='bed')area(root,label,point[k],v=>point[k]=v);
  if(point.id==='bed'||point.id==='scissors'||point.id==='scissorsKitchen')button('编辑弹窗文字及选项（全局剧情）',dialoguePanel,root);
 }else if(opening){
  el('p','门窗使用原有真实开口位置和交互范围，避免出现两套不一致的点位。');
  button('打开门窗编辑器（位置、范围、美术）',openingPanel,root);
  for(const [k,label] of [['open','打开时气泡'],['closed','关闭时气泡']])area(root,label,cfg.openingText[opening.id][k],v=>cfg.openingText[opening.id][k]=v)
 }else{
  el('p','狗窝沿用白天的交互点和近景。夜间若已经喂糖，只显示醒着的狗；若白天未叫醒，则复用原剧情。');
  button('打开糖果交互点编辑器（狗窝位置与范围）',searchPanel,root);button('编辑狗窝剧情文案',dialoguePanel,root);
 }
 el('h3','夜间公共提示');
 area(root,'进入安全检查的提示',cfg.hint,v=>cfg.hint=v);
 number(root,'心理气泡显示秒数',cfg.seconds,1,20,v=>cfg.seconds=v);
 el('h3','物件素材');
 const assets=[['scissors','剪刀俯视图（开局起可见）'],['alarm','墙面报警器（安装后可见）'],['inventory','报警器物品图（取得后 HUD 可见）']];
 for(const [key,label] of assets){
  const id=SAFETY_PROP_ASSETS[key],wrap=el('div',undefined,root);wrap.className='dialogue-asset-row';
  const lab=el('label',label,wrap),input=el('input',undefined,lab);input.type='file';input.accept='image/png,image/jpeg,image/webp';if(overrides[id]){const im=el('img',undefined,wrap);im.src=overrides[id];im.alt=label}
  input.onchange=async()=>{try{const f=input.files[0];if(!f)return;if(f.size>20*1024*1024)throw Error('图片最大 20 MB');await applyMaterial(id,await optimizeImage(f,id,false));await save();safetyEditorPanel()}catch(e){status.textContent='导入失败：'+e.message}};
  const clear=button('恢复默认占位',async()=>{if(!confirm('恢复此素材默认占位？'))return;delete overrides[id];materials[id]=null;await save();safetyEditorPanel()},wrap);clear.disabled=!overrides[id];
 }
 refreshMap();
}
