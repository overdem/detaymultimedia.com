// Ana sayfadaki 3D sahne: mercek > büyüteç > teker > hedef > 1997 bilgisayarı > göz > telefon
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';

(async () => {
const $=i=>document.getElementById(i),PI=Math.PI,T=PI*2,{cos,sin}=Math;
const still=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>x*x*(3-2*x);

const metin=JSON.parse($('metin').textContent);

$('svc').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  for(const x of $('svc').querySelectorAll('button')){const o=x===b&&x.getAttribute('aria-expanded')!=='true';x.setAttribute('aria-expanded',o);x.parentNode.lastElementChild.classList.toggle('open',o)}};

const INK='#2b0b1f',PINK='#ffb0d0',ORANGE='#ff6b2c',GREEN='#0b4636',MINT='#d8f3c4',YEL='#ffd32e',WHITE='#fff6fa';
// bg/hi: fon ve fondaki ışık, p: sonraki sahnenin açıldığı yarıçap, yaw/pitch: duruş açısı
const S=[
 {bg:'#f98fbb',hi:'#ffc6de',fg:INK,ui:PINK,p:.4,yaw:-.52,pitch:.2,wall:-.95},
 {bg:'#58c9b6',hi:'#c4f4e8',fg:INK,ui:'#c4f4e8',p:.74,yaw:.36,pitch:.3,wall:-.82},
 {bg:'#ee4f12',hi:'#ff8a45',fg:INK,ui:ORANGE,p:.15,yaw:.6,pitch:.1,wall:-.95},
 {bg:'#06352a',hi:'#13694f',fg:MINT,ui:GREEN,p:.13,yaw:-.5,pitch:.24,wall:-.5},
 {bg:'#f2a900',hi:'#ffdb52',fg:INK,ui:YEL,p:.57,yaw:.5,pitch:.16,wall:-1.75},
 {bg:'#1522b0',hi:'#3c55ff',fg:'#ffd9e8',ui:'#2436e0',p:.2,yaw:-.34,pitch:.04,wall:-2.3},
 {bg:'#1c0614',hi:'#5a1840',fg:PINK,ui:INK,p:0,yaw:.4,pitch:.24,wall:-1.1}];
const N=S.length-1; // son sahne

const copies=[...document.querySelectorAll('.copy')],stops=[...document.querySelectorAll('.stop')],heads=copies.map(c=>c.querySelector('h1,h2'));
let W,H,A,cx,cy,Rc,time=0,z=0,intro=0,spin=0,look=[0,0],mouse=[0,0],ptr=null,blink=0,dialA=0,lastZ=0,lastMag='',lastC='',wide=1,quality=1;

let R3=null;try{R3=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,stencil:true,powerPreference:'high-performance'})}catch(e){}
const worlds=[];
if(R3)await build();

