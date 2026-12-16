// IndexedDB project storage: one atomic snapshot, no image payload in LocalStorage.
const DB_NAME='unsafe-house-project-v042', STORE='snapshots';
const formatBytes=n=>n<1024?`${n} B`:n<1048576?`${(n/1024).toFixed(1)} KB`:`${(n/1048576).toFixed(2)} MB`;
function dataBytes(url){let b=url.split(',')[1]||'';return Math.floor(b.length*3/4)-(b.endsWith('==')?2:b.endsWith('=')?1:0)}
function assetSummary(){return `已导入 ${Object.keys(overrides).length} 项 · 图片原始大小 ${formatBytes(Object.values(overrides).reduce((a,v)=>a+dataBytes(v),0))}`}
function dataBlob(url){const [head,b64]=url.split(',');const raw=atob(b64),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return new Blob([bytes],{type:head.slice(5).split(';')[0]})}
function blobData(blob){return new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(blob)})}
let dbPromise;
function openProjectDB(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{let r=indexedDB.open(DB_NAME,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('数据库被其他页面占用'))}).catch(e=>{dbPromise=null;throw e});return dbPromise}
async function readProject(){const db=await openProjectDB();return new Promise((resolve,reject)=>{let tx=db.transaction(STORE,'readonly'),r=tx.objectStore(STORE).get('current');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function writeProject(snapshot){const db=await openProjectDB();return new Promise((resolve,reject)=>{let tx=db.transaction(STORE,'readwrite');tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error||Error('保存事务中断'));tx.onerror=()=>reject(tx.error||Error('数据库写入失败'));tx.objectStore(STORE).put(snapshot,'current')})}
let saveQueue=Promise.resolve();
function saveAllConfig(){const snapshot={version:1,revision:Date.now(),scene:sceneData(),materials:JSON.parse(JSON.stringify(materialSettings)),assets:Object.fromEntries(Object.entries(overrides).map(([k,v])=>[k,dataBlob(v)]))};const result=saveQueue.catch(()=>{}).then(()=>writeProject(snapshot));saveQueue=result;return result}
function legacyJSON(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch(e){return null}}
async function restoreProject(){await window.projectReady;let saved=null,dbError=null;try{saved=await readProject()}catch(e){dbError=e}
const bundle={assets:window.BUNDLED_ASSETS||{},scene:window.BUNDLED_SCENE,materials:window.BUNDLED_MATERIAL_SETTINGS,revision:window.BUNDLED_REVISION||0};
let chosen,fromDB=false;
if(saved&&saved.revision>=bundle.revision){chosen=saved;fromDB=true}else if(bundle.revision||Object.keys(bundle.assets).length){chosen=bundle}else{chosen={assets:legacyJSON('unsafe-house-v02-assets')||{},scene:legacyJSON('unsafe-house-v04-scene'),materials:legacyJSON('unsafe-house-v041-materials')}}
if(chosen.scene)loadScene(chosen.scene);loadMaterialSettings(chosen.materials);let failed=[];
for(const [id,val] of Object.entries(chosen.assets||{})){if(!Object.hasOwn(materialDefs,id))continue;try{let url=val instanceof Blob?await blobData(val):val;if(typeof url==='string'&&url.startsWith('Assets/')){let response=await fetch(url);if(!response.ok)throw Error('资源加载失败');url=await blobData(await response.blob())}if(typeof url!=='string'||!/^data:image\/(png|jpeg|webp);base64,/.test(url))throw Error('无效图片');await applyMaterial(id,url)}catch(e){failed.push(id)}}
if(failed.length)return '部分素材恢复失败：'+failed.join('、')+'。请保留原备份。';
if(dbError)return '已加载内嵌资源，但 IndexedDB 不可用：'+dbError.message+'；请使用完整 HTML 导出备份。';
if(!fromDB){try{await saveAllConfig()}catch(e){return '已加载资源，自动迁移保存失败：'+e.message+'；请导出 HTML 备份。'}}
return '资源恢复完成 · '+assetSummary()+' · IndexedDB';}
