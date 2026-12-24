import * as T from 'three';
import {F} from './poses.js';
export const has=id=>!!F[id], rule=id=>F[id]?.j||'';
const V=(a)=>new T.Vector3(...a),lp=(a,b,k)=>a+(b-a)*k,D=Math.PI/180;
const at=(v,k)=>typeof v==='number'?v:Array.isArray(v)?(Array.isArray(v[0])?v[0].map((x,i)=>lp(x,v[1][i],k)):v.length===2?lp(v[0],v[1],k):v):v;
const slerp=(v,k)=>{if(!Array.isArray(v[0]))return V(v).normalize();const a=V(v[0]).normalize(),b=V(v[1]).normalize(),w=Math.acos(T.MathUtils.clamp(a.dot(b),-1,1));if(w<1e-4)return a;const s=Math.sin(w);return a.multiplyScalar(Math.sin((1-k)*w)/s).addScaledVector(b,Math.sin(k*w)/s).normalize()};
const UA=.29,FA=.32,TH=.43,SH=.43;
const BODY=0xb9bec4,SKIN=0xcfd3d7,MUS=0xa3a9b0,HOT=0xe0342c,WARM=0xf0a49a,GEAR=0x5d646c,PAD=0x2c3035,IRON=0x25282c;
let ren,scene,cam,geo={},mats={},pool,dyn,cur;
const mat=(c,o={})=>mats[c+JSON.stringify(o)]??=new T.MeshStandardMaterial({color:c,roughness:.72,metalness:.02,...o});
export const init=()=>{if(ren)return true;try{ren=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(e){return false}
  ren.setPixelRatio(1);scene=new T.Scene();cam=new T.PerspectiveCamera(26,1,.1,30);
  scene.add(new T.HemisphereLight(0xffffff,0x7d8288,1.9));const s=new T.DirectionalLight(0xffffff,2.2);s.position.set(2.5,4,3);scene.add(s);const f=new T.DirectionalLight(0xffffff,.8);f.position.set(-3,2,-2);scene.add(f);
  geo.s=new T.SphereGeometry(1,24,16);geo.c=new T.CylinderGeometry(1,1,1,18);geo.b=new T.BoxGeometry(1,1,1);geo.t={};pool=new T.Group();dyn=[];scene.add(pool);return true};
// ---- drawing primitives, rebuilt every frame from a mesh pool ----
let used=0;const mesh=(g,m)=>{let x=dyn[used];if(!x){x=new T.Mesh(g,m);x.matrixAutoUpdate=true;dyn.push(x);pool.add(x)}used++;x.geometry=g;x.material=m;x.visible=true;x.quaternion.identity();return x};
const UP=new T.Vector3(0,1,0);
const ball=(p,r,m)=>{const x=mesh(geo.s,m);x.position.copy(p);typeof r==='number'?x.scale.setScalar(r):x.scale.set(...r);return x};
const taper=(a,b,r1,r2,m)=>{const k=(r2/r1).toFixed(2),g=geo.t[k]??=new T.CylinderGeometry(+k,1,1,20,1,true),x=mesh(g,m),d=b.clone().sub(a),n=d.length();x.position.copy(a).addScaledVector(d,.5);x.scale.set(r1,n,r1);x.quaternion.setFromUnitVectors(UP,d.divideScalar(n||1));ball(a,r1,m);ball(b,r2,m)};
const rod=(a,b,r,m)=>{const x=mesh(geo.c,m),d=b.clone().sub(a),n=d.length()||.001;x.position.copy(a).addScaledVector(d,.5);x.scale.set(r,n,r);x.quaternion.setFromUnitVectors(UP,d.divideScalar(n));return x};
const box=(p,s,m,q)=>{const x=mesh(geo.b,m);x.position.copy(p);x.scale.set(...s);if(q)x.quaternion.copy(q);return x};
// an ellipsoid whose long axis runs along dir and whose flat side faces out
const blob=(p,dir,out,r,m)=>{const x=mesh(geo.s,m),y=dir.clone().normalize(),z=out.clone().addScaledVector(y,-out.dot(y)).normalize(),h=new T.Vector3().crossVectors(y,z);x.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(h,y,z));x.position.copy(p);x.scale.set(...r)};
const ik=(A,B,l1,l2,pole)=>{const d=B.clone().sub(A);let n=d.length();const m=Math.min(n,l1+l2-.004);d.divideScalar(n||1);const a=(l1*l1-l2*l2+m*m)/(2*m),h=Math.sqrt(Math.max(0,l1*l1-a*a)),q=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return[A.clone().addScaledVector(d,a).addScaledVector(q,h),A.clone().addScaledVector(d,m),q]};
export const solve=(f,k)=>{ // joint positions for progress k (0 start, 1 finish)
  const pitch=at(f.pitch||0,k),low=f.low?at(f.low,k):pitch,yaw=at(f.twist||0,k);let P;
  if(f.nordic){const a=at(f.nordic,k)*D;P=new T.Vector3(0,.07+TH*Math.cos(a),TH*Math.sin(a))}else P=V(at(f.P,k));
  const Rl=new T.Quaternion().setFromEuler(new T.Euler(low*D,0,0)),Ru=new T.Quaternion().setFromEuler(new T.Euler(pitch*D,yaw*D,0,'XYZ'));
  const l=v=>V(v).applyQuaternion(Rl),u=v=>V(v).applyQuaternion(Ru),W=P.clone().add(l([0,.17,0])),S0=W.clone().add(u([0,.34,0])),sh=f.sh?(Array.isArray(f.sh[0])?at(f.sh,k):f.sh):[0,0];
  const o={P,W,S0,l,u,Ru,Rl,arm:{},leg:{}};const lk=at(f.look||0,k);
  const hu=u([0,1,0]);const HQ=new T.Quaternion().setFromEuler(new T.Euler(lk*D,0,0)).multiply(Ru);o.neck=S0.clone().addScaledVector(hu,.05);o.head=o.neck.clone().add(V([0,.155,.025]).applyQuaternion(HQ));o.HQ=HQ;
  const barP=f.o==='hipbar'?P.clone().add(l([0,.02,.135])):null;o.hipbar=barP;
  for(const[s,x]of[['L',1],['R',-1]]){
    const a=f.arm[s],A=S0.clone().add(u([.185*x,-.01+sh[0],sh[1]]));let E,H,q;
    if(a.u){const U=slerp(a.u,k),Lo=slerp(a.l,k);E=A.clone().addScaledVector(U,UA);H=E.clone().addScaledVector(Lo,FA);
      const e=[0,1].map(i=>{const uu=slerp(a.u,i),ll=slerp(a.l,i);return[uu,ll.addScaledVector(uu,-ll.dot(uu))]}).sort((m,n)=>n[1].length()-m[1].length())[0];
      const turn=new T.Quaternion().setFromUnitVectors(e[0],U);q=e[1].clone().applyQuaternion(turn).normalize();const now=Lo.clone().addScaledVector(U,-Lo.dot(U));if(now.length()>.3)q=now.normalize()}
    else{const t=a.c?S0.clone().add(u([a.c[0],a.c[1],a.c[2]])):a.b?barP.clone().add(V([a.b*x,0,0])):V(at(a.t,k)),r=ik(A,t,UA,FA,V(at(a.p,k)));E=r[0];H=r[1];q=r[2].negate()}
    o.arm[s]={A,E,H,q};
    const g=f.leg[s],hp=P.clone().add(l([.095*x,-.02,0]));let K,N,fr;
    if(g.u){const U=slerp(g.u,k),Lo=slerp(g.l,k);K=hp.clone().addScaledVector(U,TH);N=K.clone().addScaledVector(Lo,SH);const c=Lo.clone().addScaledVector(U,-Lo.dot(U)).negate();const hint=l([0,0,1]);hint.addScaledVector(U,-hint.dot(U));fr=c.length()>.25?c.normalize():hint.normalize()}
    else{const t=V(at(g.t,k));if(f.lift&&Array.isArray(g.t[0]))t.y+=f.lift*Math.sin(Math.PI*k);const r=ik(hp,t,TH,SH,V(at(g.p,k)));K=r[0];N=r[1];fr=r[2]}
    o.leg[s]={hp,K,N,fr,g}}
  return o};
