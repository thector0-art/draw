/* 확률 실험실: 자동 뽑기, 백 명의 친구, 내 기록 */
const Lab=(()=>{
let S,box,tab=0,run=0,n=1000,guess=10,kp=1,kn=100,data=null;
const base=[55,27,12,5,1];
const nf=x=>Math.round(x).toLocaleString('ko-KR');
const $=q=>box.querySelector(q);
function open(state){S=state;box=document.getElementById('labPanel');run++;data=null;draw()}
function close(){run++}
function draw(){
  run++;box.innerHTML=`<h2>🔬 확률 실험실</h2><div class="tabs">${['자동 뽑기','백 명의 친구','내 기록'].map((x,i)=>`<button class="${i===tab?'on':''}" data-t="${i}">${x}</button>`).join('')}</div><div id="lb"></div><button class="close" id="labX">닫기</button>`;
  box.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=+b.dataset.t;data=null;draw()});$('#labX').onclick=()=>{close();document.getElementById('labOv').classList.remove('on')};
  [auto,kids,mine][tab]();
}
const rows=(act,exp,tot)=>{const mx=Math.max(1,...act,...exp);return `<div class="rows">${TIERS.map((T,i)=>`<div class="rw" style="--t:${T.color}"><span>${T.name}</span><div class="tr"><i style="width:${act[i]/mx*100}%"></i><b style="left:${exp[i]/mx*100}%"></b></div><div class="v"><em>${nf(act[i])}번</em> / ${exp[i]<10&&exp[i]%1?exp[i].toFixed(1):nf(exp[i])}번</div></div>`).join('')}</div><div class="key"><span><i></i>실제로 나온 수</span><span><b></b>확률로 계산한 수</span></div>`};
/* 1) 자동 뽑기 */
function auto(){
  const L=$('#lb');const mk=()=>{const e=n/100;L.innerHTML=`<div class="ask">전설이 나올 확률은 1%예요. ${nf(n)}번 뽑으면<br>전설은 몇 번 나올까요? 먼저 맞혀 보세요.</div>
  <div class="pick">뽑는 횟수 ${[100,1000,10000].map(x=>`<button data-n="${x}" class="${x===n?'on':''}">${nf(x)}번</button>`).join('')}</div>
  <div class="pick">내 예상 <button data-g="-1">−</button><b style="font-size:24px;font-weight:normal;min-width:64px;text-align:center;color:#fff" id="gv">${guess}번</b><button data-g="1">+</button></div>
  <button class="btn go" id="go">${nf(n)}번 자동으로 뽑기</button><div id="out"></div>`;
  L.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{n=+b.dataset.n;guess=n===100?1:n===1000?10:100;run++;mk()});
  L.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const st=n===10000?5:1;guess=Math.max(0,guess+b.dataset.g*st);$('#gv').textContent=guess+'번'});
  $('#go').onclick=go};mk();
}
function go(){
  const id=++run,act=[0,0,0,0,0],line=[],N=n,cum=[55,82,94,99,100];let done=0;$('#go').disabled=true;
  $('#out').innerHTML=`<div id="rr"></div><div class="plot"><h3>뽑을수록 전설 비율이 어떻게 변할까요?</h3><canvas></canvas><div class="tipx"></div></div><div class="found" id="fd" style="margin-top:12px">뽑는 중이에요…</div>`;
  const cv=$('.plot canvas'),steps=150,per=N/steps;
  const frame=()=>{if(id!==run||!$('.plot'))return;const goal=Math.min(N,Math.round((line.length+1)*per));for(;done<goal;done++){const r=Math.random()*100;act[cum.findIndex(c=>r<c)]++}line.push([done,act[4]/done*100]);
    $('#rr').innerHTML=rows(act,base.map(b=>b*done/100));plot(cv,line,N);
    if(done<N)requestAnimationFrame(frame);else{const a=act[4],d=Math.abs(a-guess),e=N/100;$('#go').disabled=false;$('#go').textContent='한 번 더 해 보기';S.lab=(S.lab||0)+1;save();
      $('#fd').innerHTML=`전설이 <b>${nf(a)}번</b> 나왔어요. 내 예상은 ${nf(guess)}번, ${d===0?'정확히 맞혔어요! 🎯':`${nf(d)}번 차이예요.`}<br>${N===100?'100번처럼 적게 뽑으면 0번도, 3번도 나와요. 1,000번으로도 해 볼까요?':N===1000?`꼭 ${nf(e)}번은 아니지만 비슷해졌어요. 10,000번은 어떨까요?`:'많이 뽑을수록 선이 1%에 가까워져요. 이것을 <b>큰 수의 법칙</b>이라고 해요.'}`;hover(cv,line,N)}};
  requestAnimationFrame(frame);
}
const PAD=[34,14,10,24];
function plot(cv,line,N,hi){
  const d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
  const [l,r,t,b]=PAD,mx=4,X=x=>l+(w-l-r)*x/N,Y=y=>t+(h-t-b)*(1-Math.min(mx,y)/mx);g.font="13px Jua,sans-serif";g.fillStyle='#d6cdf0';g.strokeStyle='#ffffff1c';g.lineWidth=1;
  g.textAlign='right';for(let y=0;y<=mx;y++){g.beginPath();g.moveTo(l,Y(y));g.lineTo(w-r,Y(y));g.stroke();g.fillText(y+'%',l-6,Y(y)+4)}
  g.textAlign='center';[0,.5,1].forEach(k=>g.fillText(nf(N*k)+'번',Math.min(w-24,Math.max(l+8,X(N*k))),h-6));
  g.setLineDash([6,5]);g.strokeStyle='#ffffff';g.lineWidth=1.5;g.beginPath();g.moveTo(l,Y(1));g.lineTo(w-r,Y(1));g.stroke();g.setLineDash([]);g.textAlign='right';g.fillStyle='#fff';g.fillText('- - 계산한 확률 1%',w-r-2,Y(4)+14);
  g.strokeStyle='#fbbf24';g.lineWidth=2;g.lineJoin='round';g.beginPath();line.forEach((p,i)=>i?g.lineTo(X(p[0]),Y(p[1])):g.moveTo(X(p[0]),Y(p[1])));g.stroke();
  const p=hi||line[line.length-1];g.beginPath();g.arc(X(p[0]),Y(p[1]),5,0,7);g.fillStyle='#fbbf24';g.fill();g.lineWidth=2;g.strokeStyle='#241a44';g.stroke();return[X(p[0]),Y(p[1])];
}
function hover(cv,line,N){const tip=$('.tipx');cv.onpointermove=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left-PAD[0])/(r.width-PAD[0]-PAD[1]),p=line[Math.max(0,Math.min(line.length-1,Math.round(x*line.length)-1))];const [px,py]=plot(cv,line,N,p);tip.style.display='block';tip.style.left=Math.max(60,Math.min(r.width-60,px))+'px';tip.style.top=(py+22)+'px';tip.textContent=`${nf(p[0])}번째까지 ${p[1].toFixed(2)}%`};cv.onpointerleave=()=>{tip.style.display='none';plot(cv,line,N)}}
/* 2) 백 명의 친구 */
function kids(){
  const L=$('#lb');const nm={1:'전설',5:'에픽',12:'레어'};
  L.innerHTML=`<div class="ask" id="kq"></div><div class="pick">${[1,5,12].map(p=>`<button data-p="${p}" class="${p===kp?'on':''}">${nm[p]} ${p}%</button>`).join('')}</div>
  <div class="pick"><input type="range" min="10" max="500" step="10" value="${kn}" id="kn" aria-label="한 사람이 뽑는 횟수"><span id="kv" style="min-width:110px;color:#fff"></span></div>
  <button class="btn go" id="go">친구 100명이 뽑기 시작!</button><div class="kids">${'<i></i>'.repeat(100)}</div><div class="found" id="fd">동그라미 하나가 친구 한 명이에요. 한 번이라도 나온 친구는 ★로 바뀌어요.</div>`;
  const q=()=>{$('#kv').textContent=`한 명이 ${kn}번`;$('#kq').innerHTML=`확률이 ${kp}%면 ${100/kp%1?'약 ':''}${Math.round(100/kp)}번 안에 꼭 나올까요?<br>친구 100명에게 물어봐요.`};q();
  $('#kn').oninput=e=>{kn=+e.target.value;q()};L.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{kp=+b.dataset.p;kids()});
  $('#go').onclick=()=>{const id=++run,c=[...L.querySelectorAll('.kids i')],at=c.map(()=>{for(let k=1;k<=kn;k++)if(Math.random()*100<kp)return k;return 0});c.forEach(x=>x.className='');$('#go').disabled=true;const p=kp,N=kn,t0=performance.now(),D=2600;
    const f=now=>{if(id!==run||!c[0].isConnected)return;const k=Math.max(0,Math.min(1,(now-t0)/D)),cur=Math.round(k*N);let h=0;at.forEach((a,i)=>{if(a&&a<=cur){h++;c[i].className='hit'}});$('#fd').innerHTML=`${cur}번째 뽑는 중… 나온 친구 <b>${h}명</b>`;if(k<1)requestAnimationFrame(f);else{$('#go').disabled=false;$('#go').textContent='다시 해 보기';S.lab=(S.lab||0)+1;save();const no=Math.pow(1-p/100,N)*100,ex=100-no;const fx=x=>x>0&&x<1?'1% 미만':x>99&&x<100?'99% 이상':Math.round(x)+'%';
      $('#fd').innerHTML=`${N}번씩 뽑아서 <b>${h}명</b>은 나왔고 <b>${100-h}명</b>은 한 번도 안 나왔어요.<br>계산하면 한 번이라도 나올 확률은 <b>${fx(ex)}</b>예요.<br><span style="font-size:14px;color:#d6cdf0">한 번에 안 나올 확률 ${100-p}%를 ${N}번 곱하면 ${fx(no)}가 남아요.${N*p===100?' 그래서 꼭 나온다고 말할 수 없어요.':''}</span>`}};requestAnimationFrame(f)};
}
/* 3) 내 기록 */
function mine(){const t=S.tc.reduce((a,b)=>a+b,0);$('#lb').innerHTML=t?`<div class="ask">시우가 진짜로 뽑은 ${nf(t)}번을 확률과 비교해요.</div>${rows(S.tc,S.ex)}<div class="found" style="margin-top:12px">${S.tc[4]>S.ex[4]+.5?`계산보다 전설이 많이 나왔어요. 운이 좋았네요!`:S.tc[4]<S.ex[4]-.5?`계산보다 전설이 조금 덜 나왔어요. 더 뽑으면 점점 비슷해져요.`:`계산한 수와 아주 비슷해요.`}<br><span style="font-size:14px;color:#d6cdf0">행운 상자는 그때 올라간 확률로 계산했어요.</span></div><p class="note">합성 도전 ${S.fz[0]}번 가운데 ${S.fz[1]}번 성공 · 실험 ${S.lab||0}번</p>`:'<div class="ask">아직 뽑은 기록이 없어요. 상자를 먼저 열어 보세요.</div>'}
return{open,close};
})();
