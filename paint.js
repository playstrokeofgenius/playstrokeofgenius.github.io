// Stroke of Genius color levels: living-brushstroke sky, painted banners and talking host.
// scene(t, state) fills the 256x160 framebuffer F. Everything is a function of time, so it can pause or replay.
const W=256,H=160,F=new Uint32Array(W*H),N=W*H,TAU=Math.PI*2;
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),bay=(x,y)=>BAY[(y&3)*4+(x&3)];
const rgb=(r,g,b)=>(255<<24|(b&255)<<16|(g&255)<<8|(r&255))>>>0;
const c5=v=>{v=Math.max(0,Math.min(31,v/8|0));return v<<3|v>>2};                    // 15-bit console color
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const rnd=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const mod=(a,n)=>((a%n)+n)%n,clamp=(v,a,b)=>v<a?a:v>b?b:v,mir=(x,n)=>{x=mod(x|0,n*2);return x<n?x:2*n-1-x};
const px=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<W&&y<H)F[y*W+x]=c};
const box=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(x+i,y+j,c)};
const WHITE=rgb(255,255,247),INK=rgb(8,8,24),A={};

const LEVELS=[
 {name:'Blue',   key:'#2f55b5',ramp:null,star:null},
 {name:'Yellow', key:'#f5bd2b',ramp:['#3d2106','#93590c','#dd9a14','#ffd43c','#fff7c4'],star:['#8a2f08','#e8641a','#fff2d0','#ffffff']},
 {name:'Green',  key:'#3fa84e',ramp:['#04241c','#0c5638','#2b984a','#8ad65c','#ecffc6'],star:['#6b5a08','#e0b020','#ffee70','#ffffd8']},
 {name:'Red',    key:'#d8342a',ramp:['#2c0412','#7c0e1e','#cd2a22','#ff7449','#ffdcb4'],star:['#8a3a08','#f09a1c','#ffe05a','#fffbd0']},
 {name:'Purple', key:'#8f45d0',ramp:['#170630','#431a80','#8339c4','#c884f2','#f8e2ff'],star:['#8a2a5a','#f078a0','#ffd0a8','#fff6e0']},
 {name:'Rainbow',key:null,     ramp:null,star:null}];
