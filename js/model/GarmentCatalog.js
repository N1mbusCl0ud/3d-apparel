/* MODEL DATA: 3D part specs + 2D flat-pattern outlines for all 13 garments.
   guide: polygon in a normalised 0-1 square (one 512px panel; drawn for FRONT and BACK).
   parts: t = cyl|sph|tor|box|slv (mirrored sleeve/leg: p=[shoulderX,shoulderY,len,rTop,rBot,angle]).
   `tex:1` marks the part that receives the live 2D canvas texture (front panel = left half, back = right half). */
const mirror=(h,y0)=>[...h.map(p=>[.5-p[0],y0+p[1]]),...h.slice().reverse().map(p=>[.5+p[0],y0+p[1]])];
const top=({nk=.09,sw=.2,sl=.18,bw=.3,len=.82,y0=.08}={})=>mirror([[nk,0],[sw,.03],[sw+sl,.03+sl*.8],[sw+sl-.05,.03+sl*.8+.1],[bw,.24],[bw,len]],y0);
const legs=(w,len)=>mirror([[w,0],[w+.02,len],[.04,len],[.02,.28]],.1);
const R=Math.PI/2, flatRing=[R,0,0];
const G=(id,name,cat,icon,guide,parts)=>({id,name,cat,icon,guide,parts});

export const CATEGORIES=['Tops','Outerwear','Bottoms','Headwear & Accessories'];
export const GARMENTS=[
G('tee','Classic T-Shirt','Tops','👕',top(),[
  {t:'cyl',p:[.42,.5,1.5],sc:[1,1,.6],tex:1},{t:'slv',p:[.43,.6,.55,.19,.16,1]},{t:'tor',p:[.17,.035],pos:[0,.76,0],rot:flatRing}]),
G('boxy','Oversized Boxy Tee','Tops','🎽',top({sw:.24,sl:.14,bw:.38,len:.8,y0:.1}),[
  {t:'cyl',p:[.55,.62,1.4],sc:[1,1,.75],tex:1},{t:'slv',p:[.57,.55,.5,.24,.21,1.3]},{t:'tor',p:[.2,.04],pos:[0,.71,0],rot:flatRing}]),
G('sando','Sando (Tank Top)','Tops','🩱',mirror([[.1,0],[.1,.1],[.22,.2],[.25,.5],[.25,.84]],.08),[
  {t:'cyl',p:[.4,.46,1.5],sc:[1,1,.55],tex:1},{t:'slv',p:[.2,.95,.3,.04,.04,0]}]),
G('crew','Long-Sleeve Crewneck','Tops','🧥',top({sl:.26}),[
  {t:'cyl',p:[.42,.5,1.5],sc:[1,1,.6],tex:1},{t:'slv',p:[.43,.6,1.15,.17,.12,.25]},{t:'tor',p:[.18,.04],pos:[0,.76,0],rot:flatRing}]),
G('polo','Polo Shirt','Tops','👔',top({sl:.14,nk:.1}),[
  {t:'cyl',p:[.42,.5,1.5],sc:[1,1,.6],tex:1},{t:'slv',p:[.43,.6,.5,.19,.16,1]},{t:'tor',p:[.2,.05],pos:[0,.77,0],rot:flatRing},{t:'box',p:[.05,.3,.02],pos:[0,.58,.31]}]),
G('crop','Cropped Tee','Tops','👚',top({len:.5,sl:.16}),[
  {t:'cyl',p:[.42,.46,1],sc:[1,1,.6],tex:1},{t:'slv',p:[.43,.35,.5,.19,.16,1]},{t:'tor',p:[.17,.035],pos:[0,.51,0],rot:flatRing}]),
G('hoodie','Pullover Hoodie','Outerwear','🧶',top({sl:.28,bw:.33,len:.84,nk:.12}),[
  {t:'cyl',p:[.46,.55,1.55],sc:[1,1,.62],tex:1},{t:'slv',p:[.47,.62,1.1,.2,.14,.22]},{t:'sph',p:[.3,Math.PI],pos:[0,.8,-.18]},{t:'tor',p:[.2,.05],pos:[0,.79,0],rot:flatRing}]),
G('jacket','Zip-Up / Varsity Jacket','Outerwear','🧥',top({sl:.28,bw:.32,len:.84}),[
  {t:'cyl',p:[.46,.54,1.5],sc:[1,1,.62],tex:1},{t:'slv',p:[.47,.6,1.15,.2,.15,.2],c:'#F1F5F9'},{t:'tor',p:[.2,.06],pos:[0,.77,0],rot:flatRing},{t:'box',p:[.03,1.5,.03],pos:[0,0,.31],c:'#94A3B8'}]),
G('shorts','Athletic Shorts','Bottoms','🩳',legs(.3,.45),[
  {t:'cyl',p:[.5,.54,.7],sc:[1,1,.65],tex:1},{t:'slv',p:[.25,-.25,.5,.27,.3,.05]},{t:'tor',p:[.5,.03],pos:[0,.35,0],rot:flatRing,sc:[1,.65,1]}]),
G('joggers','Sweatpants / Joggers','Bottoms','👖',legs(.28,.82),[
  {t:'cyl',p:[.5,.54,.6],sc:[1,1,.65],tex:1},{t:'slv',p:[.25,-.2,1.4,.26,.15,.04]},{t:'tor',p:[.5,.03],pos:[0,.3,0],rot:flatRing,sc:[1,.65,1]}]),
G('cap','Baseball Cap','Headwear & Accessories','🧢',[[.25,.55],[.27,.35],[.38,.2],[.5,.15],[.62,.2],[.73,.35],[.75,.55]],[
  {t:'sph',p:[.5,R],sc:[1,.95,1.05],tex:1},{t:'cyl',p:[.5,.5,.03,false,-R,Math.PI],pos:[0,.02,.35]},{t:'sph',p:[.05,Math.PI],pos:[0,.48,0]}]),
G('bucket','Bucket Hat','Headwear & Accessories','👒',[[.25,.2],[.75,.2],[.82,.6],[.18,.6]],[
  {t:'cyl',p:[.45,.55,.5],tex:1},{t:'cyl',p:[.9,.9,.03],pos:[0,-.24,0]}]),
G('tote','Tote Bag','Headwear & Accessories','👜',[[.2,.15],[.8,.15],[.8,.9],[.2,.9]],[
  {t:'cyl',p:[.65,.65,1.5],sc:[1,1,.14],tex:1},{t:'tor',p:[.3,.025,Math.PI],pos:[0,.75,.07],sc:[1,1.5,1]},{t:'tor',p:[.3,.025,Math.PI],pos:[0,.75,-.07],sc:[1,1.5,1]}])
];
