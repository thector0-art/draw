/* 3D 무대: 상자 열기, 장비 보여 주기, 캐릭터, 보스전 */
const Stage=(()=>{
const T=THREE,PI=Math.PI,lerp=(a,b,k)=>a+(b-a)*k,wait=ms=>new Promise(r=>setTimeout(r,ms));
let R=null,scene,cam,sun,hemi,sky,floor,world,actor,el=null,clock=0,last=0,mode='chest',W=1,H=1,dpr=1,ts=1,ok=false;
let chest=null,shown=null,hero=null,boss=null,parts=[],tweens=[],theme=0,busyFx=0,shake=0,slow=.016,frames=0,eqNow={},heroSpin=0;
const V={chest:{p:[0,2.7,7.6],l:[0,1.05,0],h:4.1,w:3.5},reveal:{p:[0,2.8,8.2],l:[0,1.5,0],h:4.5,w:3.4},item:{p:[0,1.6,7],l:[0,1.25,0],h:2.9,w:2.7},hero:{p:[0,1.8,7.8],l:[0,1.32,0],h:3.25,w:2.9},battle:{p:[0,2.3,8.5],l:[0,1.25,0],h:3.7,w:6.1}};
const view={p:new T.Vector3(...V.chest.p),l:new T.Vector3(...V.chest.l),h:4.1,w:3.5};
/* ---------- 배경 ---------- */
const ENV=[
 {top:'#2a1c48',bot:'#8a5a3a',floor:'#6b5a56',sun:'#ffe2b8',hemi:['#c8b8ff','#5a4030'],pt:'#ffd98a',kind:'dust'},
 {top:'#1c0a14',bot:'#a8341a',floor:'#3a2426',sun:'#ffc89a',hemi:['#ff9a7a','#5a1a10'],pt:'#ff8a3a',kind:'up'},
 {top:'#16305e',bot:'#9ed4f0',floor:'#dcefff',sun:'#e8f4ff',hemi:['#d8f0ff','#6a90c0'],pt:'#ffffff',kind:'down'},
 {top:'#04304e',bot:'#1fa0a8',floor:'#d8c08a',sun:'#c8fff4',hemi:['#8af0ff','#205a6a'],pt:'#c8fff8',kind:'up'},
 {top:'#07061c',bot:'#4a2a8a',floor:'#5a4a8a',sun:'#e8dcff',hemi:['#b8a8ff','#2a1a50'],pt:'#ffffff',kind:'dust'}
];
let pts=null,ptData=[];
function buildWorld(i){
  if(world){scene.remove(world)}world=Models.G();scene.add(world);const e=ENV[i],{M,std,glow,gem,cone,ico,sph,cyl,oct,ext,starShape,rnd,halo}=Models;
  sky.material.uniforms.a.value.set(e.top);sky.material.uniforms.b.value.set(e.bot);sky.material.uniforms.s.value=i===4?1:i===0?.35:0;
  scene.fog.color.set(new T.Color(e.bot).lerp(new T.Color(e.top),.35));floor.material.color.set(e.floor);floor.material.roughness=i===2?.35:.9;
  sun.color.set(e.sun);hemi.color.set(e.hemi[0]);hemi.groundColor.set(e.hemi[1]);
  const ring=(n,r0,r1,f)=>{for(let k=0;k<n;k++){const a=PI*(1.02+.96*(k+.5)/n)+(rnd()-.5)*.12,r=r0+rnd()*(r1-r0);const o=f(k);o.position.x=Math.cos(a)*r;o.position.z=Math.sin(a)*r*.75;o.rotation.y=rnd()*6;world.add(o)}};
  const grp=(...a)=>{const g=Models.G();g.add(...a);return g};
  if(i===0){const st=std('#7a6a78',{roughness:.95}),st2=std('#665868',{roughness:.95});
    for(const x of[-3.6,-1.9,1.9,3.6]){const z=-3.4+Math.abs(x)*.18;world.add(M(cyl(.36,.4,5,14),st,x,2.5,z),M(Models.box(1.05,.3,1.05,.06),st2,x,.15,z),M(Models.box(1.05,.3,1.05,.06),st2,x,4.6,z));}
    for(const x of[-2.75,2.75]){const h=halo('#ffb04a',2.6,.8);h.position.set(x,2.55,-3);h.userData.tick=t=>h.scale.setScalar(2.5+Math.sin(t*11+x)*.22+Math.sin(t*7)*.15);const f=Models.anim(M(cone(.13,.42,10),glow('#ff9a3a',2.6),x,2.55,-3),(t,m)=>m.scale.y=1+Math.sin(t*12+x)*.2);world.add(f,h,M(cone(.17,.5,10),std('#6b3f1f'),x,2.15,-3,PI))}
    ring(12,3,4.4,k=>{const p=Models.G();for(let j=0;j<7;j++)p.add(M(cyl(.12,.12,.035,14),Models.metal('#ffcf4a',.25),(rnd()-.5)*.7,.02+j*.028,(rnd()-.5)*.5,rnd()*.4,0,rnd()*.4));return p})}
  if(i===1){ring(11,3.2,5,k=>M(cone(.4+rnd()*.5,1.2+rnd()*2.4,6),std('#3a2628',{flatShading:true,roughness:.95}),0,.7,0));ring(9,2.6,4.4,()=>{const m=M(sph(.5),glow('#ff5a1a',1.6),0,.0,0);m.scale.set(1.2,.06,.8);return m});for(const x of[-2.6,2.5]){const h=halo('#ff5a1a',4,.5);h.position.set(x,.6,-3);world.add(h)}}
  if(i===2){ring(9,3.4,5.2,k=>{const g=Models.G();for(let j=0;j<3;j++){g.add(M(cone(.75-j*.18,.95,9),std('#4f93a0',{roughness:.9}),0,.75+j*.55,0),M(cone(.7-j*.18,.35,9),std('#ffffff',{roughness:.9}),0,1.1+j*.55,0))}g.add(M(cyl(.12,.14,.5,8),std('#7a5a44'),0,.2,0));return g});ring(8,2.5,3.4,()=>M(cone(.12+rnd()*.12,.5+rnd()*.7,6),gem('#a8e8ff',.85),0,.3,0,0,0,(rnd()-.5)*.5))}
  if(i===3){ring(10,2.8,4.6,k=>{const c=['#ff7f7a','#ffb35a','#d87ad8','#ff9fc0'][k%4];const o=Models.I.staff([c,'#fff0d8',0],{top:'coral'});o.position.y=.4;o.scale.setScalar(.8+rnd()*.9);return grp(o)});ring(14,3,5,k=>{const g=Models.G();for(let j=0;j<5;j++)g.add(M(sph(.13,10,8),std('#2f9a5a',{roughness:.8}),Math.sin(j)*.1,.2+j*.3,0));g.userData.tick=t=>g.rotation.z=Math.sin(t*1.2+k)*.13;return g});for(let k=0;k<4;k++){const b=M(cone(.55,7,16),new T.MeshBasicMaterial({color:'#bafff4',transparent:true,opacity:.07,depthWrite:false,blending:T.AdditiveBlending}),-3+k*2,3.4,-2.5,0,0,.25);b.castShadow=false;world.add(b)}}
  if(i===4){ring(9,2.8,4.6,()=>M(oct(.2+rnd()*.28),gem(['#8a7aff','#ff8fe0','#6fe0ff'][Math.floor(rnd()*3)],.9),0,.35+rnd()*.5,0));const p=Models.I.planet(['#f08a6a','#ffd8b0']);p.scale.setScalar(2.4);p.position.set(-3.1,4,-6);world.add(p);const q=M(sph(.5),std('#6fb8ff'),3.1,4.4,-6);world.add(q)}
  // 떠다니는 알갱이
  if(!pts){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(140*3),3));pts=new T.Points(g,new T.PointsMaterial({size:.09,map:Models.softDot(),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));pts.frustumCulled=false;scene.add(pts);for(let k=0;k<140;k++)ptData.push([rnd()*9-4.5,rnd()*5.5,rnd()*6-4,rnd()])}
  pts.material.color.set(e.pt);pts.material.size=i===2?.11:.075;
}
function movePts(dt){const k=ENV[theme].kind,a=pts.geometry.attributes.position;ptData.forEach((p,i)=>{if(k==='up'){p[1]+=dt*(.3+p[3]*.7);if(p[1]>5.5)p[1]=0}else if(k==='down'){p[1]-=dt*(.35+p[3]*.6);if(p[1]<0)p[1]=5.5}else p[1]+=Math.sin(clock*.6+i)*dt*.12;a.setXYZ(i,p[0]+Math.sin(clock*.7+i)*.2,p[1],p[2])});a.needsUpdate=true}
/* ---------- 준비 ---------- */
function init(canvas){
  try{R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){return false}
  R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;dpr=Math.min(2,devicePixelRatio||1);
  scene=new T.Scene();scene.fog=new T.Fog('#000',9,19);cam=new T.PerspectiveCamera(30,1,.1,60);
  const es=new T.Scene();es.background=new T.Color('#7a80a0');[[0,6,0,8,.1,8,6],[6,3,3,.1,5,5,5],[-6,2,2,.1,5,5,3],[0,2,7,5,3,.1,3]].forEach(a=>{const m=new T.Mesh(new T.BoxGeometry(a[3],a[4],a[5]),new T.MeshBasicMaterial({color:new T.Color(a[6],a[6],a[6])}));m.position.set(a[0],a[1],a[2]);es.add(m)});
  const pm=new T.PMREMGenerator(R);scene.environment=pm.fromScene(es,.03).texture;scene.environmentIntensity=.55;pm.dispose();
  sun=new T.DirectionalLight('#fff',2.3);sun.position.set(2.5,5.5,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-3,near:.5,far:16});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
  hemi=new T.HemisphereLight('#fff','#444',.75);scene.add(sun,hemi);
  sky=new T.Mesh(new T.SphereGeometry(30,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},s:{value:0},t:{value:0},dark:{value:0}},
   vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 v;uniform vec3 a,b;uniform float s,t,dark;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}
   void main(){float y=smoothstep(-.12,.5,v.y);vec3 c=mix(b,a,y);vec3 q=v*48.,f=floor(q);float r=h(f);float d=length(fract(q)-.5);float st=step(.965,r)*smoothstep(.32,.0,d)*(.6+.4*sin(t*2.+r*400.));c+=st*max(s,dark)*vec3(1.,.95,.85);c=mix(c,c*.22,dark*.8);gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   }`}));scene.add(sky);
  floor=new T.Mesh(new T.CircleGeometry(16,64),new T.MeshStandardMaterial({color:'#666',roughness:.9}));floor.rotation.x=-PI/2;floor.receiveShadow=true;scene.add(floor);
  actor=Models.G();scene.add(actor);ok=true;
  addEventListener('resize',()=>{frames=0;resize()});resize();buildWorld(0);requestAnimationFrame(loop);return true;
}
function resize(){box=null;W=innerWidth;H=innerHeight;R.setPixelRatio(dpr);R.setSize(W,H,false)}
function setEl(e){el=e}
function place(dt){
  const v=V[mode==='chest'&&shown?'reveal':mode],k=1-Math.exp(-dt*5);view.p.lerp(new T.Vector3(...v.p),k);view.l.lerp(new T.Vector3(...v.l),k);view.h=lerp(view.h,v.h,k);view.w=lerp(view.w,v.w,k);
  let r=el&&el.getBoundingClientRect();if(!r||r.height<20)r={left:0,top:0,width:W,height:H};
  if(!box)box={left:r.left,top:r.top,width:r.width,height:r.height};else for(const q in box)box[q]=lerp(box[q],r[q],Math.min(1,k*1.8));r=box;
  const dist=view.p.distanceTo(view.l),need=Math.max(view.h/r.height,view.w/r.width)*H;
  cam.fov=2*Math.atan(need/2/dist)*180/PI;cam.aspect=W/H;cam.position.copy(view.p);
  if(shake>0){shake=Math.max(0,shake-dt*1.6);const s=shake*shake*.35;cam.position.x+=Math.sin(clock*61)*s;cam.position.y+=Math.sin(clock*53)*s}
  if(camFx)camFx(cam);cam.lookAt(view.l);cam.setViewOffset(W,H,W/2-(r.left+r.width/2),H/2-(r.top+r.height/2),W,H);cam.updateProjectionMatrix();
}
let camFx=null,box=null;
/* ---------- 움직임 ---------- */
const E={o:x=>1-Math.pow(1-x,3),i:x=>x*x*x,io:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,back:x=>1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2),l:x=>x};
const tw=(d,f,e='o')=>new Promise(r=>tweens.push({t:0,d,f,e:E[e],r}));
const pause=d=>tw(d,()=>{});
function part(o){parts.push(Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,life:1,age:0,size:.2,spin:0,drag:.6},o));const p=parts[parts.length-1];p.s=Models.halo(p.c||'#fff',p.size,1,p.star?Models.starTex():null);scene.add(p.s);if(parts.length>420){const q=parts.shift();scene.remove(q.s);q.s.material.dispose()}}
function burst(n,x,y,z,cols,sp,o={}){for(let i=0;i<n;i++){const a=Math.random()*6.28,u=Math.random()*1.6-.5,s=sp*(.4+Math.random()*.8),r=Math.sqrt(Math.max(0,1-u*u*.6));part(Object.assign({x,y,z,vx:Math.cos(a)*r*s,vy:(u+.4)*s,vz:Math.sin(a)*r*s*.7,g:3,life:.6+Math.random()*.7,size:.12+Math.random()*.16,c:cols[i%cols.length],star:i%2},o))}}
function ringWave(c,y=.05,max=4,d=.8,vert=false){const m=new T.Mesh(new T.RingGeometry(.86,1,64),new T.MeshBasicMaterial({color:c,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));m.rotation.x=vert?0:-PI/2;m.position.y=y;scene.add(m);tw(d,k=>{m.scale.setScalar(.2+k*max);m.material.opacity=1-k}).then(()=>{scene.remove(m);m.geometry.dispose();m.material.dispose()})}
function pillar(c,x,z,r,h,d,op=.5){const m=new T.Mesh(new T.CylinderGeometry(r*.8,r,h,24,1,true),new T.MeshBasicMaterial({color:c,map:fadeTex(),transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));m.position.set(x,h/2,z);scene.add(m);return tw(d,k=>{const e=Math.sin(Math.min(1,k*1.05)*PI);m.material.opacity=op*Math.pow(e,.5);m.scale.set(e*.6+.4,1,e*.6+.4)},'l').then(()=>{scene.remove(m);m.geometry.dispose();m.material.dispose()})}
let _f;const fadeTex=()=>_f||(_f=Models.canvasTex(4,128,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'rgba(255,255,255,0)');a.addColorStop(.5,'rgba(255,255,255,.5)');a.addColorStop(1,'#fff');g.fillStyle=a;g.fillRect(0,0,w,h)}));
function bolt(x,c){const p=[];let y=6,xx=x+(Math.random()-.5)*1.6;while(y>1){p.push(new T.Vector3(xx,y,0));y-=.55;xx=lerp(xx,x*.3,.25)+(Math.random()-.5)*.55}p.push(new T.Vector3(x*.3,1,0));const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p,false,'catmullrom',0),40,.035,6),new T.MeshBasicMaterial({color:c,transparent:true}));scene.add(m);burst(14,x*.3,1,.2,[c,'#fff'],3);shake=.55;tw(.35,k=>m.material.opacity=1-k,'l').then(()=>{scene.remove(m);m.geometry.dispose();m.material.dispose()})}
/* ---------- 상자 ---------- */
function clear(){[chest,shown,hero,boss].forEach(o=>o&&actor.remove(o));chest=shown=hero=boss=null;camFx=null}
function toChest(th){if(!ok)return;if(mode==='chest'&&chest&&theme===th&&!shown)return;const ch=theme!==th;clear();theme=th;mode='chest';if(ch||!world)buildWorld(th);sky.material.uniforms.dark.value=0;chest=Models.chest(th);chest.rotation.y=-.32;actor.add(chest);chest.scale.setScalar(.01);const c=chest;tw(.55,k=>c.scale.setScalar(Math.max(.01,k)),'back')}
const toNone=()=>{if(ok)clear(),mode='chest'};
const TC=['#d8dee8','#4ade80','#60a5fa','#c084fc','#fbbf24'],RB=['#ff5d5d','#ffb84d','#fff35c','#5dff8f','#5dc8ff','#b45dff'];
async function open(it,cb){
  if(!ok||!chest){for(let k=0;k<=it.t;k++){cb.tick(k);await wait(350)}cb.boom();await wait(500);return}
  ts=1;busyFx=1;const c=chest,t=it.t,col=TC[t],cols=t===4?RB:[col,'#ffffff'];
  const dark=sky.material.uniforms.dark,si=sun.intensity,hi=hemi.intensity;
  const gl=Models.halo(TC[0],.1,.0);gl.position.set(0,.9,.9);gl.material.depthTest=false;scene.add(gl);
  // 1) 두근두근: 색이 한 단계씩 올라가요
  for(let k=0;k<=t;k++){cb.tick(k);gl.material.color.set(TC[k]);burst(6+k*5,0,.9,.7,[TC[k],'#fff'],1.6+k*.5);ringWave(TC[k],.04,2+k*.5,.6);
    await tw(k?.52:.6,q=>{const w=Math.sin(q*PI*4)*(1-q)*(.05+k*.02);c.rotation.z=w;c.position.y=Math.abs(Math.sin(q*PI*2))*.1*(1+k*.4);gl.material.opacity=.35+k*.12;gl.scale.setScalar(3+k*.6+Math.sin(q*PI)*.8);if(t===4&&k>=3)dark.value=Math.max(dark.value,q*.4)},'l')}
  // 2) 등급별 장면
  if(t===1){for(let i=0;i<46;i++){const a=i*.42;part({x:Math.cos(a)*1.5,y:.1+i*.05,z:Math.sin(a)*1.1,vx:-Math.sin(a)*2,vy:1.4,vz:Math.cos(a)*2,c:i%3?'#4ade80':'#d8ffb0',star:i%2,life:.9,size:.2})}await pause(.35)}
  if(t===2){for(let i=0;i<10;i++){const a=i*PI/5,m=Models.M(Models.cone(.13,.9,6),Models.gem('#5aa8ff',.9),Math.cos(a)*1.7,-.6,Math.sin(a)*1.25,0,0,-Math.cos(a)*.35);scene.add(m);tw(.4,k=>m.position.y=-.6+k*.95,'back').then(()=>pause(1.5)).then(()=>tw(.4,k=>m.position.y=.35-k*1.2,'i')).then(()=>scene.remove(m))}ringWave('#60a5fa',.05,4,.9);cb.sub&&cb.sub('r');await pause(.6)}
  if(t===3){tw(.4,k=>{dark.value=k*.6;sun.intensity=si*(1-k*.55)});const por=[];for(let i=0;i<3;i++){const m=new T.Mesh(new T.TorusGeometry(1.5+i*.28,.03,8,60),Models.glow(['#c084fc','#ff8fe0','#8a7aff'][i],2.2));m.rotation.x=PI/2;m.position.y=.08+i*.05;scene.add(m);por.push(m)}
    for(let i=0;i<3;i++){cb.sub&&cb.sub('e');bolt([-1.3,1.3,0][i],'#e0b0ff');tw(.3,k=>c.position.y=.15+i*.15+k*.1);await pause(.36)}
    por.forEach((m,i)=>{tw(2,k=>{m.rotation.z=k*6*(i%2?1:-1);m.rotation.x=PI/2+Math.sin(k*9+i)*.25;m.position.y=.1+k*1.1;m.material=m.material;m.scale.setScalar(1-k*.25)},'l').then(()=>scene.remove(m))})}
  if(t===4){cb.sub&&cb.sub('l');tw(.7,k=>{dark.value=k;sun.intensity=si*(1-k*.75);hemi.intensity=hi*(1-k*.6);scene.environmentIntensity=.55-.37*k});const a0=clock;camFx=k=>{const q=Math.min(1,(clock-a0)/3.2),a=Math.sin(q*PI)*.55;const x=k.position.x,z=k.position.z;k.position.x=x*Math.cos(a)+z*Math.sin(a);k.position.z=z*Math.cos(a)-x*Math.sin(a);k.position.y-=Math.sin(q*PI)*.9};
    tw(1.9,k=>{c.position.y=k*.75;c.rotation.y=-.32+k*PI*4},'io');
    for(let i=0;i<8;i++){const a=i*PI/4;pillar(RB[i%6],Math.cos(a)*2,Math.sin(a)*1.5-.3,.16,7,2.6,.8);cb.sub&&cb.sub('p',i);for(let j=0;j<7;j++)part({x:Math.cos(a)*2,y:j*.3,z:Math.sin(a)*1.5,vx:-Math.cos(a)*1.6,vy:.8,vz:-Math.sin(a),c:RB[i%6],star:1,life:1.1,size:.25});await pause(.17)}
    for(let i=0;i<3;i++)ringWave(RB[i*2],.6+i*.4,3.4,1);await pause(.75);cb.sub&&cb.sub('hush');await tw(.4,k=>{c.scale.setScalar(1-k*.18)},'io')}
  // 3) 열기
  cb.boom();const lid=c.userData.lid;tw(t===4?.4:.5,k=>{lid.rotation.x=-1.95*k;if(t===4)c.scale.setScalar(.82+k*.18)},'back');
  shake=[0,.15,.4,.75,1][t];burst([12,26,46,80,130][t],0,1.1,.2,cols,[2,2.8,3.6,4.6,5.6][t],{life:[.7,.9,1.1,1.4,1.8][t]});
  if(t>=1)ringWave(col,1.1,[0,3,4,5,6][t],.9);if(t>=2)ringWave('#ffffff',1.2,3.4,.7,true);
  pillar(col,0,0,[.5,.6,.75,.9,1.1][t],6,[1,1.3,1.7,2.2,3.4][t],[.3,.4,.5,.55,.5][t]);if(t===4)pillar('#fff6d0',0,0,.45,7,3.4,.55);
  // 4) 아이템이 솟아올라요
  shown=Models.display(it,t>=3?t-1:0,[1.1,1.15,1.25,1.4,1.55][t]);const s=shown;actor.add(s);
  if(t>=2){const h=Models.halo(col,[0,0,2.6,3.4,4.4][t],.55);h.position.z=-.5;s.add(h)}
  if(t===4){const g=Models.G();for(let i=0;i<12;i++){const m=new T.Mesh(new T.PlaneGeometry(.34,3.6),new T.MeshBasicMaterial({color:RB[i%6],map:fadeTex(),transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));const a=i*PI/6;m.position.set(-Math.sin(a)*1.7,Math.cos(a)*1.7,-.7);m.rotation.z=a;g.add(m)}g.userData.tick=t=>g.rotation.z=t*.35;s.add(g)}
  const y1=c.position.y,z1=c.rotation.y%(PI*2);tw(.8,k=>{c.position.y=y1*(1-k);c.rotation.y=lerp(z1,-.32,k)},'io');await tw([.6,.65,.75,.9,1.1][t],k=>{s.position.set(0,lerp(.7+y1,2.3,k),lerp(0,.7,k));s.scale.setScalar(.1+k*.9);s.rotation.y=(1-k)*PI*(t>=3?6:3)},'o');
  await pause([.1,.2,.35,.6,1][t]);
  scene.remove(gl);camFx=null;busyFx=0;ts=1;tw(1,k=>{sun.intensity=lerp(sun.intensity,si,k);hemi.intensity=lerp(hemi.intensity,hi,k);scene.environmentIntensity=lerp(scene.environmentIntensity,.55,k);dark.value=Math.min(dark.value,t>=3?.55:0)});sunBase=si;hemiBase=hi;
}
let sunBase=2.3,hemiBase=.75;
function closeChest(){if(!ok||!chest)return;sun.intensity=sunBase;hemi.intensity=hemiBase;sky.material.uniforms.dark.value=0;const c=chest,s=shown;shown=null;if(s)tw(.3,k=>s.scale.setScalar(Math.max(.01,1-k)),'i').then(()=>actor.remove(s));const y=c.position.y;tw(.4,k=>{c.userData.lid.rotation.x=-1.95*(1-k);c.position.y=y*(1-k);c.rotation.z=0},'o');c.rotation.y=-.32}
const skip=()=>{if(busyFx)ts=5};
/* ---------- 장비 하나 보여 주기 ---------- */
function toItem(it,star){if(!ok)return;clear();mode='item';shown=Models.display(it,star,1.7);shown.position.y=1.3;if(it.t>=2){const h=Models.halo(TC[it.t],3.4,.4);h.position.z=-.6;shown.add(h)}actor.add(shown);const s=shown;tw(.45,k=>s.scale.setScalar(Math.max(.01,k)),'back')}
function itemPop(col,big){if(!ok)return;burst(big?70:34,0,1.3,.4,[col,'#fff','#ffe08a'],big?4.4:3);ringWave(col,1.3,3,.7,true);shake=big?.5:.2}
/* ---------- 캐릭터 ---------- */
function toHero(eq){if(!ok)return;const same=mode==='hero'&&hero;clear();mode='hero';eqNow=eq;hero=Models.hero(eq);actor.add(hero);if(same){const h=hero;tw(.4,k=>h.scale.setScalar(.9+.1*k),'back');burst(20,0,1.1,.5,['#ffe08a','#fff'],2.4)}}
const spin=d=>{heroSpin+=d};
/* ---------- 보스전 ---------- */
function toBattle(b,eq,fresh=true){if(!ok)return;clear();mode='battle';if(theme!==b.bg){theme=b.bg;buildWorld(b.bg)}hero=Models.hero(eq);eqNow=eq;hero.position.set(-1.65,0,.3);hero.rotation.y=.75;hero.scale.setScalar(.92);actor.add(hero);boss=Models.boss(b.m);boss.rotation.y=-.45;const s=b.m.startsWith('dragon')?1.02:b.m==='golem'||b.m==='octopus'?.98:1.1;boss.userData.s=s;boss.position.set(1.35,0,0);actor.add(boss);const q=boss;tw(.7,k=>{q.position.x=4-2.65*k;q.scale.setScalar(s)},'o').then(()=>{shake=.4})}
const EC=['#d8ffb0','#ff7a3c','#8fdcff','#2dd4bf','#c8a0ff'];
async function heroHit(el,crit,onHit){
  if(!ok||!hero){onHit();return wait(400)}const h=hero,u=h.userData,b=boss,m=eqNow.weapon&&eqNow.weapon.m,c=EC[el]||'#ffe08a',arm=u.main.a;
  const far=['bow','staff','boomerang'].includes(m);
  if(far){await tw(.28,k=>{arm.rotation.x=u.baseMain-k*.9;h.position.y=k*.08});let p;if(m==='boomerang'){p=Models.itemModel(eqNow.weapon);p.scale.setScalar(.7)}else{p=Models.halo(c,.9,1);}scene.add(p);await tw(.38,k=>{p.position.set(lerp(-1.1,1.2,k),1.3+Math.sin(k*PI)*.5,.6);if(m==='boomerang')p.rotation.z=k*16;part({x:p.position.x,y:p.position.y,z:.55,c,life:.35,size:.24,star:1})},'l');scene.remove(p)}
  else{await tw(.16,k=>{h.position.x=-1.65-k*.18;arm.rotation.x=u.baseMain-k*1.5});await tw(.24,k=>{h.position.x=lerp(-1.83,.1,k);h.position.y=Math.sin(k*PI)*.65},'io');await tw(.12,k=>{arm.rotation.x=lerp(u.baseMain-1.5,u.baseMain+1,k);h.rotation.y=.75+k*.4})}
  onHit();burst(crit?60:30,1.05,1.15,.7,[c,'#fff',c],crit?5:3.6);ringWave(c,1.15,crit?4:2.6,.5,true);shake=crit?.75:.4;const s=b.userData.s;
  tw(.4,k=>{const q=Math.sin(k*PI);b.position.x=1.35+q*.35;b.rotation.z=-q*.16;b.scale.set(s*(1+q*.1),s*(1-q*.14),s)},'l');
  const x0=h.position.x;await tw(.35,k=>{h.position.x=lerp(x0,-1.65,k);h.position.y=Math.sin(k*PI)*.25;arm.rotation.x=lerp(arm.rotation.x,u.baseMain,k);h.rotation.y=lerp(h.rotation.y,.75,k)});h.position.y=0}
async function bossHit(onHit){if(!ok||!boss){onHit();return wait(400)}const b=boss,h=hero;await tw(.35,k=>{b.position.x=1.35+k*.35;b.rotation.x=-k*.12});await tw(.2,k=>{b.position.x=lerp(1.7,-.2,k);b.rotation.x=lerp(-.12,.2,k);b.position.y=Math.sin(k*PI)*.4},'i');onHit();shake=.6;burst(24,-1.4,1,.6,['#ffb0b0','#fff'],3);tw(.45,k=>{h.position.x=-1.65-Math.sin(k*PI)*.35;h.rotation.z=Math.sin(k*PI)*.3},'l').then(()=>{h.rotation.z=0});await tw(.4,k=>{b.position.x=lerp(-.2,1.35,k);b.rotation.x=.2*(1-k)});b.position.y=0}
async function bossDie(){if(!ok||!boss){return wait(500)}const b=boss,s=b.userData.s;for(let i=0;i<4;i++){burst(26,1.35+(Math.random()-.5)*1.2,.6+Math.random()*1.4,.7,RB,3.6);shake=.4;await tw(.16,k=>{b.rotation.z=Math.sin(k*PI*2)*.12})}await tw(.6,k=>{b.scale.setScalar(Math.max(.01,s*(1-k)));b.rotation.y=-.45+k*12;b.position.y=k*1.2},'i');burst(110,1.35,1.5,.4,RB,5.4,{life:1.6});ringWave('#ffe08a',1.4,6,.9,true);actor.remove(b);boss=null;const h=hero;tw(.4,k=>{h.rotation.y=.75*(1-k);h.position.x=lerp(-1.65,0,k)});V.battle.p;for(let i=0;i<3;i++)await tw(.38,k=>{h.position.y=Math.sin(k*PI)*.5;h.userData.off.a.rotation.x=-2.6},'l');h.userData.off.a.rotation.x=h.userData.baseOff}
/* ---------- 작은 그림 (도감용) ---------- */
const th={};let tScene,tCam,tQ=[],tBusy=false;
const TS=176;
function thumb(it){if(!ok)return null;return th[it.i]||null}
function renderThumb(it){
  if(!tScene){tScene=new T.Scene();tScene.environment=scene.environment;tScene.environmentIntensity=.65;const d=new T.DirectionalLight('#fff',2.3);d.position.set(2,4,5);tScene.add(d,new T.HemisphereLight('#dfe4ff','#504060',.8));tCam=new T.PerspectiveCamera(24,1,.1,20);tCam.position.set(0,.5,4.9);tCam.lookAt(0,0,0);thumb.rt=new T.WebGLRenderTarget(TS,TS,{samples:4,type:T.UnsignedByteType,colorSpace:T.SRGBColorSpace});thumb.cv=document.createElement('canvas');thumb.cv.width=thumb.cv.height=TS}
  const o=Models.display(it);Models.tickAll(o,.6);tScene.add(o);const pc=new T.Color();R.getClearColor(pc);const pa=R.getClearAlpha();R.setRenderTarget(thumb.rt);R.setClearColor(0,0);R.clear();R.render(tScene,tCam);const px=new Uint8Array(TS*TS*4);R.readRenderTargetPixels(thumb.rt,0,0,TS,TS,px);R.setRenderTarget(null);R.setClearColor(pc,pa);tScene.remove(o);
  const g=thumb.cv.getContext('2d'),d=g.createImageData(TS,TS),L=renderThumb.lut||(renderThumb.lut=Array.from({length:256},(_,i)=>{const x=i/255;return Math.round(255*(x<=.0031308?x*12.92:1.055*Math.pow(x,1/2.4)-.055))}));
  for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const a=((TS-1-y)*TS+x)*4,b=(y*TS+x)*4,al=px[a+3]/255||1;for(let c=0;c<3;c++)d.data[b+c]=L[Math.min(255,Math.round(px[a+c]/al))];d.data[b+3]=px[a+3]}
  g.putImageData(d,0,0);th[it.i]=thumb.cv.toDataURL('image/png');return th[it.i]}
function queueThumbs(list,cb){tQ=list.filter(x=>!th[x.i]);thumb.cb=cb}
/* ---------- 반복 ---------- */
function loop(now){
  requestAnimationFrame(loop);const raw=Math.min(.25,(now-last)/1000||.016);last=now;const dt=Math.min(.05,raw)*ts;clock+=dt;
  step(dt);R.render(scene,cam);
  if(tQ.length&&!busyFx){const it=tQ.shift();if(!th[it.i]){renderThumb(it);thumb.cb&&thumb.cb(it)}}
  else if(++frames>60){slow=lerp(slow,raw,.05);if(slow>.032&&frames>150){frames=60;slow=.02;if(dpr>1){dpr=Math.max(1,dpr-.35);resize()}else if(R.shadowMap.enabled){R.shadowMap.enabled=false;sun.castShadow=false}else if(dpr>.7){dpr=.7;resize()}}}
}
function step(dt){
  for(const w of tweens.slice()){w.t+=dt;const x=Math.min(1,w.t/w.d);w.f(w.e(x));if(x>=1){tweens.splice(tweens.indexOf(w),1);w.r()}}
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.age+=dt;if(p.age>=p.life){scene.remove(p.s);p.s.material.dispose();parts.splice(i,1);continue}const d=Math.exp(-dt*p.drag*2);p.vx*=d;p.vz*=d;p.vy=p.vy*d-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.04&&p.vy<0){p.y=.04;p.vy*=-.4}const k=1-p.age/p.life;p.s.position.set(p.x,p.y,p.z);p.s.scale.setScalar(p.size*(.4+k*.8));p.s.material.opacity=Math.min(1,k*1.6)}
  sky.material.uniforms.t.value=clock;movePts(dt);Models.tickAll(world,clock);Models.tickAll(actor,clock);
  if(chest&&!busyFx&&!shown){chest.position.y=Math.max(0,Math.sin(clock*1.8))*.05;chest.rotation.y=-.32+Math.sin(clock*.7)*.09}
  if(shown){if(!busyFx){shown.rotation.y=Math.sin(clock*.9)*.55;shown.position.y=(mode==='item'?1.3:shown.position.y)+(mode==='item'?Math.sin(clock*1.6)*.05:0)}}
  if(hero){Models.heroIdle(hero,clock);if(mode==='hero'){heroSpin*=Math.exp(-dt*.9);hero.rotation.y=Math.sin(clock*.6)*.35+.1+heroSpin}}
  if(boss&&!boss.userData.x){boss.children.length&&(boss.userData.float?boss.position.y=.12+Math.sin(clock*2)*.1:0);if(boss.userData.head)boss.userData.head.rotation.z=Math.sin(clock*1.6)*.06}
  place(dt);
}
return{init,setEl,toNone,toChest,open,closeChest,skip,toItem,itemPop,toHero,spin,toBattle,heroHit,bossHit,bossDie,thumb,queueThumbs,get ok(){return ok},get mode(){return mode},_dbg:{step,render:()=>R.render(scene,cam),get slow(){return slow}}};
})();
