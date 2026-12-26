/* 시우의 보물상자 뽑기: 뽑기, 장비, 합성, 모험, 문제, 저장 */
const QUIZ_EVERY=5,STUDY=10;
const $=id=>document.getElementById(id);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- 저장 (첫 버전 기록을 그대로 이어 써요) ---------- */
const KEY='siwoo-treasure-v1';
const fresh=()=>({v:2,pulls:0,owned:{},spare:{},star:{},eq:{},sinceQuiz:0,luck:false,streak:0,right:0,wrong:0,hist:[],muted:false,chest:0,boss:0,wins:0,tc:[0,0,0,0,0],ex:[0,0,0,0,0],fz:[0,0],rev:{},lab:0});
function load(){
  let o={};try{o=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
  const s=Object.assign(fresh(),o);
  if(o.pulls!==undefined&&!o.v){ // 첫 버전 → 새 버전
    for(const i in s.owned){if(!ITEMS[i]){delete s.owned[i];continue}s.spare[i]=Math.max(0,s.owned[i]-1);s.tc[ITEMS[i].t]+=s.owned[i]}
    const n=s.tc.reduce((a,b)=>a+b,0);s.ex=[55,27,12,5,1].map(p=>p*n/100);if(s.luck)s.streak=1;
  }
  s.v=2;s.hist=(s.hist||[]).filter(i=>ITEMS[i]);return s;
}
let S=load();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const add=i=>{const isNew=!S.owned[i];S.owned[i]=(S.owned[i]||0)+1;if(!isNew)S.spare[i]=(S.spare[i]||0)+1;return isNew};
const unlocked=th=>S.boss>=THEMES[th].need;

/* ---------- 확률 ---------- */
const legendPct=()=>S.luck?Math.min(10,1+Math.max(1,S.streak)):1;   // 연속 정답 1번 → 2%, 2번 → 3% … 최대 10%
function weights(th,luck=S.luck){
  const P=poolOf(th);if(!luck)return P.map(x=>x.w);
  const L=legendPct(),m=[0,0,2,2,L],hi=P.reduce((a,x)=>a+(x.t>=2?x.w*m[x.t]:0),0),lo=P.reduce((a,x)=>a+(x.t<2?x.w:0),0);
  return P.map(x=>x.t>=2?x.w*m[x.t]:x.w*(1000-hi)/lo);
}
const pct=w=>(Math.round(w*10)/100)+'%';
function pickW(list,W){let r=Math.random()*W.reduce((a,b)=>a+b,0);for(let i=0;i<W.length;i++){r-=W[i];if(r<0)return list[i]}return list[0]}

/* ---------- 힘 ---------- */
const itemPower=(it,st=S.star[it.i]||0)=>Math.round(POWER[it.t]*(1+.3*st));
const eqItems=()=>Object.fromEntries(Object.keys(SLOTS).filter(k=>ITEMS[S.eq[k]]).map(k=>[k,ITEMS[S.eq[k]]]));
function setBonus(){const c={};Object.values(eqItems()).forEach(x=>c[x.theme]=(c[x.theme]||0)+1);for(const k in c)if(c[k]>=3)return{th:+k,n:c[k],p:c[k]>=4?30:15};return null}
function power(){let p=10;Object.values(eqItems()).forEach(x=>p+=itemPower(x));const b=setBonus();return Math.round(p*(b?1+b.p/100:1))}

/* ---------- 소리 ---------- */
let AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d=.15,type='sine',vol=.18,when=0,to){
  if(S.muted)return;const a=ac();if(!a)return;const t=a.currentTime+when,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.05);
}
function noise(d=.3,vol=.12,when=0,lp){
  if(S.muted)return;const a=ac();if(!a)return;const t=a.currentTime+when,b=a.createBuffer(1,Math.ceil(a.sampleRate*d),a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*(1-i/ch.length);
  const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=vol;if(lp){const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;s.connect(f);f.connect(g)}else s.connect(g);g.connect(a.destination);s.start(t);
}
const arp=(fs,gap,d,type,vol)=>fs.forEach((f,i)=>tone(f,d,type,vol,i*gap));
const SFX={
  tick:k=>{tone(330+k*140,.14,'triangle',.16);noise(.08,.05,0,1800)},
  open:[()=>{noise(.15,.08,0,1500);tone(523,.12);tone(659,.15,'sine',.15,.08)},()=>arp([523,659,784],.08,.18,'triangle',.16),
    ()=>{arp([523,659,784,1047],.08,.22,'triangle',.17);tone(1568,.5,'sine',.06,.35)},
    ()=>{noise(.4,.15);arp([392,523,659,784,1047,1319],.07,.3,'square',.06);tone(1568,.8,'sine',.06,.5);tone(2093,.8,'sine',.06,.62)},
    ()=>{noise(.7,.2);[[523,0],[659,.12],[784,.24],[1047,.36],[784,.6],[1047,.72],[1319,.9]].forEach(([f,w])=>{tone(f,.35,'square',.07,w);tone(f/2,.35,'triangle',.09,w)});tone(1568,1.4,'sine',.07,1.1);tone(2093,1.4,'sine',.05,1.2);for(let i=0;i<10;i++)tone(2000+Math.random()*2000,.15,'sine',.03,1.2+i*.12)}],
  sub:(k,i)=>{if(k==='r')arp([880,1175,1568],.06,.4,'sine',.07);if(k==='e'){noise(.35,.2,0,2500);tone(110,.3,'sawtooth',.09,0,55)}if(k==='l'){tone(65,2.6,'sawtooth',.06,0,196);tone(131,2.6,'triangle',.1,0,392)}if(k==='p')tone([523,587,659,784,880,1047,1175,1319][i],.5,'triangle',.11);if(k==='hush')tone(1568,.4,'sine',.05,0,392)},
  pop:()=>{noise(.25,.08);tone(800+Math.random()*900,.2,'sine',.05)},
  right:()=>arp([659,784,1047,1319],.09,.2,'triangle',.16),
  wrong:()=>{tone(220,.3,'sawtooth',.08);tone(185,.4,'sawtooth',.08,.15)},
  hit:c=>{noise(.2,c?.22:.15,0,c?4000:2200);tone(c?240:180,.22,'square',.09,0,60)},
  hurt:()=>{noise(.25,.16,0,900);tone(150,.3,'sawtooth',.1,0,60)},
  star:()=>arp([784,988,1175,1568,1976],.07,.3,'triangle',.13),
  equip:()=>{noise(.08,.1,0,3000);tone(700,.1,'triangle',.12);tone(1050,.16,'triangle',.12,.07)},
  brew:()=>{for(let i=0;i<9;i++)tone(200+i*45,.12,'sine',.1,i*.13)},
  win:()=>{arp([523,523,523,659,784,1047],.13,.3,'square',.07);arp([262,330,392,523],.2,.5,'triangle',.1)}
};

/* ---------- 종이 꽃가루 ---------- */
const cv=$('fx'),cx=cv.getContext('2d');let P=[],running=false;
function fit(){const d=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)}
fit();addEventListener('resize',fit);
const RAINBOW=['#ff5d5d','#ffb84d','#fff35c','#5dff8f','#5dc8ff','#b45dff','#ffffff'];
function burst(x,y,n,colors,sp=6){for(let k=0;k<n;k++){const a=Math.random()*6.283,s=sp*(.3+Math.random()*.9);P.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:.07,life:70*(.6+Math.random()*.6),age:0,size:3*(.6+Math.random()*.8),c:colors[k%colors.length]})}go()}
function confetti(n,colors){for(let k=0;k<n;k++)P.push({x:Math.random()*innerWidth,y:-20-Math.random()*innerHeight*.5,vx:(Math.random()-.5)*2,vy:2+Math.random()*3,g:.03,life:220,age:0,size:6+Math.random()*6,c:colors[k%colors.length],rect:1,rot:Math.random()*6,vr:(Math.random()-.5)*.3});go()}
function go(){if(!running){running=true;requestAnimationFrame(fxStep)}}
let fxLast=0;
function fxStep(now){
  const k=Math.min(3,(now-fxLast)/16.7||1);fxLast=now;cx.clearRect(0,0,innerWidth,innerHeight);P=P.filter(p=>p.age<p.life);
  for(const p of P){p.age+=k;const d=Math.pow(.985,k);p.vx*=d;p.vy=p.vy*d+p.g*k;p.x+=p.vx*k;p.y+=p.vy*k;const al=Math.max(0,1-p.age/p.life);cx.globalAlpha=p.rect?Math.min(1,al*2):al;cx.fillStyle=p.c;
    if(p.rect){p.rot+=p.vr*k;cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);cx.fillRect(-p.size/2,-p.size/4,p.size,p.size/2);cx.restore()}else{cx.beginPath();cx.arc(p.x,p.y,p.size,0,7);cx.fill()}}
  cx.globalAlpha=1;if(P.length)requestAnimationFrame(fxStep);else running=false;
}
function fireworks(ms){const end=Date.now()+ms;(function one(){if(Date.now()>end)return;burst(innerWidth*(.15+Math.random()*.7),innerHeight*(.1+Math.random()*.35),60,[RAINBOW[Math.floor(Math.random()*6)],'#fff','#ffe08a'],7);SFX.pop();setTimeout(one,280+Math.random()*220)})()}

