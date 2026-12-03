/* VIEW (3D viewport): Three.js scene with three-point lighting, pedestal shadow, OrbitControls,
   procedural garment meshes built from GarmentCatalog parts, live CanvasTexture from the 2D view,
   a smooth 190° oscillating auto-rotation, and hi-res PNG export. Pure rendering: no model access. */
export class ThreeDView{
  constructor(box,texCanvas){
    this.box=box;
    const r=this.r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
    r.shadowMap.enabled=true;r.outputEncoding=THREE.sRGBEncoding;r.setPixelRatio(Math.min(devicePixelRatio,2));
    box.appendChild(r.domElement);
    this.scene=new THREE.Scene();
    this.cam=new THREE.PerspectiveCamera(35,1,.1,50);this.cam.position.set(0,1.3,5.2);
    this.ctl=new THREE.OrbitControls(this.cam,r.domElement);
    Object.assign(this.ctl,{enableDamping:true,minDistance:2,maxDistance:9});this.ctl.target.set(0,.95,0);
    this.drag=false;
    this.ctl.addEventListener('start',()=>this.drag=true);this.ctl.addEventListener('end',()=>this.drag=false);
    // Three-point lighting: key (with shadow), fill, rim + soft ambient
    this.scene.add(new THREE.HemisphereLight(0xffffff,0xcbd5e1,.7));
    const L=(c,i,x,y,z,sh)=>{const d=new THREE.DirectionalLight(c,i);d.position.set(x,y,z);
      if(sh){d.castShadow=true;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-3,right:3,top:3,bottom:-3});d.shadow.camera.updateProjectionMatrix();d.shadow.bias=-.0005}
      this.scene.add(d)};
    L(0xffffff,.9,3,5,4,1);L(0xe0e7ff,.35,-4,2,3);L(0xfff1e0,.5,0,3,-5);
    const ped=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.7,.08,64),new THREE.MeshStandardMaterial({color:0xe2e8f0,roughness:.9}));
    ped.position.y=-.04;ped.receiveShadow=true;this.scene.add(ped);
    this.tex=new THREE.CanvasTexture(texCanvas);this.tex.encoding=THREE.sRGBEncoding;this.tex.anisotropy=8;
    this.pivot=new THREE.Group();this.scene.add(this.pivot);
    this.t=0;this.spin=true;this.gid=null;this.mats=[];
    new ResizeObserver(()=>this.resize()).observe(box);this.resize();this.loop();
  }
  resize(){const w=this.box.clientWidth,h=this.box.clientHeight;if(!w||!h)return;this.r.setSize(w,h);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
  loop(){requestAnimationFrame(()=>this.loop());
    if(this.spin&&!this.drag){this.t+=.012;this.pivot.rotation.y=Math.sin(this.t)*95*Math.PI/180} // ±95° = 190° sweep
    this.ctl.update();this.r.render(this.scene,this.cam)}
  geo(p){const a=p.p;switch(p.t){
    case'cyl':return new THREE.CylinderGeometry(a[0],a[1],a[2],48,1,!!a[3],a[4]??-Math.PI/2,a[5]??Math.PI*2); // thetaStart puts front panel at u=0..0.5
    case'sph':return new THREE.SphereGeometry(a[0],40,24,0,Math.PI*2,0,a[1]??Math.PI/2);
    case'tor':return new THREE.TorusGeometry(a[0],a[1],12,40,a[2]??Math.PI*2);
    case'box':return new THREE.BoxGeometry(...a);
    case'slv':return new THREE.CylinderGeometry(a[3],a[4],a[2],24)}}
  build(g){
    this.pivot.clear();this.mats=[];const grp=new THREE.Group();
    const add=(p,x,y,z,rz)=>{
      const m=new THREE.MeshStandardMaterial({color:0xffffff,map:p.tex?this.tex:null,side:THREE.DoubleSide});this.mats.push({m,p});
      const o=new THREE.Mesh(this.geo(p),m);o.position.set(x,y,z);
      p.rot?o.rotation.set(...p.rot):o.rotation.z=rz||0;
      if(p.sc)o.scale.set(...p.sc);o.castShadow=o.receiveShadow=true;grp.add(o)};
    g.parts.forEach(p=>{
      if(p.t==='slv'){const[sx,sy,len,,,a]=p.p;[1,-1].forEach(s=>add(p,s*(sx+Math.sin(a)*len/2),sy-Math.cos(a)*len/2,0,s*a))}
      else add(p,...(p.pos||[0,0,0]))});
    const box=new THREE.Box3().setFromObject(grp),sz=box.getSize(new THREE.Vector3());
    grp.scale.setScalar(2/Math.max(sz.y,sz.x*.8));box.setFromObject(grp);
    grp.position.y=-box.min.y;this.pivot.add(grp);this.ctl.target.y=(box.max.y-box.min.y)/2;
  }
  /* Called on every model change: swap mesh if needed, refresh colours/finish, push new texture. */
  sync(s,g){
    this.spin=s.autoRotate;if(this.gid!==g.id){this.build(g);this.gid=g.id}
    const rough={cotton:.85,fleece:1,denim:.7}[s.finish];
    this.mats.forEach(({m,p})=>{if(!p.tex)m.color.set(p.c||s.color).convertSRGBToLinear();m.roughness=rough});
    this.tex.needsUpdate=true;
  }
  zoom(f){const v=this.cam.position.clone().sub(this.ctl.target).multiplyScalar(f);v.setLength(Math.min(9,Math.max(2,v.length())));this.cam.position.copy(this.ctl.target).add(v)}
  resetView(){this.cam.position.set(0,1.3,5.2);this.pivot.rotation.y=0;this.t=0}
  exportPNG(){const pr=this.r.getPixelRatio();this.r.setPixelRatio(2);this.r.render(this.scene,this.cam);
    const u=this.r.domElement.toDataURL('image/png');this.r.setPixelRatio(pr);this.r.render(this.scene,this.cam);return u}
}
