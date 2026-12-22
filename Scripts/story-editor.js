// Developer-only editor for shared overhead bubbles, story pickup, and visitor dialogue sequences.
let storyEditorRound=0,storyEditorAppearance=1;
function mainStoryPanel(){
 const v=$('fileView');v.replaceChildren();$('fileTitle').textContent='Story / 主线气泡与访客编辑器';
 const el=(tag,t,parent=v)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;parent.append(n);return n};
 const note=el('p','主线与访客配置保存到完整工程；添加、删除、排序对话不会修改原有家具、近景素材或狗窝剧情。');
 const status=el('p','修改后点击保存，或替换素材时自动保存。');
 function dirty(){status.textContent='已修改，尚未保存。'}
 function button(t,fn,p=v){const n=el('button',t,p);n.onclick=fn;return n}
 async function save(){try{await saveAllConfig('保存主线气泡与访客对话');status.textContent='已保存，刷新及完整工程导出后有效。'}catch(err){status.textContent='保存失败：'+err.message}}
 function input(p,label,val,fn,type='text',min,max){const l=el('label',label,p),i=el('input',undefined,l);i.type=type;i.value=val;if(type==='number'){i.min=min;i.max=max;i.onchange=()=>{if(!i.value||!Number.isFinite(+i.value))return;i.value=Math.max(min,Math.min(max,+i.value));fn(+i.value);dirty();refreshBubblePreview()}}else{i.oninput=()=>{fn(i.value);dirty();refreshBubblePreview()}}return i}
 function asset(p,id,label){let div=el('div',undefined,p);div.className='dialogue-asset-row';const l=el('label',label,div),i=el('input',undefined,l);i.type='file';i.accept='image/png,image/jpeg,image/webp';i.setAttribute('aria-label',label);if(overrides[id]){const im=el('img',undefined,div);im.src=overrides[id];im.alt=label}i.onchange=async()=>{try{const f=i.files[0];if(!f)return;if(f.size>20*1024*1024)throw Error('图片最大 20 MB');await applyMaterial(id,await optimizeImage(f,id,false));await saveAllConfig('替换主线素材');mainStoryPanel()}catch(err){status.textContent='导入失败：'+err.message}};const rm=button('恢复默认素材',async()=>{if(!confirm('恢复该素材默认表现？'))return;delete overrides[id];materials[id]=null;await save();mainStoryPanel()},div);rm.disabled=!overrides[id]}
 el('h3','1 / 公共气泡');
 el('p','玩家气泡跟随角色，电视及敲门气泡固定在物件位置；同一时刻只播放一条气泡。剧情气泡按顺序播放。');
 const bprev=el('div');bprev.style.cssText='background:#151c20;padding:22px;min-height:90px;display:grid;place-items:center;';const bubble=el('div','气泡预览',bprev);
 function refreshBubblePreview(){const s=mainStoryConfig.skin;Object.assign(bubble.style,{width:s.width+'px',maxWidth:'100%',fontSize:s.fontSize+'px',backgroundColor:s.background,color:s.text,border:'1px solid '+s.border,borderRadius:s.radius+'px',padding:'10px',textAlign:'center',opacity:s.opacity/100,backgroundImage:overrides.search_story_bubble?'url("'+overrides.search_story_bubble+'")':'none',backgroundSize:'100% 100%'});bubble.textContent=mainStoryConfig.bubbles.collected.text}
 refreshBubblePreview();const fields=el('div');fields.className='editor-fields';
 for(const [k,label,min,max] of [['width','气泡宽度 px',95,500],['fontSize','字体大小 px',10,32],['opacity','整体透明度 %',10,100],['radius','圆角',0,30],['offsetY','距锚点高度',-50,80]])input(fields,label,mainStoryConfig.skin[k],val=>mainStoryConfig.skin[k]=val,'number',min,max);
 for(const [k,label] of [['background','背景色'],['text','文字颜色'],['border','边框颜色']])input(fields,label,mainStoryConfig.skin[k],val=>mainStoryConfig.skin[k]=val,'color');
 asset(v,'search_story_bubble','统一气泡背景（选填）');
 for(const [id,def] of Object.entries(STORY_BUBBLES)){const wrap=el('div');wrap.className='module-test-card';el('strong',def.name,wrap);const l=el('label','文案',wrap),ta=el('textarea',undefined,l);ta.rows=2;ta.value=mainStoryConfig.bubbles[id].text;ta.style.cssText='display:block;width:100%;background:#171b1e;color:#eee;padding:8px;border:1px solid #667;border-radius:4px';ta.oninput=()=>{mainStoryConfig.bubbles[id].text=ta.value;dirty();refreshBubblePreview()};if(id!=='knock')input(wrap,'显示时间（秒）',mainStoryConfig.bubbles[id].seconds,val=>mainStoryConfig.bubbles[id].seconds=val,'number',1,20);else el('p','敲门气泡持续至玩家开门；文案可改。',wrap)}
 el('h3','2 / 小刀场景交互');
 el('p','第一位访客结束后才出现；靠近按 E 获取，小刀点位和素材均可调节。未上传图片时使用白色交互提示。');
 const kf=el('div');kf.className='editor-fields';for(const [k,label,min,max] of [['x','世界 X',40,940],['y','世界 Y',40,600],['range','交互范围',12,100],['size','尺寸 px',12,90]])input(kf,label,mainStoryConfig.knife[k],val=>mainStoryConfig.knife[k]=val,'number',min,max);
 asset(v,'search_story_knife','小刀俯视素材（选填）');
 el('h3','3 / 访客对话与近景');
 el('p','选择轮次后逐条添加对话。普通对话仅点击继续；开场对话结束后出现给糖 / 不给糖选项，对应播放各自结果对话。每轮分别配置门外背景和三种角色外貌。外貌切换可绑定每段对话；未设置的外貌回退外貌1。正式游戏按顺序启用轮次，开发者模式可连续测试占位轮次。时刻为可修改的暂定节点，不是实时钟表。');
 let toolbar=el('div');toolbar.className='editor-toolbar';const sel=el('select',undefined,toolbar);sel.setAttribute('aria-label','编辑访客轮次');for(let i=0;i<8;i++){const o=el('option',mainStoryConfig.visitors[i].name,sel);o.value=i}sel.value=storyEditorRound;sel.onchange=()=>{storyEditorRound=+sel.value;mainStoryPanel()};
 const r=mainStoryConfig.visitors[storyEditorRound];input(v,'访客名称',r.name,val=>{if(val.trim())r.name=val;sel.options[storyEditorRound].textContent=r.name});
 const enabled=el('label','',v),check=el('input',undefined,enabled);check.type='checkbox';check.checked=r.enabled;check.disabled=storyEditorRound===0;check.onchange=()=>{r.enabled=check.checked;dirty()};enabled.append(document.createTextNode(' 正常游戏启用本轮（首轮固定启用；后续需逐轮启用）'));
 const time=input(v,'到访时间（暂定 HH:MM）',r.time,()=>{},'time');time.onchange=()=>{if(/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(time.value)){r.time=time.value;dirty()}};
 input(v,'本轮结束后等待下一轮（秒）',r.gap,val=>r.gap=val,'number',0,120);
 asset(v,'search_visitor_'+(storyEditorRound+1)+'_background','访客全屏近景（建议 16:10）');el('p','未上传本轮背景时沿用前一轮最近的背景；可按黄昏、入夜、深夜分别替换。背景建议不含访客人物。');
 el('h4','角色三种外貌（透明 PNG / WebP）');
 const aBar=el('div');aBar.className='editor-toolbar';const aSelect=el('select',undefined,aBar);aSelect.setAttribute('aria-label','预览外貌');for(let j=1;j<=3;j++){const o=el('option','外貌 '+j,aSelect);o.value=j}aSelect.value=storyEditorAppearance;aSelect.onchange=()=>{storyEditorAppearance=+aSelect.value;mainStoryPanel()};
 const aPreview=el('div');aPreview.className='visitor-appearance-preview';
 function refreshActor(){aPreview.replaceChildren();const bg=visitorBackground(storyEditorRound);if(bg){const im=el('img',undefined,aPreview);im.src=bg;im.style.cssText='width:100%;height:100%;inset:0;object-fit:contain'}const slot=storyEditorAppearance,id=visitorAsset(storyEditorRound,slot);const url=overrides[id];if(url){const ar=r.appearanceLayout[slot-1],im=el('img',undefined,aPreview);im.src=url;im.style.cssText='object-fit:contain;left:'+ar.x+'%;top:'+ar.y+'%;width:'+ar.w+'%;height:'+ar.h+'%'}else{const t=el('p','外貌 '+slot+' 待上传',aPreview);t.style.cssText='text-align:center;position:absolute;top:40%;width:100%'}}
 refreshActor();
 for(let j=1;j<=3;j++)asset(v,visitorAsset(storyEditorRound,j),'外貌 '+j+' · 角色素材');
 const aFields=el('div');aFields.className='editor-fields';const ar=r.appearanceLayout[storyEditorAppearance-1];for(const [k,label,min,max] of [['x','当前外貌 X %',-100,100],['y','当前外貌 Y %',-100,100],['w','当前外貌宽度 %',1,250],['h','当前外貌高度 %',1,250]])input(aFields,label,ar[k],val=>{ar[k]=val;refreshActor()},'number',min,max);
 function appearanceInput(parent,label,value,fn){const l=el('label',label,parent);const select=el('select',undefined,l);select.setAttribute('aria-label',label);for(let j=0;j<=3;j++){const o=el('option',j===0?'保持原外貌':'外貌 '+j,select);o.value=j}select.value=value||0;select.onchange=()=>{fn(+select.value);dirty()};return select}
 appearanceInput(v,'进入选择时的外貌',r.choiceAppearance,val=>r.choiceAppearance=val);appearanceInput(v,'给糖后默认外貌',r.giveAppearance,val=>r.giveAppearance=val);appearanceInput(v,'不给糖后默认外貌',r.refuseAppearance,val=>r.refuseAppearance=val);

 function sequence(key,title){const wrap=el('div');wrap.className='module-test-card';el('h4',title,wrap);const content=el('div',undefined,wrap);
  function list(){content.replaceChildren();r[key].forEach((line,i)=>{const row=el('div',undefined,content);row.className='story-line-editor';const who=el('input',undefined,row);who.value=line.speaker;who.placeholder='说话人';who.setAttribute('aria-label',title+' '+(i+1)+' 说话人');who.oninput=()=>{line.speaker=who.value;dirty()};const text=el('textarea',undefined,row);text.value=line.text;text.placeholder='对话内容';text.setAttribute('aria-label',title+' '+(i+1)+' 内容');text.oninput=()=>{line.text=text.value;dirty()};appearanceInput(row,title+' '+(i+1)+' 外貌',line.appearance,val=>line.appearance=val);button('↑',()=>{if(i>0){[r[key][i-1],r[key][i]]=[r[key][i],r[key][i-1]];dirty();list()}},row).disabled=i===0;button('↓',()=>{if(i<r[key].length-1){[r[key][i+1],r[key][i]]=[r[key][i],r[key][i+1]];dirty();list()}},row).disabled=i===r[key].length-1;button('删除',()=>{r[key].splice(i,1);dirty();list()},row)});if(!r[key].length)el('p','暂无对话段落',content)}
  list();button('添加'+title,()=>{if(r[key].length>=40)return;r[key].push({speaker:'',text:'',appearance:0});dirty();list()},wrap)
 }
 sequence('intro','开场对话');input(v,'给糖按钮文案',r.giveLabel,val=>{if(val.trim())r.giveLabel=val});input(v,'不给糖按钮文案',r.refuseLabel,val=>{if(val.trim())r.refuseLabel=val});sequence('give','给糖后对话');sequence('refuse','不给糖后对话');
 const thought=el('div');thought.className='module-test-card';el('h4','访客离开后的玩家心理气泡',thought);el('p','回到俯视视角才显示；可按给糖 / 不给糖条件分别添加，留空则不显示。所有气泡播完后才开始等待下一轮。第一轮结束仍先找小刀。',thought);const thoughtList=el('div',undefined,thought);
 function renderThoughts(){thoughtList.replaceChildren();r.post.forEach((q,i)=>{const row=el('div',undefined,thoughtList);row.className='module-test-card';const when=el('select',undefined,row);when.setAttribute('aria-label','气泡 '+(i+1)+' 触发条件');for(const [val,t] of [['all','无论选择'],['give','仅给糖'],['refuse','仅不给糖']]){const o=el('option',t,when);o.value=val}when.value=q.when;when.onchange=()=>{q.when=when.value;dirty()};const ta=el('textarea',undefined,row);ta.value=q.text;ta.placeholder='玩家心理活动（留空跳过）';ta.setAttribute('aria-label','离开后气泡 '+(i+1));ta.style.cssText='display:block;width:100%;min-height:62px;background:#171b1e;color:#eee;padding:8px';ta.oninput=()=>{q.text=ta.value;dirty()};input(row,'显示时间（秒）',q.seconds,val=>q.seconds=val,'number',1,20);button('上移',()=>{if(i>0){[r.post[i-1],r.post[i]]=[r.post[i],r.post[i-1]];dirty();renderThoughts()}},row).disabled=i===0;button('下移',()=>{if(i<r.post.length-1){[r.post[i+1],r.post[i]]=[r.post[i],r.post[i+1]];dirty();renderThoughts()}},row).disabled=i===r.post.length-1;button('删除',()=>{r.post.splice(i,1);dirty();renderThoughts()},row)});if(!r.post.length)el('p','当前未配置气泡。',thoughtList)}
 renderThoughts();button('添加离开后气泡',()=>{if(r.post.length>=20)return;r.post.push({text:'',seconds:4,when:'all'});dirty();renderThoughts()},thought);
 let actions=el('div');actions.className='editor-toolbar';button('预览当前访客（不消耗糖果）',()=>openVisitorDialog(storyEditorRound,true),actions);button('保存主线与访客配置',save,actions);
 button('返回模块测试',moduleTestPanel,actions);
}