/* ---------- 화면 도우미 ---------- */
let toastT;const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2300)};
const pic=it=>{const u=Stage.thumb(it);return `<i class="pic" data-i="${it.i}">${u?`<img src="${u}" alt="">`:it.icon}</i>`};
const starTxt=n=>n?'★'.repeat(n):'';
const show=(id,on=true)=>$(id).classList.toggle('on',on);
function bigText(txt,col,t4){const b=$('bigtext');b.className='bigtext';b.style.setProperty('--t',col);b.textContent=txt;void b.offsetWidth;b.classList.add('on');if(t4)b.classList.add('t4')}
let tab='draw',busy=false;
const hush=on=>$('app').classList.toggle('hush',on);
function goTab(t){
  if(busy)return;
  if(t==='lab'){Lab.open(S);show('labOv');return}
  if(t==='dex'){drawDex();show('dexOv');return}
  tab=t;const m={draw:'scDraw',gear:'scGear',adv:'scAdv',battle:'scBattle'};
  Object.values(m).forEach(x=>$(x).classList.toggle('on',x===m[t]));document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));
  if(t==='draw'){Stage.setEl($('stDraw'));Stage.toChest(S.chest);render()}
  if(t==='gear'){sel=null;Stage.setEl($('stGear'));Stage.toHero(eqItems());drawGear()}
  if(t==='adv'){Stage.setEl(null);Stage.toNone();drawAdv()}
}

