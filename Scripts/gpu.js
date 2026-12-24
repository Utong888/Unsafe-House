// PixiJS 7.4.3: keep the existing CPU art routines for editor snapshots,
// but upload static layers once and composite the moving player on the GPU.
(() => {
  const toggle = $('gpu');
  let renderer, stage, actors, labels, ground, hero, heroMarker, collision, visitor, visitorColor;
  let entries = [], sprites = [], textures = [], sceneKey = '', viewKey = '', lastDraw = '', band = -1;
  let failed = false;
  const W = canvas.width, H = canvas.height;
  // Reuse a raster scratch surface; crop to actual alpha bounds before upload.
  const scratch = document.createElement('canvas');
  scratch.width = W; scratch.height = H;
  const raster = scratch.getContext('2d', {willReadFrequently:true});
  let anchor = [500,300];

  function spriteFrom(source, x=0, y=0) {
    const t = PIXI.Texture.from(source);
    textures.push(t);
    const sprite = new PIXI.Sprite(t);
    sprite.position.set(x,y);
    return sprite;
  }
  function cropSprite(drawFn) {
    const previous = ctx; ctx = raster;
    try { raster.clearRect(0,0,W,H); drawFn(); } finally { ctx = previous; }
    const data = raster.getImageData(0,0,W,H).data;
    let l=W,r=-1,t=H,b=-1;
    for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(data[(y*W+x)*4+3]){
      if(x<l)l=x; if(x>r)r=x; if(y<t)t=y; if(y>b)b=y;
    }
    if(r<l) return new PIXI.Sprite(PIXI.Texture.EMPTY);
    const c=document.createElement('canvas'); c.width=r-l+1; c.height=b-t+1;
    c.getContext('2d').drawImage(scratch,l,t,c.width,c.height,0,0,c.width,c.height);
    return spriteFrom(c,l,t);
  }
  function cloneCanvas(c) {
    const copy=document.createElement('canvas'); copy.width=c.width;copy.height=c.height;
    copy.getContext('2d').drawImage(c,0,0); return copy;
  }
  function clearScene(){
    if(stage) for(const child of stage.removeChildren()) child.destroy({children:true,texture:false,baseTexture:false});
    for(const t of textures) t.destroy(true);
    textures=[];sprites=[];entries=[];sceneKey='';lastDraw='';band=-1;
  }
  function suspend(){
    window.gpuActive=false;
    if(renderer) renderer.view.style.display='none';
    canvas.style.display='';
    forceGameDraw=true;
  }
  window.suspendGPU=suspend;
  function fallback(error){
    console.warn('PixiJS WebGL unavailable, using Canvas 2D',error);
    failed=true;toggle.checked=false;toggle.title='WebGL 不可用，已切换 Canvas 2D；重新勾选可尝试恢复';
    suspend();
    if(renderer){try{clearScene();renderer.destroy(true)}catch(e){}}
    renderer=stage=null;
    groundKey=staticKey='';groundDirty=true;
  }
  function init(){
    if(!window.PIXI || !PIXI.utils.isWebGLSupported()) throw Error('WebGL unavailable');
    renderer=new PIXI.Renderer({width:W,height:H, resolution:1, antialias:false, backgroundColor:0x262e30, preserveDrawingBuffer:false});
    renderer.view.id='gpuMap';renderer.view.setAttribute('aria-label','房屋地图 GPU');
    renderer.view.tabIndex=0;
    canvas.insertAdjacentElement('afterend',renderer.view);
    renderer.view.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback(Error('WebGL context lost'))});
    stage=new PIXI.Container();
  }
  function rebuild(){
    clearScene();
    // Existing material and label rendering; these are baked only when scene changes.
    rebuildGround();rebuildStatic();
    groundKey=staticKey='';groundDirty=true;
    ground=spriteFrom(cloneCanvas(groundCache));
    labels=spriteFrom(cloneCanvas(labelLayer));
    actors=new PIXI.Container();
    const atmosphere=spriteFrom(cloneCanvas(buildLightTexture()));const markers=spriteFrom(cloneCanvas(renderSearchMarkers()));stage.addChild(ground,actors,atmosphere,markers,labels);
    entries=staticEntries.slice();
    sprites=entries.map(entry=>cropSprite(entry.draw));
    for(const s of sprites) actors.addChild(s);
    // Draw character once using the original art and relative screen anchor.
    const p={x:anchor[0],y:anchor[1]}, a=project(p.x,p.y);
    hero=cropSprite(()=>drawPlayer(p));hero.originX=hero.x-a[0];hero.originY=hero.y-a[1];actors.addChild(hero);visitor=new PIXI.Graphics();visitorColor=null;actors.addChild(visitor);
    collision=cropSprite(()=>{for(const [x,y,w,h] of obstacles)rect(x,y,w,h,'#e85d5260')});
    heroMarker=cropSprite(()=>{ctx.strokeStyle='#39d2ed';ctx.beginPath();ctx.ellipse(...a,R,R*(flat?.98:.88),0,0,7);ctx.stroke()});
    heroMarker.originX=heroMarker.x-a[0];heroMarker.originY=heroMarker.y-a[1];
    stage.addChild(collision,heroMarker);
    band=-1;perfRebuilds++;
  }
  toggle.addEventListener('change',()=>{
    failed=false;toggle.title='开启 PixiJS WebGL；关闭可比较原 Canvas 2D 渲染';
    if(!toggle.checked)suspend();
    forceGameDraw=true;
  });
  window.renderGPUFrame=()=>{
    if(!toggle.checked||failed)return false;
    const start=performance.now();
    try{
      if(!renderer)init();
      // Asset edits happen in the developer panel. Returning, restoring data,
      // or changing projection invalidates the GPU textures.
      const mode=String(flat)+'/'+String(whitebox);
      if(!sceneKey||mode!==viewKey||forceGameDraw){
        rebuild();sceneKey='ready';viewKey=mode;
      }
      let nextBand=0;
      while(nextBand<entries.length&&entries[nextBand].y<=player.y+R)nextBand++;
      if(nextBand!==band){actors.setChildIndex(hero,nextBand);band=nextBand}
      const a=visibleVisitor();visitor.visible=!!a;
      if(a){const c=mainStoryConfig.visitors[a.round].overheadColor,b=visitorBounce(a),v=project(a.x,a.y);
        if(visitorColor!==c+'/'+flat+'/'+b){visitor.clear();visitor.beginFill(0x263238,.33).drawEllipse(0,0,10,5).endFill();visitor.lineStyle(2,0x392c24).beginFill(parseInt(c.slice(1),16)).drawCircle(0,-(flat?0:11)-b,9).endFill();visitor.lineStyle(0).beginFill(0xe8d9c4).drawCircle(0,-(flat?0:22)-b,6.5).endFill();visitorColor=c+'/'+flat+'/'+b;}
        visitor.position.set(...v);
      }
      const key=player.x+'/'+player.y+'/'+debug+'/'+mode+'/'+visitorFrameKey();
      if(key!==lastDraw||forceGameDraw){
        const p=project(player.x,player.y);
        hero.position.set(p[0]+hero.originX,p[1]+hero.originY);
        heroMarker.position.set(p[0]+heroMarker.originX,p[1]+heroMarker.originY);
        collision.visible=heroMarker.visible=debug;
        renderer.render(stage);
        lastDraw=key;perfDraws++;perfSum+=performance.now()-start;
      }
      canvas.style.display='none';renderer.view.style.display='block';
      window.gpuActive=true;forceGameDraw=false;
      const text='坐标 '+Math.round(player.x)+', '+Math.round(player.y);
      if($('pos').textContent!==text)$('pos').textContent=text;
      return true;
    }catch(e){fallback(e);return false}
  };
})();
