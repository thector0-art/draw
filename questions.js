/* 시우 초6 문제 모음 (몬스터 한글게임에서 가져옴) */
const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?a:b};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* ---------- 시우용 초6 문제 ---------- */
const VOCAB=[
 ['배려','도와주거나 보살펴 주려고 마음을 씀'],['갈등','생각이나 처지가 달라 서로 부딪침'],['협동','서로 마음과 힘을 하나로 합함'],
 ['존중','높이어 귀중하게 대함'],['근거','의견이나 주장의 까닭이 되는 것'],['요약','글이나 말의 중요한 내용을 간추림'],
 ['비유','어떤 것을 비슷한 다른 것에 빗대어 나타냄'],['추론','아는 것을 바탕으로 다른 것을 미루어 생각함'],['관점','어떤 것을 바라보는 입장'],
 ['절약','함부로 쓰지 않고 꼭 필요한 데만 써서 아낌'],['인내','괴로움이나 어려움을 참고 견딤'],['호기심','모르는 것을 알고 싶어 하는 마음'],
 ['성찰','자기 마음과 행동을 돌아보며 깊이 살핌'],['공감','남의 감정이나 생각을 자기도 그렇다고 느낌'],['편견','한쪽으로 치우친 공정하지 못한 생각'],
 ['실천','생각한 것을 실제로 행함'],['신중하다','매우 조심스럽다'],['막연하다','뚜렷하지 못하고 어렴풋하다'],
 ['유창하다','말이나 글이 물 흐르듯 거침이 없다'],['머뭇거리다','선뜻 하지 못하고 자꾸 망설이다'],['빈번하다','매우 자주 일어나다'],
 ['엄격하다','규칙이나 태도가 매우 엄하고 철저하다'],['자부심','자기와 관련된 것을 당당하게 여기는 마음'],['의존','다른 것에 기대어 의지함'],
 ['지혜','이치를 빨리 깨닫고 일을 바르게 처리하는 능력'],['보존','잘 보호하고 간수하여 남김'],['순환','되풀이하여 돌고 도는 것'],
 ['증발','액체가 표면에서 기체로 변함'],['분해','여러 부분이 합쳐진 것을 낱낱으로 나눔'],['기여','도움이 되도록 이바지함'],
 ['모방','다른 것을 본뜨거나 흉내 냄'],['고유','본디부터 그것만 특별히 가지고 있음'],['풍습','옛날부터 전해 오는 생활 습관'],
 ['조화','서로 잘 어울림'],['개선','잘못되거나 부족한 것을 고쳐 더 좋게 만듦']
];
const IDIOM=[
 ['일석이조','한 가지 일로 두 가지 이익을 얻음'],['동문서답','묻는 말에 엉뚱한 대답을 함'],['우왕좌왕','이리저리 오가며 갈피를 잡지 못함'],
 ['유비무환','미리 준비하면 걱정할 것이 없음'],['작심삼일','굳게 한 결심이 사흘을 가지 못함'],['다다익선','많으면 많을수록 더 좋음'],
 ['십중팔구','열 가운데 여덟이나 아홉, 거의 틀림없음'],['소탐대실','작은 것을 탐내다가 큰 것을 잃음'],['대기만성','큰 인물은 오랜 노력 끝에 늦게 이루어짐'],
 ['티끌 모아 태산','아주 작은 것도 모이면 큰 것이 됨'],['소 잃고 외양간 고친다','일이 잘못된 뒤에야 뒤늦게 손을 씀'],
 ['원숭이도 나무에서 떨어진다','아무리 잘하는 사람도 실수할 때가 있음'],['등잔 밑이 어둡다','가까이 있는 것을 오히려 잘 모름'],
 ['가는 말이 고와야 오는 말이 곱다','내가 남에게 잘해야 남도 나에게 잘함'],['백지장도 맞들면 낫다','쉬운 일도 함께 하면 더 쉬움']
];
const SPELL=[
 ['오늘이 (    )이야?','며칠','몇일',"'몇 일'이 아니라 '며칠'로 써요."],
 ['숙제를 (    ) 끝냈다.','금세','금새',"'금시에'가 줄어든 말이라 '금세'예요."],
 ['밥 먹고 (    )를 했다.','설거지','설겆이',"'설거지'가 표준어예요."],
 ['참 (    ) 일이네!','희한한','희안한',"'희한하다'로 써요."],
 ['(    ) 만난 친구','오랜만에','오랫만에',"'오래간만에'가 줄어서 '오랜만에'예요."],
 ['비가 오는데 이제 (    )?','어떡해','어떻해',"'어떻게 해'가 줄어서 '어떡해'예요."],
 ['거기 들어가면 안 (    ).','돼','되',"'되어'로 바꿔 말이 되면 '돼'를 써요. '안 되어' → '안 돼'"],
 ['(    )로 이렇게 일찍 왔어?','웬일','왠일',"'어찌 된 일'이라는 뜻은 '웬일'이에요."],
 ['(    ) 기분이 좋아.','왠지','웬지',"'왜인지'가 줄어서 '왠지'예요."],
 ['(    )를 베고 잠들었다.','베개','배개',"머리를 '베는' 물건이라 '베개'예요."],
 ['손을 (    ) 씻자.','깨끗이','깨끗히',"'-하다'가 붙는 말이라도 '깨끗이'로 써요."],
 ['하나하나 (    ) 확인했다.','일일이','일일히',"'일일이'가 맞아요."],
 ['(    ) 생각해 보았다.','곰곰이','곰곰히',"'곰곰이'가 맞아요."],
 ['위험을 (    ) 친구를 구했다.','무릅쓰고','무릎쓰고',"'무릅쓰다'는 무릎과 상관없어요."],
 ['감기가 다 (    ).','나았다','낳았다',"병이 좋아지면 '낫다', 아기를 낳을 땐 '낳다'예요."],
 ['퀴즈 정답을 (    ).','맞혔다','맞췄다',"정답을 고르면 '맞히다', 비교하거나 짝을 지으면 '맞추다'예요."],
 ['손가락으로 북쪽을 (    ).','가리켰다','가르쳤다',"방향을 짚으면 '가리키다', 지식을 알려 주면 '가르치다'예요."],
 ['나와 친구는 생각이 (    ).','다르다','틀리다',"같지 않으면 '다르다', 맞지 않으면 '틀리다'예요."],
 ['너무 (    ) 웃음이 났다.','어이없어서','어의없어서',"'어이없다'가 맞아요."],
 ['(    ) 그럴 필요 없어.','굳이','구지',"'굳이'로 쓰고 [구지]로 읽어요."],
 ['내일 다시 연락(    ).','할게','할께',"'-ㄹ게'는 [께]로 소리 나도 '게'로 써요."]
];
const ANT=[['증가','감소'],['찬성','반대'],['원인','결과'],['수입','수출'],['공격','수비'],['확대','축소'],['긍정','부정'],['입구','출구'],['성공','실패'],['장점','단점'],['낙관','비관'],['우연','필연']];
const SYN=[['근심','걱정'],['가끔','이따금'],['결점','단점'],['목적','목표'],['친구','벗'],['방법','수단'],['차례','순서'],['참여','참가'],['생각','사고'],['재능','소질']];
VOCAB.push(['타협','서로 양보하여 뜻을 모음'],['논리','생각이나 말이 이치에 맞게 이어지는 짜임'],['상징','눈에 보이지 않는 뜻을 구체적인 사물로 나타냄'],['정체성','자기가 누구인지에 대한 생각과 특성'],['불가피하다','피할 수 없다'],['함축','말이나 글이 많은 뜻을 속에 담고 있음']);
const IDIOM_MORE=[
 ['일취월장','날마다 달마다 실력이 자라고 나아감'],['고진감래','고생 끝에 즐거움이 옴'],['역지사지','처지를 바꾸어 생각해 봄'],
 ['동고동락','괴로움과 즐거움을 함께함'],['새옹지마','인생의 좋은 일과 나쁜 일은 미리 알 수 없음'],['어부지리','둘이 다투는 사이에 엉뚱한 사람이 이익을 얻음'],
 ['이심전심','말하지 않아도 마음과 마음이 통함'],['우공이산','꾸준히 노력하면 큰일도 이룰 수 있음'],['자업자득','자기가 한 일의 결과를 자기가 받음'],
 ['청출어람','제자가 스승보다 더 나음'],['온고지신','옛것을 익혀 새것을 앎'],['과유불급','지나친 것은 모자란 것과 같음'],
 ['금상첨화','좋은 일 위에 또 좋은 일이 더해짐'],['설상가상','어려운 일이 겹쳐서 일어남'],['사필귀정','모든 일은 결국 바른길로 돌아감'],
 ['결초보은','죽어서도 잊지 않고 은혜를 갚음'],['죽마고우','어릴 때부터 함께 놀며 자란 친구'],['오리무중','일의 형편을 전혀 알 수 없음'],
 ['막상막하','누가 낫고 못한지 가리기 어려움'],['견물생심','물건을 보면 갖고 싶은 마음이 생김'],['반신반의','반은 믿고 반은 의심함'],
 ['마이동풍','남의 말을 귀담아듣지 않고 흘려버림'],['전화위복','나쁜 일이 오히려 좋은 일로 바뀜'],['타산지석','남의 하찮은 말이나 행동도 나를 닦는 데 도움이 됨'],
 ['형설지공','어려운 처지에서도 꾸준히 공부한 보람'],['감언이설','듣기 좋게 꾸민 달콤한 말']
];
const IDIOM4=IDIOM.filter(x=>!x[0].includes(' ')).concat(IDIOM_MORE);
const PROV=IDIOM.filter(x=>x[0].includes(' '));
const EW6=[['library','도서관'],['hospital','병원'],['museum','박물관'],['vacation','방학'],['weather','날씨'],['delicious','맛있는'],['dangerous','위험한'],
 ['famous','유명한'],['healthy','건강한'],['careful','조심하는'],['different','다른'],['important','중요한'],['interesting','재미있는'],['favorite','가장 좋아하는'],
 ['borrow','빌리다'],['remember','기억하다'],['invite','초대하다'],['practice','연습하다'],['exercise','운동하다'],['travel','여행하다'],['future','미래'],
 ['problem','문제'],['subject','과목'],['environment','환경'],['history','역사'],['festival','축제'],['newspaper','신문'],['restaurant','식당'],['Wednesday','수요일'],['February','2월']];
