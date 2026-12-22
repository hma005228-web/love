// حركة القلوب وتشغيل الأغنية
const c=document.querySelector('canvas'),x=c.getContext('2d'),b=document.querySelector('button'),au=document.querySelector('audio'),img=new Image();
const layer=document.createElement('canvas'),l=layer.getContext('2d');
const heart=new Path2D('M0 .9C-.6.46-1 .1-1-.34-1-.66-.75-.9-.46-.9-.25-.9-.08-.76 0-.58.08-.76.25-.9.46-.9.75-.9 1-.66 1-.34 1 .1.6.46 0 .9Z');
let P=[],cols,rows,W,H,d,iw,ih,ox,oy,s,t0=null,raf;

function draw(g,px,py,r,col,a){g.save();g.translate(px,py);g.rotate(a);g.scale(r,r);g.fillStyle=col;g.fill(heart);g.restore()}

// قلب لكل نقطة في الصورة (مرة واحدة)
function build(){
  cols=img.height>img.width?42:60;rows=Math.round(cols*img.height/img.width);
  const m=document.createElement('canvas');m.width=cols;m.height=rows;
  const mx=m.getContext('2d');mx.drawImage(img,0,0,cols,rows);
  const D=mx.getImageData(0,0,cols,rows).data;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const n=(j*cols+i)*4;
    P.push({i,j,a:Math.random()*6.28,col:`rgb(${D[n]+22},${D[n+1]+18},${D[n+2]+24})`,start:Math.random()*11,dur:2+Math.random()*1.5,ph:Math.random()*6,rot:(Math.random()-.5)*.6,landed:false})}
}

// المقاسات بتتحسب من جديد لما الشاشة تتلف أو يتغير حجمها
function layout(){
  d=Math.min(devicePixelRatio||1,2);W=c.clientWidth;H=c.clientHeight;
  for(const k of[c,layer]){k.width=Math.round(W*d);k.height=Math.round(H*d)}
  x.setTransform(d,0,0,d,0,0);l.setTransform(d,0,0,d,0,0);
  const k=Math.min(W/img.width,H/img.height);iw=img.width*k;ih=img.height*k;ox=(W-iw)/2;oy=(H-ih)/2;s=iw/cols;
  for(const p of P)if(p.landed)land(p);
}
const tx=p=>ox+(p.i+.5)*s,ty=p=>oy+(p.j+.5)*s;
function land(p){draw(l,tx(p),ty(p),s*.72,p.col,p.rot)}

function render(t){
  x.clearRect(0,0,W,H);const air=[];
  for(const p of P){if(p.landed)continue;const q=(t-p.start)/p.dur;if(q<0)continue;if(q>=1){p.landed=true;land(p);continue}air.push([p,q])}
  x.drawImage(layer,0,0,W,H);
  const R=Math.max(W,H);
  for(const[p,q]of air){const e=1-Math.pow(1-q,3),w=Math.sin(q*9+p.ph)*45*(1-q),sx=W/2+Math.cos(p.a)*R,sy=H/2+Math.sin(p.a)*R;
    draw(x,sx+(tx(p)-sx)*e+w,sy+(ty(p)-sy)*e-w,s*(.72+1.2*(1-q))*(1+.18*Math.sin(t*9+p.ph)*(1-q)),p.col,p.rot)}
  const f=Math.min(1,Math.max(0,(t-14.5)/2.5));
  if(f){if(f===1)x.clearRect(0,0,W,H);x.globalAlpha=f;x.drawImage(img,ox,oy,iw,ih);x.globalAlpha=1}
  return f;
}

let playing=false,done=false,now_t=0;
function frame(now){
  if(t0===null)t0=now;now_t=(now-t0)/1000;
  if(render(now_t)<1)raf=requestAnimationFrame(frame);
  else{playing=false;done=true;b.textContent='شوفها تاني';b.removeAttribute('aria-label');b.className='done';b.hidden=false}
}
function go(){
  cancelAnimationFrame(raf);b.hidden=true;done=false;playing=true;t0=null;now_t=0;
  for(const p of P)p.landed=false;layout();
  au.currentTime=0;au.play().catch(()=>{});raf=requestAnimationFrame(frame);
}
addEventListener('resize',()=>{if(!playing&&!done)return;layout();render(now_t)});
img.onload=()=>{build();b.onclick=go};
img.src="image.jpg"; // دي الصورة: غيّر الاسم لو هتغيرها
