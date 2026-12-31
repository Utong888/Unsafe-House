// Shared dialogue content + one global skin. All narrative choices use this renderer.
const DIALOGUE_DEFAULTS={
 'night.front':{name:'夜间结局 · 前门',title:'死亡结局',body:'夜深了。你再也没有醒来。',choices:{load:'读取存档',restart:'重新开始'}},
 'night.living':{name:'夜间结局 · 客厅窗户',title:'死亡结局',body:'黑暗中，脚步声越来越近。',choices:{load:'读取存档',restart:'重新开始'}},
 'night.bedroom':{name:'夜间结局 · 卧室窗户',title:'死亡结局',body:'你没有等到天亮。',choices:{load:'读取存档',restart:'重新开始'}},
 'night.back':{name:'夜间结局 · 厨房后门',title:'死亡结局',body:'屋内响起了陌生的脚步声。',choices:{load:'读取存档',restart:'重新开始'}},
 'night.dog':{name:'夜间结局 · 看家犬',title:'死亡结局',body:'后院没有传来任何警告。',choices:{load:'读取存档',restart:'重新开始'}},
 'night.alarm':{name:'夜间结局 · 报警器',title:'死亡结局',body:'黑夜中，没有人听见你的呼救。',choices:{load:'读取存档',restart:'重新开始'}},
 'night.scissors':{name:'夜间结局 · 剪刀',title:'死亡结局',body:'警报突然消失。黑暗重新归于寂静。',choices:{load:'读取存档',restart:'重新开始'}},
 'night.safe':{name:'夜间结局 · 安全结局',title:'生存结局',body:'警报声划破了夜晚。你终于迎来了天亮。',choices:{restart:'重新开始本局'}},
 'safety.scissors':{name:'夜间 · 剪刀位置选择',title:'这把剪刀……',body:'',choices:{bedroom:'带回卧室',kitchen:'放回厨房'}},
 'safety.sleep':{name:'夜间 · 上床确认',title:'要上床睡觉吗？',body:'如果还有事情没做完，可以再检查一下。',choices:{yes:'上床睡觉',no:'再检查一下'}},
 'safety.pending':{name:'夜间 · 睡眠问询占位',title:'睡眠问询',body:'已进入睡眠流程。具体问询与完整结算规则待接入。',choices:{back:'返回安全检查'}},
 'safety.check.frontDoor':{name:'睡前检验 · 前门',title:'前门关好了吗？',body:'',choices:{yes:'是',no:'不是'}},
 'safety.check.backDoor':{name:'睡前检验 · 厨房后门',title:'厨房后门关好了吗？',body:'',choices:{yes:'是',no:'不是'}},
 'safety.check.livingWindow':{name:'睡前检验 · 客厅窗户',title:'客厅的窗户关好了吗？',body:'',choices:{yes:'是',no:'不是'}},
 'safety.check.bedroomWindow':{name:'睡前检验 · 卧室窗户',title:'卧室的窗户关好了吗？',body:'',choices:{yes:'是',no:'不是'}},
 'safety.check.dog':{name:'睡前检验 · 看家犬',title:'叫醒看家犬了吗？',body:'',choices:{yes:'是',no:'不是'}},
 'safety.check.alarm':{name:'睡前检验 · 家庭报警器',title:'家庭报警器安装好了吗？',body:'',choices:{yes:'是',no:'不是'}},
 'safety.check.scissors':{name:'睡前检验 · 剪刀',title:'桌子上的剪刀收好了吗？',body:'',choices:{yes:'是',no:'不是'}},
 'safety.review.complete':{name:'睡前检验 · 结算占位',title:'睡前问询结束',body:'结局演出待接入。',choices:{back:'返回安全检查（测试）'}},

 'dog.wake':{name:'狗窝 · 是否叫醒',title:'狗狗还在睡觉。',body:'要叫醒它吗？',choices:{wake:'叫醒狗狗',sleep:'不叫醒'}},
 'dog.hungry':{name:'狗窝 · 索糖',title:'它醒了。',body:'它盯着你手里的糖果。',choices:{feed:'喂它糖',refuse:'不喂糖'}},
 'dog.defer':{name:'狗窝 · 开局不叫醒',title:'让它继续睡吧。',body:'',choices:{back:'返回'}},
 'dog.refused-night':{name:'狗窝 · 晚间不叫醒',title:'让它继续睡吧。',body:'',choices:{back:'返回'}},
 'dog.fed':{name:'狗窝 · 喂糖后',title:'它安静下来了。',body:'可是它的眼睛……',choices:{back:'返回'}},
 'dog-death':{name:'结局 · 狗窝死亡',title:'死亡结局',body:'狗怪物袭击了你。',caption:'',choices:{load:'读取存档',restart:'重新开始'}},
 'window-death':{name:'结局 · 后院破窗',title:'死亡结局',body:'夜晚，后院无人守护。逃犯砸开窗户进入了房间。',caption:'后院破窗 · 结局测试',choices:{load:'读取存档',restart:'重新开始'}},
 'dog-protects':{name:'结局 · 狗怪物保护',title:'特殊剧情',body:'逃犯来到后院，狗怪物吞食了逃犯。',caption:'条件演示 · 不代表无条件通关',choices:{restart:'重新开始本局'}},
 'dog-ready':{name:'结局 · 后院安全',title:'后院安全状态已完成',body:'此次测试中逃犯没有到达后院。',caption:'最终结局仍需其余安全条件判定',choices:{restart:'重新开始本局'}}
};
const DIALOGUE_SKIN={panel:'#171310',border:'#a08a69',title:'#f0e3d3',body:'#d5c5b4',button:'#382c24',hover:'#554235',pressed:'#241b16',buttonText:'#fff7e6',buttonBorder:'#9e8669',titleSize:24,bodySize:16,buttonSize:16,width:560,padding:20,radius:4,opacity:94,bottom:9,panelBorderWidth:1,buttonBorderWidth:1,buttonHeight:42,centerX:50,maxHeight:90};
const DIALOGUE_LAYOUT_RANGES={titleSize:[12,56],bodySize:[10,42],buttonSize:[10,42],width:[160,1600],padding:[0,55],radius:[0,40],opacity:[0,100],bottom:[0,85],panelBorderWidth:[0,8],buttonBorderWidth:[0,8],buttonHeight:[20,100],centerX:[0,100],maxHeight:[10,95]};
const COMPACT_HUNGRY_LAYOUT={width:420,padding:8,opacity:45,bottom:1,titleSize:18,bodySize:13,buttonSize:13,buttonHeight:30,centerX:50,maxHeight:35,panelBorderWidth:0};
const DIALOGUE_ASSETS={panel:'search_ui_dialogue_panel',button:'search_ui_dialogue_button',hover:'search_ui_dialogue_hover',pressed:'search_ui_dialogue_pressed'};
for(const [key,id] of Object.entries(DIALOGUE_ASSETS)){materialDefs[id]=['全局对话 · '+key,'#362620'];materials[id]=null}
const DOG_EFFECT_DEFAULTS={seconds:8,fadeMs:250,barHeight:8,barColor:'#b94a3b',dangerColor:'#b31313',dangerOpacity:65};
let dialogueConfig={skin:{...DIALOGUE_SKIN},text:{},layouts:{},dogEffects:{...DOG_EFFECT_DEFAULTS}};
function dogEffects(){return {...DOG_EFFECT_DEFAULTS,...dialogueConfig.dogEffects}}
function dialogueData(){return JSON.parse(JSON.stringify(dialogueConfig))}
function loadDialogue(raw){
 const skin={...DIALOGUE_SKIN},text={};
 const ranges=DIALOGUE_LAYOUT_RANGES;
 for(const [k,v] of Object.entries(raw?.skin||{})){if(ranges[k]&&Number.isFinite(v))skin[k]=Math.max(ranges[k][0],Math.min(ranges[k][1],v));else if(typeof DIALOGUE_SKIN[k]==='string'&&typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))skin[k]=v;}
 for(const [id,d] of Object.entries(DIALOGUE_DEFAULTS)){let o=raw?.text?.[id];if(!o||typeof o!=='object')continue;let t={};for(const k of ['title','body','caption'])if(typeof o[k]==='string'&&Object.hasOwn(d,k))t[k]=o[k].slice(0,800);if(id==='dog-death'&&t.caption==='成就已解锁 · 名称待定')t.caption='';if(id==='safety.scissors'&&t.title==='剪刀怎么还放在这里……')delete t.title;t.choices={};for(const k of Object.keys(d.choices))if(typeof o.choices?.[k]==='string'&&o.choices[k].trim())t.choices[k]=o.choices[k].slice(0,100);if(Object.hasOwn(d.choices,'load')&&t.choices.restart==='重新开始本局')t.choices.restart='重新开始';text[id]=t;}
 const layouts={};for(const [id,rawLayout] of Object.entries(raw?.layouts||{})){if(!Object.hasOwn(DIALOGUE_DEFAULTS,id)||!rawLayout||typeof rawLayout!=='object')continue;const l={};for(const [k,v] of Object.entries(rawLayout))if(ranges[k]&&Number.isFinite(v))l[k]=Math.max(ranges[k][0],Math.min(ranges[k][1],v));layouts[id]=l;}const dogEffects={...DOG_EFFECT_DEFAULTS};for(const [k,min,max] of [['seconds',2,60],['fadeMs',0,1000],['barHeight',3,24],['dangerOpacity',0,100]])if(Number.isFinite(raw?.dogEffects?.[k]))dogEffects[k]=Math.min(max,Math.max(min,raw.dogEffects[k]));for(const k of ['barColor','dangerColor'])if(/^#[0-9a-f]{6}$/i.test(raw?.dogEffects?.[k]||''))dogEffects[k]=raw.dogEffects[k];dialogueConfig={skin,text,layouts,dogEffects};
}
function dialogueText(id){const d=DIALOGUE_DEFAULTS[id]||{title:'',body:'',choices:{}};const o=dialogueConfig.text[id]||{};return {...d,...o,choices:{...d.choices,...o.choices}}}
function styleDialogue(block,id){
 const s={...dialogueConfig.skin,...dialogueConfig.layouts[id]};for(const [k,v] of Object.entries(s)){let value=typeof v==='number'?(k==='opacity'?String(v/100):['bottom','centerX','maxHeight'].includes(k)?v+'%':v+'px'):v;block.style.setProperty('--dialogue-'+k,value)}
 for(const [key,id] of Object.entries(DIALOGUE_ASSETS)){const url=overrides[id];if(url)block.style.setProperty('--dialogue-'+key+'-image','url("'+url+'")');}
}
function renderStoryDialogue(stage,id,handlers={},options={}){
 const d=options.content||dialogueText(id),block=document.createElement('section');block.className='story-dialogue';block.dataset.dialogue=id;styleDialogue(block,id);
 if(options.result)block.classList.add('story-result');
 const panel=document.createElement('div');panel.className='story-panel';block.append(panel);
 if(d.caption){const cap=document.createElement('small');cap.textContent=d.caption;panel.append(cap)}
 if(d.title){const h=document.createElement('h2');h.textContent=d.title;panel.append(h)}
 if(d.body){const p=document.createElement('p');p.textContent=d.body;panel.append(p)}
 const actions=document.createElement('div');actions.className='story-actions';
 for(const [key,label] of Object.entries(d.choices)){if(options.preview&&key==='load')continue;const b=document.createElement('button');b.type='button';b.textContent=options.preview&&key==='restart'?'结束预览':label;b.dataset.choice=key;b.onclick=handlers[key]||(()=>{});actions.append(b)}
 if(id==='dog.hungry'){const e=dogEffects(),bar=document.createElement('div'),fill=document.createElement('div');bar.className='dog-choice-progress';bar.setAttribute('role','progressbar');bar.setAttribute('aria-label','选择剩余进度');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');bar.setAttribute('aria-valuenow','100');bar.style.setProperty('--dog-bar-height',e.barHeight+'px');bar.style.setProperty('--dog-bar-color',e.barColor);fill.className='dog-choice-fill';bar.append(fill);panel.append(bar)}
 if(options.advance){const hint=document.createElement('small');hint.className='story-advance-hint';hint.textContent='点击继续';panel.append(hint);panel.tabIndex=0;panel.setAttribute('role','button');panel.setAttribute('aria-label','继续对话');panel.onclick=options.advance;panel.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();options.advance()}}}else if(Object.keys(d.choices).length)panel.append(actions);stage.append(block);return block
}