const GRAM=[
 ['I ___ to the park yesterday.','went',['go','goes'],'yesterday(어제)는 지난 일이라 went를 써요.'],
 ['She ___ soccer every Sunday.','plays',['play','playing'],'She는 한 사람이라 plays예요.'],
 ['What ___ you do last weekend?','did',['do','does'],'last weekend(지난 주말)는 지난 일이라 did예요.'],
 ['I am ___ than my brother.','taller',['tall','tallest'],'than(~보다) 앞에는 taller처럼 -er을 붙여요.'],
 ['He is the ___ student in my class.','tallest',['taller','tall'],'the ~est는 "가장 ~한"이에요.'],
 ['I will ___ my grandma tomorrow.','visit',['visited','visits'],'will 다음에는 동사 원래 모양을 써요.'],
 ['There ___ three cats on the sofa.','are',['is','am'],'three cats(여러 마리)라서 are예요.'],
 ["___ is your birthday? It's May 5th.",'When',['Where','Who'],'날짜를 물을 때는 When이에요.'],
 ["___ are you from? I'm from Korea.",'Where',['When','What'],'어디서 왔는지 물을 때는 Where예요.'],
 ['Can you ___ the piano?','play',['plays','played'],'Can 다음에는 동사 원래 모양을 써요.'],
 ["I'm ___ a book now.",'reading',['read','reads'],'지금 하고 있는 일은 be + -ing로 써요.'],
 ["How ___ is this cap? It's 10 dollars.",'much',['many','old'],'값을 물을 때는 How much예요.'],
 ["You ___ wear a helmet. It's dangerous.",'should',['are','did'],'should는 "~해야 한다"는 충고예요.'],
 ['My sister ___ to music yesterday.','listened',['listens','listen'],'지난 일은 동사에 -ed를 붙여요.']
];
const SCI=[
 ['지구가 스스로 하루에 한 바퀴씩 도는 것은?','자전',['공전','회전'],'지구의 자전 때문에 낮과 밤이 생겨요.'],
 ['지구가 태양 둘레를 1년에 한 바퀴씩 도는 것은?','공전',['자전','월식'],'공전 때문에 계절마다 보이는 별자리가 달라져요.'],
 ['낮과 밤이 생기는 까닭은?','지구의 자전',['지구의 공전','달의 공전'],'지구가 돌면서 태양 빛을 받는 쪽이 낮이 돼요.'],
 ['음력 15일쯤 볼 수 있는 둥근 달은?','보름달',['초승달','하현달'],'달의 모양은 약 30일마다 되풀이돼요.'],
 ['물질이 탈 때 꼭 필요한 기체는?','산소',['이산화 탄소','질소'],'연소에는 탈 물질, 산소, 발화점 이상의 온도가 필요해요.'],
 ['석회수를 뿌옇게 만드는 기체는?','이산화 탄소',['산소','수소'],'이산화 탄소는 석회수를 뿌옇게 흐리게 해요.'],
 ['불을 끄는 방법이 아닌 것은?','산소를 더 넣어 준다',['탈 물질을 없앤다','온도를 발화점 아래로 낮춘다'],'불을 끄려면 연소의 조건 가운데 하나를 없애야 해요.'],
 ['식물이 빛을 이용해 양분을 만드는 과정은?','광합성',['증산 작용','호흡'],'광합성은 주로 잎에서 일어나요.'],
 ['뿌리로 흡수한 물이 잎에서 수증기로 빠져나가는 것은?','증산 작용',['광합성','응결'],'증산 작용은 주로 잎의 기공에서 일어나요.'],
 ['식물에서 물이 이동하는 통로가 있는 곳은?','줄기',['꽃','열매'],'뿌리에서 흡수한 물은 줄기를 거쳐 잎으로 가요.'],
 ['꽃가루받이를 돕는 것이 아닌 것은?','돌',['곤충','바람'],'꽃가루는 곤충, 새, 바람, 물의 도움으로 옮겨져요.'],
 ['볼록 렌즈로 햇빛을 모으면 어떻게 될까요?','한 점에 모여 뜨거워진다',['빛이 퍼져 어두워진다','빛이 모두 사라진다'],'볼록 렌즈는 빛을 꺾어 한곳으로 모아요.'],
 ['햇빛이 프리즘을 지나면 어떻게 보일까요?','여러 가지 색으로 나뉜다',['검은색이 된다','하얀색 그대로다'],'햇빛에는 여러 가지 색의 빛이 섞여 있어요.'],
 ['빛이 물에서 공기로 나올 때 꺾이는 현상은?','굴절',['반사','흡수'],'그래서 물속에 있는 다리가 짧아 보여요.'],
 ['전구 두 개를 한 줄로 이어 연결하는 방법은?','직렬연결',['병렬연결','교차연결'],'직렬연결은 전구 하나를 빼면 다른 전구도 꺼져요.'],
 ['전류가 흐르는 전선 가까이 나침반을 두면?','바늘이 움직인다',['바늘이 녹는다','아무 변화가 없다'],'전류가 흐르면 전선 둘레에 자기장이 생겨요.'],
 ['전기 에너지를 주로 빛에너지로 바꾸는 것은?','전등',['선풍기','건전지'],'선풍기는 전기 에너지를 운동 에너지로 바꿔요.'],
 ['음식물을 소화하는 기관이 아닌 것은?','심장',['위','작은창자'],'심장은 혈액을 온몸으로 보내는 순환 기관이에요.'],
 ['숨을 쉴 때 산소를 받아들이고 이산화 탄소를 내보내는 기관은?','폐',['위','콩팥'],'폐는 호흡 기관이에요.'],
 ['혈액 속 노폐물을 걸러 오줌을 만드는 기관은?','콩팥',['간','폐'],'콩팥은 배설 기관이에요.'],
 ['뼈와 함께 몸을 움직이게 하는 것은?','근육',['혈액','폐'],'근육이 줄어들고 늘어나면서 뼈가 움직여요.'],
 ['여름이 겨울보다 더운 까닭은?','태양의 남중 고도가 높아서',['지구가 태양과 가까워서','낮이 짧아서'],'남중 고도가 높으면 같은 넓이가 받는 태양 에너지가 많아요.'],
 ['계절이 바뀌는 까닭은?','지구의 자전축이 기울어진 채 공전해서',['지구가 자전해서','달이 지구를 돌아서'],'자전축이 기울어져 있어 태양의 남중 고도가 달라져요.'],
 ['하루 동안 태양이 움직이는 것처럼 보이는 방향은?','동쪽에서 서쪽',['서쪽에서 동쪽','북쪽에서 남쪽'],'지구가 서쪽에서 동쪽으로 자전하기 때문이에요.'],
 ['산성 용액에 푸른색 리트머스 종이를 넣으면?','붉은색으로 변한다',['노란색으로 변한다','변하지 않는다'],'산성은 푸른 리트머스를 붉게, 염기성은 붉은 리트머스를 푸르게 바꿔요.']
];

