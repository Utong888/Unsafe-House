// IndexedDB project storage: one atomic snapshot, no image payload in LocalStorage.
const DB_NAME='unsafe-house-project-v042', STORE='snapshots';
const formatBytes=n=>n<1024?`${n} B`:n<1048576?`${(n/1024).toFixed(1)} KB`:`${(n/1048576).toFixed(2)} MB`;
function dataBytes(url){let b=url.split(',')[1]||'';return Math.floor(b.length*3/4)-(b.endsWith('==')?2:b.endsWith('=')?1:0)}
function assetSummary(){return `已导入 ${Object.keys(overrides).length} 项 · 图片原始大小 ${formatBytes(Object.values(overrides).reduce((a,v)=>a+dataBytes(v),0))}`}
function dataBlob(url){const [head,b64]=url.split(',');const raw=atob(b64),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return new Blob([bytes],{type:head.slice(5).split(';')[0]})}
function blobData(blob){return new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(blob)})}
let dbPromise;
function openProjectDB(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{let r=indexedDB.open(DB_NAME,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('数据库被其他页面占用'))}).catch(e=>{dbPromise=null;throw e});return dbPromise}
// Separate safe slot: old scripts can only overwrite "current", not this snapshot.
const SAFE_KEY='current-safe-v1', HISTORY_KEY='safe-history-v1', HISTORY_LIMIT=8;
let saveQueue=Promise.resolve(), activeSaveId=null, saveBlocked='正在读取存档', legacyRevision=null, replacementBusy=false;
function readKeys(keys){return openProjectDB().then(db=>new Promise((resolve,reject)=>{let tx=db.transaction(STORE,'readonly'),os=tx.objectStore(STORE),out={};for(let k of keys){let r=os.get(k);r.onsuccess=()=>out[k]=r.result}tx.oncomplete=()=>resolve(out);tx.onabort=()=>reject(tx.error||Error('读取存档失败'));tx.onerror=()=>reject(tx.error||Error('读取存档失败'))}))}
async function readProject(){let v=await readKeys([SAFE_KEY,'current']);return v[SAFE_KEY]||v.current}
function captureProject(){return {version:1,revision:Date.now(),scene:sceneData(),materials:JSON.parse(JSON.stringify(materialSettings)),assets:Object.fromEntries(Object.entries(overrides).map(([k,v])=>[k,dataBlob(v)]))}}
function newSaveId(){return globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)}
// Compare and write in the same IndexedDB transaction, including backup creation.
async function writeProject(snapshot,reason='手动保存'){const db=await openProjectDB();return new Promise((resolve,reject)=>{
 let tx=db.transaction(STORE,'readwrite'),os=tx.objectStore(STORE),r=os.get(SAFE_KEY),failure=null,committed;
 function abort(msg){failure=Error(msg);tx.abort()}
 tx.oncomplete=()=>{activeSaveId=committed.saveId;resolve(committed)};
 tx.onabort=()=>reject(failure||tx.error||Error('保存事务中断，旧存档仍保留'));
 tx.onerror=()=>{};
 r.onsuccess=()=>{
  const previous=r.result;
  if((previous?.saveId||null)!==activeSaveId){abort('另一页面已保存较新的工程。请先导出当前修改，再刷新页面，避免覆盖。');return}
  const old=os.get('current');old.onsuccess=()=>{
   if(!previous&&legacyRevision!==null&&old.result?.revision!==legacyRevision){abort('旧页面已修改存档，请关闭旧页面后刷新。');return}
   const h=os.get(HISTORY_KEY);h.onsuccess=()=>{
    const history=Array.isArray(h.result)?h.result:[];
    const prior=previous||old.result;
    if(prior&&!previous)os.put(prior,'safe-original-v1');
    if(prior){const id='safe-backup-'+newSaveId();os.put(prior,id);history.unshift({id,time:prior.revision||Date.now(),assets:Object.keys(prior.assets||{}).length,reason:prior.reason||'旧版存档'});}
    for(const entry of history.splice(HISTORY_LIMIT))os.delete(entry.id);
    committed={...snapshot,revision:Date.now(),saveId:newSaveId(),reason};
    os.put(history,HISTORY_KEY);os.put(committed,SAFE_KEY);
   };
  };
 };
})}
function queueSnapshot(snapshot,reason){const result=saveQueue.catch(()=>{}).then(()=>writeProject(snapshot,reason));saveQueue=result;return result}
function saveAllConfig(reason='编辑保存'){
 if(saveBlocked||replacementBusy)return Promise.reject(Error((saveBlocked||'正在恢复工程')+'；已阻止覆盖存档'));
 return queueSnapshot(captureProject(),reason)
}
function legacyJSON(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch(e){return null}}
function validateSnapshot(s){if(!s||s.version!==1||!s.scene||!s.assets||typeof s.assets!=='object'||Array.isArray(s.assets)||!s.materials||typeof s.materials!=='object'||Array.isArray(s.materials))throw Error('工程存档格式不完整')}
function defaultImage(id){if(id.startsWith('search_achievement_'))return achievementDefaultImage(id);return id.startsWith('search_')||id.startsWith('opening_')?null:furnitureDefaults[id]||texture(id)}
async function decodeProjectAssets(assets){const next={};for(const [id,val] of Object.entries(assets||{})){
 if(!Object.hasOwn(materialDefs,id)&&!/^furniture_\d+$/.test(id))throw Error('当前程序不识别素材 '+id+'；请使用匹配版本');
 let url=val instanceof Blob?await blobData(val):val;
 if(typeof url==='string'&&/^Assets\/(Materials|Furniture|Openings|Search)\/[\w]+\.(png|jpeg|webp)$/.test(url)){const response=await fetch(url);if(!response.ok)throw Error('资源加载失败：'+id);url=await blobData(await response.blob())}
 if(typeof url!=='string'||!/^data:image\/(png|jpeg|webp);base64,/.test(url))throw Error('无效图片：'+id);
 const im=await new Promise((resolve,reject)=>{const img=new Image;img.onload=()=>resolve(img);img.onerror=()=>reject(Error('图片无法读取：'+id));img.src=url});next[id]={url,im};
 }return next}
