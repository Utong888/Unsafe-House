function lightingPanel(){
 const v=$('fileView');v.replaceChildren();$('fileTitle').textContent='Lighting / 灯光与氛围';
 const el=(tag,text,parent=v)=>{let e=document.createElement(tag);if(text)e.textContent=text;parent.append(e);return e};
 el('p','使用静态灯光贴图，不实时计算阴影。暖光和冷色夜景可单独调节，家具素材不修改。');
 const preview=el('img');preview.id='scenePreview';preview.alt='灯光场景预览';
 const status=el('p','所有修改即时预览，完成后保存。');status.id='lightingStatus';
 const fields=el('div');fields.className='editor-fields';
 function refresh(){invalidateLight();draw();preview.src=canvas.toDataURL();status.textContent='已修改，尚未保存。'}
 function check(parent,label,val,fn){let l=el('label','',parent),i=el('input','',l);i.type='checkbox';i.checked=val;l.append(' '+label);i.onchange=()=>{fn(i.checked);refresh()}}
 function slider(parent,label,val,min,max,step,fn){let l=el('label',label+' ',parent),o=el('span',String(val),l),i=el('input','',l);i.type='range';i.min=min;i.max=max;i.step=step;i.value=val;i.oninput=()=>{o.textContent=i.value;fn(+i.value);refresh()}}
 function number(parent,label,val,min,max,fn){let l=el('label',label,parent),i=el('input','',l);i.type='number';i.min=min;i.max=max;i.value=val;i.onchange=()=>{if(!Number.isFinite(+i.value)||i.value==='')return;i.value=Math.max(min,Math.min(max,+i.value));fn(+i.value);refresh()}}
 check(fields,'启用环境灯光',lightingConfig.enabled,n=>lightingConfig.enabled=n);
 slider(fields,'室外暗度',lightingConfig.outdoor,0,.75,.01,n=>lightingConfig.outdoor=n);
 slider(fields,'室内暗度',lightingConfig.indoor,0,.65,.01,n=>lightingConfig.indoor=n);
 slider(fields,'灯光暖色强度',lightingConfig.warmth,0,1,.01,n=>lightingConfig.warmth=n);
 check(fields,'南瓜灯发光',lightingConfig.pumpkin,n=>lightingConfig.pumpkin=n);
 slider(fields,'南瓜灯范围',lightingConfig.pumpkinRadius,15,180,1,n=>lightingConfig.pumpkinRadius=n);
 slider(fields,'南瓜灯亮度',lightingConfig.pumpkinPower,0,1,.01,n=>lightingConfig.pumpkinPower=n);
 for(const l of lightingConfig.lights){el('h3',l.name);let f=el('div');f.className='editor-fields';check(f,'启用',l.enabled!==false,n=>l.enabled=n);number(f,'X 坐标',l.x,40,940,n=>l.x=n);number(f,'Y 坐标',l.y,40,610,n=>l.y=n);slider(f,'范围',l.radius,20,350,1,n=>l.radius=n);slider(f,'亮度',l.power,0,1,.01,n=>l.power=n);const lab=el('label','颜色',f),i=el('input','',lab);i.type='color';i.value=l.color;i.oninput=()=>{l.color=i.value;refresh()}}
 const actions=el('div');actions.className='editor-toolbar';const btn=(name,fn)=>{let b=el('button',name,actions);b.onclick=fn};
 btn('恢复默认灯光参数',()=>{loadLighting(null);lightingPanel()});
 btn('保存灯光与场景',async()=>{try{await saveAllConfig();status.textContent='已保存到浏览器。'}catch(e){status.textContent='保存失败：'+e.message}});
 btn('导出工程',configPanel);btn('返回游戏',()=>setDev(false));
 lightingPreview=true;$('lightingToggle').checked=true;refresh();status.textContent='调整灯光亮度、范围、位置及颜色，保存后随场景一起导出。';
}
