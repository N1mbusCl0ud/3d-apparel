/* MODEL: all volatile, in-memory state. No localStorage/sessionStorage/cookies, so a refresh erases everything.
   Notifies subscribers (the Controller) through a tiny emitter whenever state changes. */
const defaults=()=>({garmentId:'tee',color:'#F8FAFC',finish:'cotton',layers:[],selectedId:null,autoRotate:true,
  brush:{on:false,color:'#4F46E5',size:8},history:[]});

export class Emitter{constructor(){this.fns=[]}on(f){this.fns.push(f)}emit(){this.fns.forEach(f=>f())}}

export class ApparelModel extends Emitter{
  constructor(){super();this.state=defaults();this.n=0}
  /* Layers: {type:'image'|'text'|'stroke', x,y,s(scale),rot(rad), ...} */
  layer(id){return this.state.layers.find(l=>l.id===id)}
  snap(){const h=this.state.history;h.push(this.state.layers.map(l=>({...l,pts:l.pts&&[...l.pts]})));if(h.length>50)h.shift()}
  set(p){Object.assign(this.state,p);this.emit()}
  add(l){this.snap();l.id=++this.n;this.state.layers.push(l);this.state.selectedId=l.type==='stroke'?null:l.id;this.emit();return l}
  update(id,p){Object.assign(this.layer(id)||{},p);this.emit()}
  remove(id){this.snap();this.state.layers=this.state.layers.filter(l=>l.id!==id);this.state.selectedId=null;this.emit()}
  undo(){const h=this.state.history;if(h.length){this.state.layers=h.pop();this.state.selectedId=null;this.emit()}}
  clearArt(){this.snap();this.state.layers=[];this.state.selectedId=null;this.emit()}
  reset(){Object.assign(this.state,defaults());this.emit()}
}