const body=(f,o)=>{const hi=new Set(f.hi),lo=new Set(f.lo),M=n=>mat(hi.has(n)?HOT:lo.has(n)?WARM:MUS),B=mat(BODY),u=o.u,l=o.l,R=o.Ru;
  const upX=u([1,0,0]),upY=u([0,1,0]),upZ=u([0,0,1]),loY=l([0,1,0]),loZ=l([0,0,1]);const up=(x,y,z)=>o.S0.clone().add(u([x,y,z])),lw=(x,y,z)=>o.P.clone().add(l([x,y,z]));
  const mid=o.W.clone().add(u([0,.03,0])).add(o.P.clone().add(l([0,.2,0]))).multiplyScalar(.5);
  blob(up(0,-.15,0),upY,upZ,[.158,.205,.108],B);blob(mid,upY.clone().add(loY),upZ.clone().add(loZ),[.128,.15,.092],B);blob(lw(0,.02,0),loY,loZ,[.15,.125,.105],B);blob(up(0,-.02,-.01),upX,upZ,[.05,.165,.055],B);
  taper(up(0,0,-.01),o.neck.clone().add(V([0,.06,.012]).applyQuaternion(o.HQ)),.056,.05,B);blob(o.head,V([0,1,0]).applyQuaternion(o.HQ),V([0,0,1]).applyQuaternion(o.HQ),[.076,.112,.093],mat(SKIN));
  ball(o.head.clone().add(V([0,-.012,.092]).applyQuaternion(o.HQ)),.015,mat(SKIN));
  for(const x of[1,-1]){
    blob(up(.078*x,-.085,.082),u([1*x,.32,0]),upZ.clone().addScaledVector(upX,.35*x),[.058,.088,.036],M('pecs'));
    blob(up(.112*x,-.205,-.045),u([-.32*x,1,0]),u([.75*x,0,-1]),[.052,.135,.042],M('lats'));
    blob(up(.062*x,-.105,-.088),u([.25*x,1,0]),upZ.clone().negate(),[.05,.09,.028],M('upback'));
    blob(up(.036*x,-.19,-.096),u([.42*x,1,0]),upZ.clone().negate(),[.026,.1,.022],M('ltraps'));
    blob(up(.075*x,.028,-.025),u([1*x,-.32,0]),upY,[.036,.088,.03],M('traps'));
    blob(up(.108*x,-.29,.025),u([-.2*x,1,.1]),u([1*x,0,.5]),[.044,.1,.034],M('obl'));
    blob(lw(.036*x,.15,-.082),loY,loZ.clone().negate(),[.028,.1,.026],M('lowback'));
    for(const[i,y]of[-.235,-.3].entries())blob(up(.034*x,y,.083-i*.004),upY,upZ,[.03,.03,.023],M('abs'));
    blob(lw(.034*x,.095,.083),loY,loZ,[.03,.05,.022],M('abs'))}
  for(const[s,x]of[['L',1],['R',-1]]){const{A,E,H,q}=o.arm[s],U=E.clone().sub(A).normalize(),Lo=H.clone().sub(E).normalize(),b=q.clone(),t=b.clone().negate();
    taper(A,E,.044,.036,B);const wr=E.clone().addScaledVector(Lo,.25);taper(E,wr,.037,.025,B);blob(E.clone().addScaledVector(Lo,.08),Lo,b,[.041,.085,.038],M('forearm'));blob(H.clone().addScaledVector(Lo,-.015),Lo,b,[.034,.052,.028],mat(SKIN));
    const p=(d,o1,v)=>A.clone().addScaledVector(U,d).addScaledVector(v,o1);blob(p(.155,.02,b),U,b,[.034,.088,.031],M('biceps'));blob(p(.145,.021,t),U,t,[.039,.105,.032],M('triceps'));
    const side=upX.clone().multiplyScalar(x),dl=(v,n)=>{const w=v.clone().addScaledVector(U,-v.dot(U)*.75).normalize();blob(A.clone().addScaledVector(U,.038).addScaledVector(w,.024),U,w,[.036,.068,.032],M(n))};
    const sv=side.clone().addScaledVector(U,-side.dot(U));if(sv.length()<.45)sv.copy(upY).addScaledVector(U,-upY.dot(U));
    ball(A,.05,B);dl(sv.normalize(),'sdelt');dl(upZ,'fdelt');dl(upZ.clone().negate(),'rdelt');
    const{hp,K,N,fr,g}=o.leg[s],TU=K.clone().sub(hp).normalize(),SU=N.clone().sub(K).normalize(),bk=fr.clone().negate(),out=new T.Vector3().crossVectors(TU,fr).multiplyScalar(-1);if(out.dot(l([x,0,0]))<0)out.negate();
    taper(hp,K,.074,.05,B);taper(K,N,.049,.032,B);const th=(d,o1,v)=>hp.clone().addScaledVector(TU,d).addScaledVector(v,o1);
    blob(th(.215,.032,fr.clone().addScaledVector(out,.35).normalize()),TU,fr,[.058,.165,.043],M('quads'));blob(th(.225,.031,bk),TU,bk,[.053,.155,.04],M('hams'));blob(th(.13,.045,out.clone().negate()),TU,out,[.035,.125,.03],M('adds'));
    blob(K.clone().addScaledVector(fr,.016),TU,fr,[.036,.042,.036],B);const sf=fr.clone().addScaledVector(SU,-fr.dot(SU)).normalize();blob(K.clone().addScaledVector(SU,.13).addScaledVector(sf,-.022),SU,sf.clone().negate(),[.044,.095,.038],M('calves'));
    blob(hp.clone().add(l([.012*x,.012,-.066])),TU.clone().lerp(loY.clone().negate(),.6),loZ.clone().negate(),[.076,.095,.058],M('glutes'));blob(hp.clone().add(l([.048*x,.075,-.012])),loY,l([x,0,-.2]),[.052,.062,.03],M('gmed'));if(hi.has('hipf')||lo.has('hipf'))blob(hp.clone().add(l([0,.02,.075])),loY,loZ,[.035,.06,.025],M('hipf'));
    // foot
    let toe;if(g.toe)toe=V(g.toe);else if(g.t&&!g.tip&&N.y<.25&&SU.y<-.45)toe=N.clone().add(V([.03*x+(g.p?(Array.isArray(g.p[0])?0:g.p[0]*.12):0),-.045,.17]));else{const ff=sf.clone().multiplyScalar(SU.y<-.2||SU.z>.5?.9:.35).addScaledVector(SU,SU.z<-.5?.9:.45).normalize();toe=N.clone().addScaledVector(ff,.15);if(toe.y<.03)toe.y=.03}
    if(g.tip){const kk=o.k;toe=N.clone().add(V([0,lp(-.045,-.12,kk),lp(.17,.12,kk)]))}
    taper(N.clone().add(V([0,-.012,0])),toe,.036,.028,mat(0x3a3f45))}};
