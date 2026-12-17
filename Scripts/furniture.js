// Procedural illustrated placeholders, independent replaceable sprites. Ground anchor = bottom center.
const furnitureIds=MAP.objects.map((o,i)=>'furniture_'+i);
const furnitureDefaults={};
function furnitureTexture(i){const [n,x,y,w,h,z]=MAP.objects[i],c=document.createElement('canvas');c.width=Math.ceil(w+12);c.height=Math.ceil(h*.88+z+12);const g=c.getContext('2d');g.scale(c.width/(w+12),c.height/(h*.88+z+12));g.translate(6,6);const d=h*.88;const wood='#83563d',dark='#443127',cream='#d2bba0';
function r(x,y,w,h,col,rad=2){g.fillStyle=col;g.strokeStyle='#30251e88';g.lineWidth=.8;g.beginPath();g.roundRect(x,y,Math.max(1,w),Math.max(1,h),Math.min(rad,w/2,h/2));g.fill();g.stroke()}
function e(x,y,a,b,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()}
function b(x,y,w,d,z,col,side=dark){r(x,y+z,w,d,side);r(x,y,w,d,col);}
function panel(x,y,w,h,col=wood){r(x,y,w,h,col);r(x+3,y+3,w-6,h-6,'#6d4735');e(x+w*.8,y+h*.5,1.5,1.5,'#c1a16e')}
e(w/2,z+d-2,w*.54,Math.min(8,d*.3),'#17140e55');
if(n==='沙发'||n==='单人椅'){let col=n==='沙发'?'#8e4336':'#a3774c';b(0,z*.42,w,d,z*.5,col,'#50342b');r(0,0,w*.27,d+z*.45,col,5);for(let j=0;j<(n==='沙发'?3:1);j++){let len=d/(n==='沙发'?3:1);r(w*.28,j*len+z*.45,w*.65,len-2,'#a75e48',5)}r(0,z*.28,w,z*.35,col,4);r(0,d,w,z*.35,col,4);r(w*.32,z*.65,w*.35,13,'#c2a17a',4)}
else if(n==='床'){b(0,z*.65,w,d,z*.35,wood);r(3,z*.35,w-6,d,'#c9b59a',4);r(4,z*.45,w*.23,d-4,'#eee0c6',4);r(w*.28,z*.45,w*.67,d-4,'#965747',3);g.save();g.globalAlpha=.28;for(let k=w*.3;k<w*.94;k+=9)r(k,z*.45,3,d-5,'#f0c998',0);for(let k=z*.45;k<z*.45+d-5;k+=11)r(w*.28,k,w*.67,3,'#f0c998',0);g.restore();r(0,0,5,d+z*.65,wood)}
else if(n.includes('电视')){b(0,z*.45,w,d,z*.5,wood);for(let j=0;j<3;j++)panel(j*w/3+2,z*.5+d-9,w/3-4,13);r(w*.14,0,w*.72,z*.75,'#252b2c');r(w*.18,3,w*.64,z*.55,'#6b7775');for(let k=0;k<100;k++){let a=(k*37)%Math.floor(w*.6),bb=(k*19)%Math.max(1,Math.floor(z*.45));r(w*.2+a,4+bb,1,1,k%2?'#adb6ae':'#303c3d',0)}}
else if(n==='茶几'||n==='餐桌'){b(0,z*.3,w,d,z*.7,wood);r(3,z*.3+3,w-6,d-6,'#996c48');e(w*.5,z*.3+d*.45,10,8,'#59432e');for(let k=0;k<7;k++)e(w*.5+Math.cos(k*2)*6,z*.3+d*.45+Math.sin(k*2)*4,3,3,'#c88a37')}
else if(n==='浴缸'){b(0,z*.5,w,d,z*.5,'#d4c9b4','#908b80');r(5,z*.5+5,w-10,d-10,'#9caeaa',11);r(8,z*.5+8,w-16,d-16,'#aebfba',10);e(w/2,z*.5+d-13,3,2,'#535d5b')}
else if(n==='马桶'){r(3,0,w-6,z*.7,'#cfc5b4');e(w/2,z*.65+d*.45,w*.42,d*.45,'#e4dbcb');e(w/2,z*.65+d*.42,w*.28,d*.28,'#9aa9a5')}
else if(n.includes('洗手')||n.includes('水槽')){b(0,z*.25,w,d,z*.75,wood);r(0,z*.25,w,d,cream);r(w*.18,z*.25+d*.18,w*.64,d*.65,'#8d9b99',5);r(w*.25,z*.25+d*.25,w*.5,d*.5,'#53696c',4);r(w*.49,z*.25-3,3,9,'#a8afaa')}
else if(n==='冰箱'){b(0,0,w,d,z,'#b4b3a1','#8b8d83');r(2,z*.45,w-4,d+z*.5,'#c6c5b1');r(2,z*.45+d*.55,w-4,2,'#676b62');r(w*.8,z*.45+7,3,13,'#5c615c')}
else if(n==='灶台'){b(0,z*.3,w,d,z*.7,'#b3a28b');for(let j=0;j<4;j++){let a=w*(j%2?.7:.3),bb=z*.3+d*(j<2?.25:.65);e(a,bb,7,7,'#393634');e(a,bb,4,4,'#68625a')}r(4,z*.3+d,w-8,z*.55,'#33302b')}
else if(n==='狗窝'){b(0,z*.5,w,d,z*.5,wood);g.fillStyle='#594840';g.beginPath();g.moveTo(0,z*.5);g.lineTo(w*.5,0);g.lineTo(w,z*.5);g.lineTo(w,d*.7);g.lineTo(w*.5,d*.7-z*.5);g.lineTo(0,d*.7);g.closePath();g.fill();r(w*.28,d*.7,w*.44,z*.7,'#29241f',8)}
else if(n.includes('南瓜')){e(w/2,z+d*.48,w*.47,d*.48,'#ae5526');e(w*.4,z+d*.45,w*.22,d*.44,'#d17b32');e(w*.62,z+d*.45,w*.18,d*.44,'#c16b29');r(w*.48,z-3,3,8,'#64704a');e(w*.35,z+d*.4,2,2,'#f4b653');e(w*.65,z+d*.4,2,2,'#f4b653')}
else if(n.includes('花坛')){for(let j=0;j<15;j++){let a=(j*29)%Math.floor(w),bb=z+(j*13)%Math.floor(d);e(a,bb,8,6,'#465238');e(a,bb-3,4,3,['#87748c','#a88d72','#777c94'][j%3])}}
else if(n.includes('邮箱')){r(w*.45,z*.45,5,d+z*.5,wood);r(0,0,w,z*.65,'#777e7d',6);r(w*.75,2,3,z*.35,'#b04c38')}
else {b(0,0,w,d,z,wood);let count=n==='衣柜'?2:3;for(let j=0;j<count;j++)panel(j*w/count+1,z*.45,w/count-2,d+z*.48);if(n==='书架'||n==='工具架'){for(let j=0;j<3;j++){r(2,4+j*(d+z-8)/3,w-4,3,dark);for(let k=0;k<5;k++)r(3+k*(w-6)/5,7+j*(d+z-8)/3,(w-9)/5,Math.min(12,(d+z-8)/3-5),['#987750','#6f7560','#a16d47'][k%3],1)}}}
return c}
for(let i=0;i<MAP.objects.length;i++){let id=furnitureIds[i];materialDefs[id]=[MAP.objects[i][0]+' · '+(i+1),'#80583d'];materials[id]=furnitureDefaults[id]=furnitureTexture(i)}
// Artwork size is independent from the world footprint, height and collider.
function spriteMetrics(i){
  const o=MAP.objects[i],s=objectSettings[i]||{},id=furnitureIds[i],im=materials[id];
  const baseW=o[3]+12,baseH=o[4]*.88+o[5]+12;
  const iw=im?.naturalWidth||im?.width||baseW,ih=im?.naturalHeight||im?.height||baseH;
  const ratio=iw/ih;
  // Preserve existing furniture appearance; fix imported pumpkins by default.
  // New imports opt into aspect locking in assetPanel.
  const locked=s.spriteLock??false;
  let w=s.spriteW??baseW,h=s.spriteH??baseH;
  if(locked){const scale=Math.min(w/iw,h/ih);w=iw*scale;h=ih*scale}
  return {w,h,ratio,locked,pivotX:s.pivotX??.5,pivotY:s.pivotY??(1-6/baseH)}
}
function spriteCorners(i){
  const o=MAP.objects[i],s=objectSettings[i]||{},m=spriteMetrics(i),p=project(o[1]+o[3]/2,o[2]+o[4]),a=(s.rotation||0)*Math.PI/180;
  const c=Math.cos(a),b=Math.sin(a),x=-m.w*m.pivotX,y=-m.h*m.pivotY;
  return [[x,y],[x+m.w,y],[x+m.w,y+m.h],[x,y+m.h]].map(([u,v])=>[p[0]+u*c-v*b,p[1]+u*b+v*c])
}
function drawFurniture(i){
  let o=MAP.objects[i],[n,x,y,w,h,z]=o;
  if(whitebox||flat){box(x,y,w,h,z);txt(n,x+w/2,y+h/2+4,'#344146',11,z);return}
  let p=project(x,y+h),im=materials[furnitureIds[i]],s=objectSettings[i]||{},m=spriteMetrics(i);
  ctx.save();ctx.translate(p[0]+w/2,p[1]);ctx.rotate((s.rotation||0)*Math.PI/180);
  ctx.drawImage(im,-m.w*m.pivotX,-m.h*m.pivotY,m.w,m.h);ctx.restore()
}
