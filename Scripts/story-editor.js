// Developer-only editor for shared overhead bubbles, story pickup, and visitor dialogue sequences.
let storyEditorRound=0;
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
 el('p','选择轮次后逐条添加对话。普通对话仅点击继续；开场对话结束后出现给糖 / 不给糖选项，对应播放各自结果对话。每轮可使用一张完整近景美术。首轮接入正式开场流程，其余轮次可独立测试，尚未编排正式身份与时间。');
 let toolbar=el('div');toolbar.className='editor-toolbar';const sel=el('select',undefined,toolbar);sel.setAttribute('aria-label','编辑访客轮次');for(let i=0;i<8;i++){const o=el('option',mainStoryConfig.visitors[i].name,sel);o.value=i}sel.value=storyEditorRound;sel.onchange=()=>{storyEditorRound=+sel.value;mainStoryPanel()};
 const r=mainStoryConfig.visitors[storyEditorRound];input(v,'访客名称',r.name,val=>{if(val.trim())r.name=val;sel.options[storyEditorRound].textContent=r.name});asset(v,'search_visitor_'+(storyEditorRound+1)+'_background','访客全屏近景（建议 16:10）');
 function sequence(key,title){const wrap=el('div');wrap.className='module-test-card';el('h4',title,wrap);const content=el('div',undefined,wrap);
  function list(){content.replaceChildren();r[key].forEach((line,i)=>{const row=el('div',undefined,content);row.className='story-line-editor';const who=el('input',undefined,row);who.value=line.speaker;who.placeholder='说话人';who.setAttribute('aria-label',title+' '+(i+1)+' 说话人');who.oninput=()=>{line.speaker=who.value;dirty()};const text=el('textarea',undefined,row);text.value=line.text;text.placeholder='对话内容';text.setAttribute('aria-label',title+' '+(i+1)+' 内容');text.oninput=()=>{line.text=text.value;dirty()};button('↑',()=>{if(i>0){[r[key][i-1],r[key][i]]=[r[key][i],r[key][i-1]];dirty();list()}},row).disabled=i===0;button('↓',()=>{if(i<r[key].length-1){[r[key][i+1],r[key][i]]=[r[key][i],r[key][i+1]];dirty();list()}},row).disabled=i===r[key].length-1;button('删除',()=>{r[key].splice(i,1);dirty();list()},row)});if(!r[key].length)el('p','暂无对话段落',content)}
  list();button('添加'+title,()=>{if(r[key].length>=40)return;r[key].push({speaker:'',text:''});dirty();list()},wrap)
 }
 sequence('intro','开场对话');input(v,'给糖按钮文案',r.giveLabel,val=>{if(val.trim())r.giveLabel=val});input(v,'不给糖按钮文案',r.refuseLabel,val=>{if(val.trim())r.refuseLabel=val});sequence('give','给糖后对话');sequence('refuse','不给糖后对话');
 let actions=el('div');actions.className='editor-toolbar';button('预览当前访客（不消耗糖果）',()=>openVisitorDialog(storyEditorRound,true),actions);button('保存主线与访客配置',save,actions);
 button('返回模块测试',moduleTestPanel,actions);
}