/* ---------- 숫자 도우미 ---------- */
const gcd=(a,b)=>b?gcd(b,a%b):a;
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick1=a=>a[Math.floor(Math.random()*a.length)];
const fmt=x=>String(Math.round(x*1000)/1000);
const fr=(n,d)=>{const g=gcd(n,d);n/=g;d/=g;return d===1?String(n):n+'/'+d};
const frv=s=>{const [n,d]=s.split('/').map(Number);return n/(d||1)};
function numOpts(ans,cands,unit){
  const r=v=>Math.round(v*1000)/1000;const s=[r(ans)];
  for(const c of shuffle(cands.map(r))){if(s.length>=3)break;if(c>0&&!s.includes(c))s.push(c)}
  const st=Math.max(1,Math.round(ans/10));let k=1;
  while(s.length<3){const c=r(ans+(k%2?1:-1)*Math.ceil(k/2)*st);if(c>0&&!s.includes(c))s.push(c);k++}
  return s.map(v=>fmt(v)+(unit||''));
}
function frOpts(list){
  const out=[];for(const f of list){if(out.length<3&&!out.some(o=>Math.abs(frv(o)-frv(f))<1e-9))out.push(f)}
  let k=1;while(out.length<3){const f=fr(Math.round(frv(list[0])*12)+k,12);if(!out.some(o=>Math.abs(frv(o)-frv(f))<1e-9))out.push(f);k++}
  return out;
}
const MATH={
 pct(){const B=pick1([200,300,400,500,600,800,1200]),P=pick1([10,20,25,30,40,50,75]),a=B*P/100;return{q:`${B}의 ${P}%는 얼마일까요?`,o:numOpts(a,[a*10,B-a,a+B/10]),ex:`${B} × ${P}/100 = ${a}`}},
 ratio(){const d=pick1([4,5,10,20,25]),n=ri(1,d-1),p=n*100/d;return{q:`비율 ${n}/${d}을(를) 백분율로 나타내면?`,o:numOpts(p,[p+10,p-5,n*10,p*2],'%'),ex:`${n}/${d} × 100 = ${p}%`}},
 propor(){let a=ri(2,9),b=ri(2,9);while(a===b)b=ri(2,9);const k=ri(2,6),c=a*k,x=b*k;return{q:`□에 알맞은 수는?\n${a} : ${b} = ${c} : □`,o:numOpts(x,[x+b,x-b,c+b-a,a*b]),ex:`${a} × ${k} = ${c} 이니까 ${b} × ${k} = ${x}`}},
 circle(){const r=pick1([2,3,4,5,6,10]),a=314*r*r/100;return{q:`반지름이 ${r}cm인 원의 넓이는?\n(원주율 3.14)`,o:numOpts(a,[3*r*r,314*2*r/100,314*r/100],'cm²'),ex:`${r} × ${r} × 3.14 = ${fmt(a)}cm²`}},
 circum(){const d=pick1([4,5,6,8,10,20]),a=314*d/100;return{q:`지름이 ${d}cm인 원의 원주는?\n(원주율 3.14)`,o:numOpts(a,[a*2,a/2,3*d],'cm'),ex:`${d} × 3.14 = ${fmt(a)}cm`}},
 vol(){const x=ri(2,9),y=ri(2,9),z=ri(2,9),a=x*y*z;return{q:`가로 ${x}cm, 세로 ${y}cm, 높이 ${z}cm인\n직육면체의 부피는?`,o:numOpts(a,[2*(x*y+y*z+z*x),x*y+z,a+x*y],'cm³'),ex:`${x} × ${y} × ${z} = ${a}cm³`}},
 cube(){const s=ri(2,7),a=6*s*s;return{q:`한 모서리가 ${s}cm인\n정육면체의 겉넓이는?`,o:numOpts(a,[s*s*s,4*s*s,s*s],'cm²'),ex:`${s} × ${s} × 6 = ${a}cm²`}},
 fdiv(){const d=ri(2,9),n=ri(1,d-1),k=ri(2,5),a=fr(n,d*k);return{q:`${n}/${d} ÷ ${k} = ?`,o:frOpts([a,fr(n*k,d),fr(n,d+k),fr(n+k,d*k)]),ex:`${n}/${d} × 1/${k} = ${a}`}},
 ffdiv(){const b=ri(2,9),d=ri(2,9),x=ri(1,b-1),c=ri(1,d-1),a=fr(x*d,b*c);return{q:`${x}/${b} ÷ ${c}/${d} = ?`,o:frOpts([a,fr(x*c,b*d),fr(b*c,x*d),fr(x*d+1,b*c)]),ex:`${x}/${b} × ${d}/${c} = ${a}`}},
 dmul(){const X=ri(2,49),Y=pick1([2,3,4,5,15,25]),a=X*Y/100;return{q:`${fmt(X/10)} × ${fmt(Y/10)} = ?`,o:numOpts(a,[a*10,a/10]),ex:`${X} × ${Y} = ${X*Y} → 소수점 두 자리: ${fmt(a)}`}},
 ddiv(){const k=ri(2,9),Y=ri(2,25),D=k*Y;return{q:`${fmt(D/10)} ÷ ${fmt(Y/10)} = ?`,o:numOpts(k,[k*10,k/10,k+1]),ex:`${fmt(D/10)} ÷ ${fmt(Y/10)} = ${D} ÷ ${Y} = ${k}`}},
 dist(){let a=ri(1,6),b=ri(a+1,9);while(gcd(a,b)>1){a=ri(1,6);b=ri(a+1,9)}const k=ri(2,8),T=(a+b)*k;return{q:`구슬 ${T}개를 ${a} : ${b}${b===3||b===6?'으로':'로'} 나누면\n적은 쪽은 몇 개일까요?`,o:numOpts(a*k,[b*k,T/2,a*k+a]),ex:`${T} × ${a}/${a+b} = ${a*k}개`}},
 avg(){const m=pick1([70,75,80,85,90]),d=pick1([5,10]),e=pick1([5,10]);const L=shuffle([m+d,m-d,m+e,m-e]);return{q:`시험 점수 ${L.join(', ')}점의\n평균은 몇 점일까요?`,o:numOpts(m,[m+5,m-5,m+10],'점'),ex:`(${L.join(' + ')}) ÷ 4 = ${m}점`}}
};
const MATH_T=Object.keys(MATH);
const VLABEL={mean:'낱말 뜻',word:'알맞은 낱말',idiom:'사자성어 뜻',idiomR:'뜻에 맞는 사자성어',idiomB:'사자성어 빈칸',prov:'속담',spell:'맞춤법',ant:'반대말',syn:'비슷한 말',
 pct:'백분율 계산',ratio:'비율',propor:'비례식',circle:'원의 넓이',circum:'원주',vol:'부피',cube:'겉넓이',fdiv:'분수 나눗셈',ffdiv:'분수÷분수',dmul:'소수 곱셈',ddiv:'소수 나눗셈',dist:'비례배분',avg:'평균',
 e6m:'영어 낱말 뜻',e6w:'우리말을 영어로',e6g:'영어 문장',sci:'과학'};
