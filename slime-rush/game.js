'use strict';
(()=>{
const $=id=>document.getElementById(id),cv=$('screen'),ctx=cv.getContext('2d',{alpha:false});
const clamp=(a,l,h)=>Math.max(l,Math.min(h,a)),int=Math.floor,rnd=Math.random,PI=Math.PI;
const pad=(n,k=2)=>String(n).padStart(k,'0'),points=n=>pad(n,6);
const ink='#0e1430',yellow='#ffdb2b',white='#fff',blue='#43eaff';
const areaNames=['晴光草原','翡翠山谷','琥珀夕照','星夜城堡'];
const weaponNames=['光彈砲','雙星砲','穿雲砲','彩虹砲'];
const kingNames=['紅莓大王','碧海大王','暮光大王','暗星大王'];
const dataKey='slime-rush:1';
let save={best:0,open:1,stars:[],sound:true};
try{const raw=JSON.parse(localStorage.getItem(dataKey));if(raw&&Array.isArray(raw.stars))Object.assign(save,raw)}catch{}
function persist(){try{localStorage.setItem(dataKey,JSON.stringify(save))}catch{}}
let mode='load',modal='',W=1,H=1,R=1,now=0,scene=null,g=null,shake=0,drag=null;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let bg=new Image(),atlas=new Image(),cast=[],badges={};
const icons={
cup:'<path fill="#a04b18" d="M0 2h3V1h10v1h3v6h-2v2h-3v1H9v2h3v3H4v-3h3v-2H5v-1H2V8H0z"/><path fill="#ffb000" d="M0 2h4v2H2v2h1v1h2v2H3V8H1V7H0zm12 0h4v5h-1v1h-2v1h-2V7h2V6h1V4h-2zM3 0h10v8h-2v2H9v2h3v2H4v-2h3v-2H5V8H3z"/><path fill="#ffe347" d="M3 0h10v2H3zm1 2h6v5H9v2H6V8H5V7H4zm1 10h6v1H5z"/><path fill="#fffabb" d="M4 0h7v1H4zm1 2h2v4H5z"/>',
play:'<path fill="#572409" d="M2 0h4v2h3v2h3v2h3v4h-3v2H9v2H6v2H2z"/><path fill="#fffbe3" d="M4 2h1v2h3v2h3v1h2v2h-2v1H8v2H5v2H4z"/>',
sound:'M0 6h3V5h1V4h1V3h2v10H5v-1H4v-1H3v-1H0zm9-1h2v1h1v4h-1v1H9V9h1V7H9zm3-3h1v1h1v1h1v2h1v4h-1v2h-1v1h-1v1h-1v-2h1v-2h1V6h-1V4h-1z',
mute:'M0 6h3V5h1V4h1V3h2v10H5v-1H4v-1H3v-1H0zm9-1h2v1h1v1h1V6h1V5h2v2h-1v2h1v2h-2v-1h-1V9h-1v1h-1v1H9V9h1V7H9z',
help:'M4 1h8v1h1v1h1v4h-1v1h-2v1H9v2H6V8h1V7h2V6h2V4H5v2H2V3h1V2h1zm2 12h3v3H6z',
full:'M1 1h6v2H3v4H1zm8 0h6v6h-2V3H9zM1 9h2v4h4v2H1zm12 0h2v6H9v-2h4z',
grid:'M0 0h4v4H0zm6 0h4v4H6zm6 0h4v4h-4zM0 6h4v4H0zm6 0h4v4H6zm6 0h4v4h-4zM0 12h4v4H0zm6 0h4v4H6zm6 0h4v4h-4z',
pause:'M3 2h4v12H3zm7 0h4v12h-4z',close:'M1 3h2V1h2v2h2v2h2V3h2V1h2v2h2v2h-2v2h-2v2h2v2h2v2h-2v2h-2v-2H9v-2H7v2H5v2H3v-2H1v-2h2V9h2V7H3V5H1z',
lock:'M4 2h1V1h6v1h1v5h2v8H2V7h2zm2 1v4h4V3zm1 6v3h2V9z',
heart:'<path fill="#b32649" d="M2 1h4v2h4V1h4v2h2v6h-2v2h-2v2h-2v2H6v-2H4v-2H2V9H0V3h2z"/><path fill="#ff4866" d="M2 1h4v2h4V1h4v2h2v4h-2v2h-2v2h-2v2H6v-2H4V9H2V7H0V3h2z"/><path fill="#ffb6c6" d="M2 3h3v2H2z"/>',
slime:'<path fill="#85e42a" d="M0 10h2V7h2V5h3V4H4V3H3V1h4v1h1v1h1V1h4v2h-1v1H9v1h3v2h2v3h2v5H0z"/><path fill="#fff" d="M4 7h2v1H4z"/><path fill="#0e1430" d="M4 9h2v3H4zm6 0h2v3h-2z"/>',
people:'<path fill="#69e6ff" d="M5 1h5v1h1v4h-1v1H5V6H4V2h1zM3 9h2V8h5v1h2v2h1v4H2v-4h1z"/><path fill="white" d="M12 5h2v2h2v2h-2v2h-2V9h-2V7h2zM5 2h3v1H5z"/>',
ammo:'<path fill="#ffe052" d="M2 4h1V2h1V0h1v2h1v2h1v8H2zm7 2h1V4h1V2h1v2h1v2h1v6H9zM2 13h5v2H2zm7 0h5v2H9z"/><path fill="#fffaca" d="M3 5h1v6H3zm7 2h1v4h-1z"/>',
power:'<path fill="#fa96ff" d="M1 6h2V4h2V2h2V0h2v2h2v2h2v2h2v3h-3V7h-2V5H6v2H4v2H1zm0 7h2v-2h2V9h2V7h2v2h2v2h2v2h2v3h-3v-2h-2v-2H6v2H4v2H1z"/><path fill="white" d="M7 0h2v2H7zm0 7h2v2H7z"/>',
bolt:'<path fill="#eb7205" d="M7 1h7l-4 6h4L4 16l2-6H2z"/><path fill="#fff768" d="M7 0h6L9 6h4L4 15l2-7H2z"/>',
move:'M6 0h4v2h2v2h2v2h-4v4h4v2h-2v2h-2v2H6v-2H4v-2H2v-2h4V6H2V4h2V2h2z'
};
function icon(k){
const v=icons[k];
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">'+(v[0]==='<'?v:'<path fill="currentColor" fill-rule="evenodd" d="'+v+'"/>')+'</svg>'}
function fillIcons(root=document){root.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon))}
fillIcons();
function surface(w,h){const el=document.createElement('canvas');el.width=Math.round(w);el.height=Math.round(h);return el}
function cutSprites(){
  // Clip the silhouettes to their separate regions in the atlas.
  const regions=[
   [0,2,665,630,[[0,0],[665,0],[665,460],[580,550],[580,632],[0,632]]],
   [663,63,565,551,[[663,60],[1230,60],[1230,614],[663,614]]],
   [0,772,627,478,[[0,772],[627,772],[627,990],[580,1140],[580,1250],[0,1250]]],
   [591,623,663,631,[[591,623],[1254,623],[1254,1254],[591,1254],[591,1110],[628,997],[646,972],[646,623]]]
  ];
  cast=regions.map(([x,y,w,h,path])=>{
   const sc=atlas.width/1254, out=surface(w*sc,h*sc),c=out.getContext('2d');c.scale(sc,sc);c.translate(-x,-y);
   c.beginPath();for(const p of path)c.lineTo(...p);c.closePath();c.clip();c.drawImage(atlas,0,0,1254,1254);return out;
  });
  for(const k of ['people','ammo','power','bolt']){
    const i=badges[k]=new Image(64,64);
    i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(icon(k).replace('viewBox','width="64" height="64" viewBox'));
  }
  let f=surface(64,64);f.getContext('2d').drawImage(cast[1],0,0,64,64);document.querySelector('link[rel=icon]').href=f.toDataURL();
}
function tint(sprite,angle){
 const s=surface(sprite.width,sprite.height),c=s.getContext('2d');c.filter='hue-rotate('+angle+'deg)';c.drawImage(sprite,0,0);return s;
}
// A custom block alphabet with stepped highlights, bevels and a deep ink drop.
const glyphs={
 S:['01111110','11111111','11100011','11100000','11111110','01111111','00000111','11000111','11111111','01111110'],
 L:['1110000','1110000','1110000','1110000','1110000','1110000','1110000','1110000','1111111','1111111'],
 I:Array(10).fill('111'),
 M:['1110000111','1111001111','1111111111','1111111111','1110110111','1110110111','1110000111','1110000111','1110000111','1110000111'],
 E:['1111111','1111111','1110000','1110000','1111110','1111110','1110000','1110000','1111111','1111111'],
 R:['11111110','11111111','11100111','11100111','11111110','11111100','11101110','11100111','11100111','11100111'],
 U:['11100111','11100111','11100111','11100111','11100111','11100111','11100111','11100111','11111111','01111110'],
 H:['11100111','11100111','11100111','11100111','11111111','11111111','11100111','11100111','11100111','11100111']};
function logoWord(str,gold){
 const rows=Array.from({length:10},(_,i)=>[...str].map(l=>glyphs[l][i]).join('0'));
 const w=rows[0].length*4+19,s=surface(w,56),c=s.getContext('2d'),pts=[];
 for(let y=0;y<40;y++)for(let x=0;x<rows[0].length*4;x++)if(rows[y>>2][x>>2]==='1')pts.push([x+5+int((40-y)/5),y+5,x,y]);
 for(const [rad,dy,color] of [[5,5,ink],[5,1,ink],[4,0,ink],[1,5,gold?'#ae341a':'#30559f'],[1,3,gold?'#f26306':'#5489d6']]){
  c.fillStyle=color;for(let [x,y] of pts)c.fillRect(x-rad,y-rad+dy,2*rad+1,2*rad+1)
 }
 const colors=gold?['#fff28a','#ffdf27','#ffd319','#ffad0b','#ff8e00','#ec6400']:['#ffffff','#ffffff','#f1fcff','#c3eeff','#89dafe','#66aced'];
 let has=(x,y)=>rows[y>>2]?.[x>>2]==='1';
 for(let [x,y,a,b] of pts){
 let col=colors[b<3?0:b<16?1:b<21?2:b<32?3:4];
 if(!has(a,b+2)||!has(a+2,b))col=colors[5];
 if(!has(a-2,b)||!has(a,b-2))col=gold?'#fff99c':'#fff';
 c.fillStyle=col;c.fillRect(x,y,1,1);
 }
 return s;
}
const titleA=logoWord('SLIME',false),titleB=logoWord('RUSH',true);
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function text(str,x,y,size,fill=white,stroke=ink,outline=.22){
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';ctx.lineJoin='round';
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=size*outline;ctx.strokeText(str,x,y)}
 ctx.fillStyle=fill;ctx.fillText(str,x,y);
}
function star(x,y,r,color=yellow){
 const p=r/4;
 for(let [w,h] of [[2,8],[4,4],[8,2]])rect(x-w*p/2,y-h*p/2,w*p,h*p,color);
 rect(x-p,y-p,2*p,2*p,white)
}
function logo(t){
 let stack=W/H<.91, w=stack?Math.min(W*.78,H*.41):Math.min(.62*W,1.1*H);
 let scale=w/(stack?titleA.width:titleA.width+titleB.width+4);
 let y=H*(stack?.286:.239)+(reduce?0:Math.sin(t*2)*.004*H);
 ctx.save();ctx.translate(W/2,y);ctx.rotate(-.048);
 ctx.imageSmoothingEnabled=false;
 let a=titleA.width*scale,b=titleB.width*scale,h=titleA.height*scale*(stack?1:1.15);
 if(stack){
   ctx.drawImage(titleA,-a*.51,-h*.92,a,h);ctx.drawImage(titleB,-b*.49,-h*.07,b,h);
 }else{
   ctx.drawImage(titleA,-w/2,-h/2,a,h);ctx.drawImage(titleB,w/2-b,-h/2,b,h)
 }
 const ss=stack?[[.47,.37,1],[-.47,.13,.66],[-.4,-.97,.75],[.4,-.98,.6]]:[[.52,-.44,.85],[-.512,.28,.8],[-.418,-.47,.77],[.473,.32,.55],[.03,-.45,.6]];
 for(let [dx,dy,k] of ss){const size=scale*k*(stack?10:7)*(1+.11*Math.sin(t*4+dx*12));star(w*dx,h*dy,size*1.23,ink);star(w*dx,h*dy,size)}
 ctx.restore();
 ctx.save();
 let font=stack?Math.min(W*.053,H*.029):Math.min(.029*W,.046*H);
 let base=y+(stack?h*1.16:h*.75);
 ctx.translate(W*.5,base);ctx.rotate(-.032);
 for(let i=0;i<5;i++){
   const x=(i-2)*font*1.31;
   text('史萊姆突襲'[i],x,font*.09,font,ink,ink,.26);
   text('史萊姆突襲'[i],x,0,font,white,ink,.22)
 }
 for(let d of [-1,1]){
 ctx.save();ctx.scale(d,1);
 for(let [x,r] of [[3.66,.26],[4.36,.17]]){star(x*font,0,r*font*1.42,ink);star(x*font,0,r*font)}
 ctx.restore()}
 ctx.restore()
}
function shadow(x,y,w){
 ctx.fillStyle='#17203d60';ctx.beginPath();ctx.ellipse(x,y,w/2,w*.064,0,0,PI*2);ctx.fill();
}
function sprite(img,x,base,w,h=w*img.height/img.width){
 ctx.drawImage(img,Math.round(x-w/2),Math.round(base-h),Math.round(w),Math.round(h))
}
function glow(x,y,size,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,size);g.addColorStop(0,color);g.addColorStop(1,'transparent');
 rect(x-size,y-size,size*2,size*2,g)
}
function fireball(x,y,r,color='#ff9500'){
 ctx.save();ctx.translate(x,y);ctx.scale(r/6,r/6);
 rect(-28,-1,26,2,color);rect(-19,-3,21,6,color);rect(-9,-5,13,10,color);rect(-6,-6,9,12,color);rect(2,-4,4,8,color);
 const inner=color==='#ff9500'?'#ffef39':'#91fbff';
 rect(-13,-2,17,4,inner);rect(-7,-4,10,8,inner);rect(-4,-3,8,6,white);
 rect(-21,5,6,1,inner);rect(-16,-7,5,1,white);ctx.restore();
}
function scenery(isBattle=false){
 let s=surface(W*R,H*R),c=s.getContext('2d');c.scale(R,R);
 const tall=W/H<1.06;
 let sw=W,sh=H,mid=0;
 if(tall){sw=Math.max(W,H*(isBattle?.94:1.03));mid=(W-sw)*.27}
 if(W/H>2.1){sw=W;sh=W/2.1}
 const off=(H-sh)*.736;
 if(!isBattle){
   c.drawImage(bg,mid,off,sw,sh);
 }else{
   let a=int((g.level-1)/5),floor=scene.ys[0],dist=scene.gap;
   c.filter=['none','hue-rotate(36deg) saturate(1.13)','hue-rotate(173deg) saturate(1.2)','hue-rotate(47deg) brightness(.59)'][a];
   const crop=clamp(680-floor/sw*2200,0,230);
   c.drawImage(bg,0,crop,1672,693-crop,mid,0,sw,floor+1);
   for(let i=0;i<3;i++){
     const y=scene.ys[i],far=i===2?H+5:y+dist;
     const lip=Math.min(dist*.19,W*.058),dirt=Math.min(dist*.24,W*.049);
     c.drawImage(bg,0,692,1672,40,mid,y-1,sw,lip+2);
     if(i<2){
       c.drawImage(bg,0,729,1672,120,mid,y+lip,sw,dirt+1);
       c.save();
       if(i===0){c.translate(W,0);c.scale(-1,1)}
       c.drawImage(bg,i?90:0,i?526:484,i?1280:1672,i?167:209,mid,y+lip+dirt,sw,far-y-lip-dirt+1);
       c.restore();
       c.save();c.filter='none';
       let grad=c.createLinearGradient(0,y+lip,0,far);grad.addColorStop(0,'#0c193557');grad.addColorStop(.32,'#0c19469a');grad.addColorStop(1,'#1735595e');
       c.fillStyle=grad;c.fillRect(0,y+lip,sw,far-y);c.restore()
     }else c.drawImage(bg,0,730,1672,211,mid,y+lip,sw,far-y-lip+1);
   }
   c.filter='none';
   if(a===2||a===3){c.fillStyle=a===2?'#ff743528':'#3223b736';c.fillRect(0,0,W,H)}
 }
 return s;
}
let scenic, menuBg;
function resize(){
 let box=cv.getBoundingClientRect();W=box.width;H=box.height;if(!W||!H)return;
 R=Math.min(2,devicePixelRatio||1,2600/Math.max(W,H));cv.width=Math.round(W*R);cv.height=Math.round(H*R);ctx.setTransform(R,0,0,R,0,0);
 if(!cast.length)return;
 if(mode==='home')menuBg=scenery();else if(g)layout();
}
function dust(t){
 if(reduce)return;
 for(let i=1;i<=25;i++){
   let x=(Math.sin(i*237)*.5+.5+t*(.01+.005*(i%3)))%1*W,y=H*((i*.1781)% .7+.013*Math.sin(t+i));
   const r=Math.min(W,H)*(.0013+.0014*(i%3));ctx.globalAlpha=.58+.32*Math.sin(i+t*2);
   if(i%4)rect(x,y,r,r,i%2?'#fffdb5':'white');else star(x,y,r*1.8,'#fffbd4')
 }ctx.globalAlpha=1
}
function menu(t){
 ctx.drawImage(menuBg,0,0,W,H);
 const tall=W/H<.91,ground=H*.739,hw=Math.min(W*(tall?.33:.218),H*.306),mx=Math.min(.25*W,Math.max(.195*W,W/2-H*.51)),heroX=tall?W*.192:mx;
 const kingW=hw*.94,kingX=tall?W*.845:W-heroX*.78;
 let greenW=hw*.625,greenX=kingX-kingW*.64;
 const batW=hw*.54,batX=tall?W*.75:kingX-kingW*.62;
 ctx.imageSmoothingEnabled=true;
 dust(t);
 const spring=Math.max(0,Math.sin(t*4.6))**1.8;
 const cyc=t*1.28%1,kick=Math.max(0,1-cyc*8);
 shadow(heroX,ground,hw*.88);shadow(kingX,ground,kingW*.95);shadow(greenX,ground,greenW*.96);
 sprite(cast[0],heroX-kick*.023*hw,ground,hw,hw*(.948+.012*Math.sin(t*4)));
 sprite(cast[3],kingX,ground,kingW,kingW*(.94+.021*Math.sin(t*3.4)));
 sprite(cast[1],greenX,ground+hw*(.013-.115*spring),greenW,greenW*(.96+.045*Math.sin(t*4.6)));
 sprite(cast[2],batX+Math.sin(t*2)*.027*hw,ground-hw*(tall?.995:.82)+.052*hw*Math.sin(t*3),batW);
 const cannon=heroX+hw*.49,y=ground-hw*(.473+.006*Math.sin(t*4)),stop=greenX-greenW*.39;
 if(stop>cannon){
  ctx.save();ctx.globalCompositeOperation='lighter';glow(cannon,y,hw*.116,'#40cdffe0');ctx.restore();
  const sz=hw*(tall?.038:.055);
  star(cannon+sz*.3,y,sz*(1.13+.6*Math.sin(t*8)),'#fff356');
  for(let j=0;j<(tall?1:2);j++){
   const k=(cyc+j*.5)%1,fx=cannon+(stop-cannon)*k;
   if(k>.085)fireball(fx,y,sz*(tall?.62:.77));
   if(k<.22)for(let i=0;i<6;i++){
     let v=i*1.047+t;star(stop+Math.cos(v)*sz*k*9,y+Math.sin(v)*sz*k*9,sz*(.43-k*1.8))
   }
  }
 }
 logo(t);
}
// Audio is synthesized locally. It starts only after a player gesture.
let audio;
function wake(){
 if(!save.sound)return;
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume()}catch{}
}
function tone(hz,end,d=.07,volume=.04,shape='square',wait=0){
 if(!save.sound||!audio)return;
 const start=audio.currentTime+wait,o=audio.createOscillator(),v=audio.createGain();
 o.type=shape;o.frequency.setValueAtTime(hz,start);o.frequency.exponentialRampToValueAtTime(end,start+d);
 v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(volume,start+.006);v.gain.exponentialRampToValueAtTime(.0001,start+d);
 o.connect(v);v.connect(audio.destination);o.start(start);o.stop(start+d+.01)
}
function jingle(notes,delay=.087){notes.forEach((n,i)=>tone(n,n,.21,.064,'triangle',delay*i))}
function syncSound(){
 $('sound').innerHTML=icon(save.sound?'sound':'mute');$('sound').setAttribute('aria-label',save.sound?'關閉音效':'開啟音效')
}
function toggleSound(){
 save.sound=!save.sound;syncSound();wake();persist();tone(540,840)
 if(modal==='pause')pause()
}
function music(){
 const k=g.beat++%32,n=[0,7,12,7,4,7,12,16,-3,4,9,12,4,9,12,16,-5,2,7,11,7,2,11,7,-7,0,5,9,7,5,4,2][k];
 const f=(g.king?220:261.63)*2**(n/12);
 if(k%2===0)tone(f/4,f/4,.22,.027,'triangle');
 if(k%8!==7)tone(f,f,.137,.012,'square')
}
// Each string gives the sequence of lanes. A space separates waves.
const routes=[
 '213 2321 31223',
 '2123 13232 11322',
 '23121 33212 12313',
 '213122 32113 231312',
 '213123 321321 123213',
 '21323 12132 33121 32213',
 '23112 31323 21132 231321',
 '213312 321123 32121 312312',
 '231213 233122 123321 321213',
 '213231 321123 312123 322131',
 '213123 212313 321233 121331 213',
 '231231 3211231 213312 312132 12312',
 '2131232 312132 3212133 121232 313121',
 '2321321 3123123 2131223 1321231 231213',
 '2131231 2332132 1321321 2331212 3123123',
 '2132132 3213123 2131321 3123123 2312133 12',
 '23121312 3123213 21132312 3231123 32121312 31',
 '21323121 32113212 31213213 21332123 31231231 213',
 '23132123 21312312 32121321 12313213 32123121 31231',
 '21312312 31321321 23123123 12321321 32132123 13213212'
];
const itemNames={people:'隊友 +1',ammo:'強化彈 +36',power:'武器升級'};
const itemColors={people:'#30dbff',ammo:'#ffcd27',power:'#f28cff'};
function waves(level){
 let list=[],at=.04,idx=0,spacing=1.35-(level-1)*.041;
 for(let ch of routes[level-1]){
   if(ch===' '){at+=level>10?.87:1.06;continue}
   const type=level>=6&&idx%6===4?'tank':level>=11&&idx%8===5?'dash':level>=3&&idx%4===2?'bat':'bud';
   const lane=Number(ch)-1;
   list.push({at,lane,type});
   if(idx>1&&idx%(level<8?5:level<15?4:3)===2){
     list.push({at:at+.13,lane:(lane+1)%3,type:'bud'})
   }
   at+=idx<2?.72:spacing;idx++
 }
 if(level%5===0){
  list.push({at:at+.65,type:'king',lane:1});
  if(level>5)for(let i=0;i<level/5-1;i++)list.push({at:at+3+i*2.25,type:'bud',lane:i%2?2:0})
 }
 return list;
}
function spawn({lane,type}){
 const L=g.level,base=3+int((L-1)/4),spd=.125+.0047*L;
 const [hp,v,scale,art,color]={
  bud:[base,spd,.79,cast[1],'#b0ff42'],bat:[Math.max(2,base-1),spd*1.32,.94,cast[2],'#ed8aff'],
  tank:[base*2+2,spd*.77,1.04,cast[4],blue],dash:[base,spd*1.05,.78,cast[5],'#ff9659'],
  king:[35+L*6,.041+L*.00065,1.34,cast[6+int(L/5)-1],'#ff5575']
 }[type];
 const m={lane,type,hp,max:hp,v,scale,art,color,x:type==='king'?.965:.99,age:0,hit:0,nextJump:2.95};
 g.mobs.push(m);
 if(type==='king'){g.king=m;notice(kingNames[L/5-1]+' 登場！',1.5,'#ffcd56');jingle([220,165,110,220])}
}
function newGame(level){
 wake();jingle([523,659,784]);
 g={level,t:0,lane:1,life:5,score:0,team:1,ammo:0,weapon:0,charge:0,cd:.08,kick:0,hurt:0,bolt:0,
   mobs:[],shots:[],bits:[],popups:[],picks:[],list:waves(level),spawned:0,kills:0,done:0,nextItem:1.97,
   prizes:0,combo:0,lastKill:-10,beat:0,nextBeat:.22,notice:null,switchAt:-1,moved:false};
 mode='play';shake=0;closeDialog();
 $('home').hidden=$('tools').hidden=true;$('hud').hidden=false;
 $('stage').textContent='第 '+pad(level)+' 關';$('place').textContent=areaNames[int((level-1)/5)]+(level%5?'':' · 王關');
 hud();resize();
 if(level===1)notice('點選任一路移動　自動射擊',3.05);
 else if(level===3)notice('小心飛行史萊姆！',2.4);
 else if(level===6)notice('藍色史萊姆更耐打',2.4);
 else if(level===11)notice('橘色史萊姆會衝刺',2.4);
 else if(level%5===0)notice('守住三路　迎戰史萊姆王',2.4,yellow)
}
function layout(){
 const top=$('boards').getBoundingClientRect().bottom,bot=$('inventory').getBoundingClientRect().top;
 const room=bot-top,gap=room*.292,base=top+room*.305;
 const hero=Math.min(.168*W,gap*.60),hx=Math.max(W*.124,hero*.98);
 scene={ys:[base,base+gap,base+gap*2],gap,hero,hx,top,bot,f:clamp(Math.min(W*.039,H*.031),12,34)};
 scenic=scenery(true)
}
function hud(){
 const set=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
 set('score',points(g.score));set('count',g.done+'/'+g.list.length);
 if($('hearts').dataset.life!=g.life){
  $('hearts').dataset.life=g.life;
  $('hearts').innerHTML=icon('heart').repeat(g.life)+icon('heart').replace('<svg ','<svg style="filter:grayscale(1);opacity:.38" ').repeat(5-g.life);
  $('hearts').setAttribute('aria-label','生命 '+g.life)
 }
 $('progress').style.width=(100*g.done/g.list.length)+'%';
 set('team',g.team+' 人');set('ammo',String(g.ammo));set('weapon',weaponNames[g.weapon]);
 const b=$('burst'),ready=g.charge>=100;b.disabled=!ready;b.classList.toggle('ready',ready);
 b.querySelector('em').style.width=g.charge+'%';b.querySelector('b').textContent=ready?'放閃電':int(g.charge)+'%';
}
function notice(msg,d=1.1,color=white){g.notice={msg,until:g.t+d,color}}
function pop(msg,x,lane,color=white,big=false){
 g.popups.push({msg,x,lane,color,big,ttl:big?1.15:.63,max:big?1.15:.63})
}
function spark(x,lane,color,num=8){
 if(reduce)return;
 for(let i=0;i<num;i++)g.bits.push({x,lane,dy:.42,vx:(rnd()-.5)*.21,vy:rnd()*2.8-.9,color:i%3?color:white,ttl:.2+rnd()*.32,r:.026+rnd()*.041});
}
function supply(){
 const n=g.prizes++,a=(g.lane+1)%3,b=(g.lane+2)%3;
 let choices=[['people','ammo'],['power','people'],['ammo','power'],['people','power']][n%4];
 const ok=k=>k==='people'?g.team<4:k==='power'?g.weapon<3:true;
 const options=[...new Set([...choices,'ammo','power','people'])].filter(ok);
 g.picks=options.slice(0,2).map((kind,i)=>({lane:i?b:a,kind,x:.735,hp:2,max:2,age:0}));
 g.nextItem=g.t+5.1;
 if(!n&&g.level===1)notice('換路射補給，兩個選一個',3.1,yellow)
}
function obtain(p){
 g.picks=[];const k=p.kind;
 if(k==='people')g.team++;
 if(k==='ammo')g.ammo+=36;
 if(k==='power')g.weapon++;
 g.score+=50;g.charge=Math.min(100,g.charge+6);
 pop(k==='power'?weaponNames[g.weapon]+' ↑':itemNames[k],p.x,p.lane,itemColors[k],true);
 spark(p.x,p.lane,itemColors[k],16);jingle([659,988,1318],.069);hud()
}
function fire(){
 const hot=g.ammo>0,main=[1,2,2,3][g.weapon],n=main+g.team-1+(hot?1:0);
 const from=scene.hx/W+scene.hero*.46/W;
 for(let i=0;i<n;i++){
  const ally=i>=main+(hot?1:0);
  g.shots.push({x:from-(ally?.053:0),lane:g.lane,
    offset:(i-(n-1)/2)*Math.min(.145,.46/n),power:hot&&i===0?2:1,pierce:g.weapon>=2&&i<main?2:1,
    hit:[],color:hot?'#ff9500':g.weapon===3?['#ff53a0','#30dcfc','#ff9500'][i%3]:['#ff9500','#27bcff','#cc5eff'][g.weapon],ally})
 }
 if(hot){g.ammo--;hud()}
 g.kick=.087;g.cd=.198-.012*g.weapon;
 tone(g.weapon?820:670,145,.085,.019,'triangle')
}
function hit(m,damage,lightning=false){
 if(m.dead)return;
 m.hp-=damage;m.hit=.08;
 if(m.hp>0){spark(m.x,m.lane,m.color,2);return}
 m.dead=true;g.kills++;g.done++;
 if(m===g.king)g.king=null;
 g.combo=g.t-g.lastKill<=1.8?Math.min(10,g.combo+1):1;g.lastKill=g.t;
 const score=(m.type==='king'?1500:m.type==='tank'?210:m.type==='bud'?100:150)+(g.combo-1)*10;
 g.score+=score;
 let prev=g.charge;if(!lightning)g.charge=Math.min(100,g.charge+11);
 if(prev<100&&g.charge>=100&&g.level===1)notice('閃電充滿了！點右下角施放',2.25,yellow);
 pop('+'+score,Math.min(.93,m.x),m.lane,yellow);spark(m.x,m.lane,m.color,14);
 tone(290+g.combo*25,820,.122,.042,'sine');hud()
}
function burst(){
 if(mode!=='play'||modal||g.charge<100)return;
 g.charge=0;g.bolt=.4;shake=.16;
 for(let m of g.mobs)if(!m.dead)hit(m,m===g.king?Math.ceil(m.max*.31):m.hp,true);
 tone(850,66,.4,.095,'sawtooth');hud()
}
function switchLane(lane){
 if(!g||mode!=='play'||modal||lane<0||lane>2||lane===g.lane)return;
 g.moved=true;g.switchAt=g.t;g.lane=lane;g.cd=Math.min(g.cd,.045);
 tone(410+lane*60,750,.07,.024,'sine')
}
function step(dt){
 g.t+=dt;g.kick-=dt;g.hurt-=dt;g.bolt-=dt;shake-=dt;g.cd-=dt;
 if(g.nextBeat<g.t){music();g.nextBeat=g.t+(g.king?.13:.17)}
 while(g.spawned<g.list.length&&g.list[g.spawned].at<=g.t)spawn(g.list[g.spawned++]);
 if(g.t>=g.nextItem&&(g.spawned<g.list.length||g.king))supply();
 if(g.cd<=0)fire();
 for(let p of g.picks){p.age+=dt;p.x-=dt*.104}
 g.picks=g.picks.filter(p=>p.age<4.52);
 for(const m of g.mobs){
  if(m.dead)continue;
  m.age+=dt;m.hit-=dt;
  const rush=m.type==='dash'&&m.age%1.65>1.24;
  m.x-=dt*m.v*(rush?2.25:1);
  if(m===g.king&&m.age>m.nextJump){
   m.lane=(m.lane+(g.level>=15?2:1))%3;m.nextJump+=Math.max(1.7,3.3-g.level*.071);
   spark(m.x,m.lane,m.color,12);tone(245,110,.13)
  }
  if(m.x<scene.hx/W){
   m.dead=true;g.life=m===g.king?0:g.life-1;g.combo=0;g.hurt=.3;shake=.2;g.done++;
   tone(155,42,.28,.07,'sawtooth');pop('−1',.16,m.lane,'#ff8199',true);hud();
   if(g.life===0){finish(false);return}
  }
 }
 for(const s of g.shots){
   const old=s.x;s.x+=dt*1.54;
   for(let p of g.picks){
    if(p.lane!==s.lane||old>p.x+.018||s.x<p.x-.018||s.hit.includes(p))continue;
    s.hit.push(p);p.hp--;if(!p.hp)obtain(p);else spark(p.x,p.lane,itemColors[p.kind],4)
   }
   let targets=g.mobs.filter(m=>!m.dead&&m.lane===s.lane&&m.x<=(m.type==='king'?.95:.914)&&!s.hit.includes(m)&&
     old<=m.x+scene.hero*m.scale*.5/W+.016&&s.x>=m.x-scene.hero*m.scale*.31/W);
   if(targets.length>1)targets.sort((a,b)=>a.x-b.x);
   for(let m of targets){
    s.hit.push(m);hit(m,s.power);if(!--s.pierce)break
   }
 }
 g.shots=g.shots.filter(s=>s.x<1.06&&s.pierce>0);
 g.mobs=g.mobs.filter(m=>!m.dead);
 for(let b of g.bits){b.x+=dt*b.vx;b.dy+=dt*b.vy;b.vy-=dt*7;b.ttl-=dt}
 g.bits=g.bits.filter(b=>b.ttl>0);
 g.popups=g.popups.filter(p=>(p.ttl-=dt)>0);
 if(g.done>=g.list.length){g.endIn=(g.endIn??.52)-dt;if(g.endIn<=0)finish(true)}
}
function bar(x,y,w,h,f,color){
 const p=Math.max(1.5,h*.22);
 rect(x-w/2-p,y-p,w+2*p,h+2*p,ink);
 rect(x-w/2,y,w,h,'#491f3a');rect(x-w/2,y,w*f,h,color);rect(x-w/2,y,w*f,h*.32,'#ffffff80')
}
function pane(x,y,w,h,color=ink){
 const k=Math.min(5,h*.14);
 rect(x-w/2+k,y-h/2,w-2*k,h,color);rect(x-w/2,y-h/2+k,w,h-2*k,color)
}
function drawItem(p){
 const {hero,gap,f,ys}=scene,col=itemColors[p.kind],x=p.x*W;
 const w=Math.min(f*4.2,gap*.753),h=w*.93,edge=Math.max(2,w*.048);
 const y=ys[p.lane]-Math.max(h*.59,hero*.58,Math.min(gap*.53,hero*1.19))+Math.sin(g.t*6)*h*.04;
 ctx.save();
 if(p.age>3.74)ctx.globalAlpha=.72+.27*Math.cos(p.age*22);
 pane(x,y+edge*.7,w+edge*2,h+edge*2,ink);pane(x,y,w,h,col);pane(x,y,w-edge*2,h-edge*2,'#141f46');
 let stamp=badges[p.kind];if(stamp.complete&&stamp.naturalWidth)ctx.drawImage(stamp,x-w*.182,y-w*.34,w*.364,w*.364);
 text(['隊友 +1','子彈 +36','武器 ↑'][['people','ammo','power'].indexOf(p.kind)],x,y+w*.179,w*.187,white,ink,.11);
 for(let i=0;i<2;i++)rect(x-w*.334+i*w*.352,y+w*.32,w*.315,w*.05,i<p.hp?col:'#5b6075');
 star(x-w*.41,y-w*.376,edge*1.63);ctx.restore()
}
function drawBattle(){
 if(!scene)return;
 const {hero:u,ys,hx,gap,top,bot,f}=scene,t=g.t;
 ctx.save();if(shake>0&&!reduce)ctx.translate((rnd()-.5)*shake*26,(rnd()-.5)*shake*20);
 ctx.drawImage(scenic,0,0,W,H);dust(t);
 const laneY=ys[g.lane],muzzle=laneY-u*.46;
 for(let lane=0;lane<3;lane++){
   let base=ys[lane],active=lane===g.lane;
   const warning=g.mobs.some(m=>m.lane===lane&&m.x<.355);
   const col=warning?'#ff476d':active?'#ffe952':white;
   if(active||warning){
    const grad=ctx.createLinearGradient(0,base-u,0,base);
    grad.addColorStop(0,'#ffffff00');grad.addColorStop(1,warning?'#ff154980':'#ffde3255');
    rect(0,base-u,W,u,grad);rect(0,base+1,W,Math.max(2,u*.041),col)
   }
   if(!active){
    let x=hx,y=base-u*.45;
    ctx.globalAlpha=warning?.97:.76;
    pane(x,y,f*1.85,f*1.65,ink);pane(x,y,f*1.6,f*1.4,warning?'#b6264b':'#2c4680');
    text(String(lane+1),x,y,f*.96,col,ink,.12);
    ctx.globalAlpha=1
   }
 }
 const s=Math.min(u*.48,Math.max(5,f*.61)),streak=clamp((t-g.switchAt)/.123,0,1);
 if(streak<1){
  ctx.globalAlpha=1-streak;rect(0,laneY-u*.9,hx+u*.35,u*.86,'#ffed90');ctx.globalAlpha=1
 }
 for(let i=g.team-1;i>0;i--){
   const x=hx-u*(.54+.186*(i-1)),base=laneY-u*(i===2?.31:.02);
   shadow(x,base,u*.48);sprite(cast[9+i],x,base,u*.596)
 }
 shadow(hx,laneY,u*.89);
 const px=hx-Math.max(g.kick,0)*u*.32,ph=u*(.94+.015*Math.sin(t*9));
 sprite(cast[0],px,laneY,u,ph);
 if(g.weapon){
   ctx.save();ctx.beginPath();ctx.rect(px+u*.13,laneY-ph*.622,u*.39,ph*.264);ctx.clip();
   sprite(cast[9+g.weapon],px,laneY,u,ph);ctx.restore()
 }
 if(g.weapon){
   ctx.save();ctx.globalCompositeOperation='lighter';
   glow(hx+u*.38,muzzle,u*.28,['','#31c8ff','#c153fd','#ff8325'][g.weapon]);ctx.restore()
 }
 const arrow=laneY-u*(1.055+.035*Math.sin(t*6));
 for(let [v,c] of [[1.35,ink],[1,yellow]])for(let j=0;j<3;j++)rect(hx-(3-j)*s*.24*v,arrow+(j-1)*s*.24*v,(3-j)*s*.48*v,s*.28*v,c);
 if(g.kick>0)star(hx+u*.5,muzzle,u*.128*(.75+g.kick*5),g.weapon===1?blue:yellow);
 for(let m of g.mobs){
  const x=m.x*W,y=ys[m.lane],fly=m.type==='bat',w=u*m.scale;
  const bounce=Math.max(0,Math.sin(m.age*(m===g.king?3.8:6.5)));
  const lift=fly?w*(.19+.106*Math.sin(m.age*6)):w*.093*bounce;
  const h=w*m.art.height/m.art.width*(.96+.032*Math.sin(m.age*8));
  shadow(x,y,w*.93);
  if(m.hit>.048)ctx.globalAlpha=.68;
  sprite(m.art,x,y-lift,w,h);
  ctx.globalAlpha=1;
  if(m===g.king||m.max>2||m.hp<m.max){
   let hpY=y-lift-h-.093*u;
   bar(x,hpY,Math.max(w*.78,f*1.56),Math.max(4,u*.065),m.hp/m.max,m===g.king?'#ff4763':'#7bfa48');
   if(m===g.king&&m.nextJump-m.age<.64){
    const ny=ys[(m.lane+(g.level>=15?2:1))%3]-u*.5;
    text('!',x,ny,f*1.55,yellow)
   }
  }
 }
 for(let b of g.shots){
   fireball(b.x*W,ys[b.lane]-u*(.46+b.offset),u*(b.ally?.041:.061),b.color)
 }
 for(let p of g.picks)drawItem(p);
 for(let b of g.bits)rect(b.x*W,ys[b.lane]-b.dy*u,b.r*u,b.r*u,b.color);
 for(let p of g.popups){
  let z=1-p.ttl/p.max;
  ctx.globalAlpha=Math.min(1,p.ttl*4);
  text(p.msg,p.x*W,ys[p.lane]-u*(.75+z*.62),f*(p.big?1.07:.86),p.color)
 }ctx.globalAlpha=1;
 if(g.bolt>0){
  ctx.globalAlpha=g.bolt*2.5;
  rect(0,0,W,H,'#dffbff66');
  for(let lane=0;lane<3;lane++){
   ctx.beginPath();ctx.moveTo(hx,ys[lane]-u*.46);for(let i=0;i<25;i++)ctx.lineTo(hx+(W-hx)*(i+1)/25,ys[lane]-u*(.24+.44*rnd()));
   ctx.strokeStyle='#35cbff';ctx.lineWidth=u*.133;ctx.stroke();ctx.strokeStyle=white;ctx.lineWidth=u*.064;ctx.stroke()
  }ctx.globalAlpha=1
 }
 if(g.hurt>0)rect(0,0,W,H,'rgba(255,30,60,'+g.hurt*.55+')');
 if(g.notice&&g.notice.until>t){
  let n=g.notice,x=W*.5,y=top+f*.99;
  pane(x,y,f*(n.msg.length+1.4),f*1.58,'#101b3ce8');text(n.msg,x,y,f*.93,n.color,ink,.1);
 }else if(g.combo>=3&&t-g.lastKill<1.8){
  text(g.combo+' 連擊！',W*.5,top+f*.91,f,yellow)
 }
 ctx.restore()
}
const button=(action,label,cls='blue')=>'<button class="'+cls+'" data-action="'+action+'">'+label+'</button>';
const closeBtn='<button class="square close" data-action="close" aria-label="關閉">'+icon('close')+'</button>';
function dialog(name,title,body){
 modal=name;drag=null;
 $('overlay').hidden=false;$('dialog').innerHTML='<h2 id="heading">'+title+'</h2>'+body;
 $('dialog').scrollTop=0;
 for(let id of ['home','tools','hud'])$(id).inert=true;
}
function closeDialog(){
 modal='';$('overlay').hidden=true;drag=null;
 for(let id of ['home','tools','hud'])$(id).inert=false;
}
function pause(){
 if(mode!=='play')return;
 dialog('pause','暫停冒險','<p>第 '+pad(g.level)+' 關　'+areaNames[int((g.level-1)/5)]+'　｜　'+g.score+' 分</p>'+
  button('resume','繼續遊戲','gold')+
  '<div class="smallrow">'+button('retry','重新挑戰')+button('home','回主畫面')+'</div>'+
  '<div class="smallrow">'+button('help','玩法說明')+button('sound',save.sound?'關閉音效':'開啟音效')+'</div>')
}
function help(){
 const row=(k,desc)=>'<div class="row"><i>'+icon(k)+'</i><div>'+desc+'</div></div>';
 dialog('help','玩法說明',closeBtn+
 row('move','<strong>點選或上下滑動換路</strong>，角色會自動射擊。電腦也能用 ↑ ↓ 或 1、2、3 切換。')+
 row('slime','守住左側防線。漏掉一隻扣一顆心，<strong>史萊姆王突破防線就會失敗</strong>。')+
 row('people','補給牌出現時，<strong>射中兩次</strong>就能領取一種補給。招募隊友最多能組成 4 人小隊。')+
 row('ammo','基本彈無限。黃色補給可再加 36 發強化彈，紫色補給可升級武器。每關重新整隊。')+
 row('bolt','能量滿時，點右下角或按<strong>空白鍵</strong>施放全場閃電。滿血過關可得三星。')+
 button('close','知道了','gold'))
}
function levels(){
 let html=closeBtn;
 for(let i=0;i<4;i++){
   let n=0,row='';
   for(let j=1;j<=5;j++){
    let L=i*5+j,stars=save.stars[L-1]||0,locked=L>save.open;
    n+=stars;
    row+='<button aria-label="第 '+L+' 關'+(locked?' 未解鎖':'')+'" class="cell '+(L===save.open?'gold':'blue')+'" data-action="level" data-level="'+L+'" '+(locked?'disabled':'')+'>'+pad(L)+(locked?'<i>'+icon('lock')+'</i>':stars?'<small>'+'★'.repeat(stars)+'</small>':'')+'</button>'
   }
   html+='<div class="area"><span>'+pad(i+1)+'　'+areaNames[i]+'</span><strong>★ '+n+' / 15</strong></div><div class="map">'+row+'</div>'
 }
 dialog('levels','選擇關卡',html)
}
function finish(won){
 mode='result';drag=null;shake=0;
 const L=g.level,stars=won?(g.life===5?3:g.life>=3?2:1):0;
 if(won){
  g.score+=g.life*100;
  save.stars[L-1]=Math.max(save.stars[L-1]||0,stars);
  save.open=Math.min(20,Math.max(save.open,L+1));jingle([523,659,784,1047,784,1047])
 }else jingle([330,294,247,165],.16);
 const record=g.score>save.best;save.best=Math.max(save.best,g.score);persist();hud();
 const clear=won&&L===20;
 dialog('result',clear?'全 20 關制霸！':won?'第 '+pad(L)+' 關通過！':'防線失守',
 (won?'<div class="medals">'+'★'.repeat(stars)+'<span>'+'★'.repeat(3-stars)+'</span></div>':'')+
 '<p>擊退 '+g.kills+' 隻　｜　'+(record?'刷新最高分！':'最高分 '+save.best)+'</p><div class="bigscore">'+points(g.score)+'</div>'+
 (clear?'<p>冒險之星　★ '+save.stars.reduce((a,b)=>a+(b||0),0)+' / 60</p>':!won?'<p>先射補給牌提升火力，別讓怪物衝過去！</p>':'')+
 (clear?button('map','查看關卡星數','gold'):won?button('next','前往第 '+pad(L+1)+' 關','gold'):button('retry','再試一次','gold'))+
 '<div class="smallrow">'+button(won?'retry':'map',won?'重玩本關':'選擇關卡')+button('home','回主畫面')+'</div>')
}
function dismiss(){
 if(modal==='help'&&mode==='play')pause();
 else if(modal==='levels'){closeDialog();showHome()}
 else if(modal==='result'){closeDialog();showHome()}
 else closeDialog()
}
$('dialog').addEventListener('click',ev=>{
 const btn=ev.target.closest('button');if(!btn||btn.disabled)return;
 const a=btn.dataset.action;wake();tone(620,880);
 switch(a){
 case 'resume':closeDialog();break;
 case 'close':dismiss();break;
 case 'retry':newGame(g.level);break;
 case 'level':newGame(Number(btn.dataset.level));break;
 case 'next':newGame(g.level+1);break;
 case 'home':closeDialog();showHome();break;
 case 'help':help();break;
 case 'map':levels();break;
 case 'sound':toggleSound();break;
 }
});
$('start').onclick=()=>newGame(save.open);
$('levels').onclick=()=>{wake();tone(530,790);levels()};
$('sound').onclick=toggleSound;
$('help').onclick=()=>{wake();tone(600,810);help()};
$('pause').onclick=pause;
$('burst').onclick=burst;
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}};
document.addEventListener('fullscreenchange',()=>$('full').setAttribute('aria-label',document.fullscreenElement?'離開全螢幕':'全螢幕'));
function pointer(y){
 let lane=Math.round((y-scene.ys[0]+scene.hero*.47)/scene.gap);switchLane(clamp(lane,0,2))
}
cv.addEventListener('pointerdown',e=>{
 if(mode!=='play'||modal)return;
 e.preventDefault();drag=e.pointerId;cv.setPointerCapture(e.pointerId);pointer(e.clientY)
});
cv.addEventListener('pointermove',e=>{if(drag===e.pointerId&&mode==='play'&&!modal)pointer(e.clientY)});
for(let evt of ['pointerup','lostpointercapture','pointercancel'])cv.addEventListener(evt,()=>drag=null);
addEventListener('keydown',ev=>{
 if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
 const k=ev.key.toLowerCase();
 if(k==='escape'||k==='p'){
  if(!ev.repeat){if(modal)dismiss();else pause()}
  return
 }
 if(modal)return;
 if(mode==='home'&&ev.key==='Enter'&&document.activeElement?.tagName!=='BUTTON'){ev.preventDefault();newGame(save.open);return}
 if(mode!=='play')return;
 if(['arrowup','arrowdown','w','s','1','2','3',' '].includes(k))ev.preventDefault();
 if(k==='arrowup'||k==='w')switchLane(g.lane-1);
 if(k==='arrowdown'||k==='s')switchLane(g.lane+1);
 if(['1','2','3'].includes(k))switchLane(Number(k)-1);
 if(k===' '&&!ev.repeat)burst()
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play'&&!modal)pause()});
syncSound();
function showHome(){
 mode='home';g=null;modal='';shake=0;
 $('home').hidden=$('tools').hidden=false;
 $('hud').hidden=$('overlay').hidden=$('loading').hidden=true;
 $('best').textContent=points(save.best);
 $('start').querySelector('span').textContent=save.open===1?'開始遊戲':'繼續冒險';
 resize();
}
let last=0;
function loop(ms){
 let dt=Math.min(.06,(ms-last)/1000);last=ms;now=ms/1000;
 if(mode==='home')menu(reduce?1.12:now);
 else if(g){
   if(mode==='play'&&!modal){
    for(let n=dt;n>0&&mode==='play';n-=1/90)step(Math.min(n,1/90))
   }
   drawBattle();
 }
 requestAnimationFrame(loop);
}
addEventListener('resize',resize);
bg.src='valley.webp';atlas.src='sprites.webp';
Promise.all([bg.decode(),atlas.decode()]).then(()=>{
 cutSprites();
 cast.push(tint(cast[1],120),tint(cast[1],-65),cast[3],tint(cast[3],-135),tint(cast[3],36),tint(cast[3],-66),tint(cast[0],-44),tint(cast[0],70),tint(cast[0],151));
 showHome();requestAnimationFrame(loop)
}).catch(e=>{$('loading').textContent='載入失敗，請重新整理頁面';console.error(e)});
})();