/* ---------- 뽑기 ---------- */
function render(){
  $('sPulls').textContent=S.pulls;$('sDex').textContent=ITEMS.filter(x=>S.owned[x.i]).length+'/60';$('sQuiz').textContent=S.right;
  $('sLeg').textContent=ITEMS.filter(x=>x.t===4).reduce((a,x)=>a+(S.owned[x.i]||0),0);
  $('dots').innerHTML=Array.from({length:QUIZ_EVERY},(_,k)=>`<div class="dot${k<S.sinceQuiz?' on':''}"></div>`).join('');
  $('luck').textContent=S.luck?`🍀 행운 상자! 다음 전설 확률 ${legendPct()}%${S.streak>1?` · ${S.streak}번 연속 정답`:''}`:'';show('luck',S.luck);
  $('chests').innerHTML=THEMES.map((T,i)=>{const u=unlocked(i),got=poolOf(i).filter(x=>S.owned[x.i]).length;return `<button data-c="${i}" class="${i===S.chest?'on':''}${u?'':' lock'}" style="--k:${T.color}"><i>${u?T.icon:'🔒'}</i>${T.name.split(' ')[0]}<br>${u?`${got}/${poolOf(i).length}`:`보스 ${T.need}`}</button>`}).join('');
  $('chests').querySelectorAll('button').forEach(b=>b.onclick=()=>{const c=+b.dataset.c;if(busy)return;if(!unlocked(c)){toast(`모험에서 보스 ${THEMES[c].need}마리를 이기면 열려요`);return}S.chest=c;save();tone(520,.1,'triangle',.12);Stage.toChest(c);render()});
  $('hist').innerHTML=S.hist.length?S.hist.map(i=>`<div class="sq" style="--t:${TIERS[ITEMS[i].t].color}" title="${ITEMS[i].name}">${pic(ITEMS[i])}</div>`).join(''):'<span style="margin:auto">아직 뽑은 장비가 없어요. 상자를 열어 보세요!</span>';
  $('snd').textContent=S.muted?'🔇':'🔊';
}
async function pull(){
  if(busy||tab!=='draw')return;if(S.sinceQuiz>=QUIZ_EVERY){pullQuiz();return}
  const th=S.chest,Pl=poolOf(th),W=weights(th),luck=S.luck,it=pickW(Pl,W),pr=W[Pl.indexOf(it)];
  Pl.forEach((x,k)=>S.ex[x.t]+=W[k]/1000);S.tc[it.t]++;S.luck=false;S.pulls++;S.sinceQuiz++;S.hist.unshift(it.i);S.hist=S.hist.slice(0,16);const isNew=add(it.i);save();
  await openShow(it,isNew,`나올 확률 ${pct(pr)}${luck?' 🍀':''}`);
}
async function openShow(it,isNew,prob){
  busy=true;ac();hush(true);$('scDraw').classList.add('busy');const t=it.t,T=TIERS[t];
  await Stage.open(it,{tick:SFX.tick,sub:SFX.sub,boom(){SFX.open[t]();if(t>=3){const f=$('flash');f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}
    if(t>=2)bigText(['','','✨ 레어! ✨','💜 에픽!! 💜','전설 등장!'][t],T.color,t===4);if(t>=3)confetti(t===4?160:70,t===4?RAINBOW:[T.color,'#fff','#e9d5ff']);if(t===4)fireworks(4200)}});
  const r=$('reveal'),cur=ITEMS[S.eq[it.slot]],better=!cur||itemPower(it)>itemPower(cur);
  r.className='pane reveal t'+t;r.style.setProperty('--t',T.color);
  r.innerHTML=`<div><span class="tier">${T.name}</span>${isNew?'<span class="newtag">NEW!</span>':''}</div><div class="name">${it.name}</div><div class="desc">${it.desc}</div>
   <div class="facts"><span>${prob}</span><span>${SLOTS[it.slot].icon} ${SLOTS[it.slot].name} · 힘 ${itemPower(it)}</span><span>${S.owned[it.i]}개째</span></div>
   <div class="two">${better&&S.eq[it.slot]!==it.i?'<button class="btn" id="rvEq">바로 입기</button>':''}<button class="btn go" id="rvOk">${t>=3?'우와! 받기':'좋아!'}</button></div>`;
  $('scDraw').classList.remove('busy');$('scDraw').classList.add('show');r.scrollTop=0;
  const end=()=>{$('scDraw').classList.remove('show');Stage.closeChest();busy=false;hush(false);render();if(S.sinceQuiz>=QUIZ_EVERY)setTimeout(pullQuiz,400);else Stage.toChest(S.chest)};
  $('rvOk').onclick=end;if($('rvEq'))$('rvEq').onclick=()=>{S.eq[it.slot]=it.i;save();SFX.equip();toast(`${it.name} 장착! 힘 ${power()}`);end()};
}

