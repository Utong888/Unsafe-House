// Runtime opening states: independent of furniture/editor configuration.
const openings=[...MAP.doors.map(([name,...segment],i)=>({id:['frontDoor','backDoor'][i],name,segment,kind:'door',open:i===1})),...MAP.windows.map(([name,...segment],i)=>({id:['livingWindow','bedroomWindow'][i],name,segment,kind:'window',open:true}))];
// A fixed collection of exterior wall runs; movable openings cut these runs.
// Interior passages remain unchanged.
const openingWalls=[
 ['porchRight','前廊 · 右墙',768,190,768,285],
 ['kitchenLeft','厨房 · 左墙',470,380,470,590],
 ['livingNorth','客厅 · 上墙',360,60,680,60],
 ['bedroomSouth','卧室 · 下墙',180,380,360,380],
 ['bedroomWest','卧室 · 左墙',180,220,180,380],
 ['livingEastNorth','客厅 · 右上墙',680,60,680,190],
 ['livingEastSouth','客厅 · 右下墙',680,285,680,380],
 ['kitchenEast','厨房 · 右墙',680,380,680,590],
 ['kitchenSouth','厨房 · 下墙',470,590,680,590],
 ['bathNorth','浴室 · 上墙',180,60,360,60],
 ['bathWest','浴室 · 左墙',180,60,180,220],
 ['porchNorth','前廊 · 上墙',680,190,768,190],
 ['porchSouth','前廊 · 下墙',680,285,768,285]
];
const fixedWallRuns=[[180,220,360,220],[360,380,470,380],[360,60,360,142],[360,184,360,275],[360,319,360,380],[535,380,680,380]];
const openingDefaults=[['porchRight',46,48],['kitchenLeft',104,48],['livingNorth',50,60],['bedroomSouth',80,60]];
const clampOpening=(v,min,max)=>Math.max(min,Math.min(max,v));
const openingArtDefaults=()=>({w:null,h:null,lock:true,rotation:0,offsetX:0,offsetY:0,pivotX:.5,pivotY:.75});
function defaultOpeningConfig(i){let [wall,center,width]=openingDefaults[i];return {wall,center,width,thickness:9,padding:0,range:44,art:{closed:openingArtDefaults(),open:openingArtDefaults()}}}
for(let i=0;i<openings.length;i++){const o=openings[i];o.config=defaultOpeningConfig(i);for(const state of ['closed','open']){const id='opening_'+o.id+'_'+state;materialDefs[id]=[o.name+' · '+(state==='open'?'打开':'关闭'),'#806048'];materials[id]=null}}
function openingAssetId(o,state){return 'opening_'+o.id+'_'+state}
function openingWall(o){return openingWalls.find(w=>w[0]===o.config.wall)}
function wallLength(w){return Math.hypot(w[4]-w[2],w[5]-w[3])}
function atWall(w,d){const length=wallLength(w);return [w[2]+(w[4]-w[2])*d/length,w[3]+(w[5]-w[3])*d/length]}
function openingSegment(config){const w=openingWalls.find(w=>w[0]===config.wall);return [...atWall(w,config.center-config.width/2),...atWall(w,config.center+config.width/2)]}
function cleanOpeningConfig(input,i){const d=defaultOpeningConfig(i),s=input||{},w=openingWalls.find(w=>w[0]===s.wall)||openingWalls.find(w=>w[0]===d.wall),L=wallLength(w),num=(v,f,min,max)=>Number.isFinite(v)?clampOpening(v,min,max):f;const min=openings[i].kind==='door'?32:24;let width=num(s.width,d.width,min,L-16);width=clampOpening(width,min,L-16);let center=clampOpening(Number.isFinite(s.center)?s.center:d.center,width/2+8,L-width/2-8);
 let cfg={wall:w[0],center,width,thickness:num(s.thickness,9,4,36),padding:num(s.padding,0,0,12),range:num(s.range,44,20,90),art:{}};
 for(const state of ['closed','open']){let a=s.art?.[state]||{};cfg.art[state]={w:Number.isFinite(a.w)?clampOpening(a.w,4,1000):null,h:Number.isFinite(a.h)?clampOpening(a.h,4,1000):null,lock:a.lock!==false,rotation:num(a.rotation,0,-180,180),offsetX:num(a.offsetX,0,-250,250),offsetY:num(a.offsetY,0,-250,250),pivotX:num(a.pivotX,.5,0,1),pivotY:num(a.pivotY,.75,0,1)};}
 return cfg;
}
function overlappingOpenings(configs){for(let i=0;i<configs.length;i++)for(let j=i+1;j<configs.length;j++){const a=configs[i],b=configs[j];if(a.wall===b.wall&&Math.abs(a.center-b.center)<(a.width+b.width)/2+12)return true}return false}
function rebuildOpeningWalls(){const walls=fixedWallRuns.map(w=>w.slice());for(const o of openings)o.segment=openingSegment(o.config);for(const w of openingWalls){let ranges=openings.filter(o=>o.config.wall===w[0]).map(o=>[o.config.center-o.config.width/2,o.config.center+o.config.width/2]).sort((a,b)=>a[0]-b[0]);let start=0;for(const [a,b] of ranges){if(a>start)walls.push([...atWall(w,start),...atWall(w,a)]);start=b}if(start<wallLength(w))walls.push([...atWall(w,start),...atWall(w,wallLength(w))])}MAP.walls.splice(0,MAP.walls.length,...walls);MAP.doors=openings.filter(o=>o.kind==='door').map(o=>[o.name,...o.segment]);MAP.windows=openings.filter(o=>o.kind==='window').map(o=>[o.name,...o.segment]);}
function openingConfigData(){return Object.fromEntries(openings.map(o=>[o.id,JSON.parse(JSON.stringify(o.config))]))}
function applyOpeningConfigs(data){const configs=openings.map((o,i)=>cleanOpeningConfig(data?.[o.id],i));if(overlappingOpenings(configs))throw Error('门窗开口互相重叠');configs.forEach((c,i)=>openings[i].config=c);rebuildOpeningWalls();}
function editOpeningConfig(o,next){const i=openings.indexOf(o),cfg=cleanOpeningConfig(next,i),all=openings.map((v,j)=>j===i?cfg:v.config);if(overlappingOpenings(all))throw Error('此位置与其他门窗重叠，请调整位置或开口宽度');o.config=cfg;rebuildOpeningWalls();}
function openingCollider(o){const s=o.segment.slice(),v=s[0]===s[2],pad=o.config.padding;if(v){s[1]-=pad;s[3]+=pad}else{s[0]-=pad;s[2]+=pad}return segmentRect(s,o.config.thickness)}
function openingMetrics(o,state){let a=o.config.art[state],im=materials[openingAssetId(o,state)],r=im?.width&&im?.height?im.width/im.height:1;let w=a.w??(o.segment[0]===o.segment[2]?45:o.config.width),h=a.h??(a.lock?w/r:45);return {w,h,r,...a,w,h}}
function openingAnchor(o,state){const a=o.config.art[state],s=o.segment,p=project((s[0]+s[2])/2,(s[1]+s[3])/2);return [p[0]+a.offsetX,p[1]+a.offsetY]}
function openingSpriteCorners(o,state){const m=openingMetrics(o,state),p=openingAnchor(o,state),a=m.rotation*Math.PI/180,c=Math.cos(a),s=Math.sin(a),x=-m.pivotX*m.w,y=-m.pivotY*m.h;return [[x,y],[x+m.w,y],[x+m.w,y+m.h],[x,y+m.h]].map(([u,v])=>[p[0]+u*c-v*s,p[1]+u*s+v*c])}
rebuildOpeningWalls();
function openingDistance(o,x=player.x,y=player.y){const [a,b,c,d]=o.segment;return Math.hypot(x-Math.max(Math.min(a,c),Math.min(Math.max(a,c),x)),y-Math.max(Math.min(b,d),Math.min(Math.max(b,d),y)))}
function openingObstacles(){return openings.filter(o=>o.kind==='window'||!o.open).map(openingCollider)}
function resetOpenings(frontOpen=false){for(const o of openings)o.open=o.id!=='frontDoor'||frontOpen;refreshObstacles();staticKey=groundKey='';forceGameDraw=true}
function changeOpening(o){if(!o||openingDistance(o)>o.config.range)return false;if(o.kind==='door'&&o.open&&openingDistance(o)<R+o.config.thickness/2+1){$('hint').textContent='请先离开门洞，再关门。';return false}o.open=!o.open;refreshObstacles();staticKey=groundKey='';forceGameDraw=true;$('hint').textContent=o.name+'：'+(o.open?'已打开':'已关闭');return true}
function wallVisualHeight(s){return flat?0:(s[1]===s[3]&&s[1]>200?15:26)}
function drawWall(s,height=wallVisualHeight(s)){const [x,y,w,h]=segmentRect(s,9),z=flat?0:height;if(whitebox){box(x,y,w,h,z);return}
 const p=(a,b,c=0)=>project(a,b,c);const side='#665449',edge='#392d27',top='#a18b71';
 if(z){poly([p(x,y+h),p(x+w,y+h),p(x+w,y+h,z),p(x,y+h,z)],side,edge);poly([p(x+w,y),p(x+w,y+h),p(x+w,y+h,z),p(x+w,y,z)],'#59483f',edge);line(x,y+h,x+w,y+h,'#47382e',2,2);line(x,y+h,x+w,y+h,'#ad977c',1,z-2)}
 poly([p(x,y,z),p(x+w,y,z),p(x+w,y+h,z),p(x,y+h,z)],top,edge);if(s[0]===s[2])line(x+w/2,y,x+w/2,y+h,'#b49a7e',1,z);else line(x,y+h/2,x+w,y+h/2,'#b49a7e',1,z);
}
// The structural frame uses the same wall height and thickness as its host.
function drawWindowFrame(o,paintGlass=true){
 const [x,y,a,b]=o.segment,vert=x===a,H=wallVisualHeight(o.segment),L=Math.hypot(a-x,b-y),half=4.5;
 const sill=flat?0:Math.max(4,Math.round(H*.32)),top=H,glassTop=Math.max(sill,top-3);
 const cap=whitebox?'#e3e3df':'#a18b71',face=whitebox?'#aab2b4':'#665449',edge=whitebox?'#657074':'#392d27',frame=whitebox?'#d1d4cf':'#8e7359';
 // Map a distance along the opening, a displacement through the wall, and height.
 const pt=(d,n,z)=>vert?project(x+n,y+d,z):project(x+d,y+n,z);
 const quad=(d1,d2,n1,n2,z,c)=>poly([pt(d1,n1,z),pt(d2,n1,z),pt(d2,n2,z),pt(d1,n2,z)],c,edge);
 const facade=(d1,d2,n,z1,z2,c)=>poly([pt(d1,n,z1),pt(d2,n,z1),pt(d2,n,z2),pt(d1,n,z2)],c,edge);
 if(flat){line(x,y,a,b,frame,9);if(paintGlass)line(x,y,a,b,o.open?'#273737':'#83acb7',5);return}
 // A solid, cutaway wall section beneath the window; it meets the neighboring wall.
 drawWall(o.segment,sill);
 // Align the top edge continuously with the adjacent wall cap.
 quad(0,L,-half,half,top,cap);
 if(!vert)facade(0,L,half,glassTop,top,face);
 const jamb=Math.min(4,L/6);
 for(const [d1,d2] of [[0,jamb],[L-jamb,L]]){
   if(!vert)facade(d1,d2,half,sill,top,frame);
   quad(d1,d2,-half,half,top,frame);
 }
 const [, ,u,v]=o.segment;
 if(!paintGlass)return;
 // Fill the visible opening's front plane: closed glass or an open dark recess.
 if(!vert){facade(jamb,L-jamb,half,sill,glassTop,o.open?'#293331':'#597b80');
   if(!o.open){
     facade(L/2-1,L/2+1,half+.05,sill,glassTop,'#ad987c');
     facade(jamb+1,L-jamb-1,half+.1,glassTop-1,glassTop,'#bbd2c7');
   }
 }else{line(x,y+jamb,u,v-jamb,o.open?'#283330':'#71999d',5,top-2);if(!o.open)line(x,(y+b)/2-1,u,(y+b)/2+1,'#d0b997',4,top-1);}
 if(o.open){
   // The two leaves swing perpendicular to the aperture; no animation required.
   const direction=vert?(x<=180?1:-1):(y===60?1:-1),reach=Math.min(16,L*.27)*direction;
   for(const d of [jamb,L-jamb]){const n=half+reach;poly([pt(d,half,sill),pt(d,n,sill),pt(d,n,glassTop),pt(d,half,glassTop)],'#6c9b97',edge);const p=pt(d,half,glassTop),q=pt(d,n,glassTop);ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.lineWidth=2;ctx.strokeStyle='#c2cdb6';ctx.stroke();}
 }
}
function drawDefaultOpening(o){const [x,y,a,b]=o.segment;const vert=x===a,len=Math.hypot(a-x,b-y),z=wallVisualHeight(o.segment);
 if(o.kind==='window'){drawWindowFrame(o,true);return;}
 const frame=whitebox?'#d1d4cf':'#49382e',wood=whitebox?'#789689':'#845b40';
 line(x,y,a,b,frame,10);
 if(o.open){line(x,y,a,b,'#a38b6b',3);const ex=vert?x+(o.id==='frontDoor'?-len:len):x,ey=vert?y:y+len;const top=flat?0:Math.max(20,z);if(flat){line(x,y,ex,ey,wood,5)}else{poly([project(x,y),project(ex,ey),project(ex,ey,top),project(x,y,top)],wood,'#38271e');line(x,y,ex,ey,'#c29968',3,top);line(x,y,ex,ey,'#593c2b',2,4);const t=.82,px=x+(ex-x)*t,py=y+(ey-y)*t,k=project(px,py,top*.43);ctx.fillStyle='#d4ae59';ctx.beginPath();ctx.arc(...k,2,0,Math.PI*2);ctx.fill();}}
 else{line(x,y,a,b,'#443024',11,z);line(x,y,a,b,wood,8,z);line(x,y,a,b,'#aa8053',2,z+1)}
}
function drawOpening(o){
 const state=o.open?'open':'closed',id=openingAssetId(o,state),im=materials[id];
 if(!flat&&!whitebox&&overrides[id]&&im){if(o.kind==='window')drawWindowFrame(o,false);const m=openingMetrics(o,state),p=openingAnchor(o,state);ctx.save();ctx.translate(...p);ctx.rotate(m.rotation*Math.PI/180);ctx.drawImage(im,-m.w*m.pivotX,-m.h*m.pivotY,m.w,m.h);ctx.restore();}
 else drawDefaultOpening(o);
 const [x,y,a,b]=o.segment,vert=x===a;
 // Text is a temporary accessibility/validation cue, not the only state signal.
 const p=project((x+a)/2+(vert?24:0),(y+b)/2+(vert?0:17));ctx.font='bold 11px system-ui';ctx.textAlign='center';const text=o.open?'开':'关';ctx.fillStyle='rgba(28,24,20,.85)';ctx.fillRect(p[0]-10,p[1]-11,20,15);ctx.fillStyle=o.open?'#e8c17f':'#c1e0d1';ctx.fillText(text,p[0],p[1]);
}