const gear=(f,o,k)=>{const g=mat(GEAR),p=mat(PAD),ir=mat(IRON,{metalness:.35,roughness:.45}),wire=mat(0x15171a),pts=[];
  const m=f.m;if(m){const posts=[];if(m.side){const x=m.x;for(const z of[m.z,m.z-1.3])posts.push([x,z,m.side,0]);}else for(const x of[.65,-.65])posts.push([x+(m.x||0),m.z,0,m.z>0?1:-1]);
    const see=!m.side&&m.z>0,gg=see?mat(GEAR,{transparent:true,opacity:.35}):g,st=see?mat(0x474d54,{transparent:true,opacity:.16,depthWrite:false}):mat(0x474d54);for(const[x,z,ox,oz]of posts){rod(V([x,0,z]),V([x,2.12,z]),.026,gg);box(V([x+ox*.2,.62,z+oz*.2]),[.2,1.1,.2],st);box(V([x+ox*.1,2.1,z+oz*.1]),[ox?.4:.07,.06,oz?.4:.07],g);box(V([x,m.y,z]),[.075,.1,.085],mat(0xf2b705))}
    const a=posts[0],b=posts[1];rod(V([a[0]+a[2]*.2,2.12,a[1]+a[3]*.2]),V([b[0]+b[2]*.2,2.12,b[1]+b[3]*.2]),.028,g);
    const PL=V([posts[0][0],m.y,posts[0][1]]),PR=V([posts[1][0],m.y,posts[1][1]]),L=o.arm.L.H,R=o.arm.R.H,w=(a,b)=>rod(a,b,.0055,wire);const mid=L.clone().add(R).multiplyScalar(.5);
    if(f.cab==='each'){w(PL,L);w(PR,R)}if(f.cab==='cross'){w(PR,L);w(PL,R)}if(f.cab==='L')w(PL,L);if(f.cab==='foot')w(PL,o.leg.L.N);
    if(f.cab==='bar'){if(m.y<.5||f.id==='x'){w(PL,mid);w(PR,mid)}else{w(PL,mid);w(PR,mid)}}
    if(f.cab==='rope'){const S=m.side?PL:null,from=S?[S]:[PL,PR];const dir=(S||PL.clone().add(PR).multiplyScalar(.5)).clone().sub(mid).normalize(),kn=mid.clone().addScaledVector(dir,.13);from.forEach(q=>w(q,kn));ball(kn,.016,wire);rod(kn,L,.012,mat(0x8a6d3b));rod(kn,R,.012,mat(0x8a6d3b))}
    if(f.cab==='foot')rod(o.leg.L.N.clone().add(V([0,.02,0])),o.leg.L.N.clone().add(o.leg.L.K.clone().sub(o.leg.L.N).normalize().multiplyScalar(.05)),.05,p)}
  for(const s of['L','R']){const{H,E}=o.arm[s];const Lo=H.clone().sub(E).normalize();const ax=(v)=>{const a=V(v).addScaledVector(Lo,-V(v).dot(Lo));return a.length()<.2?new T.Vector3(1,0,0):a.normalize()};
    if((f.cab==='each'||f.cab==='cross'||(f.cab==='L'&&s==='L'))&&f.o!=='bar'){const a=ax(f.cab==='cross'?[0,.3,1]:[1,.2,0]);rod(H.clone().addScaledVector(a,-.06),H.clone().addScaledVector(a,.06),.014,ir)}
    if(f.o==='db'||(f.o==='dbL'&&s==='L')){const a=ax(f.ax||[0,0,1]);const e=f.id==='d3-3B'?ax([1,0,0]):a;rod(H.clone().addScaledVector(e,-.1),H.clone().addScaledVector(e,.1),.013,ir);for(const d of[-1,1])rod(H.clone().addScaledVector(e,d*.055),H.clone().addScaledVector(e,d*.12),.047,ir)}
    if(f.o==='rope')ball(H.clone().addScaledVector(Lo,.02),.021,mat(0x8a6d3b))}
  const X=new T.Vector3(1,0,0),bar=(c,pl)=>{const w=pl?.82:.42;rod(c.clone().addScaledVector(X,-w),c.clone().addScaledVector(X,w),.014,ir);if(pl)for(const d of[-1,1])rod(c.clone().addScaledVector(X,d*.62),c.clone().addScaledVector(X,d*.68),.2,mat(IRON,{transparent:true,opacity:.62}))};
  if(f.o==='bar')bar(o.arm.L.H.clone().add(o.arm.R.H).multiplyScalar(.5),f.plates);if(f.o==='back')bar(o.S0.clone().add(o.u([0,.02,-.095])),1);if(f.o==='front')bar(o.S0.clone().add(o.u([0,.045,.125])),1);if(f.o==='hipbar')bar(o.hipbar,1);
  if(f.o==='goblet'){const c=o.arm.L.H.clone().add(o.arm.R.H).multiplyScalar(.5);rod(c.clone().add(V([0,-.1,0])),c.clone().add(V([0,.06,0])),.015,ir);for(const d of[-.12,.05])rod(c.clone().add(V([0,d,0])),c.clone().add(V([0,d+.06,0])),.05,ir)}
  if(f.b){const b=f.b,y=.43,d=b.dir||1;if(b.back){const a=b.back*D,sg=b.prone?1:-1,zs=b.prone?b.z:b.z,hinge=V([0,y,zs-(b.prone?-.12:.12)]);const dir=V([0,Math.sin(a),sg*Math.cos(a)]),q=new T.Quaternion().setFromUnitVectors(UP,dir);const n=V([0,Math.cos(a),-sg*Math.sin(a)]);
      const c=hinge.clone().addScaledVector(dir,.42).addScaledVector(n,-.03);box(c,[.27,.84,.06],p,q);box(V([0,y-.03,zs+(b.prone?-.06:.08)]),[.3,.06,.36],p);rod(V([0,y-.05,zs]),V([0,.05,zs]),.03,g);rod(hinge,V([0,.05,hinge.z+sg*.3]),.024,g);box(V([0,.03,zs+.15]),[.42,.05,.06],g);box(V([0,.03,hinge.z+sg*.32]),[.42,.05,.06],g)}
    else{box(V([0,y,b.z]),[.28,.07,b.len],p);for(const e of[-1,1]){rod(V([0,y,b.z+e*(b.len/2-.14)]),V([0,.04,b.z+e*(b.len/2-.14)]),.026,g);box(V([0,.03,b.z+e*(b.len/2-.14)]),[.42,.05,.06],g)}}}
  if(f.x){box(V([0,f.x.y-.04,f.x.z]),[1.1,.08,.28],p);for(const e of[-.42,.42]){rod(V([e,f.x.y-.05,f.x.z]),V([e,.03,f.x.z]),.026,g)}}
  if(f.r)for(const x of[.55,-.55]){rod(V([x,0,f.r.z-.42]),V([x,2.05,f.r.z-.42]),.03,g);rod(V([x,f.r.safe,f.r.z-.42]),V([x,f.r.safe,f.r.z+.32]),.02,mat(0xf2b705))}
  if(f.blk)box(V([f.blk.x,f.blk.h/2,f.blk.z]),[f.blk.w||.34,f.blk.h,f.blk.d||.22],mat(0x7b828a));if(f.post)rod(V([f.post[0],0,f.post[1]]),V([f.post[0],2.05,f.post[1]]),.03,g);
  if(f.dip)for(const x of[.29,-.29]){rod(V([x,1.18,-.32]),V([x,1.18,.36]),.019,g);rod(V([x,1.18,-.32]),V([x,0,-.42]),.024,g);rod(V([x,1.18,.3]),V([x,0,.42]),.024,g)}
  if(f.bar){rod(V([-.7,f.bar,0]),V([.7,f.bar,0]),.017,g);for(const x of[.7,-.7])rod(V([x,f.bar,0]),V([x,0,0]),.026,g)}
  if(f.pad){box(V([0,.02,.02]),[.5,.04,.24],p);rod(V([-.24,.17,-.4]),V([.24,.17,-.4]),.045,mat(0xf2b705))}};
