// Units: meters. The person faces +z, their left is +x, up is +y.
// Arms and legs are set one of two ways:
//   {u,l}  directions of the upper and lower bone (an unchanged u means that bone stays still)
//   {t,p}  where the hand or ankle goes, and which way the elbow or knee points
// Arrays with two entries are start and finish. m = cable machine, b = bench.
const G=(x,z=0)=>({t:[x,.08,z],p:[.12,0,1]}), STAND={L:G(.12),R:G(-.12)};
const STAG={L:{t:[.12,.08,.22],p:[.1,0,1]},R:{t:[-.12,.1,-.24],p:[-.05,0,1]}};
const SIT={L:{t:[.2,.08,.48],p:[.1,.4,1]},R:{t:[-.2,.08,.48],p:[-.1,.4,1]}};
const KNEEL=(z=-.43)=>({L:{t:[.1,.07,z],p:[0,-1,1]},R:{t:[-.1,.07,z],p:[0,-1,1]}});
const mir=a=>Array.isArray(a[0])?a.map(mir):[-a[0],a[1],a[2]];
const both=o=>{const r={};for(const k in o)r[k]=Array.isArray(o[k])?mir(o[k]):o[k];return{L:o,R:r}};
const FLAT={z:.05,len:1.15}, sit=(q={})=>({P:[0,.55,0],leg:SIT,...q});
const curl=(a0,a1)=>[[0,-Math.cos(a0),Math.sin(a0)],[0,-Math.cos(a1),Math.sin(a1)]];
const D=Math.PI/180;
const pull={...sit(),m:{z:.42,y:2.02},cab:'bar',o:'bar',b:FLAT,pitch:-14,arm:both({t:[[.34,1.62,.06],[.34,1.13,.12]],p:[.55,-1,-.25]}),sh:[[.05,0],[-.02,-.03]],hi:['lats'],lo:['biceps','upback'],cam:35,fix:[],
  j:'Torso leans back slightly and stays there. Elbows travel straight down toward the ribs.'};
