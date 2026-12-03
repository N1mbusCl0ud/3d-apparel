/* VIEW (controls & toolbar): builds the categorized garment picker + swatches, binds DOM controls,
   and reflects model state back into the controls. Reports user intent via emit(name, value). */
const SW=['#FFFFFF','#E2E8F0','#94A3B8','#1E293B','#4F46E5','#0D9488','#F59E0B','#E11D48','#16A34A','#7C3AED'];
export class UIView{
  constructor(items,cats){
    const $=this.$=id=>document.getElementById(id);
    $('garment').innerHTML=cats.map(c=>`<optgroup label="${c}">${items.filter(g=>g.cat===c).map(g=>`<option value="${g.id}">${g.icon} ${g.name}</option>`).join('')}</optgroup>`).join('');
    this.sw=SW.map(c=>{const b=document.createElement('button');b.dataset.c=c;b.style.background=c;b.title=c;$('swatches').append(b);return b});
  }
  bind(emit){
    const on=(i,e,f)=>this.$(i).addEventListener(e,f);
    on('garment','change',e=>emit('garment',e.target.value));
    on('color','input',e=>emit('color',e.target.value));
    this.sw.forEach(b=>b.onclick=()=>emit('color',b.dataset.c));
    document.querySelectorAll('#finish button').forEach(b=>b.onclick=()=>emit('finish',b.dataset.f));
    on('upload','click',()=>this.$('file').click());
    on('file','change',e=>{if(e.target.files[0])emit('image',e.target.files[0]);e.target.value=''});
    on('addTxt','click',()=>{emit('text',this.$('txt').value);this.$('txt').value=''});
    ['scale','rot','bcolor','bsize'].forEach(i=>on(i,'input',e=>emit(i,e.target.value)));
    ['scale','rot'].forEach(i=>on(i,'pointerdown',()=>emit('snap')));
    [['del','del'],['brush','brush'],['undo','undo'],['clear','clear'],['reset','reset'],['zreset','view'],['dl2d','dl2d'],['dl3d','dl3d']].forEach(([i,n])=>on(i,'click',()=>emit(n)));
    on('zin','click',()=>emit('zoom',.8));on('zout','click',()=>emit('zoom',1.25));
    on('spin','change',e=>emit('spin',e.target.checked));
  }
  render(s){
    const $=this.$;$('garment').value=s.garmentId;$('color').value=s.color;
    this.sw.forEach(b=>b.classList.toggle('on',b.dataset.c.toLowerCase()===s.color.toLowerCase()));
    document.querySelectorAll('#finish button').forEach(b=>b.classList.toggle('on',b.dataset.f===s.finish));
    const l=s.layers.find(x=>x.id===s.selectedId&&x.type!=='stroke');
    ['scale','rot','del'].forEach(i=>$(i).disabled=!l);
    if(l){$('scale').value=l.s;$('rot').value=Math.round(l.rot*180/Math.PI)}
    $('brush').textContent='✏️ Brush: '+(s.brush.on?'on':'off');$('brush').classList.toggle('on',s.brush.on);
    $('spin').checked=s.autoRotate;$('undo').disabled=!s.history.length;
  }
  download(url,name){const a=document.createElement('a');a.href=url;a.download=name;a.click()}
}