const trail=(f)=>{const ps=f.cab==='foot'?s=>s.leg.L.N:s=>s.arm.L.H,qs=f.cab==='foot'||f.cab==='L'||f.o==='dbL'?null:s=>s.arm.R.H;const m=mat(0x1f7ae0,{transparent:true,opacity:.75});for(let i=0;i<=14;i++){const s=solve(f,i/14);ball(ps(s),.009,m);if(qs)ball(qs(s),.009,m)}};
const marks=(f,o)=>{const m=mat(0x1f7ae0,{transparent:true,opacity:.42,depthTest:false});for(const n of f.fix||[]){const one=f.cab==='foot'||f.cab==='L'||f.o==='dbL';for(const s of one?['L']:['L','R']){const p=n==='elbow'?o.arm[s].E:n==='knee'?o.leg[s].K:n==='hip'?o.leg[s].hp:o.arm[s].A;ball(p,.058,m)}}};
const bounds={};const fit=(id,f)=>bounds[id]??=(()=>{const b=new T.Box3();for(const k of[0,.5,1]){const o=solve(f,k);for(const s of['L','R'])for(const p of[o.arm[s].A,o.arm[s].E,o.arm[s].H,o.leg[s].hp,o.leg[s].K,o.leg[s].N])b.expandByPoint(p);b.expandByPoint(o.head.clone().add(V([0,.13,0])))}if(f.m&&f.m.side)b.expandByPoint(V([f.m.x,f.m.y,f.m.z]));b.min.y=0;const c=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3());return{c,r:Math.max(z.y*.56,Math.hypot(z.x,z.z)*.46,.72)}})();
// draw lift `id` at progress k, camera angle az (degrees; 0 front, 90 their left side), into a 2D canvas
export const paint=(cv,id,k,az,opt={})=>{const f=F[id];if(!f||!init())return false;f.id=id;const w=cv.width,h=cv.height;const s=new T.Vector2();ren.getSize(s);if(s.x!==w||s.y!==h)ren.setSize(w,h,false);
  used=0;const o=solve(f,k);o.k=k;gear(f,o,k);body(f,o);if(!opt.thumb){if(f.trail)trail(f);marks(f,o);const g=mat(0x8b9097,{transparent:true,opacity:.22});const d=mesh(geo.c,g);d.position.set(0,-.006,bounds[id]?.c.z||0);d.scale.set(1.15,.008,1.15)}
  for(let i=used;i<dyn.length;i++)dyn[i].visible=false;
  const{c,r}=fit(id,f),A=az*D,e=(opt.el??13)*D;cam.aspect=w/h;const dist=r/Math.tan(13*D)*1.12/Math.min(1,cam.aspect*1.02);cam.position.set(c.x+Math.sin(A)*Math.cos(e)*dist,c.y+Math.sin(e)*dist,c.z+Math.cos(A)*Math.cos(e)*dist);cam.lookAt(c);cam.updateProjectionMatrix();
  ren.render(scene,cam);const x=cv.getContext('2d');x.clearRect(0,0,w,h);x.drawImage(ren.domElement,0,0);return true};
export const angle=id=>F[id]?.cam??40, ids=Object.keys(F), holdLong=id=>!!F[id]?.hold;