export const F={
'd1-1c':{...sit(),pitch:-14,m:{z:-.85,y:1.0},cab:'each',b:{z:.05,back:76},arm:both({t:[[.40,.98,.06],[.1,1.03,.46]],p:[1,-.45,-.5]}),sh:[[0,-.03],[0,.02]],hi:['pecs'],lo:['triceps','fdelt'],cam:42,
  j:'Elbows start about 45° out from the body. Hands press forward and slightly in. The back stays on the pad.'},
'd1-1cs':{P:[0,.56,0],pitch:-90,leg:{L:{t:[.24,.08,.42],p:[.2,1,.4]},R:{t:[-.24,.08,.42],p:[-.2,1,.4]}},m:{z:-.5,y:.14},cab:'each',b:{z:-.32,len:1.2},arm:both({t:[[.46,.64,-.40],[.09,1.16,-.47]],p:[1,-.8,.3]}),hi:['pecs'],lo:['triceps','fdelt'],cam:35,
  j:'Forearms stay lined up with the cables. Hands press up and slightly in over the chest.'},
'd1-2c':pull,
'd1-2cs':{...pull,m:{z:.42,y:2.02,x:-.45},cab:'L',o:'handle',arm:{L:{t:[[.24,1.63,.06],[.25,1.02,.08]],p:[.5,-1,-.3]},R:{t:[-.2,.68,.3],p:[-1,.2,-.4]}},j:'One arm at a time. The shoulder reaches up at the top, then the elbow drives down to the hip.'},
'd1-3A':{P:[0,.94,0],leg:STAND,m:{z:.55,y:.32},cab:'cross',arm:both({u:[[-.06,-1,.18],[.93,-.10,.34]],l:[[-.34,-1,.26],[.93,.04,.52]]}),hi:['sdelt'],lo:['traps'],cam:14,fixb:'elbow',trail:1,
  j:'The cables cross in front: left hand holds the right cable, right hand holds the left. The slight elbow bend never changes. Only the shoulder moves, up to shoulder height.'},
'd1-3Bc':{P:[0,.94,0],pitch:7,leg:STAG,m:{z:-.78,y:.14},cab:'each',arm:both({u:[.12,-.88,-.44],l:[[.12,-.84,-.52],[-.02,.30,.95]]}),hi:['biceps'],lo:['forearm'],cam:62,fix:['elbow'],trail:1,
  j:'The upper arm stays still, angled behind the ribs. The elbow is the only joint that moves.'},
'd1-3Bcs':{P:[0,.94,0],leg:STAND,m:{z:.6,y:.14},cab:'bar',o:'bar',arm:both({u:[.03,-1,.04],l:[[-.02,-1,.12],[-.05,.72,.68]]}),hi:['biceps'],lo:['forearm'],cam:60,fix:['elbow'],trail:1,
  j:'Elbows stay pinned at the sides. Only the forearms move. No hip swing.'},
'd1-3Bct':{P:[0,.82,-.16],pitch:20,leg:{L:G(.15,-.2),R:G(-.15,-.2)},m:{z:1.25,y:.14,x:-.45},cab:'L',b:{z:.98,back:45,dir:1},arm:{L:{u:[0,-.72,.69],l:[[0,-.80,.60],[0,.93,.36]]},R:{t:[-.12,1.04,.27],p:[-1,-.3,-.2]}},hi:['biceps'],lo:['forearm'],cam:65,fix:['elbow'],trail:1,
  j:'The back of the upper arm stays flat on the pad. Only the forearm moves.'},
'd1-4A':{P:[0,.93,-.02],pitch:14,leg:STAG,m:{z:-.72,y:1.02},cab:'rope',o:'rope',arm:both({u:[-.10,.93,.36],l:[[-.22,-.42,-.88],[.10,.90,.42]]}),hi:['triceps'],lo:[],cam:66,fix:['elbow'],trail:1,
  j:'The pulley sits at mid to lower back height. Upper arms stay beside the ears and do not move. Only the forearms swing from behind the head to straight.'},
'd1-4As':null,
'd1-4B':{P:[0,.66,0],pitch:50,leg:{L:{t:[.14,.1,-.58],p:[0,-.4,1]},R:{t:[-.14,.1,-.58],p:[0,-.4,1]}},b:{z:-.02,back:40,dir:-1,prone:1},o:'db',ax:[0,.77,-.64],arm:both({u:[[.02,-1,.05],[.50,.52,.69]],l:[[.02,-1,.1],[.48,.58,.66]]}),hi:['ltraps','rdelt'],lo:['sdelt'],cam:128,fixb:'elbow',trail:1,
  j:'Chest stays on the pad. Arms lift into a Y with thumbs up. Elbows stay almost straight; the movement comes from the shoulder blades.'},
'd1-5':{P:[0,.5,0],leg:{L:{t:[.13,.08,.42],p:[.05,1,1]},R:{t:[-.1,.07,-.42],p:[0,-1,1]}},m:{side:1,x:1.0,z:.2,y:1.95,one:1},cab:'rope',o:'rope',twist:[34,-32],arm:{L:{t:[[.56,1.36,.36],[-.30,.70,.42]],p:[.6,-1,.1]},R:{t:[[.44,1.42,.42],[-.40,.62,.36]],p:[-.6,-1,.1]}},hi:['obl'],lo:['abs'],cam:12,trail:1,
  j:'The knee closest to the machine is up. Arms stay long and pull across the body, from high beside the machine to low outside the down knee. Ribs turn; hips stay square.'},
'd2-1':{P:[[0,.94,0],[0,.49,-.25]],pitch:[5,38],leg:both({t:[.2,.08,.02],p:[.38,0,1]}),r:{z:.12,safe:.86},o:'back',arm:both({c:[.4,.02,-.05],p:[.2,-1,-.35]}),hi:['quads','glutes'],lo:['adds','lowback'],cam:52,
  j:'Hips go back and down between the heels. Knees track over the toes. The bar stays over the middle of the foot.'},
'd2-2':{P:[[0,.27,0],[0,.5,.02]],pitch:[-62,-90],look:[34,30],leg:both({t:[.18,.08,.55],p:[.1,1,.25]}),x:{z:-.56,y:.40},o:'hipbar',arm:both({b:.36,p:[.8,.4,-.6]}),hi:['glutes'],lo:['hams'],cam:66,
  j:'Shoulder blades stay on the bench edge like a hinge. Hips rise until the body is flat, shins vertical.'},
'd2-3A':{...sit({pitch:10}),m:{z:1.45,y:.55,x:-.55},cab:'foot',b:{z:.05,len:1.0},leg:{L:{u:[.04,-.03,1],l:[[0,-.12,1],[0,-.86,-.5]]},R:SIT.R},arm:both({t:[.24,.52,-.12],p:[.6,.2,-1]}),hi:['hams'],lo:['calves'],cam:60,fix:['knee'],trail:1,
  j:'The thigh stays flat on the bench. Only the knee bends, pulling the heel down and under.'},
'd2-3B':{P:[[.05,.95,0],[.05,1.09,.03]],leg:{L:{t:[[.1,.09,0],[.1,.23,.035]],p:[0,0,1],toe:[.1,.12,.16]},R:{u:[0,-1,.08],l:[0,-.25,-.97]}},blk:{x:.1,z:.2,h:.1},o:'dbL',post:[-.42,.36],arm:{L:{u:[.12,-1,0],l:[.06,-1,.06]},R:{t:[-.38,1.2,.34],p:[-.6,-1,0]}},hi:['calves'],lo:[],cam:66,fix:['knee'],
  j:'The knee stays straight. Only the ankle moves: heel well below the step, then as high as possible.'},
'd2-4A':{P:[0,.94,0],leg:{L:{u:[[-.10,-1,.10],[.56,-.82,-.12]],l:[[-.10,-1,.08],[.56,-.82,-.14]]},R:G(-.1)},m:{side:-1,x:-.72,z:.1,y:.14,one:1},cab:'foot',arm:{L:{t:[.24,1.02,.04],p:[1,0,-.4]},R:{t:[-.62,1.18,.1],p:[-.2,-1,0]}},hi:['gmed'],lo:[],cam:8,fix:['knee'],trail:1,
  j:'The cable crosses in front of the standing leg. The outside leg swings out from the hip with the knee straight. The torso does not lean.'},
'd2-4B':{P:[[0,1.02,0],[0,.60,-.22]],pitch:[2,16],lift:.1,leg:{L:{t:[.1,.17,0],p:[.05,0,1]},R:{t:[[-.1,.17,0],[-.1,.17,-.80]],p:[0,-.5,1],tip:[0,1]}},blk:{x:0,z:.05,h:.08,w:.5,d:.36},o:'db',arm:both({u:[.12,-1,0],l:[.05,-1,.05]}),hi:['quads','glutes'],lo:['adds'],cam:62,
  j:'The front foot stays flat on the plate. The back leg steps back and the hips drop straight down. Front shin stays close to vertical.'},
'd2-5':{P:[0,.5,-.02],pitch:[8,74],low:[4,22],leg:KNEEL(),m:{z:.85,y:2.0},cab:'rope',o:'rope',arm:both({c:[.09,.20,.16],p:[.5,-.7,.7]}),hi:['abs'],lo:['obl'],cam:62,fix:['hip'],
  j:'Hips and thighs stay still. The spine curls, bringing the ribs toward the pelvis. Hands stay beside the head.'},
'd3-1':{P:[0,.94,0],leg:STAND,o:'bar',plates:1,arm:both({t:[[.27,1.44,.17],[.27,2.03,.03]],p:[.35,-1,.35]}),hi:['fdelt','sdelt'],lo:['triceps'],cam:38,
  j:'Elbows start slightly in front of the bar. The bar travels straight up and finishes over the middle of the foot.'},
'd3-2':{...sit(),pitch:[8,-4],m:{z:1.3,y:.92},cab:'each',b:FLAT,arm:both({t:[[.2,.95,.66],[.23,.84,.12]],p:[.35,-.35,-1]}),sh:[[0,.06],[-.01,-.05]],hi:['upback','lats'],lo:['biceps','rdelt'],cam:58,
  j:'Shoulder blades slide forward, then pull back first. Elbows travel straight back past the ribs. The torso barely moves.'},
'd3-3A':{P:[0,.94,0],pitch:8,leg:STAG,m:{z:-.62,y:.82},cab:'each',arm:both({u:[[.84,-.42,-.32],[-.05,.02,1]],l:[[.92,-.36,-.06],[-.36,.24,.90]]}),hi:['pecs'],lo:['fdelt'],cam:30,fixb:'elbow',trail:1,
  j:'The small elbow bend never changes. The arms sweep in a wide arc from the shoulder, from low and open to chin height in front.'},
'd3-3As':{P:[0,.56,0],pitch:-58,leg:SIT,m:{z:-.42,y:.14},cab:'each',b:{z:.05,back:32},arm:both({u:[[.95,.02,.10],[.02,.86,.50]],l:[[.95,.30,.08],[-.34,.80,.48]]}),hi:['pecs'],lo:['fdelt'],cam:32,fixb:'elbow',trail:1,
  j:'The small elbow bend never changes. Arms open wide to a deep chest stretch, then sweep together over the upper chest.'},
'd3-3At':{P:[0,.94,0],pitch:8,leg:STAG,m:{z:-.62,y:1.42},cab:'each',arm:both({u:[[.93,-.12,-.34],[-.05,-.06,1]],l:[[.98,-.08,-.06],[-.36,-.04,.93]]}),hi:['pecs'],lo:['fdelt'],cam:30,fixb:'elbow',trail:1,
  j:'The small elbow bend never changes. The arms hug around in a wide arc at chest height.'},
'd3-3B':{P:[0,.82,-.16],pitch:20,leg:{L:G(.15,-.2),R:G(-.15,-.2)},b:{z:.98,back:45,dir:1},o:'dbL',arm:{L:{u:[0,-.72,.69],l:[[0,-.80,.60],[0,.93,.36]]},R:{t:[-.12,1.04,.27],p:[-1,-.3,-.2]}},hi:['biceps'],lo:['forearm'],cam:65,fix:['elbow'],trail:1,
  j:'The back of the upper arm stays flat on the pad. Only the forearm moves.'},
'd3-4A':{P:[0,.94,0],pitch:-3,leg:STAG,m:{z:1.05,y:1.66},cab:'rope',o:'rope',arm:both({u:[[-.12,.10,1],[.95,.06,-.18]],l:[[-.20,.12,1],[.05,.96,.28]]}),sh:[[0,.04],[0,-.04]],hi:['rdelt','upback'],lo:['ltraps'],cam:148,trail:1,
  j:'Elbows pull back and out at shoulder height, then the hands rotate up so they finish above the elbows, like a goalpost.'},
'd3-4As':{P:[0,.94,0],leg:STAND,m:{z:.75,y:1.5},cab:'cross',arm:both({u:[[-.42,0,.9],[.96,0,-.16]],l:[[-.55,.02,.84],[.97,.02,.12]]}),hi:['rdelt'],lo:['upback'],cam:155,fixb:'elbow',trail:1,
  j:'The cables cross in front. The small elbow bend never changes. Arms sweep out and back at shoulder height.'},
'd3-4B':{P:[[0,1.30,0],[0,1.03,-.04]],pitch:[8,28],dip:1,leg:both({u:[0,-1,.12],l:[0,-.35,-.94]}),arm:both({t:[.29,1.2,.03],p:[.3,.1,-1]}),hi:['triceps','pecs'],lo:['fdelt'],cam:58,
  j:'Hands stay fixed. Elbows bend straight back, not out, until the upper arm is level with the floor.'},
'd3-4Bs':{P:[0,.94,0],pitch:10,leg:STAND,m:{z:.55,y:1.98},cab:'rope',o:'rope',arm:both({u:[.02,-1,.06],l:[[-.12,.42,.90],[.10,-1,.12]]}),hi:['triceps'],lo:[],cam:60,fix:['elbow'],trail:1,
  j:'Elbows stay pinned at the sides. Only the forearms move.'},
'd3-5':{P:[[0,1.13,0],[0,1.15,.10]],pitch:[0,-26],low:[0,-46],bar:2.24,leg:both({u:[[0,-1,.02],[0,.22,1]],l:[[0,-1,-.02],[0,.12,1]]}),arm:both({t:[.27,2.24,0],p:[.4,0,-1]}),sh:[.04,0],hi:['abs'],lo:['hipf'],cam:62,trail:0,
  j:'Arms stay long and still. Legs lift from the hip, then the pelvis curls up at the top. No swing.'},
'd4-1':{P:[[0,.94,0],[0,.89,-.29]],pitch:[2,74],look:[0,-34],leg:both({t:[.13,.08,0],p:[.1,0,1]}),o:'bar',plates:1,arm:both({t:[[.28,.86,.13],[.28,.44,.06]],p:[.5,0,-1]}),hi:['hams','glutes'],lo:['lowback'],cam:66,
  j:'Hips push straight back. Knees stay softly bent and barely move. The back stays flat and the bar slides down the legs.'},
'd4-2':{P:[[0,.94,0],[0,.48,-.20]],pitch:[2,20],leg:both({t:[.2,.08,.03],p:[.4,0,1]}),r:{z:.12,safe:.86},o:'front',arm:both({c:[.24,.05,.13],p:[.1,-.15,1]}),hi:['quads'],lo:['glutes','abs'],cam:50,
  j:'The bar rests on the front of the shoulders. Elbows stay high. The torso stays much more upright than in a back squat.'},
'd4-3A':{...sit({pitch:-24}),m:{z:-.95,y:.14,x:-.55},cab:'foot',b:{z:.05,len:1.0},leg:{L:{u:[.04,0,1],l:[[0,-1,-.12],[0,.04,1]]},R:SIT.R},arm:both({t:[.25,.52,-.36],p:[.6,.2,-1]}),hi:['quads'],lo:[],cam:60,fix:['knee'],trail:1,
  j:'The thigh stays still on the bench. Only the knee straightens. The cable runs back under the bench.'},
'd4-3B':{P:[[0,.94,0],[.60,.58,-.18]],pitch:[2,34],leg:{L:{t:[[.1,.08,0],[.80,.08,0]],p:[.25,0,1]},R:{t:[-.1,.08,0],p:[-.05,0,1]}},lift:.06,o:'goblet',arm:both({c:[.06,-.16,.2],p:[1,-.8,0]}),hi:['adds','glutes'],lo:['quads'],cam:16,
  j:'Step wide and sit back into that hip. The other leg stays straight with the foot flat.'},
'd4-4A':{nordic:[2,60],pitch:[2,60],leg:KNEEL(),pad:1,arm:both({t:[[.2,1.0,.24],[.26,.16,1.06]],p:[1,-.4,-.3]}),hi:['hams'],lo:['glutes'],cam:66,fix:['knee'],
  j:'The body stays in one straight line from knee to shoulder. It pivots at the knee only, as slowly as possible.'},
'd4-4B':{P:[[0,.95,0],[0,1.09,.03]],leg:both({t:[[.1,.09,0],[.1,.23,.035]],p:[0,0,1],toe:[.1,.12,.16]}),blk:{x:0,z:.2,h:.1,w:.6},m:{z:.62,y:.14},cab:'bar',o:'bar',arm:both({u:[.12,-1,.1],l:[.02,-1,.16]}),hi:['calves'],lo:[],cam:62,fix:['knee'],
  j:'Knees stay straight and arms stay long. Only the ankles move.'},
'd4-5':{P:[[0,.46,.02],[0,.29,.31]],pitch:[52,80],leg:KNEEL(),o:'bar',plates:1,arm:both({t:[[.25,.2,.62],[.25,.2,1.33]],p:[.5,.3,-.6]}),hi:['abs'],lo:['lats'],cam:62,
  j:'Hips and shoulders move forward together. Arms stay long and the lower back never sags.'}};
F['d1-4As']={...F['d1-4A'],o:'bar',cab:'bar',arm:both({u:[-.02,.93,.36],l:[[-.06,-.42,-.90],[.03,.90,.42]]})};
F['d2-1s']={...F['d2-1'],hold:1};F['d4-2s']={...F['d4-2'],blk:{x:0,z:-.05,h:.03,w:.6}};
for(const[k,o]of[['d2-3As','d2-3A'],['d4-3As','d4-3A'],['d4-4As','d4-4A'],['d3-3Bs','d1-3Bct']])F[k]=F[o];