const SIWOO={
 idiom:[...IDIOM4.map(([w,m])=>({id:'i:'+w,t:'idiom',w,m,base:'i'+w})),...IDIOM4.map(([w,m])=>({id:'r:'+w,t:'idiomR',w,m,base:'i'+w})),...IDIOM4.map(([w,m])=>({id:'b:'+w,t:'idiomB',w,m,base:'i'+w})),...PROV.map(([w,m])=>({id:'p:'+w,t:'prov',w,m,base:'p'+w}))],
 word:[...VOCAB.map(([w,m])=>({id:'m:'+w,t:'mean',w,m,base:w})),...VOCAB.map(([w,m])=>({id:'w:'+w,t:'word',w,m,base:w})),...SPELL.map(([q,a,o,ex])=>({id:'s:'+a,t:'spell',q,a,o,ex,base:a})),...ANT.map(([w,m])=>({id:'a:'+w,t:'ant',w,m,base:w})),...SYN.map(([w,m])=>({id:'y:'+w,t:'syn',w,m,base:w}))],
 math:MATH_T.map(t=>({id:'g:'+t,t,gen:true,base:'g:'+t})),
 eng6:[...EW6.map(([w,m])=>({id:'em:'+w,t:'e6m',w,m,base:'e'+w})),...EW6.map(([w,m])=>({id:'ew:'+w,t:'e6w',w,m,base:'e'+w})),...GRAM.map(([q,a,o,ex])=>({id:'eg:'+q,t:'e6g',q,a,o,ex,base:'g'+q}))],
 sci:SCI.map(([q,a,o,ex])=>({id:'c:'+q,t:'sci',q,a,o,ex,base:'c'+q}))
};
const sample=(arr,n)=>shuffle(arr.slice()).slice(0,n);
const sayText=q=>q.replace(/\(\s*\)/g,'빈칸').replace(/□/g,'빈칸').replace(/\n/g,' ');
function cardQ(it){
  let q,ans,opts,ex,head,say;const t=it.t;
  if(t==='mean'||t==='idiom'||t==='prov'){const bank=t==='mean'?VOCAB:t==='idiom'?IDIOM4:PROV;q=`'${it.w}'의 뜻은?`;ans=it.m;opts=[ans,...sample(bank.filter(x=>x[0]!==it.w).map(x=>x[1]),2)];head=it.w;ex=it.m}
  else if(t==='word'||t==='idiomR'){const bank=t==='word'?VOCAB:IDIOM4;q=`"${it.m}"\n이런 뜻을 가진 ${t==='word'?'낱말은':'사자성어는'}?`;ans=it.w;opts=[ans,...sample(bank.filter(x=>x[0]!==it.w).map(x=>x[0]),2)];head=it.w;ex=it.m}
  else if(t==='idiomB'){const k=Math.floor(Math.random()*4),ch=it.w[k];q=`빈칸에 알맞은 글자는?\n${it.w.slice(0,k)}□${it.w.slice(k+1)}\n(${it.m})`;ans=ch;opts=[ch,...sample([...new Set(IDIOM4.map(x=>x[0][k]))].filter(c=>c!==ch),2)];head=it.w;ex=it.m}
  else if(t==='spell'||t==='e6g'||t==='sci'){q=t==='spell'?`바르게 쓴 것은?\n${it.q}`:it.q;ans=it.a;opts=[it.a,...[].concat(it.o)];head=it.a;ex=it.ex;if(t==='e6g'){head=it.q.replace('___',it.a);say=[[it.q.replace('___','blank'),'en']]}}
  else if(t==='e6m'){q=`'${it.w}'의 뜻은?`;ans=it.m;opts=[ans,...sample(EW6.filter(x=>x[0]!==it.w).map(x=>x[1]),2)];head=it.w;ex=`${it.w} = ${it.m}`;say=[[it.w,'en'],['의 뜻은?','ko']]}
  else if(t==='e6w'){q=`'${it.m}'${josa(it.m,'을','를')} 영어로 하면?`;ans=it.w;opts=[ans,...sample(EW6.filter(x=>x[0]!==it.w).map(x=>x[0]),2)];head=it.w;ex=`${it.m} = ${it.w}`}
  else{const bank=t==='ant'?ANT:SYN;q=t==='ant'?`'${it.w}'의 반대말은?`:`'${it.w}'${josa(it.w,'과','와')} 뜻이 비슷한 말은?`;ans=it.m;
    const pool=ANT.concat(SYN).flat().filter(x=>x!==it.w&&x!==it.m&&!bank.some(p=>p.includes(it.w)&&p.includes(x))&&!SYN.some(p=>p.includes(it.m)&&p.includes(x))&&!SYN.some(p=>p.includes(it.w)&&p.includes(x)));
    opts=[ans,...sample(pool,2)];head=it.w;ex=t==='ant'?`${it.w} ↔ ${it.m}`:`${it.w} ≈ ${it.m}`}
  return{k:'g',mode:'card',item:it,q,ans,opts:shuffle(opts),ex,head,key:'V:'+t,label:VLABEL[t],say:say||[[sayText(q),'ko']]};
}
function genQ(it){
  const g=MATH[it.t]();
  return{k:'g',mode:'card',item:it,q:g.q,ans:g.o[0],opts:shuffle(g.o.slice()),ex:g.ex,head:g.o[0],key:'V:'+it.t,label:'수학 · '+VLABEL[it.t],say:[[sayText(g.q),'ko']]};
}