/* ---------- 문제 (틀리면 10초 공부하고 다른 문제, 맞혀야 넘어가요) ---------- */
const SUBNAME={idiom:'사자성어·속담',word:'낱말·맞춤법',math:'수학',eng6:'영어',sci:'과학'};
const BYID={};for(const s in SIWOO)SIWOO[s].forEach(it=>BYID[it.id]=[s,it]);
const today=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};
const REV=[1,3,7],recent=[];
const dueList=()=>Object.keys(S.rev).filter(id=>BYID[id]&&S.rev[id].d<=today());
function newQuestion(sub){ // sub: 틀린 뒤에는 같은 과목에서 다른 문제를 내요
  let s,it,rev=false;const due=dueList().filter(id=>!recent.includes(BYID[id][1].base)&&(!sub||BYID[id][0]===sub));
  if(due.length&&Math.random()<.6){[s,it]=BYID[pick1(due)];rev=true}
  else for(let g=0;g<40;g++){s=sub||pick1(Object.keys(SIWOO));it=pick1(SIWOO[s]);if(!recent.includes(it.base))break}
  recent.push(it.base);if(recent.length>40)recent.shift();const q=it.gen?genQ(it):cardQ(it);q.sub=s;q.rev=rev||!!S.rev[it.id];q.id=it.id;return q;
}
function remember(q,first){ // 틀린 문제는 1일, 3일, 7일 뒤에 다시 나와요
  const r=S.rev[q.id];if(!first)S.rev[q.id]={k:0,d:today()+REV[0]};else if(r&&r.d<=today()){if(r.k+1>=REV.length)delete S.rev[q.id];else S.rev[q.id]={k:r.k+1,d:today()+REV[r.k+1]}}
}
function lesson(q){let ex=q.ex||'';if(q.head&&q.head!==q.ans&&!ex.includes(q.head))ex=`${q.head} : ${ex}`;return ex===q.ans?'':ex}
/* box 안에 문제를 그려요. onWrong(): 틀렸을 때마다, onRight(처음에 맞혔나): 맞혔을 때 */
let studyT=null;
function askQuiz(box,{onWrong,onRight,retry='✏️ 다른 문제 풀기'}){
  let q=newQuestion(),tries=0;
  const draw=()=>{
    box.innerHTML=`<span class="chip">${q.rev?'🔁 복습 · ':''}${[...new Set([SUBNAME[q.sub],q.label.replace('수학 · ','')])].join(' · ')}${tries?` · ${tries+1}번째 도전`:''}</span><div class="qtext"></div><div class="opts"></div><div class="after"></div>`;
    box.querySelector('.qtext').textContent=q.q;const o=box.querySelector('.opts');
    shuffle(q.opts.slice()).forEach(x=>{const b=document.createElement('button');b.className='opt';b.textContent=x;b.onclick=()=>pickOpt(x,b,o);o.appendChild(b)});
    const p=box.closest('.panel,.pane');if(p)p.scrollTop=0;
  };
  const pickOpt=(x,b,o)=>{
    [...o.children].forEach(c=>c.disabled=true);
    if(x===q.ans){b.classList.add('right');SFX.right();S.right++;remember(q,true);save();onRight(tries===0,box.querySelector('.after'),q)}
    else{b.classList.add('wrong');SFX.wrong();S.wrong++;remember(q,false);tries++;save();const stop=onWrong&&onWrong(tries);study(box.querySelector('.after'),q,stop)}
  };
  const study=(a,w,stop)=>{ // w: 방금 틀린 문제
    a.innerHTML=`<div class="study"><h3>📚 잠깐 공부 시간!</h3><div class="ans">정답은 <b></b></div><div class="ex"></div><div class="tip">천천히 읽어 보고, ${STUDY}초 뒤에 ${stop?'계속해요':'다른 문제를 풀어요'}</div><div class="bar"><i></i></div><button class="btn go" disabled></button></div>`;
    a.querySelector('.ans b').textContent=w.ans;a.querySelector('.ex').textContent=lesson(w);const bar=a.querySelector('.bar i'),btn=a.querySelector('button'),t0=Date.now();clearInterval(studyT);
    const f=()=>{const l=STUDY-(Date.now()-t0)/1000;bar.style.transform=`scaleX(${Math.max(0,l/STUDY)})`;if(l>0)btn.textContent=`${Math.ceil(l)}초 뒤에 ${stop?'계속하기':'다른 문제 풀기'}`;else{clearInterval(studyT);btn.disabled=false;btn.textContent=stop?'계속하기':retry}};f();studyT=setInterval(f,100);
    btn.onclick=()=>{if(stop)return stop();q=newQuestion(w.sub);draw()};setTimeout(()=>a.scrollIntoView({behavior:'smooth',block:'nearest'}),60);
  };
  draw();
}
let quizOn=false;
function pullQuiz(){
  if(quizOn||busy)return;quizOn=true;show('quizOv');$('quizTop').textContent='📝 5번 뽑았어요! 문제를 맞혀야 다음 상자를 열 수 있어요';
  askQuiz($('quizBox'),{onRight(first,a,q){
    S.sinceQuiz=0;if(first){S.streak++;S.luck=true}else{S.streak=0;S.luck=false}save();
    const l=lesson(q);a.innerHTML=`<div class="good"><h3>정답! 🎉</h3><p>${first?`${S.streak>1?`${S.streak}번 연속으로 한 번에 맞혔어요!`:'한 번에 맞혔어요!'} 🍀 행운 상자를 받았어요.<br>다음 상자는 전설 확률이 <b style="color:#ffe08a;font-weight:normal">1% → ${legendPct()}%</b>, 레어와 에픽은 2배!`:'끝까지 풀어서 맞혔어요. 멋져요! 💪<br>틀린 문제는 내일 복습으로 다시 나와요.'}${l?`<br><span style="font-size:14px;color:#b9e8c9">${esc(l)}</span>`:''}</p><button class="btn go">🗝️ 상자 열러 가기</button></div>`;
    a.querySelector('button').onclick=()=>{show('quizOv',false);quizOn=false;Stage.toChest(S.chest);render()};setTimeout(()=>a.scrollIntoView({behavior:'smooth',block:'nearest'}),60)}});
}

