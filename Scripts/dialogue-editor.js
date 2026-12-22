let selectedDialogue='dog.wake';
function dialoguePanel(){
 const v=$('fileView');v.replaceChildren();$('fileTitle').textContent='Dialogue / 剧情文字与全局皮肤';
 const el=(tag,t,parent=v)=>{let e=document.createElement(tag);if(t)e.textContent=t;parent.append(e);return e};
 el('p','所有剧情对话共用一套皮肤。文字按剧情节点单独修改；修改按钮文案不改变分支逻辑。');
 const status=el('p','修改后请保存到浏览器，完整工程导出包含文字和皮肤。');
 const preview=el('div');preview.className='dialogue-editor-preview';
 function refresh(){preview.replaceChildren();if(selectedDialogue==='dog.hungry'){const p=searchPoints.find(x=>x.id==='doghouse'),h=p?.hotspots.find(x=>x.type==='dog');const bg=overrides.search_doghouse_background,monster=overrides.search_doghouse_2_open;if(bg)preview.style.backgroundImage='url("'+bg+'")';else preview.style.backgroundImage='';if(h&&monster){let im=el('img','',preview);im.className='dialogue-preview-monster';im.src=monster;Object.assign(im.style,{left:(h.openX??0)+'%',top:(h.openY??0)+'%',width:(h.openW??100)+'%',height:(h.openH??100)+'%'})}}else preview.style.backgroundImage='';renderStoryDialogue(preview,selectedDialogue,{}, {result:!selectedDialogue.startsWith('dog.')});}
 function dirty(){status.textContent='已修改，尚未保存。';refresh()}
 const bar=el('div');bar.className='editor-toolbar';let select=el('select','',bar);select.setAttribute('aria-label','剧情节点');for(const [key,x] of Object.entries(DIALOGUE_DEFAULTS)){const o=el('option',x.name,select);o.value=key}select.value=selectedDialogue;select.onchange=()=>{selectedDialogue=select.value;dialoguePanel()};
 el('h3','剧情文字');
 const d=dialogueText(selectedDialogue);
 const fields=el('div');fields.className='editor-fields';
 function editText(label,val,fn,isButton=false){const l=el('label',label,fields),input=el(isButton?'input':'textarea','',l);input.value=val;input.maxLength=isButton?100:800;if(!isButton)input.rows=2;input.setAttribute('aria-label',label);input.oninput=()=>{if(isButton&&!input.value.trim())return;fn(input.value);dirty()}}
 function override(){return dialogueConfig.text[selectedDialogue]??={choices:{}}}
 for(const [key,label] of [['title','标题 / 旁白'],['body','正文'],['caption','结局提示']])if(Object.hasOwn(d,key))editText(label,d[key],v=>override()[key]=v);
 for(const [key,value] of Object.entries(d.choices))editText('按钮 · '+key,value,v=>{const o=override();(o.choices??={})[key]=v},true);
 let restore=el('button','恢复当前剧情默认文字');restore.onclick=()=>{if(confirm('恢复当前节点文字？')){delete dialogueConfig.text[selectedDialogue];dialoguePanel();$('dialogueSaveStatus').textContent='已修改，尚未保存。'}};
 el('h3','全局皮肤图片');
 el('p','透明 PNG / WebP 推荐。未替换的悬停或按下状态会沿用普通按钮皮肤。图片适配各相同组件的实际尺寸。');
 for(const [key,label] of Object.entries({panel:'对话框背景 / 边框',button:'按钮 · 普通状态',hover:'按钮 · 悬停状态（可选）',pressed:'按钮 · 按下状态（可选）'})){
  const id=DIALOGUE_ASSETS[key],wrap=el('div');wrap.className='dialogue-asset-row';const l=el('label',label,wrap);const input=el('input','',l);input.type='file';input.accept='image/png,image/jpeg,image/webp';input.setAttribute('aria-label',label);
  if(overrides[id]){const im=el('img','',wrap);im.src=overrides[id];im.alt=label}
  input.onchange=async()=>{try{const f=input.files[0];if(!f)return;if(f.size>20*1024*1024)throw Error('图片最大 20 MB');await applyMaterial(id,await optimizeImage(f,id,false));dirty();await saveAllConfig('替换全局剧情皮肤');dialoguePanel();$('dialogueSaveStatus').textContent='皮肤已替换并保存。'}catch(e){status.textContent='保存失败：'+e.message}};
  const rm=el('button','恢复默认图片',wrap);rm.disabled=!overrides[id];rm.onclick=()=>{if(confirm('恢复该皮肤的默认外观？')){delete overrides[id];materials[id]=null;dialoguePanel();$('dialogueSaveStatus').textContent='已修改，尚未保存。'}};
 }
 if(selectedDialogue==='dog.hungry'){
  el('h3','怪物限时选择与演出');
  el('p','玩家仅看到进度条；倒计时数值只在此处配置。超时按逃跑分支处理。编辑预览不倒计时。');
  const e=dialogueConfig.dogEffects??={...DOG_EFFECT_DEFAULTS},fx=el('div');fx.className='editor-fields';
  for(const [key,label,min,max] of [['seconds','选择时限（秒）',2,60],['fadeMs','单次渐暗/渐亮（ms）',0,1000],['barHeight','进度条高度（px）',3,24],['dangerOpacity','红色警示强度 %',0,100]]){const l=el('label',label,fx),i=el('input','',l);i.type='number';i.min=min;i.max=max;i.value=e[key];i.onchange=()=>{if(!i.value||!Number.isFinite(+i.value))return;e[key]=Math.max(min,Math.min(max,+i.value));i.value=e[key];dirty()}}
  for(const [key,label] of [['barColor','进度条颜色'],['dangerColor','警示颜色']]){const l=el('label',label,fx),i=el('input','',l);i.type='color';i.value=e[key];i.oninput=()=>{e[key]=i.value;dirty()}}
 }
 el('h3','全局文字与尺寸');
 const labels={titleSize:'标题字号',bodySize:'正文字号',buttonSize:'按钮字号',width:'对话框宽度（px）',padding:'内边距（px）',radius:'圆角（px）',opacity:'背景及图片不透明度 %',bottom:'离底部距离 %',panelBorderWidth:'对话框边框宽度',buttonBorderWidth:'按钮边框宽度',buttonHeight:'按钮最小高度',centerX:'水平中心 X %',maxHeight:'最大高度占画面 %'};
 const skinFields=el('div');skinFields.className='editor-fields';
 for(const [k,label] of Object.entries({panel:'对话框底色',border:'边框颜色',title:'标题颜色',body:'正文颜色',button:'按钮底色',hover:'悬停底色',pressed:'按下底色',buttonText:'按钮文字',buttonBorder:'按钮边框'})){
  const l=el('label',label,skinFields),i=el('input','',l);i.type='color';i.value=dialogueConfig.skin[k];i.oninput=()=>{dialogueConfig.skin[k]=i.value;dirty()};
 }
 function layoutFields(parent,values){for(const [k,[min,max]] of Object.entries(DIALOGUE_LAYOUT_RANGES)){const l=el('label',labels[k],parent),i=el('input','',l);i.type='number';i.min=min;i.max=max;i.value=values[k]??dialogueConfig.skin[k];i.onchange=()=>{if(i.value===''||!Number.isFinite(+i.value))return;i.value=Math.max(min,Math.min(max,+i.value));values[k]=+i.value;dirty()}}}
 layoutFields(skinFields,dialogueConfig.skin);
 el('h3','当前剧情专属布局（不影响其他剧情的全局皮肤）');
 el('p','用于怪物怼脸等场景。只覆盖当前节点的尺寸、透明度和位置，图片与颜色仍全局共用。');
 const layout=dialogueConfig.layouts[selectedDialogue];
 const compact=el('button','应用紧凑半透明布局');compact.onclick=()=>{dialogueConfig.layouts[selectedDialogue]={...COMPACT_HUNGRY_LAYOUT};dialoguePanel();$('dialogueSaveStatus').textContent='专属布局已修改，请保存。'};
 const enable=el('button',layout?'恢复跟随全局布局':'启用当前剧情专属布局');enable.onclick=()=>{if(layout)delete dialogueConfig.layouts[selectedDialogue];else dialogueConfig.layouts[selectedDialogue]={};dialoguePanel();$('dialogueSaveStatus').textContent='已修改，请保存。'};
 if(layout){const local=el('div');local.className='editor-fields';layoutFields(local,layout)}
 const buttons=el('div');buttons.className='editor-toolbar';status.id='dialogueSaveStatus';
 const save=el('button','保存全部对话文字与皮肤',buttons);save.onclick=async()=>{try{await saveAllConfig('保存剧情文字与全局皮肤');status.textContent='已保存。刷新及导出后有效。'}catch(e){status.textContent='保存失败：'+e.message}};
 const reset=el('button','恢复全局样式参数',buttons);reset.onclick=()=>{if(confirm('仅恢复颜色、字号和尺寸；保留已导入的图片及剧情文字？')){dialogueConfig.skin={...DIALOGUE_SKIN};dialoguePanel();$('dialogueSaveStatus').textContent='已修改，尚未保存。'}};
 el('button','导出完整工程',buttons).onclick=configPanel;
 refresh();
}
