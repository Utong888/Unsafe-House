let selectedDialogue='dog.wake';
function dialoguePanel(){
 const v=$('fileView');v.replaceChildren();$('fileTitle').textContent='Dialogue / 剧情文字与全局皮肤';
 const el=(tag,t,parent=v)=>{let e=document.createElement(tag);if(t)e.textContent=t;parent.append(e);return e};
 el('p','所有剧情对话共用一套皮肤。文字按剧情节点单独修改；修改按钮文案不改变分支逻辑。');
 const status=el('p','修改后请保存到浏览器，完整工程导出包含文字和皮肤。');
 const preview=el('div');preview.className='dialogue-editor-preview';
 function refresh(){preview.replaceChildren();renderStoryDialogue(preview,selectedDialogue,{}, {result:!selectedDialogue.startsWith('dog.')});}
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
 el('h3','全局文字与尺寸');
 const skinFields=el('div');skinFields.className='editor-fields';
 for(const [k,label] of Object.entries({panel:'对话框底色',border:'边框颜色',title:'标题颜色',body:'正文颜色',button:'按钮底色',hover:'悬停底色',pressed:'按下底色',buttonText:'按钮文字',buttonBorder:'按钮边框'})){
  const l=el('label',label,skinFields),i=el('input','',l);i.type='color';i.value=dialogueConfig.skin[k];i.oninput=()=>{dialogueConfig.skin[k]=i.value;dirty()};
 }
 for(const [k,label,min,max] of [['titleSize','标题字号',12,56],['bodySize','正文字号',10,42],['buttonSize','按钮字号',10,42],['width','对话框宽度（px）',260,1050],['padding','内边距（px）',8,55],['radius','圆角（px）',0,40],['opacity','背景不透明度 %',0,100],['bottom','离底部距离 %',2,25],['panelBorderWidth','对话框边框宽度',0,8],['buttonBorderWidth','按钮边框宽度',0,8],['buttonHeight','按钮最小高度',30,100]]){
  const l=el('label',label,skinFields),i=el('input','',l);i.type='number';i.min=min;i.max=max;i.value=dialogueConfig.skin[k];i.onchange=()=>{if(!i.value||!Number.isFinite(+i.value))return;i.value=Math.max(min,Math.min(max,+i.value));dialogueConfig.skin[k]=+i.value;dirty()};
 }
 const buttons=el('div');buttons.className='editor-toolbar';status.id='dialogueSaveStatus';
 const save=el('button','保存全部对话文字与皮肤',buttons);save.onclick=async()=>{try{await saveAllConfig('保存剧情文字与全局皮肤');status.textContent='已保存。刷新及导出后有效。'}catch(e){status.textContent='保存失败：'+e.message}};
 const reset=el('button','恢复全局样式参数',buttons);reset.onclick=()=>{if(confirm('仅恢复颜色、字号和尺寸；保留已导入的图片及剧情文字？')){dialogueConfig.skin={...DIALOGUE_SKIN};dialoguePanel();$('dialogueSaveStatus').textContent='已修改，尚未保存。'}};
 el('button','导出完整工程',buttons).onclick=configPanel;
 refresh();
}