/* ---------- 내 장비 ---------- */
let sel=null,slot='weapon';
const byBest=(a,b)=>itemPower(b)-itemPower(a)||a.i-b.i;
function cellHTML(it){const T=TIERS[it.t],sp=S.spare[it.i]||0;return `<button class="cell${S.eq[it.slot]===it.i?' eq':''}" data-it="${it.i}" style="--t:${T.color}">${sp?`<span class="cnt">+${sp}</span>`:''}${pic(it)}<div class="nm">${it.name}</div><div class="st">${starTxt(S.star[it.i])}</div></button>`}
function drawPower(){const b=setBonus();$('power').innerHTML=`힘 <b>${power()}</b>${b?`<div>${THEMES[b.th].icon} ${THEMES[b.th].name.split(' ')[0]} 세트 ${b.n}개! 힘 +${b.p}%</div>`:'<div style="color:#d6cdf0">같은 상자 장비를 3개 입으면 세트 효과</div>'}`}
function drawGear(){
  const p=$('gearPane');drawPower();
  if(sel){const it=sel,T=TIERS[it.t],st=S.star[it.i]||0,sp=S.spare[it.i]||0,need=st+1,on=S.eq[it.slot]===it.i;
    p.innerHTML=`<div style="text-align:center;--t:${T.color}"><span class="tier">${T.name}</span> <span class="stars">${'★'.repeat(st)}${'☆'.repeat(MAXSTAR-st)}</span><div class="name">${it.name}</div><div class="desc">${it.desc}</div>
     <div class="facts"><span>${THEMES[it.theme].icon} ${THEMES[it.theme].el} 속성</span><span>힘 ${itemPower(it)}${st<MAXSTAR?` → 강화하면 ${itemPower(it,st+1)}`:''}</span><span>여분 ${sp}개</span></div>
     <div class="two"><button class="btn" id="gEq">${on?'벗기':'입기'}</button><button class="btn go" id="gUp" ${st>=MAXSTAR||sp<need?'disabled':''}>${st>=MAXSTAR?'최고 단계!':`강화 (여분 ${need}개)`}</button></div>
     ${st<MAXSTAR&&sp<need?`<p class="note" style="margin-top:8px">같은 장비를 ${need-sp}개 더 뽑으면 별이 올라가요. 강화는 언제나 성공해요.</p>`:''}<button class="btn" id="gBack" style="margin-top:8px">내 장비로 돌아가기</button></div>`;
    $('gEq').onclick=()=>{if(on)delete S.eq[it.slot];else S.eq[it.slot]=it.i;save();SFX.equip();sel=null;Stage.toHero(eqItems());drawGear()};
    $('gUp').onclick=()=>{S.spare[it.i]-=need;S.star[it.i]=st+1;save();SFX.star();Stage.toItem(it,st+1);Stage.itemPop(T.color,st+1>=3);if(st+1===MAXSTAR){bigText('★ 최고 단계! ★','#fbbf24',true);confetti(120,RAINBOW)}drawGear()};
    $('gBack').onclick=()=>{sel=null;Stage.toHero(eqItems());drawGear()};return}
  const e=eqItems(),mine=ITEMS.filter(x=>x.slot===slot&&S.owned[x.i]).sort(byBest);
  p.innerHTML=`<div class="slots">${Object.entries(SLOTS).map(([k,v])=>{const it=e[k];return `<button class="slot${k===slot?' on':''}" data-s="${k}">${it?pic(it):`<i class="pic e">${v.icon}</i>`}${v.name}</button>`}).join('')}</div>
   <div class="ptitle"><span>${SLOTS[slot].name} ${mine.length}개</span><span><button class="mini" id="gBest">가장 센 장비로</button><button class="mini" id="gFuse">⚗️ 합성</button></span></div>
   ${mine.length?`<div class="grid">${mine.map(cellHTML).join('')}</div>`:`<p class="note">아직 ${SLOTS[slot].name}${josa(SLOTS[slot].name,'이','가')} 없어요. 상자에서 뽑아 보세요!</p>`}`;
  p.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{slot=b.dataset.s;drawGear()});
  p.querySelectorAll('[data-it]').forEach(b=>b.onclick=()=>{sel=ITEMS[b.dataset.it];Stage.toItem(sel,S.star[sel.i]||0);tone(620,.08,'triangle',.1);drawGear();p.scrollTop=0});
  $('gBest').onclick=()=>{for(const k in SLOTS){const b=ITEMS.filter(x=>x.slot===k&&S.owned[x.i]).sort(byBest)[0];if(b)S.eq[k]=b.i}save();SFX.equip();Stage.toHero(eqItems());drawGear()};
  $('gFuse').onclick=()=>{fz={t:0,bonus:0};drawFuse();show('fuseOv')};
}
let dragX=null;$('stGear').addEventListener('pointerdown',e=>{dragX=e.clientX});addEventListener('pointermove',e=>{if(dragX!==null){Stage.spin((e.clientX-dragX)*.012);dragX=e.clientX}});addEventListener('pointerup',()=>dragX=null);addEventListener('pointercancel',()=>dragX=null);

