// Static atmosphere overlay shared by Canvas and Pixi: no per-frame light calculations.
const defaultLights=[
 {id:'living',name:'客厅顶灯',x:525,y:220,radius:180,power:.75,color:'#ffd89a',room:4},
 {id:'bath',name:'浴室灯',x:275,y:138,radius:95,power:.70,color:'#fff1cc',room:2},
 {id:'bed',name:'卧室灯',x:264,y:303,radius:120,power:.62,color:'#ffc995',room:3},
 {id:'kitchen',name:'厨房灯',x:572,y:475,radius:130,power:.72,color:'#ffdda3',room:5},
 {id:'porch',name:'前廊灯',x:726,y:240,radius:84,power:.70,color:'#ffc273',room:6}
];
const lightingDefaults=()=>({enabled:true,outdoor:.43,indoor:.23,warmth:.38,pumpkin:true,pumpkinRadius:58,pumpkinPower:.80,lights:defaultLights.map(x=>({...x}))});
let lightingConfig=lightingDefaults(),lightingPreview=true,lightRevision=0,lightCacheKey='';
const lightCanvas=document.createElement('canvas');lightCanvas.width=1120;lightCanvas.height=720;const lg=lightCanvas.getContext('2d');
const roomMask=document.createElement('canvas'),roomTint=document.createElement('canvas');for(const c of [roomMask,roomTint]){c.width=1120;c.height=720}const mg=roomMask.getContext('2d'),tg=roomTint.getContext('2d');
function cleanLighting(data){const d=lightingDefaults(),n=(v,f,min,max)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):f;
 if(!data||typeof data!=='object')return d;
 d.enabled=data.enabled!==false;d.outdoor=n(data.outdoor,d.outdoor,0,.75);d.indoor=n(data.indoor,d.indoor,0,.65);d.warmth=n(data.warmth,d.warmth,0,1);d.pumpkin=data.pumpkin!==false;d.pumpkinRadius=n(data.pumpkinRadius,d.pumpkinRadius,15,180);d.pumpkinPower=n(data.pumpkinPower,d.pumpkinPower,0,1);
 d.lights=d.lights.map(l=>{const s=data.lights?.find?.(x=>x?.id===l.id)||{};return {...l,x:n(s.x,l.x,40,940),y:n(s.y,l.y,40,610),radius:n(s.radius,l.radius,20,350),power:n(s.power,l.power,0,1),color:/^#[0-9a-fA-F]{6}$/.test(s.color||'')?s.color:l.color,enabled:s.enabled!==false}});
 return d;
}
function lightingData(){return JSON.parse(JSON.stringify(lightingConfig))}
function loadLighting(d){lightingConfig=cleanLighting(d);lightCacheKey='';lightRevision++}
function invalidateLight(){lightCacheKey='';lightRevision++;if(typeof forceGameDraw!=='undefined')forceGameDraw=true}
function lightRoomPath(g,room,margin=0){const [n,x,y,w,h]=room,p=project(x,y),q=project(x+w,y+h);g.rect(p[0]-1-margin*.12,p[1]-2-margin,q[0]-p[0]+2+margin*.24,q[1]-p[1]+3+margin+4)}
function lightColor(hex,alpha){return 'rgba('+parseInt(hex.slice(1,3),16)+','+parseInt(hex.slice(3,5),16)+','+parseInt(hex.slice(5,7),16)+','+alpha+')'}
function paintGlow(g,p,r,color,power,clipRoom=null){
 if(power<=0||r<=0)return;g.save();
 if(clipRoom!==null){g.beginPath();lightRoomPath(g,MAP.rooms[clipRoom]);g.clip()}
 const radiusY=r*(flat?.98:.88);g.translate(p[0],p[1]);g.scale(1,radiusY/r);
 // Lift the ambient shadow in a smooth light pool and lightly tint the illumination.
 g.globalCompositeOperation='destination-out';
 let grad=g.createRadialGradient(0,0,0,0,0,r);
 grad.addColorStop(0,'rgba(0,0,0,'+(power*.82)+')');grad.addColorStop(.42,'rgba(0,0,0,'+(power*.58)+')');grad.addColorStop(1,'rgba(0,0,0,0)');
 g.fillStyle=grad;g.fillRect(-r,-r,r*2,r*2);
 g.globalCompositeOperation='source-over';
 grad=g.createRadialGradient(0,0,0,0,0,r);let a=power*lightingConfig.warmth*(clipRoom===null?.52:.26);
 grad.addColorStop(0,lightColor(color,a));grad.addColorStop(.4,lightColor(color,a*.45));grad.addColorStop(1,lightColor(color,0));g.fillStyle=grad;g.fillRect(-r,-r,r*2,r*2);g.restore();
}
function buildLightTexture(){
 const pumpkins=MAP.objects.map((o,i)=>({o,i})).filter(({o,i})=>o[0].includes('南瓜')&&!objectSettings[i]?.hidden);
 const key=JSON.stringify([flat,whitebox,lightingPreview,lightingConfig,pumpkins.map(({o})=>o.slice(1,6))]);if(key===lightCacheKey)return lightCanvas;
 lightCacheKey=key;lightRevision++;lg.clearRect(0,0,1120,720);
 if(whitebox||!lightingPreview||!lightingConfig.enabled)return lightCanvas;
 // One continuous outdoor tone including the vignette/background; no exposed dark rectangle.
 lg.fillStyle='rgba(15,26,54,'+lightingConfig.outdoor+')';lg.fillRect(0,0,1120,720);
 // Feather the projected interior mask slightly around the wall tops so tall sprites
 // are not divided by an abrupt horizontal lighting seam.
 mg.clearRect(0,0,1120,720);mg.save();mg.filter='blur(6px)';mg.fillStyle='white';mg.beginPath();for(let i=2;i<=6;i++)lightRoomPath(mg,MAP.rooms[i],flat?0:28);mg.fill();mg.restore();
 lg.save();lg.globalCompositeOperation='destination-out';lg.drawImage(roomMask,0,0);lg.restore();
 tg.clearRect(0,0,1120,720);tg.drawImage(roomMask,0,0);tg.save();tg.globalCompositeOperation='source-in';tg.fillStyle='rgba(44,31,32,'+lightingConfig.indoor+')';tg.fillRect(0,0,1120,720);tg.restore();lg.drawImage(roomTint,0,0);
 // A slight dark edge inside the rooms, with soft falloff from the ambient centre.
 for(let i=2;i<=6;i++){const room=MAP.rooms[i],[,x,y,w,h]=room,a=project(x,y),b=project(x+w,y+h);lg.save();lg.beginPath();lightRoomPath(lg,room);lg.clip();
 let grad=lg.createLinearGradient(0,a[1],0,a[1]+20);grad.addColorStop(0,'rgba(26,22,26,.10)');grad.addColorStop(1,'rgba(26,22,26,0)');lg.fillStyle=grad;lg.fillRect(a[0],a[1],b[0]-a[0],20);
 lg.restore();}
 for(const l of lightingConfig.lights)if(l.enabled!==false)paintGlow(lg,project(l.x,l.y),l.radius,l.color,l.power,l.room);
 if(lightingConfig.pumpkin)for(const {o} of pumpkins)paintGlow(lg,project(o[1]+o[3]/2,o[2]+o[4]/2),lightingConfig.pumpkinRadius,'#ffad4e',lightingConfig.pumpkinPower);
 return lightCanvas;
}
