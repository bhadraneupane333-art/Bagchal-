const $=id=>document.getElementById(id);
const show=id=>document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));
const KEY='bagchal-save';
let S,hist=[],sel=null,vsAI=false,sound=true,ac,aiTimer;

/* ---------- Gaun ko animation ---------- */
const cv=$('bg'),x=cv.getContext('2d');let W,H;
function size(){W=cv.width=innerWidth;H=cv.height=innerHeight}
addEventListener('resize',size);size();
const rain=Array.from({length:50},()=>[Math.random(),Math.random()]);
function poly(c,p){x.fillStyle=c;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.fill()}
function dot(c,a,b,r){x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()}
function draw(t){
  t/=1000;
  const g=x.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#28406b');g.addColorStop(.55,'#f09a62');g.addColorStop(1,'#ffd58a');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  dot('#ffe9a8',W*.78,H*.24+Math.sin(t/3)*8,34);
  poly('#8f8fb5',[[0,H*.6],[W*.2,H*.3],[W*.36,H*.48],[W*.58,H*.25],[W*.82,H*.5],[W,H*.36],[W,H],[0,H]]);
  poly('#fff',[[W*.53,H*.31],[W*.58,H*.25],[W*.63,H*.31],[W*.58,H*.295]]);
  poly('#4f7a55',[[0,H*.55],[W*.25,H*.63],[W*.55,H*.54],[W*.8,H*.65],[W,H*.55],[W,H],[0,H]]);
  poly('#31563b',[[0,H*.74],[W*.4,H*.69],[W,H*.76],[W,H],[0,H]]);
  [[.1,.68],[.82,.69]].forEach(([a,b])=>{
    const X=W*a,Y=H*b;
    x.fillStyle='#b95c3b';x.fillRect(X,Y,70,48);
    poly('#e7c46b',[[X-12,Y+4],[X+35,Y-30],[X+82,Y+4]]);
    x.fillStyle='#ffdd77';x.fillRect(X+10,Y+15,14,14);
    x.fillStyle='#3b2418';x.fillRect(X+42,Y+22,16,26);
    for(let i=0;i<5;i++){const k=(t*.25+i/5)%1;dot(`rgba(255,255,255,${.4-k*.4})`,X+55+k*25,Y-20-k*80,5+k*12)}
  });
  ['#2f6fd1','#fff','#d63b32','#2f9e55','#f2c02e'].forEach((c,i)=>{
    for(let j=0;j<2;j++){const n=i+j*5,a=W*.04+n*26,b=H*.1+Math.sin(n/9*3.14)*26;
      poly(c,[[a,b],[a+22,b+2],[a+20+Math.sin(t*4+n)*4,b+22],[a+2,b+20]])}
  });
  x.font='28px serif';
  ['🧑‍🌾','🐐','🐐','🐐'].forEach((e,i)=>x.fillText(e,(t*22-i*38+200)%(W+200)-100,H*.87+Math.abs(Math.sin(t*5+i))*-5));
  x.strokeStyle='#fff5';x.lineWidth=1;x.beginPath();
  rain.forEach(([a,b])=>{const Y=((b+t*.5)%1)*H;x.moveTo(a*W,Y);x.lineTo(a*W-2,Y+9)});x.stroke();
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

/* ---------- Sound ---------- */
function beep(f,d=.12){
  if(!sound)return;
  try{ac=ac||new AudioContext();const o=ac.createOscillator(),v=ac.createGain();
  o.frequency.value=f;v.gain.setValueAtTime(.15,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);
  o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}
}

/* ---------- Niyam ---------- */
const P=i=>[i%5,Math.floor(i/5)];
function moves(b,i){
  const [c,r]=P(i),out=[];
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){
    if(dx&&dy&&(c+r)%2)continue;
    const a=c+dx,d=r+dy;if(a<0||a>4||d<0||d>4)continue;
    const n=d*5+a;
    if(!b[n])out.push({from:i,to:n});
    else if(b[i]==='T'&&b[n]==='G'){
      const e=a+dx,f=d+dy;
      if(e>=0&&e<5&&f>=0&&f<5&&!b[f*5+e])out.push({from:i,to:f*5+e,eat:n});
    }
  }
  return out;
}
function all(who){
  if(who==='G'&&S.left)return S.b.flatMap((v,i)=>v?[]:[{to:i}]);
  return S.b.flatMap((v,i)=>v===who?moves(S.b,i):[]);
}
function fresh(){
  const b=Array(25).fill(null);[0,4,20,24].forEach(i=>b[i]='T');
  return {b,turn:'G',left:20,dead:0,win:null};
}
function apply(m){
  hist.push(JSON.stringify(S));
  if(m.from===undefined){S.b[m.to]='G';S.left--}
  else{S.b[m.to]=S.b[m.from];S.b[m.from]=null}
  if(m.eat!==undefined){S.b[m.eat]=null;S.dead++;beep(110,.35)}else beep(S.turn==='G'?520:260);
  S.turn=S.turn==='G'?'T':'G';sel=null;
  if(S.dead>=5)S.win='T';
  else if(!all(S.turn).length)S.win=S.turn==='T'?'G':'T';
  if(S.win)[440,554,659].forEach((f,i)=>setTimeout(()=>beep(f,.3),i*180));
  save();render(m.to);ai();
}
function ai(){
  clearTimeout(aiTimer);
  if(!vsAI||S.turn!=='T'||S.win)return;
  aiTimer=setTimeout(()=>{
    const list=all('T'),eats=list.filter(m=>m.eat!==undefined),pick=eats.length?eats:list;
    apply(pick[Math.random()*pick.length|0]);
  },700);
}
function save(){try{localStorage.setItem(KEY,JSON.stringify({S,vsAI}))}catch(e){}}
function load(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}