/* ---------- 합성: 여분 3개 → 한 등급 위 ---------- */
let fz={t:0,bonus:0},fzBusy=false;
const spareOf=t=>ITEMS.filter(x=>x.t===t).reduce((a,x)=>a+(S.spare[x.i]||0),0);
function fuseMats(t){const c=ITEMS.filter(x=>x.t===t).map(x=>[x,S.spare[x.i]||0]),o=[];while(o.length<3){c.sort((a,b)=>b[1]-a[1]);if(!c[0][1])break;c[0][1]--;o.push(c[0][0])}return o}
function drawFuse(msg='',res=null,used=null){
  const t=fz.t,n=spareOf(t),ch=Math.min(100,FUSE[t]+fz.bonus),mats=used||fuseMats(t),T=TIERS[t],U=TIERS[t+1];
  $('fusePanel').innerHTML=`<h2>⚗️ 장비 합성</h2><p class="note" style="margin:0 0 10px">같은 등급 여분 3개를 넣으면 한 등급 위 장비에 도전해요.<br>실패하면 1개만 사라지고 2개는 돌려받아요.</p>
  <div class="fz">${FUSE.map((p,i)=>`<button data-f="${i}" class="${i===t?'on':''}" style="--t:${TIERS[i].color}">${TIERS[i].name}<br>여분 ${spareOf(i)}개</button>`).join('')}</div>
  <div class="pot" id="pot">${[0,1,2].map(k=>`<div class="sq" style="--t:${T.color}">${mats[k]?pic(mats[k]):''}</div>`).join('')}<span style="font-size:26px">➜</span><div class="sq res" style="--t:${U.color}">${res?pic(res):'?'}</div></div>
  <div style="text-align:center;font-size:16px">${U.name} 성공 확률 <b style="color:#ffe08a;font-weight:normal;font-size:22px">${ch}%</b></div><div class="chance"><i style="width:${ch}%"></i><b id="ndl"></b></div>
  <div class="msg" id="fzMsg">${msg||(n<3?`${T.name} 여분이 ${3-n}개 더 필요해요.`:'')}</div>
  <div class="two"><button class="btn" id="fzQ" ${n<3||fz.bonus||ch>=100?'disabled':''}>${fz.bonus?'문제 보너스 +20% 적용됨':'문제 맞히고 +20%'}</button><button class="btn go" id="fzGo" ${n<3?'disabled':''}>합성하기</button></div><button class="close" id="fzX">닫기</button>`;
  $('fusePanel').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{if(fzBusy)return;fz.t=+b.dataset.f;drawFuse()});
  $('fzX').onclick=()=>{if(fzBusy)return;show('fuseOv',false);if(tab==='gear')drawGear()};
  $('fzQ').onclick=()=>{if(fzBusy)return;show('fuseOv',false);show('quizOv');$('quizTop').textContent='⚗️ 한 번에 맞히면 합성 확률이 20% 올라가요';askQuiz($('quizBox'),{onRight(first,a){fz.bonus=first?20:10;a.innerHTML=`<div class="good"><h3>정답! 🎉</h3><p>합성 성공 확률이 ${fz.bonus}% 올라갔어요.</p><button class="btn go">합성하러 가기</button></div>`;a.querySelector('button').onclick=()=>{show('quizOv',false);show('fuseOv');drawFuse()};a.scrollIntoView({block:'nearest'})}})};
  $('fzGo').onclick=async()=>{
    if(fzBusy)return;fzBusy=true;const m=fuseMats(t),r=Math.random()*100,win=r<ch;['fzGo','fzQ','fzX'].forEach(i=>$(i).disabled=true);
    // 결과를 먼저 저장하고 보여 줘요
    let got=null;if(win){m.forEach(x=>S.spare[x.i]--);got=pick1(ITEMS.filter(x=>x.t===t+1&&unlocked(x.theme)))}else S.spare[m[0].i]--;
    const isNew=got?add(got.i):false;S.fz[0]++;if(win)S.fz[1]++;save();
    SFX.brew();$('pot').classList.add('shake');$('fzMsg').textContent='보글보글… 바늘이 초록 칸에 멈추면 성공!';const nd=$('ndl');nd.style.display='block';const t0=performance.now();
    await new Promise(ok=>{const f=n=>{const k=Math.min(1,(n-t0)/1700),e=1-Math.pow(1-k,3);const x=(r+200*(1-e))%200;nd.style.left=(x>100?200-x:x)+'%';k<1?requestAnimationFrame(f):ok()};requestAnimationFrame(f)});
    nd.style.left=r+'%';await wait(350);fz.bonus=0;fzBusy=false;
    if(win){SFX.open[Math.min(4,t+1)]();confetti(40+t*30,[U.color,'#fff','#ffe08a']);if(t>=2)bigText(t===3?'전설 합성!':'💜 에픽 합성! 💜',U.color,t===3)}else SFX.wrong();
    drawFuse(win?`성공! <b style="color:#ffe08a;font-weight:normal">${got.name}</b>${isNew?' (처음 얻었어요!)':''}`:`아쉬워요! ${m[0].name} 1개가 사라졌어요. ${ch}%는 100번 중 ${100-ch}번쯤 실패한다는 뜻이에요.`,got,m);nd.style.left=r+'%';
  };
}