async function build(){
  try{await Promise.all([document.fonts.load('800 40px Anybody'),document.fonts.load('700 40px "Instrument Sans"')])}catch(e){}
  R3.autoClear=false;R3.toneMapping=THREE.NeutralToneMapping;R3.toneMappingExposure=1.05;R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;
  // Stüdyo: karanlık oda ve yumuşak ışık panelleri, metalde ve camda yansıyan bunlar
  const room=new THREE.Scene();room.background=new THREE.Color(.27,.24,.28);
  const panel=(w,h,x,y,zz,i,c=0xffffff)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,zz);m.lookAt(0,0,0);room.add(m)};
  panel(9,5,-3,7,4,7);panel(3,9,-8,1,3,7);panel(2,8,7,1,5,8);panel(3.4,3.4,-3.5,4,8,9);panel(9,4,2,-7,3,1.6,0xffc0d8);panel(5,.5,0,2.5,9,8);panel(8,8,0,0,-8,.7);
  const env=new THREE.PMREMGenerator(R3).fromScene(room,.025).texture;

  S.forEach((c,j)=>{
    const scene=new THREE.Scene(),over=new THREE.Scene();scene.environment=over.environment=env;scene.environmentIntensity=.72;
    const st={stencilWrite:true,stencilRef:j,stencilFunc:THREE.EqualStencilFunc};
    const raw=h=>{const n=parseInt(h.slice(1),16);return new THREE.Vector3(n>>16,n>>8&255,n&255).divideScalar(255)};
    const bg=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({...st,depthTest:false,depthWrite:false,toneMapped:false,
      uniforms:{a:{value:raw(c.hi)},b:{value:raw(c.bg)},c:{value:new THREE.Vector2()},r:{value:1}},
      vertexShader:'void main(){gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader:'uniform vec3 a,b;uniform vec2 c;uniform float r;void main(){float t=smoothstep(0.,1.,length(gl_FragCoord.xy-c)/r);gl_FragColor=vec4(mix(a,b,t),1.);}'}));
    bg.frustumCulled=false;bg.renderOrder=-10;scene.add(bg);
    const key=new THREE.DirectionalLight('#fff4ea',3.1);key.position.set(-3.2,4.2,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);
    Object.assign(key.shadow.camera,{left:-2.9,right:2.9,top:2.9,bottom:-2.9,near:1,far:14});key.shadow.radius=7;key.shadow.normalBias=.012;key.shadow.bias=-.0004;key.shadow.autoUpdate=false;key.shadow.needsUpdate=true;
    scene.add(key,new THREE.HemisphereLight('#ffffff',c.hi,.55));
    const rim=new THREE.DirectionalLight(c.hi,2.2);rim.position.set(4,-1,-1.5);scene.add(rim);
    const wall=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.ShadowMaterial({...st,color:j===N?'#000':INK,opacity:j===N?.5:.3}));wall.position.z=c.wall;wall.receiveShadow=true;scene.add(wall);
    const cam=new THREE.PerspectiveCamera(),body=new THREE.Group();scene.add(body);
    const w={scene,over,bg,key,cam,body,upd(){},
      mat:(color,rough=.4,metal=0,x={})=>new THREE.MeshPhysicalMaterial({color,roughness:rough,metalness:metal,...st,...x}),
      add(geo,mat,x=0,y=0,zz=0,to=body){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,zz);m.castShadow=!mat.transparent;m.receiveShadow=true;to.add(m);return m},
      many(geo,mat,n,f,to=body){const m=new THREE.InstancedMesh(geo,mat,n),o=new THREE.Object3D();for(let i=0;i<n;i++){o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);f(o,i,i/n*T);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.castShadow=m.receiveShadow=true;m.frustumCulled=false;to.add(m);return m},
      // Sonraki sahneye açılan delik
      door(geo,to=body){const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:S[j+1].hi,...st,stencilZPass:THREE.IncrementStencilOp}));to.add(m);w.portal=m;return m},
      // Cam: hem nesnenin hem içerideki sahnenin üstünde parlar
      glass(geo,x,zz,to=body){const p={color:'#000',roughness:.03,metalness:0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,iridescence:1,iridescenceIOR:1.9,iridescenceThicknessRange:[180,420],envMapIntensity:.62,...x};
        const a=new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({...p,envMap:env,...st}));a.position.z=zz;to.add(a);
        const b=new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({...p,envMap:env,...st,stencilFunc:THREE.LessStencilFunc,depthTest:false}));b.position.z=zz;b.matrixAutoUpdate=false;over.add(b);w.link=[...(w.link||[]),[a,b]];return a}};
    worlds.push(w)});

  const lathe=(p,seg=128,crease=.5)=>{const g=new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),seg);g.rotateX(PI/2);return toCreasedNormals(g,crease)};
  const tex=(size,f,srgb=true)=>{const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');f(g,size);const t=new THREE.CanvasTexture(c);t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t};
  const extr=(s,d,b=.01,seg=3,cs=48)=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:seg,curveSegments:cs});
  const ringShape=(o,i)=>{const s=new THREE.Shape().absarc(0,0,o,0,T);if(i)s.holes.push(new THREE.Path().absarc(0,0,i,0,T,true));return s};
  const around=(g,s,r,a,size,fill,f='800 ')=>{g.save();g.rotate(a);g.translate(0,-r);g.font=f+size+'px Anybody,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=fill;g.fillText(s,0,0);g.restore()};
  const arcText=(g,s,r,mid,size,step,fill)=>[...s].forEach((ch,i)=>around(g,ch,r,mid+(i-(s.length-1)/2)*step,size,fill));
  const noise=(rep,lo=90,hi=255,n=9000,rr=2.2)=>{const t=tex(512,(g,s)=>{g.fillStyle=`rgb(${lo},${lo},${lo})`;g.fillRect(0,0,s,s);for(let i=0;i<n;i++){const v=lo+Math.random()*(hi-lo)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.arc(Math.random()*s,Math.random()*s,rr*(.5+Math.random()),0,T);g.fill()}},false);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);return t};

  // 0 Fotoğraf makinesi ------------------------------------------------
  {const w=worlds[0],m=w.mat,chrome=m('#e9e3e6',.2,1),black=m('#1d0916',.34,.35,{clearcoat:.5}),steel=m('#8b7b86',.32,1),yel=m(YEL,.36,.1,{clearcoat:.8});
   const leather=m('#8d1a50',.62,0,{bumpMap:noise(5),bumpScale:2.2,clearcoat:.25,clearcoatRoughness:.5});
   w.add(new RoundedBoxGeometry(2.62,1.42,.6,6,.17),leather,0,-.08,-.46);
   w.add(new RoundedBoxGeometry(2.66,.34,.64,6,.1),chrome,0,.74,-.46);w.add(new RoundedBoxGeometry(2.66,.16,.64,5,.07),chrome,0,-.85,-.46);
   w.add(new RoundedBoxGeometry(.98,.34,.56,6,.09),chrome,0,.98,-.46);
   w.add(new RoundedBoxGeometry(.5,.05,.34,3,.02),black,0,1.17,-.46);
   w.add(new RoundedBoxGeometry(.5,.2,.1,4,.045),black,0,.98,-.2);w.add(new RoundedBoxGeometry(.4,.12,.04,4,.02),m('#2a3cff',.03,.2,{clearcoat:1,iridescence:1}),0,.98,-.145);
   const knob=(x,r,h,mat)=>{const q=w.add(lathe([[0,h],[r-.02,h],[r,h-.02],[r,0],[0,0]],64),mat,x,.9,-.46);q.rotation.x=-PI/2;w.many(new THREE.BoxGeometry(.012,h*.8,.02),mat,40,(o,i,a)=>{o.position.set(x+cos(a)*r,.9+h/2,-.46+sin(a)*r);o.rotation.y=-a});return q};
   knob(-.98,.2,.17,steel);knob(.86,.17,.13,chrome);const btn=w.add(new THREE.CylinderGeometry(.065,.065,.12,40),m(ORANGE,.3,0,{clearcoat:1}),1.13,.96,-.46);btn.castShadow=true;
   w.lamp=w.add(new THREE.SphereGeometry(.045,24,16),m(ORANGE,.3,0,{emissive:ORANGE,emissiveIntensity:2}),1.08,.74,-.14);
   const plate=w.add(new THREE.PlaneGeometry(.62,.2),m('#fff',.4,0,{transparent:true,map:tex(512,(g,s)=>{g.scale(1,s/165);g.font='800 100px Anybody';g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.fillText('Detay',s/2,84)})}),-.9,.74,-.135);plate.receiveShadow=false;
   for(const[x,y]of[[-1.2,-.85],[1.2,-.85]])w.add(new THREE.CylinderGeometry(.03,.03,.02,20).rotateX(PI/2),steel,x,y,-.135);
   // objektif
   w.add(lathe([[.56,-.2],[1,-.2],[1.02,-.16],[1.02,-.06],[.98,-.03],[.95,-.03],[.95,.02],[.97,.04],[.97,.2],[.95,.22],[.9,.22],[.9,.27],[.56,.27]],160),black);
   w.add(lathe([[.98,-.165],[1.045,-.15],[1.045,-.07],[.98,-.055]],160),chrome);
   w.focus=new THREE.Group();w.body.add(w.focus);
   w.add(lathe([[.88,.23],[.955,.23],[.965,.25],[.965,.46],[.95,.48],[.72,.5],[.7,.48],[.7,.3]],160),yel,0,0,0,w.focus);
   w.many(new RoundedBoxGeometry(.05,.036,.17,2,.012),yel,64,(o,i,a)=>{o.position.set(cos(a)*.97,sin(a)*.97,.355);o.rotation.z=a},w.focus);
   const dial=w.add(new THREE.RingGeometry(.715,.945,128),m('#fff',.5,0,{transparent:true,polygonOffset:true,polygonOffsetFactor:-2,map:tex(2048,(g,s)=>{const k=s/2/.945;g.translate(s/2,s/2);g.fillStyle=INK;
     for(let i=0;i<120;i++){g.save();g.rotate(i/120*T);g.fillRect(-(i%10?1.6:4),-k*.935,i%10?3.2:8,k*(i%10?.03:.055));g.restore()}
     ['0,3','0,5','1','2','3','5','10','∞'].forEach((t,i)=>around(g,t,k*.81,i*T/8+.13,92,INK));})}),0,0,.4955,w.focus);
   w.add(lathe([[.7,.2],[.72,.5],[.7,.52],[.67,.52],[.645,.44],[.6,.4],[.6,.3],[.57,.26],[.57,.12],[.555,.1],[.555,-.02]],160),black);
   w.add(lathe([[.655,.462],[.672,.5],[.66,.505],[.64,.45]],160),m('#3245ff',.25,.8));
   w.add(new THREE.RingGeometry(.53,.6,96),black,0,0,-.03);
   w.blades=[];for(let i=0;i<9;i++){const p=new THREE.Group();p.rotation.z=i/9*T;const b=w.add(new RoundedBoxGeometry(1.02,.4,.006,2,.003),m(i%2?'#5a2944':'#6b3452',.36,.85),0,0,.03,p);b.rotation.y=.035;w.body.add(p);w.blades.push(b)}
   w.door(new THREE.CircleGeometry(.56,96));
   const cap=(R,r)=>new THREE.SphereGeometry(R,96,24,0,T,0,Math.asin(r/R)).rotateX(PI/2);
   w.glass(cap(1.15,.6),{},-.72);w.glass(cap(.9,.55),{iridescenceThicknessRange:[300,650],envMapIntensity:.3},-.62);
   w.upd=(d,t)=>{const o=.4*(.22+.78*ease(clamp(intro*1.2-.2)))*(d<.01&&!still.matches?.93+.07*sin(t*1.1):1)+.008;w.blades.forEach((b,i)=>{b.position.y=o+.2;b.position.x=(.41-o)*.6});w.focus.rotation.z=.7-intro*1.2-d*2.2;
     w.lamp.material.emissiveIntensity=still.matches||t%1.6<.9?2.2:.05}}

  // 1 Büyüteç ve dergi sayfası ------------------------------------------
  {const w=worlds[1],m=w.mat,chrome=m('#f1eef2',.14,1),black=m('#1d0916',.25,.1,{clearcoat:1}),pink=m('#ff4f93',.2,0,{clearcoat:1,clearcoatRoughness:.05});
   const sheet=(a,b,f,curl=1)=>{const g=new THREE.PlaneGeometry(a,b,40,40),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i)/a+.5,y=q.getY(i)/b+.5;q.setZ(i,curl*.32*Math.pow(clamp((x+(1-y)-1.25)/.75),2)+curl*.16*Math.pow(clamp((1-x+y-1.35)/.65),2))}g.computeVertexNormals();return w.add(g,m('#fff',.72,0,{side:2,map:f,clearcoat:.15,clearcoatRoughness:.4}))};
   const page=tex(2048,(g,q)=>{g.scale(1,2.5/3.2);const h=q*3.2/2.5;g.fillStyle='#fffaf3';g.fillRect(0,0,q,h);g.fillStyle=INK;g.textBaseline='alphabetic';
     g.font='800 330px Anybody';g.fillText('Detay',110,390,1240);g.fillRect(110,460,q-220,12);
     // tramlı fotoğraf
     const X=110,Y=530,Wd=q-220,Hd=1060;g.fillStyle='#ff8a45';g.fillRect(X,Y,Wd,Hd);g.save();g.beginPath();g.rect(X,Y,Wd,Hd);g.clip();g.fillStyle='#c93a08';for(let y=0;y<Hd/22;y++)for(let x=0;x<Wd/22+1;x++){const px=X+x*22+(y%2)*11,py=Y+y*22,t=Math.hypot(px-q/2,py-(Y+Hd/2))/900;g.beginPath();g.arc(px,py,2+8*clamp(t),0,T);g.fill()}g.restore();
     g.fillStyle=INK;g.font='800 118px Anybody';g.fillText(metin.manset,110,1760,q-220);
     for(let c=0;c<3;c++)for(let i=0;i<17;i++){g.fillStyle='rgba(43,11,31,.5)';g.fillRect(110+c*626,1840+i*42,(i===16?.55:.94+.06*sin(i*7+c*3))*570,13)}
     g.strokeStyle='#e0124f';g.lineWidth=13;g.lineCap='round';g.beginPath();g.ellipse(1010,2120,330,92,-.05,.3,T+.12);g.stroke();g.beginPath();g.moveTo(1330,2060);g.lineTo(1500,1960);g.stroke()});
   const back=tex(512,(g,q)=>{g.fillStyle='#ffb0d0';g.fillRect(0,0,q,q);g.fillStyle='#fff6fa';for(let i=0;i<9;i++)g.fillRect(40,60+i*46,(i%3===2?.5:.84)*q,14)});
   const s2=sheet(2.12,2.72,back,0);s2.position.set(-.26,-.1,-.72);s2.rotation.z=.2;const s1=sheet(2.12,2.72,page);s1.position.set(.06,-.2,-.6);s1.rotation.z=-.07;
   // büyüteç
   const g=new THREE.Group();w.body.add(g);
   w.add(lathe([[.74,-.09],[.8,-.13],[.87,-.12],[.9,-.05],[.9,.05],[.87,.12],[.8,.13],[.74,.09],[.725,0],[.74,-.09]],200),chrome,0,0,0,g);
   w.add(lathe([[.895,-.045],[.925,-.035],[.925,.035],[.895,.045]],200),m(YEL,.28,0,{clearcoat:1}),0,0,0,g);
   const hd=new THREE.Group();hd.rotation.z=-.82;g.add(hd);const bar=(p0,mat,x)=>{const o=w.add(lathe(p0,64).rotateY(PI/2),mat,x,0,0,hd);return o};
   bar([[0,0],[.085,0],[.085,.2],[.12,.22],[.12,.3],[0,.3]],chrome,.88);bar([[0,0],[.11,0],[.125,.04],[.115,.22],[.13,.5],[.155,.9],[.15,1.12],[.1,1.2],[0,1.215]],pink,1.17);bar([[.128,.0],[.14,.01],[.14,.05],[.128,.06]],black,1.27);
   w.door(new THREE.CircleGeometry(.745,96),g);
   w.glass(new THREE.SphereGeometry(1.7,96,32,0,T,0,Math.asin(.745/1.7)).rotateX(PI/2),{iridescence:.25,envMapIntensity:.5},-Math.sqrt(1.7*1.7-.745*.745)+.02,g);
   // kırmızı kalem
   const pn=new THREE.Group();pn.position.set(-1.28,-.62,-.3);pn.rotation.z=1.25;w.body.add(pn);const hx=(r1,r2,h,mat,x,seg=6)=>w.add(new THREE.CylinderGeometry(r2,r1,h,seg).rotateZ(-PI/2),mat,x,0,0,pn);
   hx(.062,.062,1.25,m('#e0124f',.3,0,{clearcoat:.8,flatShading:true}),0);hx(.062,.02,.17,m('#f3d3a4',.7),.71,24);hx(.02,.002,.055,m('#e0124f',.5),.822,16);hx(.064,.064,.09,chrome,-.66,32);hx(.058,.058,.08,m('#ffb0d0',.7),-.74,32);
   w.upd=(d,t)=>{const k=1-clamp(d*3);g.rotation.set(sin(t*.7)*.05*k,cos(t*.55)*.06*k,0);pn.position.z=-.3+sin(t*.8)*.03}}

  // 2 Motosiklet tekeri ------------------------------------------------
  {const w=worlds[2],m=w.mat,al=m('#f4eef0',.27,1),stl=m('#cfc6cb',.3,1,{side:2}),gold=m('#ffc531',.28,.85,{clearcoat:.6}),dark=m('#2b1a24',.4,.7);
   const all=new THREE.Group();all.position.z=-.27;w.body.add(all);const wh=new THREE.Group();all.add(wh);
   // Slick: dişsiz, dolgun sırt; omuzda pist aşınması ve topaklanmış kauçuk
   const TR=.775,TH=.265,TW=.3,TA=[];for(let i=0;i<=48;i++){const a=-1.95+i/48*3.9;TA.push([TR+TH*Math.sign(cos(a))*Math.pow(Math.abs(cos(a)),.86),TW*Math.sign(sin(a))*Math.pow(Math.abs(sin(a)),.92)])}
   const wear=(bump)=>{const t=tex(1024,(g,q)=>{g.fillStyle=bump?'#777':'#1c1118';g.fillRect(0,0,q,q);
     for(const c of[.5]){for(let i=0;i<5200;i++){const e=(Math.random()+Math.random()+Math.random())/3-.5,y=(c+e*.62)*q,sh=Math.abs(e)*2,x=Math.random()*q,l=20+Math.random()*130,v=bump?90+Math.random()*120:26+Math.random()*(22+sh*62);g.fillStyle=bump?`rgb(${v},${v},${v})`:`rgba(${v+8},${v},${v+3},.5)`;g.fillRect(x,y,l,1+Math.random()*1.6)}
     for(const k of[.27,.73])for(let i=0;i<900;i++){const y=(k+(Math.random()-.5)*.09)*q,v=bump?225:92+Math.random()*45;g.fillStyle=`rgba(${v},${v-6|0},${v-4|0},${bump?1:.55})`;g.beginPath();g.ellipse(Math.random()*q,y,2+Math.random()*7,1+Math.random()*2.2,0,0,T);g.fill()}}
     // aşınma göstergesi delikleri
     for(const k of[.36,.5,.64])for(let i=0;i<2;i++){g.fillStyle=bump?'#000':'#050204';g.beginPath();g.ellipse((i+.5+(k===.5?.25:0))/2*q%q,k*q,9,7,0,0,T);g.fill()}},!bump);t.wrapS=THREE.RepeatWrapping;t.repeat.set(6,1);return t};
   const rub=m('#fff',.6,0,{map:wear(0),bumpMap:wear(1),bumpScale:1.1,clearcoat:.18,clearcoatRoughness:.5});
   w.add(lathe([[.7,-.18],...TA,[.7,.18]],240,.9),rub,0,0,0,wh);
   // yanak yazısı
   const deco=new THREE.RingGeometry(.745,.985,240,14),dp=deco.attributes.position;
   for(let i=0;i<dp.count;i++){const q=Math.hypot(dp.getX(i),dp.getY(i));let b=TW;for(let k=24;k<48;k++){const[r1,z1]=TA[k],[r2,z2]=TA[k+1];if(q<=r1&&q>=r2){b=z1+(z2-z1)*(r1-q)/(r1-r2||1);break}}dp.setZ(i,b+.004)}deco.computeVertexNormals();
   w.add(deco,m('#fff',.55,0,{transparent:true,polygonOffset:true,polygonOffsetFactor:-2,map:tex(2048,(g,q)=>{const k=q/2/.985;g.translate(q/2,q/2);
     // yumuşak hamur şeridi
     g.strokeStyle=YEL;g.lineWidth=k*.02;g.beginPath();g.arc(0,0,k*.79,0,T);g.stroke();
     for(const a of[0,PI])arcText(g,'MOTORON',k*.876,a,132,.152,YEL);for(const a of[PI/2,-PI/2]){arcText(g,'SLICK',k*.893,a,70,.074,WHITE);arcText(g,'120/70 R17',k*.838,a,42,.045,'#ffd9c8')}})}),0,0,0,wh);
   w.add(lathe([[.66,-.19],[.735,-.215],[.75,-.2],[.735,-.17],[.655,-.12],[.62,0],[.655,.12],[.735,.17],[.75,.2],[.735,.215],[.66,.19],[.625,.12],[.595,0],[.625,-.12],[.66,-.19]],200),al,0,0,0,wh);
   w.add(new THREE.TorusGeometry(.742,.007,10,200),m(ORANGE,.3,0,{emissive:'#a02800'}),0,0,.208,wh);
   const sp=new THREE.Shape();sp.moveTo(.17,-.085);sp.lineTo(.3,-.075);sp.quadraticCurveTo(.45,-.09,.64,-.185);sp.lineTo(.65,-.115);sp.quadraticCurveTo(.5,-.045,.44,0);sp.quadraticCurveTo(.5,.045,.65,.115);sp.lineTo(.64,.185);sp.quadraticCurveTo(.45,.09,.3,.075);sp.lineTo(.17,.085);
   const sg=extr(sp,.075,.016,4);for(let i=0;i<5;i++)w.add(sg,al,0,0,-.05,wh).rotation.z=i/5*T;
   w.add(lathe([[.15,-.24],[.2,-.24],[.215,-.2],[.215,.0],[.24,.04],[.24,.12],[.2,.14],[.2,.24],[.19,.26],[.157,.27],[.15,.26],[.15,-.24]],128),al,0,0,0,wh);
   w.add(lathe([[.151,.2],[.151,.272],[.172,.275],[.176,.262]],96),m(ORANGE,.3,.5,{side:2,clearcoat:1}),0,0,0,wh);
   // fren diski
   const ds=ringShape(.475,.35);for(let i=0;i<30;i++)for(let k=0;k<3;k++){const a=i/30*T+k*.075,r=.375+k*.036;ds.holes.push(new THREE.Path().absarc(cos(a)*r,sin(a)*r,.0105,0,T,true))}
   w.add(extr(ds,.018,.003,1,20),stl,0,0,.165,wh);
   const ca=ringShape(.262,.2);w.add(extr(ca,.012,.004),gold,0,0,.165,wh);
   for(let i=0;i<10;i++){const a=i/10*T,s=new THREE.Shape();s.moveTo(.25,-.028);s.lineTo(.352,-.016);s.lineTo(.352,.016);s.lineTo(.25,.028);w.add(extr(s,.012,.004,2),gold,0,0,.165,wh).rotation.z=a;const b=w.add(new THREE.CylinderGeometry(.018,.018,.034,20).rotateX(PI/2),stl,cos(a)*.352,sin(a)*.352,.176,wh)}
   w.many(new THREE.CylinderGeometry(.013,.013,.02,6).rotateX(PI/2),dark,6,(o,i,a)=>o.position.set(cos(a)*.226,sin(a)*.226,.186),wh);
   // kaliper, sabit durur
   const c=new THREE.Shape();c.absarc(0,0,.545,-.42,.42,false);c.absarc(0,0,.365,.36,-.36,true);const cg=new THREE.Group();cg.rotation.z=.62;all.add(cg);const red=m('#e0124f',.28,.15,{clearcoat:1});
   w.add(extr(c,.07,.018,5),red,0,0,.215,cg);w.add(extr(c,.05,.014,3),red,0,0,.06,cg);
   for(const a of[-.22,.22]){w.add(lathe([[0,.03],[.05,.03],[.058,.02],[.058,0]],48),red,cos(a)*.455,sin(a)*.455,.3,cg);w.add(lathe([[0,.012],[.02,.012],[.024,0]],24),stl,cos(a)*.455,sin(a)*.455,.33,cg)}
   for(const a of[-.37,.37])w.add(new THREE.CylinderGeometry(.018,.018,.03,6).rotateX(PI/2),stl,cos(a)*.515,sin(a)*.515,.31,cg);
   w.door(new THREE.CircleGeometry(.152,64)).position.z=-.0;
   w.upd=()=>{wh.rotation.z=-spin}}

  // 3 Kâğıt katmanlı hedef ---------------------------------------------
  {const w=worlds[3],m=w.mat,fib=noise(3,190,255,14000,1.4),pap=c=>m(c,.88,0,{bumpMap:fib,bumpScale:.5}),lay=[MINT,'#c4e8ad',MINT,'#c4e8ad','#0f5c46','#0a4a38','#0f5c46','#0a4a38',ORANGE];
   const rad=i=>i>8?.13:.9-i*.0925,zz=i=>.62*(1-i/8);
   lay.forEach((c,i)=>{const h=i===8?.13:rad(i);let s;if(!i){s=new THREE.Shape();const q=1.06,r=.06;s.moveTo(-q+r,-q);s.lineTo(q-r,-q);s.quadraticCurveTo(q,-q,q,-q+r);s.lineTo(q,q-r);s.quadraticCurveTo(q,q,q-r,q);s.lineTo(-q+r,q);s.quadraticCurveTo(-q,q,-q,q-r);s.lineTo(-q,-q+r);s.quadraticCurveTo(-q,-q,-q+r,-q);s.holes.push(new THREE.Path().absarc(0,0,h,0,T,true))}else s=ringShape(rad(i-1)+.09,h);
     w.add(extr(s,.02,.004,2,96),pap(c),0,0,zz(i)-.024);
     if(i<8){const mid=h+(i?(rad(i-1)-h)/2:.0)+(i?0:.05);w.add(new THREE.PlaneGeometry(2*mid+.12,2*mid+.12),m('#fff',.8,0,{transparent:true,map:tex(1024,(g,q)=>{const k=q/(2*mid+.12);g.translate(q/2,q/2);g.fillStyle=i<4?'#0b4636':MINT;g.font=`800 ${k*.062}px Anybody`;g.textAlign='center';g.textBaseline='middle';for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])g.fillText(i+1,x*mid*k,y*mid*k)})}),0,0,zz(i)+.004).castShadow=false}});
   // ray ve klipsler
   const ch=m('#e6efe6',.2,1);w.add(new THREE.CylinderGeometry(.03,.03,9,24).rotateZ(PI/2),ch,2.9,1.27,.6);w.add(new THREE.SphereGeometry(.055,32,24),ch,-1.6,1.27,.6);
   for(const x of[-.62,.62]){w.add(new RoundedBoxGeometry(.15,.3,.08,4,.025),m(YEL,.3,0,{clearcoat:1}),x,1.1,.64);w.add(new THREE.TorusGeometry(.05,.013,12,40).rotateY(PI/2),ch,x,1.27,.6)}
   // isabetler
   w.hits=[[.93,.62,0],[-.52,.5,2],[.5,-.33,3],[-.4,-.28,4],[.31,.27,5],[-.05,.35,6],[.13,-.24,7]].map(([x,y])=>{const r=Math.hypot(x,y);let i=0;while(i<8&&r<rad(i))i++;const g=new THREE.Group();g.position.set(x,y,zz(i)+.006);w.body.add(g);
     w.add(new THREE.CircleGeometry(.03,24),m('#04120e',1),0,0,.001,g);w.many(new THREE.ConeGeometry(.012,.045,3),pap(i<4?'#f3ffe9':'#ffb08a'),11,(o,k,a)=>{o.position.set(cos(a)*.036,sin(a)*.036,.012);o.rotation.z=a-PI/2;o.rotateX(.9);o.scale.setScalar(.8+(k*7%5)/8)},g);return g});
   // plak hedefler
   const clay=lathe([[0,.05],[.1,.05],[.115,.035],[.15,.035],[.16,.02],[.2,-.01],[.215,-.035],[.2,-.035],[.15,.0],[0,.02]],96),cm=m(ORANGE,.55,0,{clearcoat:.4});
   w.clays=[[-1.42,.55,.75,1],[1.3,-.95,1.05,1.15],[-1.2,-1.12,.35,.8]].map(([x,y,q,s])=>{const o=w.add(clay,cm,x,y,q);o.scale.setScalar(s);o.userData={x,y};return o});
   w.door(new THREE.CircleGeometry(.14,64)).position.z=-.02;
   let n0=0,kick=0;w.upd=(d,t,dw,dt)=>{const n=still.matches?9:Math.floor(clamp((dw+.05)/.8)*7+.001);if(n>n0)kick=1;n0=n;kick=Math.max(0,kick-dt*4);
     w.hits.forEach((h,i)=>{const s=i<n?1:0;h.scale.setScalar(Math.max(.0001,h.scale.x+(s-h.scale.x)*Math.min(1,dt*22+(still.matches?1:0))))});w.body.rotation.x=-kick*.035*cos(t*40);
     w.clays.forEach((c,i)=>{c.position.y=c.userData.y+sin(t*.8+i*2)*.06;c.rotation.set(-.7+sin(t*.5+i)*.25,.5*i,t*(1+i*.4))})}}

  // 4 1997 bilgisayarı ---------------------------------------------------
  {const w=worlds[4],m=w.mat,bj=m('#e6d9bd',.5,0,{bumpMap:noise(7,200,255,12000,1.2),bumpScale:.35,clearcoat:.12}),bd=m('#cdbd9c',.55),dark=m('#241a1f',.45,.1),ch=m('#e9e6ea',.2,1);
   const rr=(a,b,q,S0=THREE.Shape)=>{const s=new S0(),x=a/2,y=b/2;s.moveTo(-x+q,-y);s.lineTo(x-q,-y);s.quadraticCurveTo(x,-y,x,-y+q);s.lineTo(x,y-q);s.quadraticCurveTo(x,y,x-q,y);s.lineTo(-x+q,y);s.quadraticCurveTo(-x,y,-x,y-q);s.lineTo(-x,-y+q);s.quadraticCurveTo(-x,-y,-x+q,-y);return s};
   const mon=new THREE.Group();w.body.add(mon);
   // kasa ve ekran çerçevesi
   {const s=rr(2.16,1.86,.12);s.holes.push(rr(1.62,1.26,.17,THREE.Path));const g=extr(s,.22,.03,5,16);const q=w.add(g,bj,0,0,-.06,mon);const p=g.attributes.position;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))>.95||Math.abs(p.getY(i))>.72)p.setY(i,p.getY(i)-.075);g.computeVertexNormals()}
   {const s=rr(1.66,1.3,.17);s.holes.push(rr(1.49,1.13,.15,THREE.Path));w.add(extr(s,.05,.025,4,16),dark,0,0,-.05,mon)}
   w.add(new RoundedBoxGeometry(2.14,1.84,.5,6,.1),bj,0,-.075,-.36,mon);w.add(new RoundedBoxGeometry(1.72,1.46,.62,6,.16),bj,0,-.06,-.82,mon);w.add(new RoundedBoxGeometry(1.1,.96,.5,6,.14),bd,0,-.06,-1.16,mon);
   w.many(new RoundedBoxGeometry(.9,.022,.06,2,.008),dark,7,(o,i)=>o.position.set(0,.86,-.24-i*.055),mon);
   w.many(new THREE.CylinderGeometry(.034,.036,.05,28).rotateX(PI/2),bd,4,(o,i)=>o.position.set(.36+i*.115,-.815,.2),mon);
   w.add(new RoundedBoxGeometry(.13,.075,.06,3,.02),bd,.9,-.815,.2,mon);w.led=w.add(new THREE.SphereGeometry(.018,16,12),m('#3dff6a',.3,0,{emissive:'#2bff5a',emissiveIntensity:2.5}),.78,-.815,.2,mon);
   w.add(new THREE.PlaneGeometry(.46,.1),m('#fff',.4,0,{transparent:true,map:tex(512,(g,q)=>{g.scale(1,q/111);g.font='800 84px Anybody';g.textBaseline='middle';g.fillStyle=INK;g.fillText('Detay 1997',4,58,500)})}),-.72,-.815,.196,mon).castShadow=false;
   w.add(lathe([[0,-1.26],[.62,-1.26],[.66,-1.23],[.62,-1.17],[.34,-1.1],[.3,-.98],[0,-.98]],96).rotateX(-PI/2),bj,0,0,-.4,mon);
   w.door(new THREE.ShapeGeometry(rr(1.52,1.16,.15),16),mon);w.portal.position.z=-.005;
   w.glass(new THREE.SphereGeometry(3,64,32,0,T,0,Math.asin(1/3)).rotateX(PI/2).scale(1,.8,1),{iridescence:0,envMapIntensity:.8},-2.95,mon);
   // klavye
   const kb=new THREE.Group();kb.position.set(-.08,-1.3,.72);kb.rotation.set(.62,0,0);w.body.add(kb);w.add(new RoundedBoxGeometry(1.95,.66,.1,5,.04),bj,0,0,0,kb);
   const cap=new RoundedBoxGeometry(.098,.098,.07,3,.02),rows=[[15,0],[15,.02],[14,.05],[13,.09]];
   rows.forEach(([n,off],j)=>w.many(cap,j?m('#f4ebd6',.45):bd,n,(o,i)=>o.position.set(-.86+off+i*.119,.22-j*.115,.07),kb));
   w.add(new RoundedBoxGeometry(.72,.098,.07,3,.02),m('#f4ebd6',.45),-.05,-.24,.07,kb);w.many(cap,m('#f4ebd6',.45),6,(o,i)=>o.position.set(i<3?-.86+i*.13:.42+(i-3)*.13,-.24,.07),kb);w.add(cap,m(ORANGE,.35,0,{clearcoat:.6}),.86,-.24,.072,kb);
   // disket ve CD
   const flop=(c,x,y,q,rz,t)=>{const g=new THREE.Group();g.position.set(x,y,q);w.body.add(g);g.userData={y,rz};w.add(new RoundedBoxGeometry(.5,.52,.032,4,.014),m(c,.42,0,{clearcoat:.4}),0,0,0,g);w.add(new RoundedBoxGeometry(.25,.17,.04,3,.008),ch,.03,.175,0,g);w.add(new THREE.BoxGeometry(.05,.11,.044),dark,.09,.175,0,g);
     w.add(new THREE.PlaneGeometry(.38,.24),m('#fff8ea',.7,0,{map:tex(512,(k,a)=>{k.fillStyle='#fff8ea';k.fillRect(0,0,a,a);k.fillStyle=c;k.fillRect(0,0,a,90);k.scale(1,1.58);k.fillStyle=INK;k.font='700 74px "Instrument Sans"';k.fillText(t,34,150,440);k.fillRect(34,190,440,3);k.fillRect(34,240,440,3)})}),0,-.1,.0175,g);return g};
   w.fl=[flop('#2436e0',-1.42,.5,.35,.22,metin.disket[0]),flop('#ff4f93',1.42,-.95,.75,-.25,metin.disket[1])];
   const cd=new THREE.Group();cd.position.set(1.3,.98,.3);w.body.add(cd);w.cd=cd;
   w.add(extr(ringShape(.4,.13),.008,.003,2,96),m('#f3f0ff',.13,1),0,0,0,cd);
   w.add(new THREE.RingGeometry(.15,.39,128),m('#fff',.16,.55,{clearcoat:1,map:tex(1024,(g,q)=>{const c=g.createConicGradient(0,q/2,q/2),a=['#f4f0fb','#ff9ad0','#ffd873','#a6ffb0','#7fe0ff','#b79bff','#f4f0fb','#cfcbd8'];for(let i=0;i<=16;i++)c.addColorStop(i/16,a[i%8]);g.fillStyle=c;g.fillRect(0,0,q,q);g.strokeStyle='rgba(255,255,255,.16)';for(let i=80;i<510;i+=9){g.beginPath();g.arc(q/2,q/2,i,0,T);g.stroke()}})}),0,0,.0125,cd);w.add(extr(ringShape(.13,.05),.006,.003,2,64),m('#fff',.1,0,{transparent:true,opacity:.45}),0,0,0,cd);
   w.upd=(d,t)=>{w.fl.forEach((g,i)=>{g.position.y=g.userData.y+sin(t*.9+i*2)*.05;g.rotation.set(.12*sin(t*.6+i),-.35+.2*sin(t*.5+i*2),g.userData.rz)});cd.position.y=.98+sin(t*.7)*.05;cd.rotation.set(-.3+.2*sin(t*.8),-.5+.35*sin(t*.55),t*.6);w.led.material.emissiveIntensity=still.matches||t%2<1.6?2.5:.3}}

  // 5 Göz ----------------------------------------------------------------
  {const w=worlds[5],m=w.mat,R=1.02,r0=.5,zc=-Math.sqrt(R*R-r0*r0);
   const g=new THREE.Group();g.position.z=zc;w.body.add(g);
   w.add(new THREE.SphereGeometry(R,128,96,0,T,Math.asin(r0/R)).rotateX(PI/2),m('#fff4f6',.16,0,{clearcoat:1,clearcoatRoughness:.03}),0,0,0,g);
   const iris=tex(2048,(c,s)=>{c.translate(s/2,s/2);const k=s/2/.52;c.fillStyle='#06306e';c.fillRect(-s,-s,2*s,2*s);
     const cols=['#1f8fe8','#3fb2ff','#74d0ff','#a9e6ff','#0f62c4','#d6f5ff'];
     for(let i=0;i<1500;i++){const a=Math.random()*T,q=Math.random(),r1=k*(.2+q*.1),r2=k*(.3+Math.random()*.2);c.strokeStyle=cols[Math.random()*6|0];c.globalAlpha=.25+Math.random()*.6;c.lineWidth=1.5+Math.random()*5;c.beginPath();c.moveTo(cos(a)*r1,sin(a)*r1);const b=a+(Math.random()-.5)*.1;c.quadraticCurveTo(cos(b)*(r1+r2)/2,sin(b)*(r1+r2)/2,cos(a)*r2,sin(a)*r2);c.stroke()}
     c.globalAlpha=1;for(let i=0;i<150;i++){const a=i/150*T,q=k*(.27+Math.random()*.05);c.strokeStyle='#c8f1ff';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(cos(a)*k*.2,sin(a)*k*.2);c.lineTo(cos(a)*q,sin(a)*q);c.stroke()}
     const l=c.createRadialGradient(0,0,k*.36,0,0,k*.52);l.addColorStop(0,'rgba(43,11,31,0)');l.addColorStop(.7,'rgba(43,11,31,.65)');l.addColorStop(1,INK);c.fillStyle=l;c.fillRect(-s,-s,2*s,2*s)});
   w.add(new THREE.RingGeometry(.195,.52,128,4),m('#fff',.5,0,{map:iris,bumpMap:iris,bumpScale:3}),0,0,-zc-.002,g).castShadow=false;
   w.add(new THREE.TorusGeometry(.2,.012,12,96),m(INK,.4),0,0,-zc,g);
   const door=new THREE.Group();door.position.z=-zc-.004;g.add(door);w.door(new THREE.CircleGeometry(.2,64),door);
   const cr=.66;w.glass(new THREE.SphereGeometry(cr,96,40,0,T,0,Math.asin(.53/cr)).rotateX(PI/2),{iridescence:.2,envMapIntensity:.8},-zc-Math.sqrt(cr*cr-.53*.53)-.02,g);
   const skin=m('#ff7fb2',.34,0,{clearcoat:.7,clearcoatRoughness:.2,side:2}),Rl=1.1;
   const lid=(up)=>{const q=new THREE.Group();q.position.z=zc;w.body.add(q);const s=new THREE.Group();q.add(s);
     w.add(new THREE.SphereGeometry(Rl,96,48,0,T,0,PI/2),skin,0,0,0,s);w.add(new THREE.TorusGeometry(Rl-.005,.045,20,160).rotateX(PI/2),skin,0,0,0,s);if(!up)s.rotation.x=PI;return q};
   w.up=lid(1);w.lo=lid(0);
   const lash=(a,L)=>{const p=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(0,-.02*L,.16*L),new THREE.Vector3(0,.1*L,.33*L),new THREE.Vector3(0,.3*L,.44*L)]),t=new THREE.TubeGeometry(p,20,.03,10);const q=t.attributes.position,v=new THREE.Vector3();for(let i=0;i<=20;i++){const c=p.getPoint(i/20);for(let j=0;j<=10;j++){const x=i*11+j;v.fromBufferAttribute(q,x).sub(c).multiplyScalar(1-.93*Math.pow(i/20,1.3)).add(c);q.setXYZ(x,v.x,v.y,v.z)}}t.computeVertexNormals();const o=w.add(t,m(INK,.25,0,{clearcoat:1}),sin(a)*Rl,.01,cos(a)*Rl,w.up);o.rotation.y=a};
   for(let i=0;i<15;i++){const a=(i-7)*.155;lash(a,1-.25*Math.abs(i-7)/7)}
   const gem=new THREE.SphereGeometry(1,48,32);
   w.upd=(d)=>{const k=1-ease(clamp(d*2.5)),open=still.matches?1:Math.max(0,1-blink);g.rotation.set(-look[1]*-.24*k,look[0]*.36*k,0);w.up.rotation.x=-.62*open-look[1]*-.08*open+.1;w.lo.rotation.x=.5*open-.1*0+.1}}

  // 6 Çevirmeli telefon --------------------------------------------------
  {const w=worlds[6],m=w.mat,pk=m('#ff4f93',.2,0,{clearcoat:1,clearcoatRoughness:.04}),chrome=m('#f4e9ee',.14,1),yel=m(YEL,.26,0,{clearcoat:1});
   const G=new THREE.Group();G.scale.setScalar(.94);G.position.set(-.12,-.22,0);w.body.add(G);
   const b=new THREE.Shape();b.moveTo(-1.3,-1.12);b.quadraticCurveTo(-1.32,-1.28,-1.12,-1.28);b.lineTo(1.12,-1.28);b.quadraticCurveTo(1.32,-1.28,1.3,-1.12);b.quadraticCurveTo(1.22,.3,.86,.98);b.quadraticCurveTo(.78,1.12,.6,1.12);b.lineTo(-.6,1.12);b.quadraticCurveTo(-.78,1.12,-.86,.98);b.quadraticCurveTo(-1.22,.3,-1.3,-1.12);
   w.add(extr(b,.42,.1,10,40),pk,0,0,-.75,G);
   w.add(lathe([[0,-.2],[1.02,-.2],[1.05,-.16],[1.05,-.13],[1,-.1],[.94,-.1],[.93,-.13],[0,-.13]],160),chrome,0,0,0,G);
   const hole=i=>PI/3-.12+i*(T/12.4);
   w.add(new THREE.CircleGeometry(.93,128),m('#fff',.45,0,{map:tex(2048,(g,s)=>{const k=s/2/.93;g.fillStyle='#fff6fa';g.fillRect(0,0,s,s);g.translate(s/2,s/2);for(let i=0;i<10;i++){const a=hole(i);g.font=`800 ${k*.17}px Anybody`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.fillText((i+1)%10,cos(a)*.7*k,-sin(a)*.7*k+k*.01)}})}),0,0,-.125,G);
   const fs=ringShape(.905);for(let i=0;i<10;i++){const a=hole(i);fs.holes.push(new THREE.Path().absarc(cos(a)*.7,sin(a)*.7,.135,0,T,true))}
   w.dial=w.add(extr(fs,.045,.014,4,64),yel,0,0,-.06,G);
   w.add(lathe([[0,.07],[.3,.07],[.36,.05],[.39,.02],[.39,0]],128),chrome,0,0,0,G);
   w.add(new THREE.CircleGeometry(.29,96),m('#fff',.3,0,{clearcoat:1,map:tex(1024,(g,s)=>{g.fillStyle=ORANGE;g.fillRect(0,0,s,s);g.font='800 250px Anybody';g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.fillText('Detay',s/2,s/2+10)})}),0,0,.073,G);
   const st=new THREE.Group();st.rotation.z=-.3;G.add(st);w.add(new THREE.CapsuleGeometry(.032,.42,8,20).rotateZ(PI/2),chrome,.8,0,.05,st);w.add(new RoundedBoxGeometry(.08,.09,.2,4,.03),chrome,1.02,0,-.03,st);
   // ahize
   const hs=new THREE.Group();hs.position.set(0,1.42,-.42);hs.rotation.z=.05;G.add(hs);w.hs=hs;
   const hc=new THREE.CatmullRomCurve3([[-1.02,-.1,.05],[-.75,.17,0],[-.3,.27,0],[.3,.27,0],[.75,.17,0],[1.02,-.1,.05]].map(p=>new THREE.Vector3(...p)));w.add(new THREE.TubeGeometry(hc,80,.145,28),pk,0,0,0,hs);
   for(const s of[-1,1]){const c=new THREE.Group();c.position.set(s*1.03,-.1,.04);c.rotation.set(PI/2,s*-.35,0);hs.add(c);w.add(lathe([[0,-.17],[.16,-.17],[.23,-.12],[.27,0],[.33,.12],[.335,.19],[.31,.22],[0,.22]],96,.9),pk,0,0,0,c);w.add(lathe([[.336,.125],[.35,.14],[.35,.17],[.336,.185]],96),chrome,0,0,0,c)}
   for(const x of[-.52,.52])w.add(new RoundedBoxGeometry(.24,.3,.34,5,.07),chrome,x,1.25,-.5,G);
   // kordon
   const pts=[],path=new THREE.CatmullRomCurve3([[1.14,1.2,-.42],[1.62,.75,-.5],[1.62,-.2,-.5],[1.5,-1,-.55],[1.15,-1.15,-.6]].map(p=>new THREE.Vector3(...p)));const fr=path.computeFrenetFrames(900);for(let i=0;i<=900;i++){const u=i/900,p=path.getPointAt(u),a=u*T*46;pts.push(p.add(fr.normals[i].clone().multiplyScalar(cos(a)*.075)).add(fr.binormals[i].clone().multiplyScalar(sin(a)*.075)))}
   w.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),1800,.02,8),yel,0,0,0,G);
   w.upd=(d,t)=>{w.dial.rotation.z=-dialA;hs.position.y=1.42+(busy?.05*Math.abs(sin(t*30))*.25:0)}}
}

