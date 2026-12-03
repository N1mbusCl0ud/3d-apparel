/* CONTROLLER: translates UI + canvas pointer interactions into Model updates, and re-renders
   every View on each model change so the 2D template and 3D mockup stay in sync in real time. */
export class ApparelController{
  constructor(model,three,c2d,ui,catalog){
    Object.assign(this,{m:model,three,c2d,ui,catalog});this.drag=null;
    model.on(()=>this.sync());
    ui.bind((n,v)=>this.handle(n,v));
    c2d.bind({down:p=>this.down(p),move:p=>this.move(p),up:()=>this.drag=null});
    this.sync();
  }
  sync(){const s=this.m.state,g=this.catalog.find(x=>x.id===s.garmentId);
    this.c2d.render(s,g);this.three.sync(s,g);this.ui.render(s)}
  addImage(file){const u=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{const k=220/Math.max(img.width,img.height);
      this.m.add({type:'image',img,x:256,y:256,w:img.width*k,h:img.height*k,s:1,rot:0});URL.revokeObjectURL(u)};
    img.src=u}
  handle(n,v){const m=this.m,s=m.state;({
    garment:()=>m.set({garmentId:v}),color:()=>m.set({color:v}),finish:()=>m.set({finish:v}),snap:()=>m.snap(),
    scale:()=>m.update(s.selectedId,{s:+v}),rot:()=>m.update(s.selectedId,{rot:v*Math.PI/180}),del:()=>m.remove(s.selectedId),
    brush:()=>m.set({brush:{...s.brush,on:!s.brush.on}}),bcolor:()=>m.set({brush:{...s.brush,color:v}}),bsize:()=>m.set({brush:{...s.brush,size:+v}}),
    spin:()=>m.set({autoRotate:v}),undo:()=>m.undo(),clear:()=>m.clearArt(),reset:()=>m.reset(),
    zoom:()=>this.three.zoom(v),view:()=>this.three.resetView(),
    text:()=>v.trim()&&m.add({type:'text',text:v.trim(),x:256,y:256,s:1,rot:0,color:s.brush.color}),
    image:()=>this.addImage(v),
    dl2d:()=>this.ui.download(this.c2d.exportPNG(),'apparel-template-2d.png'),
    dl3d:()=>this.ui.download(this.three.exportPNG(),'apparel-render-3d.png')}[n])()}
  /* Pointer interaction on the 2D canvas: draw / move / scale / rotate */
  down(p){const m=this.m,s=m.state;
    if(s.brush.on){this.drag={mode:'draw',l:m.add({type:'stroke',pts:[p],color:s.brush.color,size:s.brush.size})};return}
    const h=this.c2d.hit(p,s);if(!h.layer){m.set({selectedId:null});return}
    const l=h.layer;m.snap();m.set({selectedId:l.id});
    this.drag={mode:h.handle||'move',l,o:[p[0]-l.x,p[1]-l.y],d:Math.hypot(p[0]-l.x,p[1]-l.y)||1,s:l.s}}
  move(p){const d=this.drag;if(!d)return;const l=d.l;
    if(d.mode==='draw')l.pts.push(p);
    else if(d.mode==='move'){l.x=p[0]-d.o[0];l.y=p[1]-d.o[1]}
    else if(d.mode==='scale')l.s=Math.min(6,Math.max(.1,d.s*Math.hypot(p[0]-l.x,p[1]-l.y)/d.d));
    else l.rot=Math.atan2(p[1]-l.y,p[0]-l.x)+Math.PI/2;
    this.m.emit()}
}