function applyDecoded(next,replace=true){if(replace)for(const id of Object.keys(overrides)){if(!Object.hasOwn(next,id)){delete overrides[id];materials[id]=defaultImage(id)}}for(const [id,{url,im}] of Object.entries(next)){if(!Object.hasOwn(materialDefs,id))throw Error('素材对应物件不存在：'+id);overrides[id]=url;materials[id]=im}}
function replaceMaterialSettings(ms){for(const k of Object.keys(materialSettings))delete materialSettings[k];loadMaterialSettings(ms)}
async function installSnapshot(s){validateSnapshot(s);const next=await decodeProjectAssets(s.assets);const before=sceneData(),oldMs=JSON.parse(JSON.stringify(materialSettings)),oldAssets={...overrides},oldImages={...materials};
 try{loadScene(s.scene);for(const id of Object.keys(next))if(!Object.hasOwn(materialDefs,id))throw Error('素材对应物件不存在：'+id);replaceMaterialSettings(s.materials);applyDecoded(next);refreshObstacles()}
 catch(e){loadScene(before);replaceMaterialSettings(oldMs);for(const id of Object.keys(overrides))delete overrides[id];Object.assign(overrides,oldAssets);Object.assign(materials,oldImages);refreshObstacles();throw e}
}
async function restoreProject(){
 // A broken or stale network bundle must never take precedence over browser data.
 let bundleError=null;const ready=window.projectReady.catch(e=>{bundleError=e});
 let values;try{values=await readKeys([SAFE_KEY,'current'])}catch(e){saveBlocked='无法读取 IndexedDB：'+e.message;await ready;throw Error(saveBlocked)}
 const saved=values[SAFE_KEY]||values.current;
 activeSaveId=values[SAFE_KEY]?.saveId||null;legacyRevision=values.current?.revision??null;
 let chosen=saved;
 if(!chosen){await ready;if(bundleError)throw bundleError;const old=legacyJSON('unsafe-house-v04-scene');const oldAssets=legacyJSON('unsafe-house-v02-assets')||{};chosen={version:1,scene:old||window.BUNDLED_SCENE||sceneData(),materials:legacyJSON('unsafe-house-v041-materials')||window.BUNDLED_MATERIAL_SETTINGS||{},assets:old?oldAssets:(window.BUNDLED_ASSETS||{})}}
 try{await installSnapshot(chosen)}catch(e){saveBlocked='存档读取不完整：'+e.message;throw Error(saveBlocked)}
 saveBlocked='';
 // First safe migration keeps the original legacy key untouched.
 if(!values[SAFE_KEY]){try{await saveAllConfig('首次安全迁移')}catch(e){saveBlocked='安全迁移失败：'+e.message;throw Error(saveBlocked)}}
 return '资源恢复完成 · '+assetSummary()+' · 安全存档';
}
async function listBackups(){let v=await readKeys([HISTORY_KEY]);return v[HISTORY_KEY]||[]}
async function restoreBackup(id){const s=(await readKeys([id]))[id];if(!s)throw Error('历史备份不存在');await replaceProjectSafely(s,'恢复历史备份',true)}
async function replaceProjectSafely(s,reason,recovery=false){
 if(replacementBusy)throw Error('正在恢复工程，请稍候');
 if(saveBlocked&&!recovery)throw Error(saveBlocked);
 if(saveBlocked&&recovery&&!activeSaveId&&legacyRevision===null)throw Error('未能读取当前存档，不能安全恢复');
 replacementBusy=true;const panel=document.getElementById('dev');if(panel)panel.inert=true;
 const prior=captureProject(),oldBlocked=saveBlocked;
 try{
  await saveQueue.catch(()=>{});
  await decodeProjectAssets(s.assets);validateSnapshot(s);
  // Preserve unsaved edits before replacing, but never save a known incomplete startup.
  if(!oldBlocked)await queueSnapshot(prior,'恢复前自动备份');
  await installSnapshot(s);
  await queueSnapshot(captureProject(),reason);
  saveBlocked='';
 }catch(e){await installSnapshot(prior);saveBlocked=oldBlocked;throw e}
 finally{replacementBusy=false;if(panel)panel.inert=false}
}