const GOLD=['#3d2106','#a5670c','#eeb21c','#ffe566','#fffbe0'],GREY=['#101018','#34343f','#5a5a68','#8c8c98','#c6c6cc'];
const HUES=24;
function ramp(stops,k){stops=stops.map(s=>typeof s==='string'?hex(s):s);const p=clamp(k,0,.9999)*(stops.length-1),i=p|0,f=p-i;return stops[i].map((v,q)=>v+(stops[i+1][q]-v)*f)}
const hsv=(h,s,v)=>[5,3,1].map(n=>{const k=mod(n+h*6,6);return 255*(v-v*s*Math.max(0,Math.min(k,4-k,1)))});
const PAL={};
function makePal(rampStops,starStops){                                             // recolor the painting's own palette
  const sky=[],land=[];
  for(const c of A.starry.rgb){const[r,g,b]=c,L=(r*.3+g*.55+b*.15)/222,y=L>.34?clamp(((r+g)/2-b)/60,0,1):0;
    let o=c,l=c;
    if(rampStops){const q=ramp(rampStops,Math.pow(L,.85)),s=starStops?ramp(starStops,(L-.3)*1.5):q;o=q.map((v,i)=>v+(s[i]-v)*y);l=c.map((v,i)=>v*.5+q[i]*.28)}
    else o=c.map((v,i)=>i===2?v*1.12+6:v);
    sky.push(rgb(...o.map(c5)));land.push(rgb(...l.map(c5)))}
  return{sky:Uint32Array.from(sky),land:Uint32Array.from(land)};
}
async function loadArt(){
  await Promise.all(Object.entries(ASSETS).map(async([k,a])=>{const im=new Image();im.src=a.src;await im.decode();
    const c=document.createElement('canvas');c.width=a.w;c.height=a.h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
    const d=x.getImageData(0,0,a.w,a.h).data,n=a.w*a.h,ch=q=>Uint8Array.from({length:n},(_,i)=>d[i*4+q]);
    A[k]={w:a.w,h:a.h,d:ch(0),g:ch(1),b:ch(2),rgb:a.pal,p:a.pal&&Uint32Array.from(a.pal,q=>rgb(...q))}}));
  LEVELS.forEach((l,i)=>PAL[i]=makePal(l.ramp,l.star));
  PAL.rain=Array.from({length:HUES},(_,i)=>{const h=i/HUES;return makePal([hsv(h,.95,.2),hsv(h,.95,.55),hsv(h,.85,.92),hsv(h,.5,1),hsv(h,.14,1)],['#a06010','#ffd040','#fff6b0','#ffffff'])});
  PAL.gold=makePal(GOLD,GOLD);PAL.grey=makePal(GREY,GREY);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,X=x-124,Y=(y-47)*1.15,d=Math.hypot(X,Y);
    HUE[i]=Math.atan2(Y,X)/TAU+d*.0055+2;ARR[i]=d/190*.78+(1-A.starry.d[i]/47)*.2+.02}
}
const IDX=new Uint8Array(N),HUE=new Float32Array(N),ARR=new Float32Array(N);let idxT=-1;
function flow(t){                                                                  // paint slides along its own strokes
  if(t===idxT)return;idxT=t;const a=A.starry,f=A.starry_f,p0=mod(t,1),p1=mod(p0+.5,1),w1=Math.abs(p0*2-1),R=10;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(f.b[i]<20){IDX[i]=a.d[i];continue}
    const p=(w1>bay(x,y)?p1:p0)-.5,u=clamp(x-(f.d[i]-127.5)/127*p*R+.5|0,0,W-1),v=clamp(y-(f.g[i]-127.5)/127*p*R+.5|0,0,H-1);
    let c=a.d[v*W+u];if(c>38)c=clamp(c+Math.round(Math.sin(t*TAU+x*.13+y*.07)),0,47);IDX[i]=c}
}
const rainAt=(i,x,y,t)=>PAL.rain[mod(Math.floor((HUE[i]-t*.2)*HUES+bay(x,y)),HUES)];
function sky(t,lv,from=lv,p=2){                                                    // p 0..1.2 sweeps the new color in from the big swirl
  flow(t);const land=A.starry_f.b;
  for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){const g=p-ARR[i],l=g>0?lv:from,s=land[i]>=20;
    if(p<1.3&&s&&g>0&&g<.045){F[i]=g<.02||bay(x,y)>.5?WHITE:PAL.gold.sky[44];continue}
    const P=l===5?rainAt(i,x,y,t):PAL[l];F[i]=(s?P.sky:P.land)[IDX[i]]}
  for(let i=0;i<16;i++)if(rnd(i+((t*2+rnd(i+40)*9)|0)*31)>.3)box(118+rnd(i+70)*128,143+rnd(i+90)*13,2,2,rnd(i)>.5?rgb(255,206,74):rgb(247,148,41));
}
const glyph=(ch,x,y,c,k)=>{const o=(ch.charCodeAt(0)-32)*6;for(let j=0;j<11;j++)for(let i=0;i<6;i++)if(A.font.d[j*570+o+i])box(x+i*k,y+j*k,k,k,c)};
const text=(s,x,y,c,k=1)=>{for(let q=0;q<s.length;q++)glyph(s[q],x+q*6*k,y,c,k)};
const strokeAt=(x,r,t,sp)=>A.starry.d[(20+(r*1.35|0)%60)*W+104+mir(x*.45-t*sp,112)];     // swirl paint pulled into long strokes
const palFor=(style,x,t)=>style==='gold'?PAL.gold:style==='grey'?PAL.grey:style===5||style==='rain'?PAL.rain[mod((x/170-t*.35)*HUES|0,HUES)]:PAL[style];
function host(t,x0,y0,mouth,mood,e){                                               // mouth: -9 shut .. +8 scream
  const a=A.host,hop=mood==='happy'&&e<.9?-Math.abs(Math.sin(e*7))*6*(1-e/.9):0,shk=mood==='sad'&&e<.7?Math.sin(e*45)*3*(1-e/.7):0,br=Math.sin(t*2)>.2?1:0,mh=14+mouth,eb=37+mh;
  x0=Math.round(x0+shk);y0=Math.round(y0+hop);const shut=mod(t,3.1)<.13;
  for(let y=0;y<72-br;y++){for(let x=0;x<72;x++){let v=y;
      const near=x>27&&x<50;if(near&&y>=37)v=y<eb?37+(y-37)/mh*14:y<69?51+(y-eb)/(69-eb)*18:y;
      const c=a.d[(v|0)*72+x];if(c!==255)px(x0+x,y0+y+br,a.p[c])}}
  if(shut){box(x0+24,y0+23+br,8,5,a.p[a.d[19*72+34]]);box(x0+41,y0+23+br,7,5,a.p[a.d[19*72+34]]);box(x0+24,y0+27+br,8,1,INK);box(x0+41,y0+27+br,7,1,INK)}
}
function talk(t,e,line,style,mood){                                                // paint-filled speech box with the host in front
  const y0=100,h=56,bright=x=>palFor(style,x,0).sky[42];
  for(let y=0;y<h;y++)for(let x=6;x<250;x++){const ed=Math.min(x-6,249-x,y,h-1-y);
    if(ed<1&&(x===6||x===249)&&(y===0||y===h-1))continue;
    F[(y0+y)*W+x]=ed<1?INK:ed<3?(strokeAt(x+y,y,1,34)>26?WHITE:bright(x)):ed<4?INK:palFor(style,x,0).sky[clamp(strokeAt(x,y,1,18)*.2|0,0,9)]}
  const shown=Math.max(0,(e-.15)*24|0),on=shown<line.length&&e>.15,ch=line[shown]||'';
  const big=mood==='scream'&&e<.9,m=big?8:on?(/[aeiouAEIOU]/.test(ch)?3:/[ .,!?]/.test(ch)?-9:(t*11|0)%2?-1:-6):-9;
  host(t,10,83,m,mood==='scream'?'happy':mood,e);
  if(!on&&e>.3&&(t*3|0)%2)for(let i=0;i<4;i++)box(236+i,y0+h-12+i,8-i*2,1,WHITE);
  return shown;
}
function drips(e,out){                                                             // paint running down the screen when the clock wins
  for(let k=0;k<64;k++){const x=k*4,l=Math.min(rnd(k+3)*H*1.05,Math.max(0,e-rnd(k)*.7)*(60+rnd(k+8)*120))-out*260;if(l<1)continue;const wd=3+(rnd(k+5)*4|0);
    for(let y=0;y<l;y++)for(let i=0;i<wd;i++){const b=strokeAt(x+i,y*.4,0,0),end=l-y<5;if(end&&(i===0||i===wd-1)&&l-y<2)continue;px(x+i,y,PAL.grey.sky[clamp((b*.34|0)+(i===0?9:0)+(end?8:0),0,47)])}}
}