function size(){
  W=innerWidth;H=innerHeight;const m=W<=760;wide=m?0:1;
  cx=m?W/2:W*.735;cy=m?64+(H*.43-64)/2:H*.54;A=m?Math.min(W*.31,(H*.43-64)*.4):Math.min(W*.185,H*.335);
  Rc=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy))/A*1.04;
  if(R3){R3.setPixelRatio(Math.min(devicePixelRatio||1,W>1700?1.5:2)*quality);R3.setSize(W,H,false)}
}
// Sahnede durma payı; ilk sahne kaydırır kaydırmaz yaklaşmaya başlar
const DWELL=.4,dwell=i=>i?DWELL:.05,D=6.5,fit=[.95,.92,1.12,.98,.75,1.02,.8];
function raw(){const y=scrollY;let i=0;while(i<N&&stops[i+1].offsetTop<=y+1)i++;return i+(i<N?clamp((y-stops[i].offsetTop)/stops[i].offsetHeight):0)}
const cover=i=>Rc/(S[i].p*fit[i]);
const V=new THREE.Vector3();
function render(i,d,dw,dt){
  const pr=R3.getPixelRatio();R3.setClearColor(S[i].bg);R3.state.buffers.stencil.setClear(i);R3.clear(true,true,true);
  let k=Math.pow(i<N?cover(i):1,d),px=cx,py=cy;
  for(let j=i;j<=N&&j<i+3;j++){
    const w=worlds[j],c=S[j],main=j===i,dj=main?d:0;
    if(!main)R3.clearDepth();
    const flat=main?1-ease(clamp(d*1.7)):1,sway=still.matches?0:1,am=wide?1:.8;
    const yaw=(c.yaw*am+(mouse[0]*.16+sin(time*.45)*.05)*sway)*flat,pit=(c.pitch*am+(mouse[1]*.1+cos(time*.37)*.03)*sway)*flat;
    const a=A*fit[j]*k,dist=D*A/a;w.cam.position.set(sin(yaw)*cos(pit),sin(pit),cos(yaw)*cos(pit)).multiplyScalar(dist);w.cam.lookAt(0,0,0);
    w.cam.fov=2*Math.atan(H/A/2/D)*180/PI;w.cam.aspect=W/H;w.cam.near=dist*.04;w.cam.far=dist*4+30;w.cam.setViewOffset(W,H,W/2-px,H/2-py,W,H);
    w.upd(dj,time,main?dw:-.05,dt);
    const u=w.bg.material.uniforms;u.c.value.set(px*pr,(H-py)*pr);u.r.value=Rc*A*pr*Math.max(k,.02)*.92;
    if(main||!w.warm){w.key.shadow.needsUpdate=true;w.warm=1}
    R3.render(w.scene,w.cam);
    if(j===N)break;
    w.portal.getWorldPosition(V).project(w.cam);px=(V.x+1)/2*W;py=(1-V.y)/2*H;
    k=k*fit[j]*c.p/Rc;if(k*A<1.2)break;
  }
  const w=worlds[i];if(w.link){const g=clamp(1-d*1.6);for(const[a,b]of w.link){for(const q of[a,b]){q.material.userData.e??=q.material.envMapIntensity;q.material.envMapIntensity=q.material.userData.e*g}a.updateWorldMatrix(true,false);b.matrix.copy(a.matrixWorld);b.matrixWorldNeedsUpdate=true}if(g)R3.render(w.over,w.cam)}
}
function draw(dt){
  const i=Math.min(N,Math.floor(z+1e-4)),f=clamp(z-i),dw=clamp(f/dwell(i));let d=i<N?clamp((f-dwell(i))/(1-dwell(i))):0;
  d=still.matches?0:d*d*(3-2*d)*.7+d*.3;
  // Henüz kaydırılmadıysa kamera arada bir hafifçe yaklaşıp geri çekilir
  const nudge=!still.matches&&z<.01&&time>2.5?.07*Math.pow(Math.max(0,sin((time-2.5)*1.25)),2):0;
  if(R3)render(i,Math.max(d,nudge),dw,dt);
  let mag=Math.pow(i<N?cover(i):1,d);for(let j=0;j<i;j++)mag*=cover(j);
  const s=(mag<10?Math.round(mag*10)/10:Number(mag.toPrecision(mag<1000?2:3))).toLocaleString(metin.yerel,mag<1e6?{maximumFractionDigits:1}:{notation:'compact',maximumFractionDigits:1})+'×';
  if(s!==lastMag)$('mag').textContent=lastMag=s;
  copies.forEach((c,j)=>{let o=j===i?1-clamp(d*5):j===i+1?clamp((d-.86)/.14):0;c.style.opacity=o;c.classList.toggle('on',o>.6);
    if(o>0){const w=j===i?(j||still.matches?1:ease(clamp(intro*1.3))):o;heads[j].style.fontVariationSettings=`"wdth" ${(56+w*46+(j===i?d*120:0)).toFixed(1)}`}});
  const r=document.documentElement.style;r.setProperty('--nav',i===N?1:clamp(Math.max(1-d*7,(d-.9)*10)).toFixed(2));
  const col=d>.8&&i<N?i+1:i;if(col!==lastC){lastC=col;r.setProperty('--fg',S[col].fg);r.setProperty('--bg',S[col].ui);r.background=S[col].bg}
}
let slow=0;
let prev=0,nextBlink=3,busy=false;
function tick(now){
  const gap=now-prev,dt=Math.min(.05,gap/1000);prev=now;
  // Yavaş ekran kartında çözünürlüğü kademeli düşür
  if(gap<400){slow=clamp(slow+(gap>27?1:-1.5),0,45);if(slow===45&&quality>.5){quality-=.17;slow=0;size()}}
  if(still.matches){z=Math.floor(raw()+.5-1e-6);intro=1}
  else{time+=dt;intro=Math.min(1,intro+dt/1.8);const t=raw();z+=(t-z)*(1-Math.exp(-dt*8));if(Math.abs(t-z)<1e-4)z=t;
    spin+=dt*.5+(z-lastZ)*9;lastZ=z;
    let tx=sin(time*.7)*.7-.3,ty=sin(time*.43)*.4;
    if(ptr){tx=clamp((ptr[0]-cx)/(W*.45),-1,1);ty=clamp((ptr[1]-cy)/(H*.45),-1,1);mouse[0]+=(ptr[0]/W*2-1-mouse[0])*dt*4;mouse[1]+=(ptr[1]/H*2-1-mouse[1])*dt*4}
    look[0]+=(tx-look[0])*dt*7;look[1]+=(ty-look[1])*dt*7;
    if(time>nextBlink+.3)nextBlink=time+2.5+Math.random()*3;blink=time>nextBlink?sin((time-nextBlink)/.3*PI):0;
  }
  draw(dt);requestAnimationFrame(tick);
}
addEventListener('pointermove',e=>ptr=e.pointerType==='mouse'?[e.clientX,e.clientY]:null);
addEventListener('resize',size);
// Kaydırma ipuçları: ilk ekranda hep, diğer sahnelerde birkaç saniye beklenince
const dots=[...document.querySelectorAll('.dots a')];let idle=0;
const cue=()=>{$('cue').classList.toggle('off',scrollY>24);$('hint').classList.add('off');clearTimeout(idle);
  const q=raw(),n=Math.min(N,Math.round(q));dots.forEach((a,i)=>i===n?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  if(scrollY>24&&q<N-.02)idle=setTimeout(()=>$('hint').classList.remove('off'),2500)};
addEventListener('scroll',cue,{passive:true});
const go=i=>scrollTo({top:stops[i].offsetTop+(i===3?stops[3].offsetHeight*DWELL*.85:0),behavior:still.matches?'auto':'smooth'});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const i=stops.findIndex(s=>s.id===a.hash.slice(1));if(i>=0){e.preventDefault();go(i)}});
copies.forEach((c,i)=>c.addEventListener('focusin',()=>{if(!c.classList.contains('on'))go(i)}));
// Adresi kopyalayınca kadran bir tur döner
$('copy').onclick=async()=>{const b=$('copy');b.dataset.t??=b.textContent;let ok=false;try{await navigator.clipboard.writeText('info@detaymultimedia.com');ok=true}catch(e){}
  b.textContent=ok?metin.kopyalandi:metin.kopyalanamadi;setTimeout(()=>b.textContent=b.dataset.t,2600);
  if(busy||still.matches)return;busy=true;
  const move=(to,ms)=>new Promise(r=>{const a=dialA,t0=performance.now();(function f(n){const u=clamp((n-t0)/ms);dialA=a+(to-a)*ease(u);u<1?requestAnimationFrame(f):r()})(t0)});
  await move(4.6,520);await move(0,620);busy=false};
size();const h=stops.findIndex(s=>'#'+s.id===location.hash);if(h>0)scrollTo(0,stops[h].offsetTop);z=raw();lastZ=z;
if(R3){try{for(const w of worlds)R3.compile(w.scene,w.cam)}catch(e){}$('c').classList.add('in')}
cue();
requestAnimationFrame(t=>{prev=t;tick(t)});
})();