/* ---------- 모험 ---------- */
function drawAdv(){
  const p=power();$('advPane').innerHTML=`<div class="lead">지금 내 힘 <b style="color:#ffd36b;font-weight:normal;font-size:22px">${p}</b> · 문제를 맞히면 공격해요.<br>이기면 레어 이상이 나오는 보스 상자를 받아요.</div>`+BOSSES.map((b,i)=>{const lock=i>S.boss,win=i<S.boss,un=THEMES.find(T=>T.need===i+1);
    return `<button class="boss ${lock?'lock':win?'win':'next'}" data-b="${i}"><span class="ic">${lock?'🔒':b.icon}</span><span class="t"><b>${i+1}. ${lock?'???':b.name}</b>${b.place} · 알맞은 힘 ${b.power}<br>${lock?'앞의 보스를 먼저 이겨요':`약점 ${THEMES[b.weak].icon} ${THEMES[b.weak].el}`}${un&&!win?` · 이기면 ${un.icon} ${un.name} 열림`:''}</span>${lock?'':`<span class="go">${win?'다시 도전':'도전!'}</span>`}</button>`}).join('');
  $('advPane').querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>{const i=+x.dataset.b;if(i>S.boss){toast('앞의 보스를 먼저 이겨요');return}startBattle(i)});
  const nx=$('advPane').querySelector('.next');if(nx&&S.boss>2)nx.scrollIntoView({block:'center'});
}
let BT=null;
function startBattle(i){
  const b=BOSSES[i],e=eqItems();BT={i,b,hp:b.power*7,max:b.power*7,heart:3+(e.guard&&e.guard.t>=2?1:0),combo:0,el:e.weapon?e.weapon.theme:0};BT.hMax=BT.heart;
  goTab('battle');hush(true);busy=true;Stage.setEl($('stBattle'));Stage.toBattle(b,e);
  const w=e.weapon&&e.weapon.theme===b.weak;$('bName').textContent=`${b.icon} ${b.name}`;$('bWeak').textContent=w?`약점 공격! ${THEMES[b.weak].icon} ${THEMES[b.weak].el} 무기라서 1.5배`:`약점은 ${THEMES[b.weak].icon} ${THEMES[b.weak].el} · ${THEMES[b.weak].name}의 무기를 쓰면 1.5배`;hud();
  tone(196,.4,'sawtooth',.07);tone(147,.6,'sawtooth',.07,.25);setTimeout(()=>say(b.line),700);turn();
}
function hud(){$('bHp').textContent=`${Math.max(0,BT.hp)} / ${BT.max}`;$('bBar').style.width=Math.max(0,BT.hp/BT.max*100)+'%';$('hearts').textContent='❤️'.repeat(BT.heart)+'🤍'.repeat(BT.hMax-BT.heart);$('combo').textContent=BT.combo>1?`${BT.combo}번 연속! ×${mult().toFixed(1)}`:''}
const mult=()=>Math.min(2,1+.2*Math.max(0,BT.combo-1));
let sayT;function say(t){const s=$('say');s.textContent=t;s.classList.add('on');clearTimeout(sayT);sayT=setTimeout(()=>s.classList.remove('on'),2400)}
function dmg(txt,x,cls=''){const d=document.createElement('div');d.className='dm '+cls;d.textContent=txt;d.style.left=x+'%';d.style.top='42%';$('stBattle').appendChild(d);setTimeout(()=>d.remove(),1000)}
function turn(){
  const box=$('battlePane');box.innerHTML='<div id="bq"></div><button class="mini" id="flee" style="display:block;margin:10px auto 0">도망가기</button>';$('flee').onclick=()=>endBattle();const me=BT;
  askQuiz($('bq'),{retry:'✏️ 다른 문제로 반격하기',
    onWrong(){BT.combo=0;BT.heart--;Stage.bossHit(()=>{SFX.hurt();dmg('앗!',28,'bad');hud()});if(BT.heart<=0)return lose},
    async onRight(first){$('flee').style.display='none';if(first)BT.combo++;else BT.combo=0;const weak=BT.el===BT.b.weak&&eqItems().weapon,crit=BT.combo>=3;let d=power()*(weak?1.5:1)*mult()*(first?1:.6)*(.92+Math.random()*.16);d=Math.max(1,Math.round(d));
      await wait(420);if(BT!==me)return;await Stage.heroHit(BT.el,crit,()=>{BT.hp-=d;SFX.hit(crit);dmg(d+(crit?'!!':''),68,crit?'crit':'');hud()});if(BT!==me)return;if(BT.hp<=0)win();else turn()}});
}
function lose(){const b=BT.b;$('battlePane').innerHTML=`<div style="text-align:center"><div class="name" style="--t:#ffd36b">아깝다!</div><p class="desc">${b.name}의 체력이 ${Math.max(0,BT.hp)} 남았어요.<br>${power()<b.power?'장비를 강화하거나 약점 무기를 뽑아서 다시 와요.':'틀린 문제는 내일 복습으로 나와요. 한 번 더 해 봐요!'}</p><div class="two"><button class="btn" id="lGear">장비 고르기</button><button class="btn go" id="lAgain">다시 도전</button></div></div>`;const i=BT.i;$('lGear').onclick=()=>{endBattle();goTab('gear')};$('lAgain').onclick=()=>{busy=false;startBattle(i)}}
function endBattle(){clearInterval(studyT);BT=null;busy=false;hush(false);goTab('adv')}
async function win(){
  const {i,b}=BT,firstWin=i===S.boss;$('battlePane').innerHTML='<div class="ask">해냈다!</div>';
  const un=firstWin?THEMES.findIndex(T=>T.need===i+1):-1;if(firstWin)S.boss++;S.wins++;
  // 보스 상자: 레어 80%, 에픽 17%, 전설 3%
  const t=pickW([2,3,4],[80,17,3]),cand=ITEMS.filter(x=>x.t===t&&unlocked(x.theme)),it=pick1(cand),isNew=add(it.i);S.hist.unshift(it.i);S.hist=S.hist.slice(0,16);save();
  SFX.win();confetti(110,RAINBOW);await Stage.bossDie();
  $('battlePane').innerHTML=`<div style="text-align:center"><div class="name" style="--t:#ffd36b">${b.name}에게 이겼어요!</div><p class="desc">${un>=0?`${THEMES[un].icon} <b style="color:#ffe08a;font-weight:normal">${THEMES[un].name}</b>가 열렸어요!<br>`:''}${firstWin&&S.boss===BOSSES.length?'모든 보스를 이겼어요. 시우는 진짜 보물 대장!<br>':''}보스 상자 확률: 레어 80%, 에픽 17%, 전설 3%</p><button class="btn go" id="wGo">🎁 보스 상자 열기</button></div>`;
  $('wGo').onclick=()=>{BT=null;busy=false;goTab('draw');Stage.toChest(it.theme);busy=true;hush(true);$('scDraw').classList.add('busy');setTimeout(()=>openShow(it,isNew,`보스 상자 · ${TIERS[t].name} ${[0,0,80,17,3][t]}%`),650)};
}

