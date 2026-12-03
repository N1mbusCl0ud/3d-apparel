/* VIEW (2D template editor): renders the flat front|back pattern (1024x512).
   Two canvases: `tex` = CLEAN fabric+artwork (feeds the 3D texture and the PNG export),
   `cv` = what the user sees = tex + seam guides + selection handles (never exported). */
export class Canvas2DView{
  constructor(cv){
    this.cv=cv;cv.width=1024;cv.height=512;this.c=cv.getContext('2d');
    this.tex=Object.assign(document.createElement('canvas'),{width:1024,height:512});this.t=this.tex.getContext('2d');this.pats={};
  }
  pattern(k){const p=document.createElement('canvas');p.width=p.height=48;const g=p.getContext('2d');
    if(k==='fleece'){g.fillStyle='rgba(255,255,255,.14)';for(let i=0;i<70;i++){g.beginPath();g.arc(i*37%48,i*53%48,1.2,0,7);g.fill()}}
    else if(k==='denim'){g.strokeStyle='rgba(0,0,0,.09)';g.lineWidth=2;for(let i=-48;i<96;i+=6){g.beginPath();g.moveTo(i,0);g.lineTo(i+48,48);g.stroke()}}
    else{g.fillStyle='rgba(0,0,0,.035)';for(let i=0;i<48;i+=4){g.fillRect(i,0,1,48);g.fillRect(0,i,48,1)}}
    return this.t.createPattern(p,'repeat')}
  font(l){return `700 ${48*l.s}px Inter,-apple-system,sans-serif`}
  dim(l){if(l.type==='image')return[l.w*l.s,l.h*l.s];this.t.font=this.font(l);return[this.t.measureText(l.text).width+8,52*l.s]}
  draw(g,l){
    if(l.type==='stroke'){g.strokeStyle=l.color;g.lineWidth=l.size;g.lineCap=g.lineJoin='round';g.beginPath();
      l.pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));if(l.pts.length===1)g.lineTo(l.pts[0][0]+.1,l.pts[0][1]);g.stroke();return}
    g.save();g.translate(l.x,l.y);g.rotate(l.rot);const[w,h]=this.dim(l);
    if(l.type==='image')g.drawImage(l.img,-w/2,-h/2,w,h);
    else{g.font=this.font(l);g.fillStyle=l.color;g.textAlign='center';g.textBaseline='middle';g.fillText(l.text,0,0)}
    g.restore()}
  path(c,polys){polys.forEach(q=>{q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath()})}
  render(s,gm){
    const t=this.t,c=this.c;
    t.fillStyle=s.color;t.fillRect(0,0,1024,512);
    t.fillStyle=this.pats[s.finish]??=this.pattern(s.finish);t.fillRect(0,0,1024,512);
    s.layers.forEach(l=>this.draw(t,l));
    c.drawImage(this.tex,0,0);
    // seam guides (editor only): dimmed non-printable area + dashed outline per panel
    const polys=[0,1].map(i=>gm.guide.map(p=>[p[0]*512+i*512,p[1]*512]));
    c.save();c.fillStyle='rgba(15,23,42,.10)';c.beginPath();c.rect(0,0,1024,512);this.path(c,polys);c.fill('evenodd');
    c.setLineDash([8,6]);c.strokeStyle='#4F46E5';c.lineWidth=2;c.beginPath();this.path(c,polys);c.stroke();
    c.setLineDash([]);c.strokeStyle='rgba(79,70,229,.35)';c.beginPath();c.moveTo(512,0);c.lineTo(512,512);c.stroke();
    c.fillStyle='#64748B';c.font='600 14px Inter,sans-serif';c.fillText('FRONT',12,24);c.fillText('BACK',524,24);c.restore();
    // selection box + rotate (●) and scale (◼) handles
    const l=s.layers.find(x=>x.id===s.selectedId&&x.type!=='stroke');
    if(l){const[w,h]=this.dim(l);c.save();c.translate(l.x,l.y);c.rotate(l.rot);c.strokeStyle='#0D9488';c.lineWidth=2;c.strokeRect(-w/2,-h/2,w,h);
      c.beginPath();c.moveTo(0,-h/2);c.lineTo(0,-h/2-30);c.stroke();c.fillStyle='#fff';
      c.beginPath();c.arc(0,-h/2-30,9,0,7);c.fill();c.stroke();c.fillRect(w/2-8,h/2-8,16,16);c.strokeRect(w/2-8,h/2-8,16,16);c.restore()}
  }
  local(l,p){const a=-l.rot,co=Math.cos(a),si=Math.sin(a),dx=p[0]-l.x,dy=p[1]-l.y;return[dx*co-dy*si,dx*si+dy*co]}
  /* Hit-test: returns {layer, handle:'rot'|'scale'|undefined} */
  hit(p,s){
    const sel=s.layers.find(l=>l.id===s.selectedId&&l.type!=='stroke');
    if(sel){const[w,h]=this.dim(sel),[x,y]=this.local(sel,p);
      if(Math.hypot(x,y+h/2+30)<16)return{layer:sel,handle:'rot'};if(Math.hypot(x-w/2,y-h/2)<16)return{layer:sel,handle:'scale'}}
    for(let i=s.layers.length;i--;){const l=s.layers[i];if(l.type==='stroke')continue;
      const[w,h]=this.dim(l),[x,y]=this.local(l,p);if(Math.abs(x)<=w/2&&Math.abs(y)<=h/2)return{layer:l}}
    return{}}
  bind(h){const cv=this.cv,pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*1024/r.width,(e.clientY-r.top)*512/r.height]};
    cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);h.down(pt(e))});
    cv.addEventListener('pointermove',e=>h.move(pt(e)));
    ['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>h.up()))}
  exportPNG(){return this.tex.toDataURL('image/png')} // clean: no guides/handles
}
