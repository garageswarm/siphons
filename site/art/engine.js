// SPDX-License-Identifier: MIT
// Siphons V8 renderer. One trait row in, one SVG string out. No dependencies.
// render(row, {active, animated, prefix, cutout})
//   active    full color. Every portrait uses it; false draws the older sleeping version
//   animated  adds SMIL motion. A still never contains any of it.
//   cutout    the creature alone, on transparency
// Nocturne • vector plates for SIPHONS. Original graphics CC0-1.0.
// Hex palette roles: rim, inner fire, mantle, edge, lantern.
import { families } from './species/index.js';
import * as shapes from './shapes.js';
import { bodyOf, extra, flank } from './extras.js';
const v4Skins={"Ink":{"bg0":"#080614","bg1":"#150d2e","c1":"#8b5cf6","c2":"#5b21b6","c3":"#c084fc","core":"#e9d5ff","stroke":"#a78bfa","dark":"#26124d","cheek":"#f472b6","glow":"#9333ea"},"Lagoon":{"bg0":"#041019","bg1":"#08263a","c1":"#22d3ee","c2":"#0284c7","c3":"#67e8f9","core":"#cffafe","stroke":"#38bdf8","dark":"#083344","cheek":"#fb7185","glow":"#06b6d4"},"Deep":{"bg0":"#040917","bg1":"#0b1b3d","c1":"#60a5fa","c2":"#1d4ed8","c3":"#818cf8","core":"#dbeafe","stroke":"#60a5fa","dark":"#172554","cheek":"#f472b6","glow":"#3b82f6"},"Coral":{"bg0":"#170a06","bg1":"#331a12","c1":"#ff8a5c","c2":"#e5502a","c3":"#ffc09f","core":"#fff0e4","stroke":"#ff9e78","dark":"#5a1a0c","cheek":"#f43f6e","glow":"#f9683a"},"Kelp":{"bg0":"#04130c","bg1":"#092b1b","c1":"#34d399","c2":"#059669","c3":"#6ee7b7","core":"#d1fae5","stroke":"#34d399","dark":"#064e3b","cheek":"#fda4af","glow":"#10b981"},"Bloom":{"bg0":"#140618","bg1":"#2e0e38","c1":"#e879f9","c2":"#a21caf","c3":"#f0abfc","core":"#fae8ff","stroke":"#e879f9","dark":"#4a044e","cheek":"#67e8f9","glow":"#d946ef"},"Abyss":{"bg0":"#04080c","bg1":"#0c1c22","c1":"#4f7f86","c2":"#1f4a55","c3":"#8fc4c4","core":"#dff7f2","stroke":"#84c5c6","dark":"#082028","cheek":"#fda4af","glow":"#2f7f86"},"Crimson":{"bg0":"#170407","bg1":"#380811","c1":"#f43f5e","c2":"#9f1239","c3":"#fb7185","core":"#fecdd3","stroke":"#fb7185","dark":"#4c0519","cheek":"#fbbf24","glow":"#e11d48"},"Slate":{"bg0":"#090d14","bg1":"#1c2536","c1":"#94a3b8","c2":"#475569","c3":"#cbd5e1","core":"#f8fafc","stroke":"#cbd5e1","dark":"#1e293b","cheek":"#93c5fd","glow":"#64748b"},"Gold":{"bg0":"#140e04","bg1":"#332308","c1":"#fbbf24","c2":"#b45309","c3":"#fde68a","core":"#fef9c3","stroke":"#fcd34d","dark":"#451a03","cheek":"#fb7185","glow":"#f59e0b"},"Pearl":{"bg0":"#10131c","bg1":"#262c3d","c1":"#e2e8f0","c2":"#94a3b8","c3":"#f8fafc","core":"#ffffff","stroke":"#f1f5f9","dark":"#334155","cheek":"#f9a8d4","glow":"#cbd5e1"},"Void Glass":{"bg0":"#03040a","bg1":"#0b0f22","c1":"#22d3ee","c2":"#7c3aed","c3":"#f472b6","core":"#ffffff","stroke":"#67e8f9","dark":"#050712","cheek":"#c084fc","glow":"#38bdf8","voidGlass":true}};
const palettes=Object.fromEntries(Object.entries(v4Skins).map(([name,x])=>[name,[x.stroke,x.c1,x.c2,x.dark,x.core]]));
// The water of each backdrop: its body, the lit middle and the far edge. It never takes the color of the
// creature, so a portrait always has two hues and the backdrop can be told apart at avatar size.
const scenes={
 Trench:['#101735','#131e47','#050718'], 'Coral Arch':['#321326','#411830','#12060f'], Vents:['#2c1513','#3d1b18','#100606'],
 Sunbeams:['#0d3541','#114958','#04121c'], Bloom:['#2a143b','#371a51','#0d0618'], Kelp:['#0b3027','#0e3f35','#041210'],
 'Marine Snow':['#1b2e42','#223b53','#070f1b'], Sonar:['#093034','#0b4144','#041216'], Eclipse:['#2e1120','#3f1528','#10050c'],
 Redacted:['#281122','#34152d','#0f060d'], School:['#0b2a47','#0e375c','#040e1c'], 'Abyssal Plain':['#1d1b41','#252252','#090818']
};
function render(row,{active=true,animated=false,prefix='s',cutout=false}={}){
 if(!/^[A-Za-z][A-Za-z0-9_]{0,40}$/.test(prefix)) throw Error('SVG scope');
 const a=active,sp=row.species,V=row.skin==='Void Glass',K='#060715',N='none',black='#03030d',pi=Math.PI;
 const [rim,core,mid,edge,fire]=palettes[row.skin], [sea,near,far]=scenes[row.backdrop];
 const wash=(hex,gray)=>'#'+[1,3,5].map(i=>Math.round(.26*parseInt(hex.slice(i,i+2),16)+.74*parseInt(gray.slice(i,i+2),16)).toString(16).padStart(2,'0')).join('');
 const I=a?rim:wash(rim,'#53607a'), F=a?fire:wash(fire,'#6a778c'), C=a?core:wash(core,'#303855'), M=a?mid:wash(mid,'#141c37'), D=a?edge:wash(edge,'#090e1d');
 // Markings are drawn in the light ink. Pearl is already white, so there they use its gray.
 const B=row.skin==='Pearl'?M:F;
 // Brows and mouths are drawn in black, and in light on black glass.
 const J=V?'#e4f5ff':K;
 const round=Math.round,rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),id=x=>prefix+'_'+x,u=x=>'url(#'+id(x)+')';
 const att=(f,s,w,o)=>' fill="'+f+'"'+(w?' stroke="'+s+'" stroke-width="'+w+'"':'')+(o!==1?' opacity="'+o+'"':'');
 const p=(d,f=K,s=N,w=0,o=1)=>'<path d="'+d+'"'+att(f,s,w,o)+'/>';
 const l=(d,s=I,w=2,o=1)=>p(d,N,s,w,o);
 const e=(x,y,rx,ry,f=K,s=N,w=0,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+att(f,s,w,o)+'/>';
 const c=(x,y,r,f=K,s=N,w=0,o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+att(f,s,w,o)+'/>';
 const g=(b,t='',o=1,attrs='')=>'<g'+(t?' transform="'+t+'"':'')+(o===1?'':' opacity="'+o+'"')+attrs+'>'+b+'</g>';
 const tr=(x,y,b,angle=0,scale='')=>g(b,'translate('+x+' '+y+')'+(angle?' rotate('+angle+')':'')+(scale?' scale('+scale+')':''));
 const flip=b=>g(b,'translate(512 0) scale(-1 1)'), bi=b=>b+flip(b);
 const star=(x,y,r,f=F)=>tr(x,y,p('M0 -'+r+' Q1 -1 '+r+' 0 Q1 1 0 '+r+' Q-1 1 -'+r+' 0 Q-1 -1 0 -'+r+'Z',f));
 const fade=(lo,hi,dur,lag=0)=>animated?'<animate attributeName="opacity" values="'+lo+';'+hi+';'+lo+'" dur="'+Math.round(10*dur)/10+'s"'+(lag?' begin="-'+lag+'s"':'')+' repeatCount="indefinite"/>':'';
 // Motion. Every helper returns '' (or its input) for a still.
 const ease=' keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1"';
 const loop=(type,values,s,lag=0,timing=ease)=>animated?'<animateTransform attributeName="transform" type="'+type+'" values="'+values+'" dur="'+s+'s"'+(lag?' begin="-'+lag+'s"':'')+' repeatCount="indefinite"'+timing+'/>':'';
 const swim=(dx,dy,s,lag)=>loop('translate','0 0;'+dx+' '+dy+';0 0',s,lag);
 const sway=(x,y,deg,s,lag)=>loop('rotate',[-deg,deg,-deg].map(q=>q+' '+x+' '+y).join(';'),s,lag);
 const moving=(b,m)=>m?g(m+b):b;
 const blink=b=>a?moving(b,loop('scale','1 1;1 1;1 .06;1 1;1 1',6.2,1.1,' keyTimes="0;.93;.952;.978;1"')):b;
 // Limbs swing from the shoulder, each at its own pace. swing[j] keeps light j on its limb.
 const swing=[];
 const limb=(b,j,x,y,deg,mirror=false)=>{
  const q=a?deg:deg*.6,s=Math.round((a?52:76)+(j*37)%5*5)/10,lag=Math.round(j*8.3)/10;
  swing[j]=mirror?sway(512-x,y,-q,s,lag):sway(x,y,q,s,lag);
  return moving(b,sway(x,y,q,s,lag));
 };
 const shoulder=d=>{const n=d.match(/-?[\d.]+/g).map(Number);return [round((n[0]+n[n.length-2])/2),round((n[1]+n[n.length-1])/2)]};
 const stops=v=>v.map((z,i)=>{let [f,o=1,t=round(i*100/(v.length-1))]=typeof z==='string'?[z]:z;return '<stop offset="'+t+'%" stop-color="'+f+'"'+(o===1?'':' stop-opacity="'+o+'"')+'/>'}).join('');
 const rad=(key,cs,x=50,y=50,r=50)=>'<radialGradient id="'+id(key)+'" cx="'+x+'%" cy="'+y+'%" r="'+r+'%">'+stops(cs)+(animated&&a&&key==='b'?'<animate attributeName="cy" values="32%;29%;32%" dur="6s" repeatCount="indefinite"/>':'')+'</radialGradient>';
 const lin=(key,cs,x=0,y=100)=>'<linearGradient id="'+id(key)+'" x2="'+x+'%" y2="'+y+'%">'+stops(cs)+'</linearGradient>';
 const body=u('b'),fin=u('f'),tail=u('t'),halo=u('h'),glow=u('g'),lens=u('l'),water=u('w'),shade=u('s');
 // V4 chromatophore field. The base, three sub-surface lights, rim and
 // liquid filter are derived from the supplied V4 inspector. Each body
 // below has its own local placement for the five lights.
 const sk=v4Skins[row.skin];
 let common=['Octo','Squid','Cuttle','Jelly','Nautilus','Whale','Sea Bunny'].includes(sp);
 const pulse=a?'4.2':'6.5';
 const glowFilter=(k,n,pct)=>'<filter id="'+id(k)+'" x="-'+pct+'%" y="-'+pct+'%" width="'+(100+2*pct)+'%" height="'+(100+2*pct)+'%"><feGaussianBlur stdDeviation="'+n+'" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
 const filter=(b,k)=>g(b,'',1,' filter="'+u(k)+'"');
 const spark=b=>filter(b,'spark'),soft=b=>filter(b,'soft');
 const darkFilter='<filter id="'+id('dark')+'" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="saturate" values="0.48"/><feComponentTransfer><feFuncR type="linear" slope="0.72"/><feFuncG type="linear" slope="0.72"/><feFuncB type="linear" slope="0.78"/></feComponentTransfer></filter>';
 // Fins and limbs let a little water through. On Void Glass they are solid too.
 const film=V?['#15728c',['#40218c',1,62],'#0a0c22']:[[sk.c1,.88],[sk.c2,.82,65],[sk.dark,.95]];
 let defs=rad('b',V?['#1c2260',['#0b0d26',1,55],'#03040c']:[[sk.c3,.96],[sk.c1,.92,48],[sk.dark,.98]],42,32,68)
  +rad('b1',V?[['#a5e4ff',.62],['#22d3ee',.2,52],['#22d3ee',0]]:[[sk.core,a?.82:.32],[sk.c1,0]])
  +rad('b2',[[sk.c3,a?.72:.28],[sk.c2,0]])
  +rad('b3',[[sk.glow,a?.65:.22],[sk.dark,0]])
  +lin('rim',V?['#f9ec9a',sk.stroke,sk.c3]:[sk.core,sk.stroke,sk.c3],100,100)
  +lin('f',film,30,95)
  +lin('t',film)
  +rad('h',[[F,.84],[C,.46,26],[C,0]])+rad('g',[[C,.54],[M,.23,53],[M,0]])
  +rad('l',[['#ffffff',.65],['#ffffff',.21,43],[I,0]])
  +rad('w',[near,[sea,1,55],far],50,42,74)+glowFilter('soft',8,130)+glowFilter('spark',3,60)
  +(V?'<filter id="'+id('corona')+'" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="17"/></filter>'+rad('haze',[['#f5d0fe',.5],['#a78bfa',.26,42],['#7c3aed',0]]):'')+(a?'':darkFilter);
 const travel=(key,z,from,to)=>animated?'<animate attributeName="'+key+'" values="'+(z-from)+';'+(z+to)+';'+(z-from)+'" dur="'+pulse+'s" repeatCount="indefinite"/>':'';
 // Void Glass holds a piece of night sky: a band of haze and small round stars, thinner where the face goes.
 // Round on purpose. A four pointed star here would be mistaken for a glint.
 function sky(x,y,k,ky){
  const at=(dx,dy,r,o)=>c(x+round(dx*k),y+round(dy*ky),r,'#ffffff',N,0,o);
  const far=rep(72,i=>{
   const dx=(i*97+i*i*13)%300-150,dy=(i*61+i*i*29)%260-130,face=Math.abs(dx)<74&&dy>-22&&dy<72;
   return face?'':at(dx,dy,i%11===0?3:i%3===0?2:1.3,i%4===0?1:.68);
  });
  return tr(x,y-round(18*ky),e(0,0,round(190*k),round(46*ky),u('haze')),-28)+far;
 }
 function field(d,x=256,y=218,k=1,ky=k,part='mantle'){
  const clip=id(part);
  defs+='<clipPath id="'+clip+'"><path d="'+d+'"/></clipPath>';
  const parts=[[206,186,108,1,1],[316,242,118,2,1],[248,296,104,3,1],[184,264,84,2,.65],[294,176,76,1,.55]];
  let blobs=parts.map(([cx,cy,r,b,z],i)=>{
   let X=x+round(k*(cx-256)),Y=y+round(ky*(cy-218));
   const change=i===0?travel('cx',X,round(k*6),round(k*16)):i===1?travel('cy',Y,round(ky*8),round(ky*16)):'';
   return '<ellipse cx="'+X+'" cy="'+Y+'" rx="'+round(r*k)+'" ry="'+round(r*ky)+'" fill="'+u('b'+b)+'" opacity="'+z+'">'+change+'</ellipse>';
  }).join('');
  const corona=V?g(p(d,u('rim'),u('rim'),24),'',.95,' filter="'+u('corona')+'"'):'';
  return corona+p(d,D)+p(d,body)+g(blobs+(V?sky(x,y,k,ky):''),'',1,' clip-path="url(#'+clip+')"')+l(d,u('rim'),V?3:2);
 }
 // Deliberately keep accents localized to avoid whitening the entire silhouette.

 const light=(x,y,r)=>c(x,y,r,halo);
 const dots=(pts,col=I,o=1)=>g(pts.map(([x,y,r])=>c(x,y,r,col)).join(''),'',o);
 const glimmer=(x,y,w,h,angle=-23)=>tr(x,y,e(0,0,w,h,lens)+e(-3,-1,round(w*.31),round(h*.25),F,N,0,.38),angle);
 const linePoints=(x,y,dx,dy,n,s=2)=>rep(n,i=>c(x+i*dx,y+i*dy,i%3===0?s+1:s,I));
 const fish=(x,y,z)=>tr(x,y,p('M-13 0Q-4 -8 7 -1L14 -5V5L7 1Q-5 7 -13 0Z',I),0,z);
 function habitat(){
  let marks='',dim=a?.45:.24;
  switch(row.backdrop){
   case 'Trench':marks=p('M0 0H57L83 123L53 197L96 331L53 413L92 512H0ZM512 0H457L435 83L464 153L421 305L437 410L412 512H512Z',black)+l('M57 0L83 123L53 197L96 331M457 0L435 83L464 153L421 305',I,2,.24);break;
   case 'Coral Arch':marks=p('M0 298Q68 157 140 308T274 512H0ZM512 261Q441 148 374 313T276 512H512Z',M,I,1,.48)+l('M34 321Q76 202 100 310M47 337Q75 234 90 310M427 292Q459 210 478 306',C,4,.53);break;
   case 'Vents':marks=p('M0 512V371L20 389L37 272L69 265L94 423L128 456V512ZM512 512V346L476 326L457 386L431 371L401 512Z',D,I,1)+e(53,265,45,115,glow)+moving(l('M49 263C113 169 1 184 56 90M470 327C392 236 513 205 457 157',C,8,.36),swim(4,-9,5.4))+moving(dots([[56,243,4],[64,220,3],[48,171,5],[459,299,4],[450,273,3],[473,194,3]]),swim(-3,-17,6.6));break;
   case 'Sunbeams':marks=moving(p('M0 0H112L18 429L0 434ZM154 0H223L55 512H4ZM309 0H337L125 512H65ZM428 0H512L276 438L218 437Z',I,N,0,.25),fade(.55,1,7))+l('M0 31Q80 20 171 41T386 36T512 37M0 53Q103 42 174 57T321 55T512 46',F,2,.45);break;
   case 'Bloom':marks=[[51,159,1],[454,83,.6],[402,378,1.4],[85,411,.5],[471,234,.9]].map(([x,y,s],i)=>tr(x,y,moving(p('M-24 9A24 25 0 0 1 24 9Q0 3 -24 9',fin,I,1)+l('M-11 7Q-16 19 -6 40M2 7Q14 24 3 53M11 7Q20 19 14 31',I,2),swim(0,-11,6+i,i)),14,s)).join('');break;
   case 'Kelp':marks=bi(moving(p('M12 512Q-27 303 43 50Q13 258 44 388Q48 192 125 118Q57 292 73 455Q111 321 163 305Q105 382 93 512Z',M,I,1,.69)+l('M63 462Q25 215 89 48M86 487Q85 323 139 245',C,2,.53),sway(56,540,1.3,8.4)));break;
   case 'Marine Snow':marks=rep(68,i=>c(5+(179*i+23*i*i)%499,(i*53+i*i*11)%510,1+(i%4),I,N,0,i%5===0?.34:.74));marks=moving(marks,swim(7,16,13));break;
   case 'Sonar':marks=rep(5,i=>moving(c(256,470,118+i*84,N,I,2,.8-i*.09),fade(.35,1,4.6,i*.5)))+dots([[74,118,5],[438,96,4],[462,214,6],[40,250,4],[400,54,3]],C);break;
   case 'Eclipse':dim=.86;marks=e(256,250,250,250,glow)+c(256,250,206,sk.bg0)+moving(c(256,250,214,N,C,18,.28)+c(256,250,209,N,F,3,.8)+p('M66 160A210 210 0 0 1 412 108Q246 -22 66 160Z',F,N,0,.9),fade(.7,1,6));break;
   case 'Redacted':marks=rep(8,i=>moving(p('M'+(i%2===0?0:320)+' '+(60+i*50)+'h'+(i%2===0?[128,74,150,58][i/2]:215)+'v'+(i%3?14:9)+'h-'+(i%2===0?[128,74,150,58][i/2]:215)+'Z',M),loop('translate',i%2===0?'0 0;0 0;-14 0;0 0':'0 0;0 0;14 0;0 0',5.3,Math.round(i*7)/10,' keyTimes="0;.9;.95;1"')))+l('M14 85H108M381 231H512M0 421H93M409 376H509',I,2);break;
   case 'School':{const shoal=(from,x)=>rep(8,n=>{const i=from+n;return fish(x(i),58+(i*49)%360,.45+.25*(i%4))});marks=moving(shoal(0,i=>23+(i*23)%88),swim(16,-5,9))+moving(shoal(8,i=>391+(i*71)%103),swim(-13,6,11,3));break;}
   default:marks=p('M0 360Q205 298 512 387V512H0Z',D)+rep(5,i=>l('M0 '+(359+i*29)+'Q188 '+(320+i*18)+' 512 '+(384+i*28),I,1,.65))+g(linePoints(8,383,13,1,38,1)+fade(.35,1,4.2),'',.6);
  }
  return p('M0 0H512V512H0Z',water)+e(256,245,297,324,glow,N,0,a?.45:.22)+g(marks,'',dim);
 }
 // V4 eye vocabulary. Keep catchlights in scene space, even on mirrored faces.
 const iris=row.eyes,mood=row.brow,emotion=row.mouth;
 function lidCode(){
  return {Almond:'M-17 -2Q0 13 17 -2',Void:'M-17 1Q0 12 17 1',Ember:'M-12 0L0 4L12 0',Lens:'M-20 0H20M0 -3V3',Diamonds:'M-18 0L0 5L18 0L0 -5Z',Static:'M-16 -3H16M-13 3H13',Redacted:'M-24 -5L24 0',Eclipse:'M-21 0Q0 15 21 0',Slit:'M-23 0L0 8L23 0',W:'M-20 0Q-10 12 0 2Q10 12 20 0',Trio:'M-15 0Q0 10 15 0M-8 -12Q0 -6 8 -12',Rings:'M-21 2Q0 12 21 2M-13 9Q0 16 13 9'}[iris];
 }
 function pupil(){
  switch(iris){
   case 'Almond':return e(0,0,17,20,'#050710',V?I:D,2)+c(-5,-7,6,'#ffffff')+c(6,6,3,F,N,0,.90);
   case 'Void':return spark(c(0,0,19,'#030408',F,2.5));
   case 'Eclipse':return c(0,0,19,'#04060d',F,2)+spark(c(0,0,12,N,sk.c3,3))+c(0,0,7,'#030408');
   case 'Rings':return c(0,0,19,'#050710',I,2)+c(0,0,12,N,F,2.4)+c(0,0,5,sk.c3);
   case 'Ember':return c(0,0,18,'#07050a')+spark(c(0,0,9,F))+c(0,0,4,'#ffffff');
   case 'W':return c(0,0,18,F,'#050710',2.5)+l('M-10 -3L-5 6L0 -4L5 6L10 -3','#050710',3.2);
   case 'Lens':return c(0,0,19,'#050710',F,2)+p('M0 -13L11 -6.5V6.5L0 13L-11 6.5V-6.5Z',N,F,1.6)+l('M0 -13L8 1M11 -6.5L3 8M11 6.5L-5 6M0 13L-8 -1M-11 6.5L-3 -8M-11 -6.5L5 -6',sk.c3,1.4)+c(0,0,4.5,'#ffffff');
   case 'Diamonds':return p('M0 -19L16 0L0 19L-16 0Z','#050710',F,2)+spark(p('M0 -9L8 0L0 9L-8 0Z',F));
   case 'Slit':return c(0,0,18,sk.c3,'#050710',2.5)+e(0,0,4,14,'#050710');
   case 'Static':return c(0,0,18,'#050710',F,2)+l('M-10 -9H-2M3 -9H9M-13 -3H3M8 -3H12',F,2.2)+l('M-9 3H-6M-1 3H13',sk.c3,2.4)+l('M-11 9H5',F,2.2);
   case 'Trio':return tri(0,3,15);
   case 'Redacted':return bar(0,0,33,15);
  }
  throw Error('Unknown eye type');
 }
 function tri(x,y,r){return c(x,y,r,'#050710',F,1.8)+e(x-3,y-4,3,4,'#ffffff')}
 function bar(x,y,d,h){
  return tr(x,y,p('M'+(4-d)+' -'+h+'H'+(d-4)+'q4 0 4 4V'+(h-4)+'q0 4 -4 4H'+(4-d)+'q-4 0 -4 -4V'+(4-h)+'q0 -4 4 -4Z','#04050a',F,1.5)+
   (animated&&a?moving(p('M-2 -'+(h-4)+'H2V'+(h-4)+'H-2Z',F,N,0,.7),loop('translate','-'+(d-8)+' 0;'+(d-8)+' 0;-'+(d-8)+' 0',3.8)):''));
 }
 function arch(hand,kind){
  const severe=kind==='kraken';
  let path=mood==='Still'?'':mood==='Angry'?'M-20 -30L18 -19':mood==='Lift'?'M-16 -26Q-6 -34 11 -29':hand===1?'M-17 -19L16 -28':'M-16 -28Q2 -32 15 -24';
  if(severe)path={Still:'M-28 -31L24 -14',Lift:'M-30 -32Q-4 -27 25 -13',Angry:'M-30 -36L24 -10',Curious:hand===1?'M-27 -34L21 -16':'M-28 -32L23 -11'}[mood];
  if(!path)return '';
  return g(l(path,J,severe?7:mood==='Angry'?4.5:3.5),'scale('+hand+' 1)');
 }
 function eye(x,y,r,hand=1,kind='round',tilt=0,paired=false){
  const k=r/22;
  let [sx,sy]=({squid:[.94,1.12],jelly:[.94,.98],cuttle:[1.07,.99],whale:[1.06,.93],serpent:[1.06,.96],ray:[1.05,.92],angler:[1.17,1.17],shell:[1.15,1.15],siren:[.96,1]})[kind]||[1,1];
  const angle=round(tilt*.48);
  let b='';
  if(kind==='angler')b=e(0,0,32,31,K,C,2)+c(0,0,27,M,I,1);
  if(kind==='shell')b=e(0,0,32,30,D,I,2)+e(0,0,27,26,M,C,2);
  if(!a){
   b+=l(lidCode(),K,7)+l(lidCode(),I,3,.86);
  }else{
   if(!paired&&iris==='Trio')b+=blink(tri(-11,7,10)+tri(11,7,10)+tri(0,-12,9));
   else if(!paired&&iris==='Redacted')b+=bar(0,0,kind==='whale'?40:45,kind==='whale'?15:14);
   else b+=blink(pupil());
  }
  if(kind==='siren'&&iris!=='Redacted'&&mood==='Still')b+=l('M-16 -25Q0 -31 16 -25',J,3);
  if(kind==='serpent'&&mood==='Still')b+=l('M-21 -22Q-1 -32 17 -20',D,4);
  if(kind==='whale')b+=l('M-22 23Q7 40 49 18',I,2);
  // The expression stays legible even on circular pupils.
  b+=arch(hand,kind);
  const dx=paired?0:({Still:0,Angry:-1,Lift:1,Curious:-3})[mood];
  return tr(x+dx,y,b,angle,[(k*sx).toFixed(3),(k*sy).toFixed(3)].join(' '));
 }
 function pair(x,y,sep,r,kind,tilt=0){
  const off=mood==='Curious'?3:0, k=r/22;
  const warm=common&&mood!=='Angry'&&a;
  const blush=warm?spark(e(x-sep-15,y+24-off,15,8,sk.cheek,N,0,.28)+e(x+sep+15,y+24+off,15,8,sk.cheek,N,0,.28)):'';
  if(a&&iris==='Redacted'){
   const theta={Still:0,Lift:1,Angry:-2,Curious:4}[mood];
   const severe=kind==='kraken'?tr(-sep,0,arch(1,kind))+tr(sep,0,arch(-1,kind)):'';
   return blush+tr(x,y,bar(0,0,sep+round(30*k),round(17*k))+severe,theta);
  }
  const third=!a||iris!=='Trio'?'':animated?tr(x,y-round(24*k),blink(tri(0,0,round(13*k)))):tri(x,y-round(24*k),round(13*k));
  return blush+eye(x-sep,y-off,r,1,kind,tilt,true)+eye(x+sep,y+off,r,-1,kind,-tilt,true)+third;
 }

 function lip(x,y,k=1,theta=0){
  let b={Quiet:'',Level:l('M-12 1H12',J,4),Smirk:l('M-18 0Q0 9 21 -5',J,4),Hush:e(0,1,5,8,K,J,V?2:0),Fangs:p('M-22 -3Q0 4 22 -3Q0 23 -22 -3',K,J,V?2:0)+p('M-14 0L-10 8L-6 1M7 1L10 8L14 0',F),Hook:l('M-8 -3Q4 10 13 -3L13 -7',J,4)}[emotion];
  return tr(x,y,b,theta,k);
 }
 function mark(x,y,k=1,theta=0){
  const m=row.markings;
  if(m==='None')return '';
  let z='';
  if(m==='Chromatophores')z=dots([[-21,0,8],[-46,-12,5],[-11,21,4],[30,6,11],[50,-7,4],[42,16,4],[4,-18,7]],B,.56);
  if(m==='Freckles')z=dots([[-39,6,6.4],[-19,-11,6],[-30,-8,3.8],[38,7,6.8],[20,-9,5],[27,5,3.8]],B);
  if(m==='Starfield')z=star(0,0,11,B)+dots([[-49,7,3],[45,-3,3],[-11,19,2],[26,4,2],[-19,2,3]],B)+star(17,-15,5,B);
  if(m==='Comet')z=p('M-36 16Q-11 -19 50 -18Q8 -7 -18 17Z',row.skin==='Pearl'?B:I)+c(-31,14,8,B);
  if(m==='Chevron')z=l('M-42 -12L0 6L42 -12M-30 7L0 20L30 7',B,4,.8);
  return tr(x,y,z,theta,k)+'';
 }
 function detail(x,y,scale=1,angle=0){
  const b={None:'',Crescent:p('M7 -17A17 17 0 1 0 7 17A21 21 0 0 1 7 -17Z',F),Scallop:l('M-31 0Q-24 15 -16 0Q-8 15 0 0Q8 15 16 0Q25 15 33 0',F),Speckle:dots([[-27,0,2],[-8,-4,4],[6,3,2],[19,-4,3],[28,2,2]],F),Barnacles:c(-13,4,6,N,F,2)+c(0,-4,5,N,F,2)+c(10,4,3,N,F,2),Prism:p('M-13 0L0 -13L14 0L0 13Z',N,F,2)+c(0,0,3,F)}[row.torso];
  return tr(x,y,g(b,'',.8),angle,scale);
 }
 function sigil(x,y,k=1,theta=0){
  const q=row.crown;
  let z='';
  if(q==='Spines')z=rep(5,i=>{let d=i-2;return tr(d*21,Math.abs(d)*4,p('M-9 5L0 -'+(46-Math.abs(d)*8)+'L9 5Z',fin,I,1),d*10)});
  if(q==='Lotus')z=rep(5,i=>tr(0,0,p('M0 4Q-19 -13 0 -35Q18 -14 0 4Z',fin,I,1),(i-2)*33));
  if(q==='Diadem')z=p('M-60 12L-48 -19L-25 -2L0 -30L26 -2L48 -19L60 12Q0 22 -60 12Z',fin,F,2.4)+c(-48,-21,4,F)+c(48,-21,4,F)+star(0,-31,12);
  if(q==='Orbit')z=e(0,-26,66,13,N,I,3,.9)+c(46,-35,7,F)+c(-36,-15,4,I);
  if(q==='Comet')z=l('M-58 -6Q-34 -25 -12 -30',F,3,.6)+l('M-40 -4Q-24 -19 -8 -25',I,2,.7)+star(0,-31,17);
  return tr(x,y,z,theta,k);
 }
 function fringe(x,y,k=1,theta=0){
  let q=row.appendage,b='';
  if(q==='Frill')b=p('M9 0Q-19 -46 -48 -39L-38 -14L-58 -14L-40 12L-55 30L1 46Z',fin,I,2)+l('M-5 6L-38 -12M-3 23L-34 23',I,1);
  if(q==='Fins')b=p('M14 2L-63 -27Q-57 1 -30 14L7 23Z',fin,I,2);
  if(q==='Whiskers')b=l('M5 0Q-64 -9 -55 61M0 7Q-45 16 -43 95',I,2,.83)+c(-43,97,3,F);
  if(q==='Bubbles')b=c(-32,-29,10,N,I,2)+c(-54,-73,4,I)+c(-43,-48,3,I);
  if(q==='Dish')b=l('M4 5L-27 -35',I,3)+p('M-54 -29Q-20 -17 -17 -61Z',fin,I,2)+star(-45,-62,7);
  return tr(x,y,b,theta,k);
 }
 function shimmer(){
  if(row.fx==='None')return '';
  // Set around the rim of a round avatar: angle in degrees, distance from the middle, size.
  // The hammer reaches almost to the rim, so what would sit on its eyes goes above it and below it instead.
  const spots=sp==='Hammerhead'?
   [[241,212,1],[-61,212,.9],[158,214,.75],[22,204,1.05],[-42,238,.7],[222,238,.8],[-2,232,.6],[182,232,.62],[136,226,.85],[44,228,.72],[-78,220,.5],[258,220,.5],[66,216,.55],[114,216,.5]]:
   [[200,206,1],[-20,210,.9],[158,214,.75],[22,204,1.05],[-52,226,.7],[232,224,.8],[-4,232,.6],[180,232,.62],[136,226,.85],[44,228,.72],[-36,196,.55],[216,190,.5],[10,186,.5],[170,186,.55]];
  const one={Diamond:z=>light(0,0,30)+p('M0 -17L12 -3L0 17L-12 -3Z',F,I,1)+l('M-12 -3H12M-4 -3L0 17L4 -3',I,1.2),
   Sparks:z=>light(0,0,15)+l('M-10 0H8',F,4)+c(16,0,2.2,F),Plankton:z=>light(0,0,17)+c(0,0,5,F,I,1.5)}[row.fx];
  return g(spots.slice(0,{Diamond:4,Sparks:9,Plankton:14}[row.fx]).map(([q,r,z],i)=>tr(round(256+r*Math.cos(q*pi/180)),round(250+r*Math.sin(q*pi/180)),moving(one(z),swim(i%2?5:-5,-7,5+i%4,i*.7)),row.fx==='Sparks'?q:0,z)).join('')+fade(.55,1,5),'',.92);
 }
 // Every light is anchored to a painted limb, a filament, or the edge of a fin.
 function lights(points){
  const order=[2,5,0,7,4,1,6,3],glow=row.glints>3?2.5:3;
  return !a?'':order.slice(0,row.glints).map((j,i)=>{
   const [x,y]=points[j], r=Math.round((i===0?12:9)*({3:1.2,5:1.45,8:1.75}[row.glints]||1));
   if(!animated)return g(light(x,y,round(r*glow))+spark(star(x,y,r,'#fffdf5')+c(x,y,3,'#ffffff')),'',1,' data-light="1"');
   const twinkle=loop('scale','.78;1.2;.78',2+i*.3,i*.45);
   return moving(tr(x,y,g(light(0,0,round(r*glow))+fade(.5,1,2+i*.3,i*.45))+g(twinkle+spark(star(0,0,r,'#fffdf5')+c(0,0,3,'#ffffff')))),swing[j]||'');
  }).join('')
 }
 // On a limb the rim ink reads. Along a body or a thin stinger it needs the light ink.
 function trim(path,ink=I,wide=1){
  const line=(col,w,dash,o,cap='')=>'<path d="'+path+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"'+cap+' opacity="'+o+'"/>',flat=' stroke-linecap="butt"';
  switch(row.arms){
   case 'Suckers':return line(ink,9,'.1 19',.72)+line(D,3.6,'.1 19',.8);
   case 'Spots':return line(ink,4.6,'.1 11',.7);
   case 'Stripes':return line(ink,10.5*wide,'4.4 12.6',.64,flat);
   case 'Scales':return line(ink,8*wide,'1.9 5.1',.74,flat);
  }
  return l(path,I,1,.45);
 }
 const skin=(d,fill=body,w=2)=>p(d,fill,I,w);
 // Claws, eye stalks and ears: glossy like the body, and on black glass in the colors of its fins.
 const gloss=V?tail:body;
 const illuminated=i=>a&&[2,5,0,7,4,1,6,3].indexOf(i)<row.glints;
 function ribbon(d,t,i){
  return p(d,tail,illuminated(i)?F:I,illuminated(i)?2:1)+trim(t)+(illuminated(i)?l(t,'#ffffff',2,.58):'');
 }
 function fan(xs,deg){
  const side=right=>xs.map(([d,t],i)=>limb(ribbon(d,t,right?7-i:i),right?7-i:i,...shoulder(d),deg,right)).join('');
  return side(false)+flip(side(true));
 }
 // Each species has its own framing, skeleton, gaze and light positions.
 let plate='',points=[];
 if(sp==='Kraken'){
  // Five black coral spines and eight long tapering ribbons.
  const arms=[
   ['M159 254C51 277 87 397 -17 409L-12 459C121 451 88 323 190 304Z','M156 276C73 310 96 423 0 432'],
   ['M173 268C78 321 157 456 39 503L-34 532V537H39C176 519 106 349 213 302Z','M180 284C98 351 174 460 42 520L-30 553'],
   ['M195 279C178 383 208 441 135 522H167C248 433 192 378 235 310Z','M212 297C174 410 241 415 150 525'],
   ['M220 283C241 375 189 424 214 526H235C219 449 260 383 254 288Z','M237 307C243 396 202 444 224 521']
  ];
  const shell='M112 230C98 159 138 91 217 79Q256 73 295 79C380 94 412 160 400 230C390 298 336 318 298 328Q256 355 214 328C160 313 122 287 112 230Z';
  plate=fan(arms,2.1)+
   bi(fringe(131,166,1,-10))+(row.crown==='Spines'?rep(4,i=>tr(256+(i-1.5)*46,92+Math.abs(i-1.5)*9,p('M-15 12L0 -86L15 12Z',fin,I,2),(i-1.5)*17)):'')+rep(5,i=>tr(256+(i-2)*43,94+Math.abs(i-2)*10,p('M-20 12L-3 -'+(73-Math.abs(i-2)*12)+'L21 10Z',fin,I,2)+l('M-3 -33L6 5',C,2), (i-2)*17))+
   field(shell,256,213,1.12,1.22)+bi(p('M112 202Q129 275 198 309Q140 285 112 202',I,N,0,.46)+l('M128 199Q128 139 187 108',I,2,.43))+
   glimmer(198,132,78,33,-26)+(row.crown==='Spines'?'':sigil(256,{Orbit:98,Comet:92}[row.crown]||104,1.3))+mark(259,163,1.07)+
   bi(p('M128 180Q169 182 235 217Q186 215 128 180',D,N,0,.38)+l('M139 210L122 200M146 220L129 214',I,2,.58))+
   pair(256,232,53,25,'kraken',-3)+lip(256,284,1.1)+detail(336,284,1.05,-40);
  points=[[42,403],[124,384],[204,382],[237,413],[275,413],[308,382],[388,384],[470,403]];
 }
 if(sp==='Octo'){
  const limbs=[
   ['M148 274C43 292 52 422 -16 366L-8 398C82 452 79 323 184 302Z','M163 289C66 306 72 436 0 389'],
   ['M166 279C81 316 182 450 55 457C-1 460 14 391 52 418C28 414 25 451 57 442C139 417 50 326 144 266Z','M155 272C66 344 161 418 63 451'],
   ['M176 273C106 340 251 417 100 526H137C275 426 149 341 215 298Z','M191 288C131 339 263 425 121 523'],
   ['M214 286C169 381 283 435 194 530L223 526C296 439 201 378 252 292Z','M228 303C188 390 286 438 208 525']
  ];
  const head={Still:'M103 194C106 107 163 61 246 62C336 54 400 116 402 200C403 282 336 328 259 327C170 337 94 284 103 194Z',Angry:'M103 173Q124 79 246 62Q384 67 405 186C424 309 319 321 248 325C169 334 79 297 103 173Z',Lift:'M102 203C101 127 146 64 244 60C334 55 403 126 403 226C403 285 332 321 251 324C149 327 94 276 102 203Z',Curious:'M86 227C77 107 170 66 247 62C354 56 395 139 391 209C389 268 349 319 239 326C162 333 96 288 86 227Z'}[mood];
  plate=fan(limbs,2.4)+bi(fringe(116,192,.97))+
   sigil(245,71,1.2,-6)+field(head,244,203,1.19,1.22)+l('M118 167Q130 99 204 79M294 311Q360 293 385 247',I,2,.43)+
   glimmer(189,112,70,34,-25)+mark(260,155,1,5)+pair(245,225,48,23,'octo',0)+
   lip(245,272,1.08)+detail(316,282,1.2,-30);
  points=[[54,387],[103,409],[191,396],[235,395],[276,395],[321,396],[409,409],[458,387]];
 }
 if(sp==='Squid'){
  let t='';
  for(let i=0;i<8;i++){
   const d=i-3.5,x=round(254+d*18),end=round(241+d*51),k=round(d*9);
   const over=Math.max(0,x+22-324);
   t+=limb(ribbon('M'+(x-over)+' '+(289-2*over)+(over?'L'+x+' 289':'')+'Q'+(x+33+k)+' 392 '+(end-15)+' 530H'+(end+3)+'Q'+(x+66+k)+' 383 '+(x+22-over)+' '+(282-2*over)+'Z','M'+(x+11)+' 304Q'+(x+52+k)+' 393 '+(end-5)+' 521',i),i,x+11,292,1.7);
   const q=[.6,.43,.53,.34,.48,.64,.39,.55][i],q0=(1-q)*(1-q),q1=2*q*(1-q),q2=q*q;
   points.push([round(q0*(x+11)+q1*(x+52+k)+q2*(end-5)),round(q0*304+q1*393+q2*521)]);
  }
  plate=t+fringe(186,262,.95,-14)+flip(fringe(176,256,.95,-14))+
   moving(skin('M267 76Q185 67 61 216Q127 187 220 207M281 77Q389 68 452 169Q364 150 320 187Z',fin)+
   l('M71 210Q179 134 220 138M78 211L191 164M328 138L440 165M315 106Q384 122 432 154',I,1,.53),sway(268,140,1.2,5.8))+sigil(281,row.crown==='Orbit'||row.crown==='Comet'?48:62,1,5)+
   field('M282 42C226 34 187 142 174 216C158 306 220 339 257 336C304 333 340 298 338 215C335 145 329 56 282 42Z',256,204,.78,1.29)+
   p('M283 48Q209 138 192 239Q202 100 283 48',I,N,0,.21)+glimmer(251,109,57,23,-57)+
   mark(264,171,.75,-13)+pair(248,237,38,20,'squid',7)+lip(246,280,.92,-5)+detail(294,120,.95,68);
 }
 if(sp==='Cuttle'){
  const mantle='M100 221C103 124 201 91 272 104C341 112 412 142 418 228Q420 318 280 326Q123 335 100 221Z';
  const b='M256 115Q199 56 167 113Q95 80 91 150Q9 160 62 212Q3 277 87 287Q67 348 156 335Q207 343 256 298Z';
  const arms=rep(4,i=>{let x=133+i*31,y=492-i*27,f=42+i*49;
   return moving(skin('M'+x+' 279C'+(x-69)+' 349 '+(f+50)+' '+(y-48)+' '+f+' '+y+'Q'+(f+42)+' '+(y-6)+' '+(f+49)+' '+(y-49)+'L'+(x+37)+' 287Z',tail,1)+trim('M'+(x+17)+' 296C'+(x-42)+' 354 '+(f+66)+' '+(y-64)+' '+(f+20)+' '+(y-16),I,1.2),sway(x+18,283,a?3.2:2,5.2+i*.5,i*.9))});
  plate=bi(arms)+bi(skin(b,tail,2)+l('M77 238L121 225M67 183L126 203M116 124L145 154M188 105L206 138M118 309L142 286',I,2,.57))+
   bi(fringe(76,250,1.05,8))+sigil(250,99,1.2,-2)+field(mantle,255,222,1.26,1.08)+glimmer(199,143,69,24,-19)+mark(260,166,.97)+
   l('M130 193Q209 117 356 155',I,2,.35)+pair(253,237,76,26,'cuttle',-1)+lip(253,284,1.1)+detail(340,296,1.15,-20)+
   '';
  points=[[67,181],[93,290],[139,318],[222,316],[290,316],[373,318],[419,290],[445,181]];
 }
 if(sp==='Jelly'){
  // A tilted translucent canopy. Bifurcating stingers, four gauze oral arms.
  let trails='';
  for(let i=0;i<8;i++){
   let x=95+i*43,w=round(24*Math.sin(i*2)),s=round(26*Math.cos(i*3));
   let d='M'+x+' 247C'+(x+w-10)+' 327 '+(x+72+w)+' 341 '+(x+w+18)+' 416Q'+(x-26+w)+' 473 '+(x+36+s)+' 536';
   trails+=limb(l(d,illuminated(i)?F:C,3,.75)+trim(d,B),i,x,247,2.3);
   const q=[.84,.62,.94,.52,.82,.99,.69,.88][i],q0=(1-q)**3,q1=3*q*(1-q)**2,q2=3*q*q*(1-q),q3=q**3;
   points.push([round(q0*x+q1*(x+w-10)+q2*(x+72+w)+q3*(x+w+18)),round(q0*247+q1*327+q2*341+q3*416)]);
  }
  const skirt='M59 249Q73 192 119 195C171 168 352 168 420 204Q450 220 454 253Q400 295 349 268Q298 310 245 269Q191 299 143 269Q91 292 59 249';
  plate=tr(0,0,trails+rep(4,i=>tr(143+i*59,230,moving(skin('M-11 0Q-35 54 -12 99Q21 152 -25 181Q-54 226 6 284Q-22 218 18 189Q53 164 8 87Q-8 49 23 0Z',tail,1),sway(6,0,2.6,6.4+i*.6,i*1.3)),i%2===0?7:-9)))+
   skin(skirt,fin,1)+sigil(241,84,1.28,-9)+bi(fringe(86,216,1.05,4))+
   g(field('M58 249C67 127 157 75 250 76C365 71 434 132 455 252Q427 280 394 242Q355 291 319 247Q277 280 236 252Q196 282 160 244Q127 281 96 240Q72 261 58 249Z',254,186,1.45,.94),'',.95)+
   bi(l('M245 84Q113 131 97 237M248 88Q180 116 160 240M252 85Q229 183 236 180',I,2,.39))+
   glimmer(184,124,83,29)+mark(255,141,.92)+
   e(256,214,92,44,glow)+pair(255,207,47,23,'jelly')+lip(255,242,.86)+detail(366,196,1.15,-16);
 }
 if(sp==='Nautilus'){
  const shell='M146 289C124 175 170 73 290 71C450 68 511 248 430 350Q359 447 204 388Z';
  const curl='M404 344C480 210 361 80 250 135C136 196 214 350 311 309C383 278 348 176 280 204C237 219 252 275 287 265Q314 254 296 239';
  const t=rep(6,i=>{let x=152+i*11,y=320+i*16,z=13+i*39;
   return moving(skin('M'+x+' 299Q'+(x-7)+' '+y+' '+z+' '+(375+i*25)+'Q'+(x+12)+' '+(y+41)+' '+(x+14)+' 302Z',tail,1),sway(x+7,300,a?3.4:2,4.6+i*.4,i*.7))});
  plate=sigil(291,78,1.05,5)+(V?field(shell,306,232,1.32,1.36,'shell'):skin(shell))+p('M152 262Q151 79 305 73Q241 81 216 219Z',fin,N,0,.53)+
   l(curl,D,20,.66)+l(curl,I,3)+l('M221 164L199 101M250 135L250 78M305 123L322 75M358 139L395 106M406 186L442 158M425 235L465 224M400 341L418 366M220 270L277 262M215 216L261 222M258 153L276 201M320 140L319 205M386 185L337 223M415 246L347 253M372 351L323 303M290 309L283 389',I,2,.52)+
   trim('M181 199C214 44 455 83 450 248C448 314 403 376 326 394')+glimmer(299,112,75,24,5)+
   t+fringe(114,226,1.08,{Frill:36,Fins:40,Dish:10}[row.appendage]||0)+field('M271 297Q269 251 221 217C135 170 63 232 71 327Q121 303 161 348Q197 386 281 364Z',174,288,.86,.82)+
   skin('M60 289C80 151 260 156 278 290Q225 247 202 233Q139 197 60 289Z',fin)+
   mark(166,210,.79,-10)+spark(e(131,300,11,6,sk.cheek,N,0,a?.3:.14))+eye(158,274,25,1,'shell')+lip(107,300,.75,9)+detail(230,332,1.2,14)+
   l('M106 309C19 347 28 219 -6 214M131 318C87 398 53 359 24 445',I,2);
  points=[[193,146],[255,98],[311,94],[398,137],[451,232],[411,340],[339,387],[235,357]];
 }
 if(sp==='Angler'){
  const jaw='M79 221Q117 154 180 142C279 113 368 152 404 239Q397 360 265 397Q106 438 58 359L161 340Q193 334 205 303Q131 323 61 289Z';
  plate=moving(skin('M340 213Q444 259 480 160Q505 218 481 271Q506 298 472 355Q422 264 332 328Z',fin)+
   l('M392 264Q453 247 480 202M394 273L479 272M395 283L469 318',I,2,.5),sway(350,270,3.2,3.6))+
   skin('M242 165L299 95L313 152L356 105L347 189L390 167L366 237Z',fin)+
   sigil(178,146,1.05,-14)+fringe(...({Frill:[226,398,1.15,-84],Fins:[226,402,1.25,-88],Whiskers:[112,410,.86,-62],Bubbles:[88,262,1,0],Dish:[372,178,1.05,96]}[row.appendage]||[0,0]))+
   moving(l('M254 174C230 -28 62 22 75 135',M,12)+l('M250 151C205 -9 67 39 75 135',I,2)+
   light(75,139,84)+light(75,139,43)+soft(c(75,139,15,F))+c(72,135,7,a?'#fffeee':D),sway(254,176,2.4,5.6))+
   field(jaw,235,258,1.32,1.31)+trim('M108 211Q227 95 353 194Q476 311 266 385',B)+
   l('M269 200Q319 228 285 278M283 188Q343 222 308 281M301 188Q360 224 327 267',K,5,.68)+
   skin('M350 251Q345 304 434 338Q338 354 304 295Z',fin,1)+
   glimmer(186,160,56,23,-19)+mark(196,374,.95,-8)+eye(211,210,34,1,'angler',-23)+
   p('M72 286Q137 306 212 289Q165 362 66 356Z',K)+
   rep(6,i=>tr(80+i*20,290+round(8*Math.sin(i*.6)),p('M-6 0L0 '+(i%2?19:34)+'L7 0Z',F),i*3-8))+
   rep(5,i=>tr(77+i*22,351-round(3*i+i*i),p('M-6 0L-1 -'+(i%2?15:27)+'L7 0Z',I),i*4))+
   l('M63 287Q127 317 216 288M56 358Q156 355 200 313',I,3)+l(({Quiet:'M206 293L215 288',Level:'M206 293L231 292',Smirk:'M206 293Q225 290 235 273',Hush:'M206 293Q220 303 222 290Z',Fangs:'M206 293L227 284L220 306Z',Hook:'M206 293Q224 301 224 281'})[emotion],D,4)+detail(292,366,1.3,-26);
  points=[[107,212],[165,169],[238,147],[308,167],[351,194],[390,250],[357,333],[270,383]];
 }
 if(sp==='Whale'){
  const wh='M44 279C33 184 164 137 297 196C350 221 396 257 433 190C386 177 368 130 394 76Q426 151 454 148Q491 132 507 137Q493 204 459 208C453 327 349 402 180 382C102 374 46 333 44 279Z';
  plate=sigil(199,184,1.4,-4)+
   (row.appendage==='Whiskers'?'':(row.appendage==='Bubbles'?fringe(76,238,1.15):fringe(318,216,1.3,{Frill:58,Fins:64,Dish:34}[row.appendage]||0)))+
   field(wh,224,286,1.55,.95)+(row.appendage==='Whiskers'?fringe(74,304,.86,-14):'')+p('M44 298Q166 359 334 300Q393 283 438 226Q416 360 281 375Q94 406 44 298',fin)+
   l('M46 300Q169 356 322 304T450 194',I,2,.78)+
   rep(5,i=>l('M'+(85+i*37)+' '+(323+round(8*Math.sin(.7*i)))+'q31 '+(40+i*4)+' '+(68+i*9)+' '+(38-i),I,1,.52))+
   trim('M55 260Q99 151 254 196Q421 269 447 186',B)+glimmer(130,202,61,23,-11)+
   mark(274,241,.94,12)+spark(e(169,284,13,7,sk.cheek,N,0,a?.26:.14))+eye(188,261,23,1,'whale')+lip(92,292,1.3,16)+detail(150,342,1.3,9)+
   moving(skin('M281 291C330 319 381 370 327 459Q280 392 235 357Q224 324 248 316',fin,1)+
   l('M252 323Q318 366 327 443M270 320Q328 362 331 404',I,2,.39),sway(262,304,3,5.2))+
   l('M141 179Q132 128 115 104M159 174Q164 120 207 87',I,2,.72)+
   moving(dots([[85,83,5],[121,122,4],[147,71,7],[200,89,4],[206,65,2],[156,107,3]]),swim(0,-9,4.2));
  points=[[66,244],[124,198],[183,187],[259,198],[325,220],[390,226],[433,196],[453,159]];
 }
 if(sp==='Siren'){
  // The porcelain face is suspended between two dark curtains of hair.
  const hair='M257 65C153 39 92 141 99 271Q108 382 20 511L8 528H159L169 519Q238 457 257 318Z';
  const face='M150 151Q256 51 362 151L356 238C344 285 293 326 256 330Q195 318 156 246Z';
  const wind='M255 67Q225 111 191 160Q201 280 130 354Q161 299 124 196Q86 303 51 413Q69 288 80 182Q99 72 255 67Z';
  plate=bi(moving(skin(hair,fin,1)+l('M159 112Q119 203 137 334Q139 414 85 481',C,2),sway(236,90,.7,7.4)))+
   sigil(256,75,1.06)+
   skin('M212 256Q234 370 164 387Q70 409 44 527H468Q435 406 349 387Q278 365 300 256Z',body,1)+
   p('M209 276Q244 344 212 365Q262 384 301 365Q278 344 301 276Z',D,N,0,.5)+
   field(face,256,219,.74,.98)+bi(moving(skin(wind,fin,1)+p('M217 79Q133 155 165 258Q125 180 150 128Q187 89 217 79',D)+
   l('M234 80Q137 189 167 273M201 92C72 155 187 343 46 495',I,1,.72)+
   trim('M138 136C96 206 140 314 82 419',B),sway(236,80,.8,6.1,1.4)))+bi(fringe(...({Whiskers:[122,122,1.3,8],Bubbles:[94,250,1.5,0],Dish:[150,92,1.2,0]}[row.appendage]||[147,224,1,-8])))+
   glimmer(161,106,56,16,-34)+mark(256,160,.66)+
   pair(256,220,42,20,'siren',2)+lip(256,276,.75)+
   p('M256 104L249 129L256 137L263 129Z',F)+
   bi(l('M138 259L138 312M148 302Q154 372 110 420',I,1)+p('M138 304Q147 319 138 326Q129 319 138 304Z',F)+
   l('M151 397Q207 462 256 450M155 391Q202 424 256 425',I,2,.71)+l('M123 439L153 479M126 427L142 448',M,3))+
   detail(256,392,1.4)+light(256,448,59)+soft(p('M256 428L244 448L256 469L268 448Z',F));
  points=[[111,289],[117,344],[137,313],[196,433],[316,433],[375,313],[395,344],[401,289]];
 }
 if(sp==='Nessie'){
  // The neck is one continuous loop, with two distant humps breaking the water.
  const neck='M54 466C49 327 275 406 257 306Q248 275 196 236C101 151 200 66 278 88Q339 92 360 142L427 158Q456 174 416 202Q385 221 317 218C315 266 412 284 372 386Q345 462 254 488Z';
  const ridge='M54 428Q42 362 102 365Q122 317 161 359Q197 317 221 345Q252 316 187 299L232 284L158 261L198 239Q81 208 133 194Q74 165 129 162Q80 117 171 133Q139 77 208 106L191 62L246 95Q236 189 291 276Q326 370 54 428Z';
  plate=skin('M-18 449Q41 337 103 441Q164 365 239 452Q367 378 405 414Q451 345 543 411V546H-18Z',fin,1)+
   skin(ridge,fin,1)+sigil(256,90,1.1,-5)+(row.appendage==='Dish'?fringe(212,106,1.15,6):row.appendage==='Bubbles'?tr(424,176,fringe(0,0,1.05),0,'-1 1'):tr(322,262,fringe(0,0,1.05),row.appendage==='Whiskers'?-24:0,'-1 1'))+field(neck,301,166,.84,.75)+
   p('M293 220C294 277 374 315 336 378Q314 438 237 469Q336 459 371 387C412 291 312 258 317 218Z',fin)+
   l('M297 240Q308 303 332 321M307 279L341 273M319 295L358 294M331 321L372 314M337 348L375 343M336 371L368 374',I,2,.56)+
   trim('M236 109C150 138 178 201 211 235Q355 341 161 398Q102 419 98 447',B)+
   skin('M227 150Q190 146 130 103Q127 166 209 177Q151 217 134 180Q184 238 247 174',fin,1)+
   mark(270,116,.63,1)+glimmer(231,108,41,12,-12)+
   eye(290,168,24,1,'serpent',-8)+c(414,172,4,J)+
   l(({Quiet:'M386 200Q405 199 427 187',Smirk:'M343 194Q387 220 429 185',Hush:'M392 205Q402 216 410 202Q402 194 392 205Z',Level:'M352 199L403 197L428 188',Hook:'M362 198Q403 214 426 188L422 184',Fangs:'M350 196Q381 204 425 187'})[emotion],J,3)+
   (emotion==='Fangs'?p('M374 198L380 211L385 196M393 197L398 205L404 192',F):'')+
   detail(290,336,1.35,65)+
   p('M0 427Q68 401 138 432T263 437Q397 391 512 423V512H0Z',water)+(animated?p('M0 511H512V530H0Z',sk.bg0):'')+
   l('M0 427Q68 401 138 432T263 437Q397 391 512 423',I,2,.5)+moving(l('M32 468Q94 451 131 467M342 456Q419 431 498 470M174 485Q209 472 287 486',I,2,.5),swim(13,2,6.8));
  points=[[200,134],[198,214],[250,283],[260,326],[216,383],[160,395],[118,411],[357,351]];
 }
 if(sp==='Phantom Ray'){
  // High wing tips form a broken diamond. Two cephalic fins enclose a third light.
  const wing='M256 163Q192 197 147 168C77 126 38 38 15 44C6 125 28 238 72 282Q94 326 165 340Q205 344 256 420Z';
  const veil='M21 69Q65 248 168 246L234 313L249 392C139 283 41 370 21 69Z';
  // Both wings beat from the shoulder and carry their four lights.
  const beat=m=>sway(256,418,m?1.2:-1.2,5.8);
  for(let j=0;j<8;j++)swing[j]=beat(j>3);
  plate=moving(skin('M234 305Q274 381 260 428T246 527L252 527Q247 477 265 431T282 304Z',fin,1),sway(258,306,3.4,4.8))+
   bi(moving(skin(wing)+p(veil,fin,I,1)+
   p('M28 84Q139 233 228 195Q161 241 93 214Q59 185 28 84',D,N,0,.62)+
   l('M45 186Q111 308 209 266M68 238Q110 310 186 293M92 280Q143 318 174 311',I,1,.67)+
   trim('M35 96Q105 241 218 204',B)+
   glimmer(91,169,46,14,45),beat(false)))+
   bi(fringe(...({Bubbles:[124,170,1,12],Dish:[124,168,1,4]}[row.appendage]||[150,330,1.05,-34])))+sigil(256,150,1.05)+
   field('M256 126C216 210 155 200 154 255Q219 280 256 377Q293 280 358 255C357 200 296 210 256 126Z',256,248,.86,1.1)+
   bi(tr(-9,-17,skin('M242 226C173 210 211 141 166 111Q160 212 127 227Q193 223 209 246Z',fin,1)+
   l('M179 160Q181 204 205 222',I,2)))+
   light(256,222,34)+p('M256 210L263 221L256 233L249 221Z',F)+pair(256,253,61,25,'ray',-12)+
   mark(256,190,.74)+lip(256,290,.9)+detail(112,266,1.35,38);
  points=[[57,155],[98,185],[140,203],[202,207],[310,207],[372,203],[414,185],[455,155]];
 }
 if(sp==='Traveler'){
  // A stowaway inside a bell of blown glass. The double wake is a clock's
  // minute track seen edge-on. Its high pennant travels with the current.
  const gold='#e7b665',pale='#ffedbb',bronze='#79472b',night='#141225',ink='#080916';
  defs+=lin('br',[['#80583a',1],['#ffebae',1,23],['#cb8442',1,42],['#72422e',1,59],['#e5ac57',1,80],['#ffdfa3',1]],81,92)
    +rad('glass',[[sk.dark,.12],[sk.c1,.08,61],[sk.c3,.4,88],[sk.core,.91]],48,47,56)
    +lin('cloak',[['#0b091a',1],[D,1,55],[C,1,92],I],33,100);
  defs+=lin('ether',[[night,.67],[ink,.11,38],[C,.04,60],[night,.50]],12,100);
  const brass=u('br'),silk=u('cloak');
  const hood='M105 237C89 144 142 63 250 61C350 57 421 130 408 238C403 301 356 356 256 362C175 363 115 313 105 237Z';
  const face='M132 221C132 151 184 109 256 109C332 109 381 154 380 225C379 294 319 325 256 325C191 325 133 294 132 221Z';
  const sail='M320 344C408 328 439 248 512 281L512 351C435 327 425 432 322 408Z';
  const shoulder='M34 533Q71 423 177 370L256 394L335 370Q446 425 478 533Z';
  const visor='M121 213C121 116 191 90 256 90C325 90 391 126 391 213C391 299 335 339 256 339C173 339 121 291 121 213Z';
  const chip=p('M100 177Q78 173 70 192V244Q84 257 106 248L114 231V192Z',brass,pale,2)+
    p('M78 188H97L99 236H76Z',night,gold,2)+l('M82 196V222M89 195V230',gold,2);
  const cloak=p(shoulder,silk,I,2)+bi(p('M48 513Q117 413 185 404L223 467Q159 437 48 513Z',fin,I,1,.64)+
   l('M97 503Q140 460 195 460M167 463L123 515',I,2,.51)+'')+
   p('M135 321Q160 361 358 313L379 376L341 416Q256 457 153 402L120 348Z',fin,I,2)+
   p('M125 337Q222 399 375 328L359 376Q233 420 135 371Z',silk,I,1)+
   trim('M138 352Q226 400 366 344',B,1.3)+l('M135 374Q224 412 356 362M171 403L254 451L336 409',pale,2,.98);
  const compass=p('M256 416L286 451L256 486L226 451Z',brass,pale,2)+
   p('M256 423L279 451L256 478L233 451Z',night,bronze,2)+
   light(256,451,27)+star(256,451,17,pale)+c(256,451,4,C)+
   bi(l('M117 495Q153 463 203 469L245 512M189 447L222 485',gold,2,.66))+
   detail(388,452,1.3,30);
  const track=tr(256,204,
   e(0,0,218,54,N,gold,1.5,.7)+e(0,0,214,47,N,I,1,.54)+
   rep(4,i=>tr(i%2===0?-185:185,i<2?-28:28,c(0,0,3,pale)))+
   light(202,-22,27)+star(202,-22,12,pale),-21);
  plate=track+bi(fringe(106,186,1.08,-8))+
    g(sway(322,378,1.6,4.9)+p(sail,fin,I,2)+l('M350 372C439 358 443 284 521 300M390 379Q464 300 522 337',F,2,.65))+
    cloak+compass+sigil(256,69,1.03)+bi(chip)+
    p(hood,brass,pale,2.5)+
    p('M113 206C105 109 179 72 251 70C162 83 119 151 113 206Z',pale)+
    p('M111 257Q235 439 399 267Q356 368 237 357Q143 344 111 257Z',bronze,N,0,.58)+
    p(visor,ink,pale,3)+
    field(face,256,221,.95,.94)+
    bi(p('M132 235Q141 291 209 310Q165 286 132 235Z',I,N,0,.52))+
    p(visor,u('ether'))+
    p('M126 212C136 111 214 88 273 95Q357 101 381 173Q278 96 126 212Z',F,N,0,.1)+
    p('M173 130Q200 107 232 109L160 215L144 199Z M245 109L254 105L173 218L170 209Z','#fff',N,0,.093)+
    l('M173 276Q256 348 350 266',F,1,.26)+
    dots([[172,176,2],[201,134,3],[209,140,2],[338,185,2],[191,263,2],[318,275,2]],F,.68)+
    mark(256,164,.76)+pair(256,226,49,24,'traveler')+lip(256,276,.86)+
    p(visor,u('glass'),I,1)+
    p('M360 165Q398 242 357 277Q382 224 360 165Z',pale,N,0,.43)+
    star(337,163,6,pale)+star(161,229,4)+
    l('M140 183Q154 124 219 110',pale,4,.81)+l('M151 184Q157 163 169 152M314 314Q368 298 376 239',F,3,.68)+
    glimmer(179,142,55,19,-38)+
    p('M240 84L256 65L272 84L256 105Z',night,pale,2)+star(256,85,13,pale)+
    bi(dots([[121,166,3],[156,108,3],[194,84,3],[113,219,3],[137,284,3],[174,325,3]],pale))+
    l('M141 343Q206 389 345 345M102 418L125 404',gold,3,.85);
  points=[[121,166],[156,108],[194,84],[113,219],[399,219],[318,84],[356,108],[391,166]];
 }
 if(sp==='Crab'){
  // Two raised claws and eight legs around a wide shell. The eyes ride on stalks; so does a third, if there is one.
  const legs=[
   ['M128 312C97 319 59 323 34 338C18 350 11 373 4 399C25 380 38 364 57 356C83 346 114 343 143 334Z','M132 323C97 332 57 335 40 349C25 361 16 379 8 393'],
   ['M143 327C114 336 85 349 68 366C51 384 44 411 34 443C57 418 72 398 91 384C114 370 145 360 172 347Z','M153 338C120 349 91 362 77 377C60 396 49 417 40 434'],
   ['M176 338C153 351 126 369 113 390C101 411 99 436 95 464C116 438 128 417 145 400C165 381 191 368 210 353Z','M191 347C163 362 139 380 127 398C113 418 105 438 99 456'],
   ['M212 347C197 362 180 381 175 402C169 424 176 448 182 474C197 448 201 425 212 409C223 388 238 372 249 356Z','M227 353C208 370 195 390 192 407C184 428 184 448 184 466']
  ];
  const shell='M256 220C324 214 386 238 409 276C421 296 411 316 394 331C360 364 310 380 256 380C202 380 152 364 118 331C101 316 91 296 103 276C126 238 188 214 256 220Z';
  const arm='M166 308C120 320 62 316 56 278C54 260 62 246 74 230',stalk='M222 240C213 222 209 206 208 186L190 186C188 210 191 230 198 244Z';
  const claw=lag=>skin('M-14 78C-52 64 -68 16 -53 -24C-42 -55 -12 -74 20 -71C2 -56 -7 -38 -4 -17Q3 -3 18 3L42 18C46 46 26 72 -14 78Z',gloss,2)+
   moving(skin('M9 11C12 -16 30 -40 60 -48C71 -20 66 20 44 38C28 39 13 28 9 11Z',gloss,2)+glimmer(47,-14,8,20,28),sway(28,24,6,2.7,lag))+
   glimmer(-31,-16,11,32,14)+trim('M-42 -24C-57 10 -46 48 -12 64',B);
  const reach=(x,y,q,k,lag)=>moving(l(arm,I,34)+l(arm,tail,31)+l('M112 302Q104 314 112 330M44 272Q58 276 70 268',I,2,.6)+tr(x,y,claw(lag),q,k),sway(150,308,1.6,4.8,lag));
  const third=iris==='Trio'&&a;
  plate=fan(legs,1.8)+
   bi(rep(3,i=>tr([151,125,106][i],[238,256,280][i],p('M-10 7L0 -19L10 7Z',fin,I,1),[-34,-52,-76][i])))+
   reach(86,158,-10,1,0)+flip(reach(82,150,-10,1.17,1.1))+(row.appendage==='Bubbles'?fringe(312,236,1.6):row.appendage==='Dish'?fringe(300,236,1.4):bi(fringe(98,294,1.24,-22)))+
   (third?skin('M249 230L251 164H261L263 230Z',tail,1)+c(256,146,20,gloss,I,2):'')+
   bi(skin(stalk,tail,1)+c(199,170,30,gloss,I,2)+glimmer(189,151,11,6))+sigil(256,row.crown==='Orbit'?148:223,1.04)+
   field(shell,256,296,1.36,.86)+glimmer(178,254,54,15,-17)+
   mark(256,266,.98)+
   pair(256,170,57,20,'stalk')+lip(256,310,1.25)+detail(326,346,1.1,-18);
  points=[[42,347],[77,377],[127,398],[192,407],[320,407],[385,398],[435,377],[470,347]];
 }
 if(sp==='Sea Bunny'){
  // A real animal: a sea slug whose two scent horns pass for ears. They follow its mood.
  const ear='M-24 12C-41 -36 -42 -98 -14 -142C-6 -153 8 -153 15 -142C41 -98 39 -36 26 12Z',flop='M-24 12C-41 -32 -43 -80 -19 -106C8 -127 57 -118 83 -74C92 -56 82 -45 65 -52C45 -62 30 -58 26 -42C22 -24 24 -6 26 12Z';
  const tip='M-34 -90C-31 -116 -23 -130 -14 -142C-6 -153 8 -153 15 -142C26 -126 32 -110 35 -90Q25 -76 14 -90Q3 -74 -10 -90Q-22 -76 -34 -90Z',droop='M48 -109C64 -100 75 -88 83 -74C92 -56 82 -45 65 -52C57 -56 50 -58 44 -58Q52 -70 42 -80Q55 -92 48 -109Z';
  const tilt={Still:15,Lift:5,Angry:34,Curious:12}[mood],folded=mood==='Curious';
  const horn=(x,q,bent,lag)=>tr(x,178,moving(skin(bent?flop:ear,gloss)+p('M-9 6C-22 -32 -21 -66 -4 '+(bent?-88:-96)+'C13 -66 16 -32 11 6Z',sk.cheek,N,0,a?.6:.3)+p(bent?droop:tip,M,I,1.5),sway(0,6,2.6,4.4,lag)),q);
  // Soft tufts from the crown to the skirt, leaning down and out, so the edge reads as fur at any size.
  let fur='M256 300V138';
  for(let i=0;i<12;i++){const at=(n,h)=>{const t=(-.5+.62*n/12)*pi;return round(256+(152+h)*Math.cos(t))+' '+round(292+(146+h)*Math.sin(t))};fur+='Q'+at(i+.35,17)+' '+at(i+.95,19)+'Q'+at(i+.8,6)+' '+at(i+1,0);}
  const skirt='M256 330H104Q90 360 66 384Q58 428 104 420Q118 456 154 435Q178 468 206 441Q230 470 256 440Z';
  const coat='M256 150C334 148 392 198 408 270C420 326 420 362 402 386C368 414 304 420 256 420C208 420 144 414 110 386C92 362 92 326 104 270C120 198 178 148 256 150Z';
  plate=tr(420,330,moving(rep(6,i=>tr(0,0,p('M0 6C-20 -14 -17 -42 0 -58C17 -42 20 -14 0 6Z',fin,I,1.5)+l('M0 2V-44',I,1,.5),i*36-70)),sway(0,0,3,5.6)))+
   horn(198,-tilt,false,0)+horn(314,folded?8:tilt,folded,.8)+
   bi(fringe(108,262,1.05))+bi(p(fur+'L256 300Z',fin,I,1.5))+sigil(256,141,1.2)+
   bi(moving(p(skirt,tail,I,1.5)+l('M206 441Q204 424 210 410M154 435Q156 420 166 404M104 420Q110 408 126 396',I,1.5,.6),swim(-2,3,4.6)))+
   field(coat,256,286,1.3,1.1)+trim('M116 378Q256 436 396 378',B)+
   l('M138 256l6 -11M162 214l8 -9M352 206l8 8M378 244l6 11M120 312l3 -12M394 308l3 12M150 348l2 -12M364 350l4 11M206 184l9 -5M306 178l9 5',B,2,.42)+
   glimmer(180,214,62,24,-36)+mark(256,208,1)+pair(256,278,55,27,'bunny')+lip(256,330,1.15)+detail(344,346,1.25,-16);
  points=[[84,404],[131,432],[180,443],[231,446],[281,446],[332,443],[381,432],[428,404]];
 }
 if(sp==='Hammerhead'){
  // An eye at each end of the hammer and a grin in the middle. Nobody else sees that far to both sides.
  const hull='M256 118C330 114 380 132 424 120C458 113 482 138 480 168C478 200 446 212 412 204C374 196 348 208 340 234C352 292 346 362 320 414C302 446 278 464 256 468C234 464 210 446 192 414C166 362 160 292 172 234C164 208 138 196 100 204C66 212 34 200 32 168C30 138 54 113 88 120C132 132 182 114 256 118Z';
  const fins='M182 292C126 310 66 362 36 446C92 418 152 408 200 398Z';
  defs+=lin('belly',[[F,0],[F,V?.1:.27,42],[F,V?.02:.06]]);
  // The back fin makes room for a crown that sits on the same spot. This one always has a mouth: without it the eyes are two rivets.
  const back=skin('M226 128C232 80 262 48 306 34C294 70 298 100 312 128Z',fin)+l('M250 120Q258 82 290 56M274 122Q278 92 294 70',I,1,.5);
  const grin=a&&row.mouth==='Quiet'?l('M243 251Q256 258 269 251',J,3.6,.85):lip(256,250,1.8);
  plate=(['Spines','Lotus','Diadem'].includes(row.crown)?tr(122,58,back,0,.55):back)+sigil(256,122,1.15)+bi(moving(skin(fins,fin)+l('M176 316Q104 352 66 412M184 346Q126 374 98 408M192 374Q150 392 130 406',I,1,.5)+trim('M178 304C122 326 74 374 46 434',B),sway(186,320,2.4,5.2)))+
   bi(fringe(...({Bubbles:[146,306,1.1,0],Dish:[92,124,1,0]}[row.appendage]||[60,190,.95,-30])))+field(hull,256,236,1.3,1.35)+
   p('M186 262C184 336 194 388 214 418Q234 448 256 453Q278 448 298 418C318 388 328 336 326 262Q256 304 186 262Z',u('belly'))+
   bi(l('M182 262Q196 272 192 290M180 282Q194 292 190 310M180 302Q194 312 190 330',K,4,.5))+
   glimmer(150,142,66,11,-3)+mark(256,166,1.05)+pair(256,168,174,28,'hammer')+grin+detail(256,376,1.35);
  points=[[54,420],[98,404],[142,398],[184,394],[328,394],[370,398],[414,404],[458,420]];
 }
 if(!plate){
  // The first run finds the body that carries the face. What the species has no place of its own for goes onto that body
  // in the second one: an extra behind it, a pattern on it. See extras.js.
  let bodies=[],eyes=[],patterned=false,on=null;
  const kit={row,sp,a,V,active,animated,K,N,I,F,C,M,D,B,J,A:sk.cheek,sk,pi,round,rep,id,u,p,l,e,c,g,tr,flip,bi,star,fade,ease,loop,swim,sway,moving,blink,limb,rad,lin,add:x=>{defs+=x},
   body,fin,tail,halo,glow,lens,water,shade,gloss,spark,soft,light,dots,glimmer,linePoints,fish,lip,mark,detail,sigil,fringe,skin,fan,illuminated,swing,iris,mood,emotion,
   trim:(...q)=>{patterned=true;return trim(...q)},ribbon:(...q)=>{patterned=true;return ribbon(...q)},
   pair:(x,y,sep,r,...q)=>{eyes.push([x-sep,y,r],[x+sep,y,r]);return pair(x,y,sep,r,...q)},eye:(x,y,r,...q)=>{eyes.push([x,y,r]);return eye(x,y,r,...q)},
   // canvas is for a body that is not a field: what goes behind it, wherever in the drawing that is.
   canvas:d=>{bodies.push(d);return on&&bodies.length-1===on.at?on.extra:''},
   field:(d,...q)=>{const behind=kit.canvas(d);return behind+field(d,...q)+(on&&bodies.length-1===on.at?on.pattern:'')},
   warm:on=>{common=on},...shapes};
  const draw=families.map(family=>family(kit)[sp]).find(Boolean);
  if(draw){
   const before=defs,run=()=>{common=true;({plate,points}=draw())};
   run();
   const bare=!patterned&&row.arms!=='Plain';
   if(row.appendage!=='None'||bare){
    const where=bodyOf(bodies,eyes);
    [on,defs,bodies]=[{at:where.at,extra:row.appendage==='None'?'':extra(kit,row.appendage,where),pattern:bare?trim(flank(where),B):''},before,[]];swing.length=0;
    run();
   }
  }
 }
 if(!plate||points.length!==8)throw Error('Unknown species '+sp);
 const drift=sp==='Phantom Ray'?-7:sp==='Whale'?-3:-5;
 const figure=g(swim(0,drift,a?5.4:7.2)+plate+lights(points));
 if(cutout)defs+='<filter id="'+id('fray')+'" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="11"/></filter><mask id="'+id('soft-edge')+'" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect x="17" y="-30" width="478" height="525" rx="46" fill="#fff" filter="'+u('fray')+'"/></mask>';
 const scene=cutout?g(a?figure:filter(figure,'dark'),'',1,' mask="'+u('soft-edge')+'"'):habitat()+(a?figure:filter(figure,'dark'))+shimmer();
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+scene+'</svg>'
}

export {render,v4Skins as skins};