/* ---------- Board ---------- */
const pos=i=>P(i).map(v=>12+v*19);
let lines='';
for(let k=0;k<5;k++){const v=12+k*19;lines+=`M12 ${v}H88M${v} 12V88`}
lines+='M12 12L88 88M88 12L12 88M50 12L88 50L50 88L12 50Z';
$('board').innerHTML=`<svg viewBox="0 0 100 100"><path d="${lines}" fill="none" stroke="#3b2110" stroke-width=".8"/></svg>`;
const spots=Array.from({length:25},(_,i)=>{
  const s=document.createElement('button');s.className='spot';
  const [a,b]=pos(i);s.style.left=a+'%';s.style.top=b+'%';
  s.onclick=()=>click(i);$('board').append(s);return s;
});
function click(i){
  if(S.win||(vsAI&&S.turn==='T'))return;
  if(S.turn==='G'&&S.left){if(!S.b[i])apply({to:i});return}
  if(S.b[i]===S.turn){sel=i;render();return}
  const m=sel!==null&&moves(S.b,sel).find(m=>m.to===i);
  if(m)apply(m);
}
function render(last){
  const hints=sel===null?[]:moves(S.b,sel).map(m=>m.to);
  spots.forEach((s,i)=>{
    const v=S.b[i];
    s.className='spot'+(hints.includes(i)?' hint':'');
    s.setAttribute('aria-label',`Point ${i+1} ${v==='T'?'bagh':v==='G'?'bakhra':'khali'}`);
    s.innerHTML=v?`<span class="piece ${v==='T'?'tiger':''} ${i===sel?'sel':''} ${i===last?'new':''}">${v==='T'?'🐅':'🐐'}</span>`:'';
  });
  $('msg').textContent=S.win?(S.win==='T'?'🐅 बाघले जित्यो!':'🐐 बाख्राले जित्यो!'):S.turn==='T'?'🐅 बाघको पालो':S.left?'🐐 बाख्रा राख्नुहोस्':'🐐 बाख्रा सार्नुहोस्';
  $('stat').textContent=`राख्न बाँकी: ${S.left} | खाइएका: ${S.dead}/5`;
  $('undo').disabled=!hist.length;
}

/* ---------- Menu ---------- */
function intro(ai2){vsAI=ai2;S=fresh();hist=[];sel=null;beep(392,.3);show('tap')}
function begin(){show('play');render();ai();beep(660,.2)}
function home(){clearTimeout(aiTimer);$('cont').disabled=!load();show('home')}
$('start').onclick=()=>intro(true);
$('new').onclick=()=>intro(false);
$('cont').onclick=()=>{const d=load();if(!d)return;S=d.S;vsAI=d.vsAI;hist=[];sel=null;begin()};
$('tap').onclick=begin;
$('tap').onkeydown=e=>{if(e.key==='Enter'||e.key===' ')begin()};
$('again').onclick=()=>{clearTimeout(aiTimer);S=fresh();hist=[];sel=null;save();render()};
$('undo').onclick=()=>{
  clearTimeout(aiTimer);
  do{if(hist.length)S=JSON.parse(hist.pop())}while(vsAI&&S.turn==='T'&&hist.length);
  sel=null;save();render();ai();
};
$('menu').onclick=home;
$('mute').onclick=()=>{sound=!sound;$('mute').textContent=sound?'🔊':'🔇'};

let n=0;const L=setInterval(()=>{
  n+=2;$('fill').style.width=n+'%';$('pct').textContent=n;
  if(n>=100){clearInterval(L);home()}
},50);