/* ---------- 확률표와 도감 ---------- */
function drawProb(){
  const th=S.chest,Pl=poolOf(th),W=weights(th);$('probTitle').textContent=`${THEMES[th].icon} ${THEMES[th].name} 확률표`;
  $('probTable').innerHTML=TIERS.map((T,t)=>{const k=Pl.map((x,i)=>[x,W[i]]).filter(a=>a[0].t===t);return `<tr class="th" style="--t:${T.color}"><td colspan="2"><i></i>${T.name}</td><td class="p">합계 ${pct(k.reduce((a,x)=>a+x[1],0))}</td></tr>`+k.map(([x,w])=>`<tr><td class="i">${pic(x)}</td><td>${x.name}</td><td class="p">${pct(w)}</td></tr>`).join('')}).join('');
  $('probNote').innerHTML=(S.luck?`🍀 지금은 행운 상자라서 전설 ${legendPct()}%, 레어와 에픽은 2배로 바뀐 확률이에요.<br>`:'')+`모두 더하면 100%예요. 1%는 100번에 1번쯤 나온다는 뜻이에요.<br>문제를 한 번에 맞히면 다음 상자의 전설 확률이 2%, 연속으로 맞힐수록 3%, 4%… 최대 10%까지 올라가요.`;
}
function drawDex(){
  $('dexCount').textContent=`${ITEMS.filter(x=>S.owned[x.i]).length}/60`;
  $('dex').innerHTML=THEMES.map((Th,k)=>{const Pl=poolOf(k);return `<div class="ptitle"><span>${Th.icon} ${Th.name}${unlocked(k)?'':` · 보스 ${Th.need}마리를 이기면 열려요`}</span><span>${Pl.filter(x=>S.owned[x.i]).length}/${Pl.length}</span></div><div class="grid">${Pl.map(x=>{const n=S.owned[x.i]||0,T=TIERS[x.t];return `<button class="cell${n?'':' no'}" data-d="${x.i}" style="--t:${T.color}">${n?`<span class="cnt">×${n}</span>`:''}${pic(x)}<div class="nm">${n?x.name:'???'}</div><div class="pp">${T.name} ${pct(x.w)}</div></button>`}).join('')}</div>`}).join('');
  $('dex').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const it=ITEMS[b.dataset.d];if(!S.owned[it.i]){toast(`${THEMES[it.theme].name}에서 나와요`);return}show('dexOv',false);slot=it.slot;goTab('gear');sel=it;Stage.toItem(it,S.star[it.i]||0);drawGear()});
}

/* ---------- 연결 ---------- */
$('pull').onclick=pull;
$('stDraw').onclick=()=>{if($('scDraw').classList.contains('busy'))Stage.skip();else if(!busy)pull()};
$('scDraw').addEventListener('pointerdown',()=>{if($('scDraw').classList.contains('busy'))Stage.skip()});
$('btnProb').onclick=()=>{drawProb();show('probOv')};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{ac();goTab(b.dataset.tab)});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>show(b.dataset.close,false));
$('snd').onclick=()=>{S.muted=!S.muted;save();render();if(!S.muted)tone(660,.1)};
$('reset').onclick=e=>{e.preventDefault();if(confirm('모은 장비와 기록이 모두 지워져요. 처음부터 다시 할까요?')){const m=S.muted;S=fresh();S.muted=m;save();show('dexOv',false);goTab('draw')}};
Stage.init($('gl'));Stage.setEl($('stDraw'));if(!unlocked(S.chest))S.chest=0;save();
goTab('draw');
Stage.queueThumbs(ITEMS.slice().sort((a,b)=>(S.owned[b.i]?1:0)-(S.owned[a.i]?1:0)),it=>document.querySelectorAll(`.pic[data-i="${it.i}"]`).forEach(e=>{e.innerHTML=`<img src="${Stage.thumb(it)}" alt="">`}));
if(S.sinceQuiz>=QUIZ_EVERY)setTimeout(pullQuiz,500);
