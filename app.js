/* ---------- helpers ---------- */
function yt(q){ return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q); }
var PLAY='<svg width="12" height="12" viewBox="0 0 24 24"><polygon points="6,4 20,12 6,20" fill="currentColor"/></svg>';
var HEART='<svg width="12" height="12" viewBox="0 0 24 24"><path d="M12 21s-7-4.6-9.4-8.9C.8 8.7 2.7 5.2 6.1 5.2c2 0 3.1 1 3.9 2.1.8-1.1 1.9-2.1 3.9-2.1 3.4 0 5.3 3.5 3.5 6.9C15 16.4 12 21 12 21z"/></svg>';
var RIBBON='<svg width="14" height="14" viewBox="0 0 24 24"><path d="M12 21s-7-4.6-9.4-8.9C.8 8.7 2.7 5.2 6.1 5.2c2 0 3.1 1 3.9 2.1.8-1.1 1.9-2.1 3.9-2.1 3.4 0 5.3 3.5 3.5 6.9C15 16.4 12 21 12 21z" fill="#fff"/></svg>';
var GEAR='<svg width="13" height="13" viewBox="0 0 24 24"><path d="M12 3l2.1 4.9L19 9l-4.1 3.4L16.2 18 12 15.2 7.8 18l1.3-5.6L5 9l4.9-1.1L12 3z" fill="currentColor"/></svg>';

/* ---------- saved progress ---------- */
var STORE_KEY='glowplan_v1';
function loadStore(){ try{ return JSON.parse(localStorage.getItem(STORE_KEY))||{}; }catch(e){ return {}; } }
function saveStore(s){ try{ localStorage.setItem(STORE_KEY, JSON.stringify(s)); }catch(e){} }
var store = loadStore();
function today(){ var d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
function yesterday(){ var d=new Date(); d.setDate(d.getDate()-1); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
function ensureToday(){ var t=today(); if(!store.done || store.done.date!==t){ store.done={date:t, walk:{}, sculpt:{}, cozy:{}, lazy:{}, bike:{}}; saveStore(store); } }
function persistDone(mode,id,on){ ensureToday(); if(!store.done[mode]) store.done[mode]={}; if(on) store.done[mode][id]=1; else delete store.done[mode][id]; saveStore(store); }
function restoreAll(){ ensureToday(); ['walk','sculpt','cozy','lazy','bike'].forEach(function(m){ var map=store.done[m]||{}; Object.keys(map).forEach(function(id){ var c=document.getElementById(id); if(c){ c.classList.add('is-done'); var b=c.querySelector('.done'); if(b) b.setAttribute('aria-pressed','true'); } }); }); }
function markSessionComplete(){ store.stats=store.stats||{last:'',streak:0,total:0,doneDates:{}}; var t=today(); if(store.stats.doneDates[t]){ renderProgress(); return; } store.stats.doneDates[t]=1; store.stats.total=(store.stats.total||0)+1; store.stats.streak=(store.stats.last===yesterday())?(store.stats.streak||0)+1:1; store.stats.last=t; saveStore(store); renderProgress(); }

/* ---------- weight tracker ---------- */
var START_KG=85, TARGETS=[[80.8,'to my first 5%'],[76.5,'to the 10% mark'],[68,'to past halfway'],[60,'to my goal zone']];
function curWeight(){ var w=store.weights||[]; return w.length? w[w.length-1].kg : START_KG; }
function logWeight(){
  var inp=document.getElementById('wInput'); if(!inp) return;
  var v=parseFloat(inp.value);
  if(isNaN(v)||v<30||v>250){ inp.focus(); return; }
  store.weights=store.weights||[];
  var t=today(), last=store.weights[store.weights.length-1];
  if(last && last.date===t){ last.kg=v; } else { store.weights.push({date:t, kg:v}); }
  saveStore(store); inp.value=''; renderProgress();
}
function renderProgress(){
  if(!document.getElementById('tkLost')) return;
  var cur=curWeight(), lost=START_KG-cur;
  document.getElementById('tkLost').textContent=(lost>=0?lost.toFixed(1):('+'+(-lost).toFixed(1)))+' kg';
  var next=0, label='goal zone reached 🎉';
  for(var i=0;i<TARGETS.length;i++){ if(cur>TARGETS[i][0]){ next=cur-TARGETS[i][0]; label=TARGETS[i][1]; break; } }
  document.getElementById('tkNext').textContent = next>0? next.toFixed(1)+' kg' : 'done';
  document.getElementById('tkNextL').textContent = label;
  var st=store.stats||{};
  document.getElementById('tkStreak').textContent=(st.streak||0);
  var inp=document.getElementById('wInput'); if(inp && !inp.value) inp.placeholder=cur.toFixed(1);
  drawSpark(store.weights||[]);
}
function drawSpark(w){
  var svg=document.getElementById('spark'); if(!svg) return;
  if(!w || w.length<2){ svg.innerHTML=''; svg.style.display='none'; return; }
  svg.style.display='block';
  var ys=w.map(function(p){return p.kg;});
  var min=Math.min.apply(null,ys), max=Math.max.apply(null,ys); if(max-min<0.6){ min-=0.6; max+=0.6; }
  var W=300,H=56,pad=7;
  var pts=w.map(function(p,i){ var x=pad+(i/(w.length-1))*(W-2*pad); var y=H-pad-((p.kg-min)/(max-min))*(H-2*pad); return x.toFixed(1)+','+y.toFixed(1); });
  var lp=pts[pts.length-1].split(',');
  svg.innerHTML='<polyline points="'+pts.join(' ')+'" fill="none" stroke="#e64980" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="'+lp[0]+'" cy="'+lp[1]+'" r="3.2" fill="#e64980"/>';
}
ensureToday();

/* ---------- movement keyframes (bodyweight only) ---------- */
var KF = {
  march:{ground:84, head:{j:'head',r:6.5}, bones:[['sh','hip'],['sh','handF'],['sh','handB'],['hip','footP'],['hip','kneeU'],['kneeU','footU']],
    a:{head:[50,20],sh:[50,30],hip:[50,54],handF:[41,46],handB:[58,45],footP:[47,82],kneeU:[61,57],footU:[59,72]},
    b:{head:[50,20],sh:[50,30],hip:[50,54],handF:[59,46],handB:[42,45],footP:[53,82],kneeU:[39,57],footU:[41,72]}},
  squat:{ground:84, head:{j:'head',r:6.5}, bones:[['sh','hip'],['sh','handL'],['sh','handR'],['hip','kneeL'],['kneeL','footL'],['hip','kneeR'],['kneeR','footR']],
    a:{head:[50,16],sh:[50,26],hip:[50,52],handL:[44,40],handR:[56,40],kneeL:[48,68],footL:[47,84],kneeR:[52,68],footR:[53,84]},
    b:{head:[50,26],sh:[50,36],hip:[50,58],handL:[38,44],handR:[62,44],kneeL:[40,66],footL:[41,84],kneeR:[60,66],footR:[59,84]}},
  lunge:{ground:84, head:{j:'head',r:6.5}, bones:[['sh','hip'],['sh','handL'],['sh','handR'],['hip','kneeF'],['kneeF','footF'],['hip','kneeB'],['kneeB','footB']],
    a:{head:[48,18],sh:[48,28],hip:[48,54],handL:[43,50],handR:[53,50],kneeF:[46,70],footF:[45,84],kneeB:[50,70],footB:[51,84]},
    b:{head:[46,24],sh:[46,34],hip:[46,54],handL:[41,50],handR:[51,50],kneeF:[38,66],footF:[36,82],kneeB:[60,72],footB:[68,82]}},
  bridge:{ground:74, head:{j:'head',r:6}, bones:[['sh','hip'],['hip','knee'],['knee','foot'],['sh','hand']],
    a:{head:[22,70],sh:[30,72],hip:[50,72],knee:[59,61],foot:[62,72],hand:[18,72]},
    b:{head:[22,70],sh:[30,72],hip:[50,58],knee:[61,58],foot:[63,72],hand:[18,72]}},
  pushup:{ground:74, head:{j:'head',r:6}, bones:[['sh','hip'],['hip','knee'],['knee','foot'],['sh','elbow'],['elbow','hand']],
    a:{head:[68,44],sh:[62,48],hip:[42,60],knee:[28,68],foot:[20,60],elbow:[62,58],hand:[62,72]},
    b:{head:[68,56],sh:[62,60],hip:[42,66],knee:[28,68],foot:[20,60],elbow:[70,66],hand:[62,72]}},
  superman:{ground:74, head:{j:'head',r:6}, bones:[['sh','hip'],['sh','hand'],['hip','foot']],
    a:{head:[68,66],sh:[61,67],hip:[42,68],hand:[78,64],foot:[24,66]},
    b:{head:[68,58],sh:[61,62],hip:[42,66],hand:[80,52],foot:[22,56]}},
  donkeykick:{ground:76, head:{j:'head',r:6}, bones:[['sh','hip'],['sh','handSup'],['hip','kneeSup'],['hip','kneeK'],['kneeK','footK']],
    a:{head:[30,52],sh:[36,55],hip:[60,58],handSup:[34,74],kneeSup:[62,74],kneeK:[56,70],footK:[50,76]},
    b:{head:[30,52],sh:[36,55],hip:[60,58],handSup:[34,74],kneeSup:[62,74],kneeK:[72,50],footK:[78,40]}},
  clamshell:{ground:78, head:{j:'head',r:6}, bones:[['sh','hip'],['sh','hand'],['hip','kneeB'],['kneeB','footB'],['hip','kneeT'],['kneeT','footT']],
    a:{head:[26,56],sh:[33,58],hip:[52,60],hand:[30,72],kneeB:[64,70],footB:[56,76],kneeT:[63,68],footT:[56,74]},
    b:{head:[26,56],sh:[33,58],hip:[52,60],hand:[30,72],kneeB:[64,70],footB:[56,76],kneeT:[62,50],footT:[56,72]}},
  plank:{ground:73, head:{j:'head',r:6}, bones:[['sh','hip'],['hip','foot'],['sh','elbow'],['elbow','handF']],
    a:{head:[70,54],sh:[64,56],hip:[40,66],foot:[22,72],elbow:[62,72],handF:[72,72]},
    b:{head:[70,53],sh:[64,55],hip:[40,65],foot:[22,71],elbow:[62,72],handF:[72,72]}},
  sideplank:{ground:78, head:{j:'head',r:6}, bones:[['sh','hip'],['hip','foot'],['sh','elbow'],['elbow','handF'],['sh','handTop']],
    a:{head:[28,50],sh:[34,55],hip:[56,66],foot:[72,76],elbow:[30,74],handF:[40,74],handTop:[34,40]},
    b:{head:[28,49],sh:[34,54],hip:[56,65],foot:[72,75],elbow:[30,74],handF:[40,74],handTop:[34,39]}},
  deadbug:{ground:66, head:{j:'head',r:6}, bones:[['sh','hip'],['sh','handUp'],['sh','handExt'],['hip','kneeTuck'],['kneeTuck','footTuck'],['hip','footExt']],
    a:{head:[26,58],sh:[34,60],hip:[52,60],handUp:[42,46],handExt:[20,55],kneeTuck:[58,50],footTuck:[64,50],footExt:[70,64]},
    b:{head:[26,58],sh:[34,60],hip:[52,60],handUp:[42,46],handExt:[34,46],kneeTuck:[58,50],footTuck:[64,50],footExt:[66,54]}},
  birddog:{ground:76, head:{j:'head',r:6}, bones:[['sh','hip'],['sh','handSup'],['sh','handExt'],['hip','kneeSup'],['hip','footBack']],
    a:{head:[30,52],sh:[36,55],hip:[60,58],handSup:[34,74],handExt:[20,50],kneeSup:[62,74],footBack:[78,54]},
    b:{head:[30,53],sh:[36,56],hip:[60,59],handSup:[35,74],handExt:[36,74],kneeSup:[58,74],footBack:[62,74]}},
  catcow:{ground:76, head:{j:'head',r:6}, paths:[{s:'sS',c:'sC',e:'sE'}], bones:[['sS','hand'],['sE','knee']],
    a:{sS:[34,56],sC:[50,45],sE:[64,56],head:[28,60],hand:[32,74],knee:[66,74]},
    b:{sS:[34,56],sC:[50,66],sE:[64,56],head:[26,52],hand:[32,74],knee:[66,74]}},
  hipflex:{ground:82, head:{j:'head',r:6.5}, bones:[['sh','hip'],['sh','handL'],['sh','handR'],['hip','kneeF'],['kneeF','footF'],['hip','kneeB'],['kneeB','footB']],
    a:{head:[48,24],sh:[48,31],hip:[48,54],handL:[42,52],handR:[53,50],kneeF:[38,66],footF:[36,80],kneeB:[61,73],footB:[73,80]},
    b:{head:[48,25],sh:[48,32],hip:[48,56],handL:[42,53],handR:[53,51],kneeF:[37,66],footF:[35,80],kneeB:[62,74],footB:[74,80]}},
  child:{ground:78, head:{j:'head',r:6}, bones:[['hipTop','mid'],['mid','hand'],['hipTop','kneeL'],['hipTop','kneeR']],
    a:{hipTop:[60,58],mid:[34,70],head:[28,70],hand:[18,74],kneeL:[66,76],kneeR:[64,76]},
    b:{hipTop:[60,57],mid:[34,69],head:[28,69],hand:[18,73],kneeL:[66,76],kneeR:[64,76]}},
  legraise:{ground:76, head:{j:'head',r:6}, bones:[['sh','hip'],['hip','kneeL'],['kneeL','footL'],['hip','kneeR'],['kneeR','footR'],['sh','hand']],
    a:{head:[20,64],sh:[27,66],hip:[52,66],kneeL:[64,66],footL:[76,66],kneeR:[64,66],footR:[76,66],hand:[18,66]},
    b:{head:[20,64],sh:[27,66],hip:[52,66],kneeL:[58,44],footL:[64,26],kneeR:[58,44],footR:[64,26],hand:[18,66]}},
  flutter:{ground:76, head:{j:'head',r:6}, bones:[['sh','hip'],['hip','footL'],['hip','footR'],['sh','hand']],
    a:{head:[20,64],sh:[27,66],hip:[52,66],footL:[76,58],footR:[74,68],hand:[18,66]},
    b:{head:[20,64],sh:[27,66],hip:[52,66],footL:[74,68],footR:[76,58],hand:[18,66]}},
  bicycle:{ground:74, head:{j:'head',r:6}, bones:[['sh','hip'],['hip','kneeL'],['kneeL','footL'],['hip','kneeR'],['kneeR','footR'],['sh','elbow']],
    a:{head:[22,60],sh:[29,62],hip:[54,64],kneeL:[58,46],footL:[52,54],kneeR:[66,64],footR:[78,66],elbow:[40,52]},
    b:{head:[22,60],sh:[29,62],hip:[54,64],kneeL:[66,64],footL:[78,66],kneeR:[58,46],footR:[52,54],elbow:[46,58]}},
  sideleg:{ground:80, head:{j:'head',r:6}, bones:[['sh','hip'],['sh','hand'],['hip','footB'],['hip','footT']],
    a:{head:[22,58],sh:[30,62],hip:[54,66],hand:[26,74],footB:[78,68],footT:[76,66]},
    b:{head:[22,58],sh:[30,62],hip:[54,66],hand:[26,74],footB:[78,68],footT:[80,48]}},
  firehydrant:{ground:76, head:{j:'head',r:6}, bones:[['sh','hip'],['sh','handSup'],['hip','kneeSup'],['hip','kneeO'],['kneeO','footO']],
    a:{head:[30,52],sh:[36,55],hip:[60,58],handSup:[34,74],kneeSup:[62,74],kneeO:[60,70],footO:[54,74]},
    b:{head:[30,52],sh:[36,55],hip:[60,58],handSup:[34,74],kneeSup:[62,74],kneeO:[74,58],footO:[80,64]}},
  armcircle:{ground:84, head:{j:'head',r:6.5}, bones:[['sh','hip'],['sh','handL'],['sh','handR'],['hip','footL'],['hip','footR']],
    a:{head:[50,20],sh:[50,30],hip:[50,58],handL:[34,40],handR:[66,40],footL:[46,84],footR:[54,84]},
    b:{head:[50,20],sh:[50,30],hip:[50,58],handL:[34,20],handR:[66,20],footL:[46,84],footR:[54,84]}},
  kickback:{ground:84, head:{j:'head',r:6.5}, bones:[['sh','hip'],['sh','elbowL'],['elbowL','handL'],['sh','elbowR'],['elbowR','handR'],['hip','footL'],['hip','footR']],
    a:{head:[40,26],sh:[46,34],hip:[58,52],elbowL:[42,44],handL:[36,50],elbowR:[52,44],handR:[46,50],footL:[58,84],footR:[62,84]},
    b:{head:[40,26],sh:[46,34],hip:[58,52],elbowL:[42,44],handL:[38,38],elbowR:[52,44],handR:[48,38],footL:[58,84],footR:[62,84]}},
  lyingmarch:{ground:76, head:{j:'head',r:6}, bones:[['sh','hip'],['hip','kneeL'],['kneeL','footL'],['hip','kneeR'],['kneeR','footR'],['sh','hand']],
    a:{head:[20,64],sh:[27,66],hip:[52,66],kneeL:[58,50],footL:[56,62],kneeR:[62,64],footR:[74,64],hand:[18,66]},
    b:{head:[20,64],sh:[27,66],hip:[52,66],kneeL:[62,64],footL:[74,64],kneeR:[58,50],footR:[56,62],hand:[18,66]}},
  bike:{ground:84, head:{j:'head',r:6.5}, bones:[['sh','hip'],['sh','hand'],['hip','kneeL'],['kneeL','footL'],['hip','kneeR'],['kneeR','footR']],
    a:{head:[36,24],sh:[42,32],hip:[54,52],hand:[30,40],kneeL:[46,54],footL:[42,66],kneeR:[62,58],footR:[70,50]},
    b:{head:[36,24],sh:[42,32],hip:[54,52],hand:[30,40],kneeL:[62,58],footL:[70,50],kneeR:[46,54],footR:[42,66]}}
};

/* ---------- animation engine ---------- */
var SVGNS='http://www.w3.org/2000/svg';
function mkel(t){ return document.createElementNS(SVGNS,t); }
function lerp(a,b,t){ return a+(b-a)*t; }
function easeIO(x){ return x<0.5 ? 2*x*x : 1-Math.pow(-2*x+2,2)/2; }
function pingT(now,period,phase){ var p=((now/period)+phase)%1; if(p<0)p+=1; var tri=p<0.5?p*2:(1-p)*2; return easeIO(tri); }
function buildAnim(container,key){
  var kf=KF[key]; if(!kf||!container) return null;
  container.innerHTML='';
  var svg=mkel('svg'); svg.setAttribute('viewBox','0 0 100 100'); svg.setAttribute('class','ex-svg'); svg.setAttribute('aria-hidden','true');
  if(kf.ground!=null){ var gl=mkel('line'); gl.setAttribute('class','grd'); gl.setAttribute('x1',12); gl.setAttribute('y1',kf.ground); gl.setAttribute('x2',88); gl.setAttribute('y2',kf.ground); svg.appendChild(gl); }
  var fig=mkel('g'); fig.setAttribute('class','fig'); fig.setAttribute('stroke-linecap','round'); fig.setAttribute('stroke-linejoin','round'); svg.appendChild(fig);
  var refs={paths:[],bones:[],head:null};
  (kf.paths||[]).forEach(function(p){ var el=mkel('path'); fig.appendChild(el); refs.paths.push({el:el,p:p}); });
  (kf.bones||[]).forEach(function(bn){ var el=mkel('line'); fig.appendChild(el); refs.bones.push({el:el,b:bn}); });
  if(kf.head){ var hc=mkel('circle'); hc.setAttribute('r',kf.head.r); fig.appendChild(hc); refs.head={el:hc,j:kf.head.j}; }
  container.appendChild(svg);
  return {kf:kf,refs:refs};
}
function updateAnim(rec,t){
  var kf=rec.kf, a=kf.a, b=kf.b, J={}, n;
  for(n in a){ J[n]=[lerp(a[n][0],b[n][0],t), lerp(a[n][1],b[n][1],t)]; }
  rec.refs.paths.forEach(function(pp){ var s=J[pp.p.s],c=J[pp.p.c],e=J[pp.p.e]; pp.el.setAttribute('d','M'+s[0].toFixed(1)+' '+s[1].toFixed(1)+' Q'+c[0].toFixed(1)+' '+c[1].toFixed(1)+' '+e[0].toFixed(1)+' '+e[1].toFixed(1)); });
  rec.refs.bones.forEach(function(bb){ var p1=J[bb.b[0]],p2=J[bb.b[1]]; bb.el.setAttribute('x1',p1[0].toFixed(1)); bb.el.setAttribute('y1',p1[1].toFixed(1)); bb.el.setAttribute('x2',p2[0].toFixed(1)); bb.el.setAttribute('y2',p2[1].toFixed(1)); });
  if(rec.refs.head){ var h=J[rec.refs.head.j]; rec.refs.head.el.setAttribute('cx',h[0].toFixed(1)); rec.refs.head.el.setAttribute('cy',h[1].toFixed(1)); }
}
var animList=[], animRAF=null, animReduced=(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function animFrame(now){ if(!animList.length){ animRAF=null; return; } for(var i=0;i<animList.length;i++){ updateAnim(animList[i].rec, pingT(now, animList[i].period, animList[i].phase)); } animRAF=requestAnimationFrame(animFrame); }
function kickAnim(){ if(!animRAF && !animReduced && animList.length){ animRAF=requestAnimationFrame(animFrame); } }
function initCards(mode){
  animList = animList.filter(function(x){ return x.src!=='card'; });
  var arts=document.querySelectorAll('#'+mode+' .art[data-key]');
  Array.prototype.forEach.call(arts, function(art,i){ var key=art.getAttribute('data-key'); if(!key) return; var wrap=art.querySelector('.figwrap'); var rec=buildAnim(wrap,key); if(!rec) return; if(animReduced){ updateAnim(rec,0); } else { animList.push({rec:rec,phase:(i*0.17)%1,period:2100,src:'card'}); } });
  kickAnim();
}

/* ---------- session data ---------- */
var DATA = {
  walk: {
    follow: { lbl:'Rather follow along? These are lovely for a soft evening:', btns:[
      {label:'Bedtime stretch, MadFit', q:'MadFit 15 min full body stretch bedtime routine'},
      {label:'Gentle yoga, Yoga With Adriene', q:'Yoga With Adriene gentle evening yoga beginner'}
    ]},
    sections: [
      { title:'Soft warm up', mins:'about 5 minutes', note:'Melt away the sitting and the day.', items:[
        {name:'Cat and Cow', key:'catcow', gear:'Carpet or mat', reps:'8 to 10 slow reps', rest:'', cue:'On hands and knees, arch up then dip down. Slow, with big breaths.', ch:'search', q:'cat cow stretch how to'},
        {name:'Kneeling Hip Flexor Stretch', key:'hipflex', gear:'Carpet or mat', reps:'30 sec each side', rest:'', cue:'Half kneel and ease my hips forward. Melts the tightness from sitting.', ch:'search', q:'kneeling hip flexor stretch how to'}
      ]},
      { title:'Core and posture', mins:'about 15 minutes', note:'Two easy rounds. Quiet, floor based, and so good for my back.', items:[
        {name:'Dead Bug', key:'deadbug', gear:'Carpet or mat', reps:'2 x 8 each side', rest:'30 sec', cue:'On my back, reach opposite arm and leg away, slow and controlled.', ch:'search', q:'dead bug exercise how to beginner'},
        {name:'Bird Dog', key:'birddog', gear:'Carpet or mat', reps:'2 x 8 each side', rest:'30 sec', cue:'On all fours, extend opposite arm and leg. Steady, no wobble.', ch:'search', q:'bird dog exercise how to'},
        {name:'Glute Bridge', key:'bridge', gear:'Carpet or mat', reps:'2 x 12 to 15', rest:'30 sec', cue:'Drive through my heels, squeeze at the top for one second.', ch:'search', q:'glute bridge how to beginner'},
        {name:'Forearm Plank', key:'plank', gear:'Carpet or mat', reps:'2 x 15 to 25 sec', rest:'40 sec', cue:'Straight line from head to heels. Stop the moment my low back sags.', ch:'search', q:'how to plank correctly beginner'},
        {name:'Side Plank from Knees', key:'sideplank', gear:'Carpet or mat', reps:'2 x 10 to 20 sec each side', rest:'30 sec', cue:'On one forearm with knees down, hips lifted. The kind version totally counts.', ch:'search', q:'side plank on knees how to beginner'}
      ]},
      { title:'Wind down', mins:'about 5 minutes', note:'Soft landing before the evening.', items:[
        {name:"Child's Pose", key:'child', gear:'Carpet or mat', reps:'hold 60 to 90 sec', rest:'', cue:'Kneel and fold forward, arms long, slow breaths. Pure comfort.', ch:'search', q:'childs pose yoga how to'}
      ]}
    ]
  },
  sculpt: {
    follow: { lbl:'Rather press play? These beginner follow alongs match today:', btns:[
      {label:'Beginner full body, MadFit', q:'MadFit beginner full body workout no equipment no jumping'},
      {label:'20 min beginner, emi wong', q:'emi wong beginner full body workout no equipment'},
      {label:'Beginner sculpt, Lilly Sabri', q:'Lilly Sabri beginner full body no equipment workout'}
    ]},
    sections: [
      { title:'Warm up', mins:'about 5 minutes', note:'Wake the body up gently before shaping it.', items:[
        {name:'March in Place', key:'march', gear:'No equipment', reps:'2 min', rest:'', cue:'Knees up, arms swinging, shoulders relaxed.', ch:'search', q:'marching in place warm up beginner'},
        {name:'Cat and Cow', key:'catcow', gear:'Carpet or mat', reps:'8 reps', rest:'', cue:'Prime the spine before I load it.', ch:'search', q:'cat cow stretch how to'}
      ]},
      { title:'Sculpt circuit', mins:'about 28 minutes', note:'Slow and controlled beats fast and sloppy, every time. Rest between sets, and if a set feels too hard, the easier version always counts.', items:[
        {name:'Chair Squat', key:'squat', gear:'A sturdy chair', reps:'3 x 10 to 12', rest:'45 sec', cue:'Sit back until I lightly touch the chair, then stand right up. Legs and glutes, the calorie kings.', ch:'search', q:'chair squat sit to stand exercise how to beginner'},
        {name:'Glute Bridge', key:'bridge', gear:'Carpet or mat', reps:'3 x 15', rest:'30 sec', cue:'Heels down, squeeze up, pause one second at the top. Hello, glutes.', ch:'search', q:'glute bridge how to beginner'},
        {name:'Wall or Knee Push Up', key:'pushup', gear:'Wall, then mat', reps:'3 x 6 to 10', rest:'45 sec', cue:'Start on the wall or counter, move to knees when ready. Chest and arms, my push up ladder.', ch:'search', q:'wall push up knee push up progression beginner'},
        {name:'Reverse Lunge', key:'lunge', gear:'No equipment', reps:'2 x 6 to 8 each leg', rest:'45 sec', cue:'Step backward, hold a wall for balance at first. Optional in my first month.', ch:'search', q:'reverse lunge how to beginner'},
        {name:'Donkey Kicks', key:'donkeykick', gear:'Carpet or mat', reps:'3 x 12 each side', rest:'30 sec', cue:'On all fours, press one heel to the ceiling, squeeze at the top. Shape city.', ch:'search', q:'donkey kicks exercise how to'},
        {name:'Clamshells', key:'clamshell', gear:'Carpet or mat', reps:'3 x 12 to 15 each side', rest:'30 sec', cue:'Lying on my side, knees bent, open the top knee like a shell. Small move, big burn.', ch:'search', q:'clamshell exercise how to'},
        {name:'Superman Hold', key:'superman', gear:'Carpet or mat', reps:'3 x 10, hold 2 sec', rest:'30 sec', cue:'Face down, float arms and legs up gently. Strengthens my whole back line.', ch:'search', q:'superman exercise how to beginner'},
        {name:'Forearm Plank', key:'plank', gear:'Carpet or mat', reps:'3 x 15 to 30 sec', rest:'40 sec', cue:'Straight line, ribs down, breathe. Down to knees the second form slips.', ch:'search', q:'how to plank correctly beginner'}
      ]},
      { title:'Wind down', mins:'about 5 minutes', note:'Stretch what just worked.', items:[
        {name:"Child's Pose", key:'child', gear:'Carpet or mat', reps:'hold 60 sec', rest:'', cue:'Fold forward and breathe slow. Session done, so proud.', ch:'search', q:'childs pose yoga how to'}
      ]}
    ]
  },
  cozy: {
    follow: { lbl:'Rather dance it out? These are made for cozy days in:', btns:[
      {label:'Walk at home, GrowWithJo', q:'GrowWithJo 30 minute walk at home indoor workout'},
      {label:'Low impact fun, MadFit', q:'MadFit 20 min low impact cardio no jumping apartment friendly'}
    ]},
    sections: [
      { title:'Warm up', mins:'about 5 minutes', note:'Easing in, since this replaces my missed walk.', items:[
        {name:'Gentle March', key:'march', gear:'No equipment', reps:'2 to 3 min easy', rest:'', cue:'Slow pace, arms loose. Just getting the blood moving.', ch:'search', q:'marching in place warm up beginner'},
        {name:'Cat and Cow', key:'catcow', gear:'Carpet or mat', reps:'8 reps', rest:'', cue:'Loosen the spine before the fun part.', ch:'search', q:'cat cow stretch how to'}
      ]},
      { title:'Cozy cardio', mins:'about 20 minutes', note:'Stands in for the walk. A pace where talking gets slightly breathy but I never gasp. Zero jumping, zero neighbour complaints.', items:[
        {name:'Brisk March Intervals', key:'march', gear:'No equipment', reps:'4 x 3 min brisk', rest:'60 sec easy', cue:'March hard, knees high, arms driving. The minute between rounds is slow marching, not stopping.', ch:'search', q:'marching in place cardio workout low impact'},
        {name:'Standing Knee Drives', key:'march', gear:'No equipment', reps:'3 x 15 each side', rest:'45 sec', cue:'Pull one knee up toward my hands with a tiny crunch. Sneaky core work.', ch:'search', q:'standing knee drive exercise low impact'},
        {name:'Step Touch with Arms', key:'march', gear:'No equipment', reps:'3 x 2 min', rest:'45 sec', cue:'Step side to side, arms reaching wide. Put music on, this one is basically dancing.', ch:'MadFit', q:'MadFit step touch low impact cardio no jumping'}
      ]},
      { title:'Core snack', mins:'about 10 minutes', note:'Two quick rounds to finish sweet.', items:[
        {name:'Dead Bug', key:'deadbug', gear:'Carpet or mat', reps:'2 x 8 each side', rest:'30 sec', cue:'Slow opposite arm and leg reaches.', ch:'search', q:'dead bug exercise how to beginner'},
        {name:'Glute Bridge', key:'bridge', gear:'Carpet or mat', reps:'2 x 12', rest:'30 sec', cue:'Squeeze at the top, one second pause.', ch:'search', q:'glute bridge how to beginner'},
        {name:'Forearm Plank', key:'plank', gear:'Carpet or mat', reps:'2 x 15 to 25 sec', rest:'40 sec', cue:'Straight line, easy breathing.', ch:'search', q:'how to plank correctly beginner'}
      ]},
      { title:'Wind down', mins:'about 5 minutes', note:'Back to cozy.', items:[
        {name:"Child's Pose", key:'child', gear:'Carpet or mat', reps:'hold 60 sec', rest:'', cue:'Fold, breathe, done. Cozy time.', ch:'search', q:'childs pose yoga how to'}
      ]}
    ]
  },
  lazy: {
    follow: { lbl:'Rather follow along from bed? These are made for it:', btns:[
      {label:'In bed workout, MadFit', q:'MadFit do this in bed workout lying down'},
      {label:'Lazy girl leg + booty, in bed', q:'lazy girl workout in bed legs and booty no jumping'}
    ]},
    sections: [
      { title:'Read me first 💗', mins:'10 sec', note:'A tiny honest note, then the fun part.', items:[
        {name:'The truth about toning', key:'lyingmarch', gear:'Just my bed', reps:'the mindset', rest:'', cue:'Nothing spot reduces fat from one area. These moves firm and lift the muscle under my thighs, arms, and butt, and the walking plus eating melt the fat on top. Together, that is the shape.', ch:'search', q:'can you spot reduce fat truth explained'}
      ]},
      { title:'Wake up, still lying down', mins:'about 3 minutes', note:'Literally do these before I even sit up.', items:[
        {name:'Lying March', key:'lyingmarch', gear:'Just my bed', reps:'40 slow, alternating', rest:'', cue:'On my back, knees bent, lift one foot then the other like a slow march. Gentle warm up for the whole lower body.', ch:'search', q:'lying march exercise in bed beginner'},
        {name:'Glute Bridge', key:'bridge', gear:'Just my bed', reps:'2 x 15', rest:'20 sec', cue:'Feet flat on the bed, lift my hips and squeeze my butt hard at the top. The number one booty shaper, and I can do it half asleep.', ch:'search', q:'glute bridge in bed how to'}
      ]},
      { title:'Thighs and butt 🍑', mins:'about 12 minutes', note:'All lying on my side or back. Slow and squeezing beats fast and floppy.', items:[
        {name:'Leg Raises', key:'legraise', gear:'Just my bed', reps:'3 x 12', rest:'25 sec', cue:'On my back, legs straight, lift both up toward the ceiling then lower slow without touching down. Lower tummy and front thighs.', ch:'search', q:'lying leg raises how to beginner'},
        {name:'Side Lying Leg Lift', key:'sideleg', gear:'Just my bed', reps:'3 x 15 each side', rest:'25 sec', cue:'On my side, lift the top leg up and lower with control. This is the outer thigh and side butt move, the shaping one.', ch:'search', q:'side lying leg lift exercise how to'},
        {name:'Clamshells', key:'clamshell', gear:'Just my bed', reps:'3 x 15 each side', rest:'25 sec', cue:'On my side, knees bent, open the top knee like a shell and squeeze. Tiny move, sets the side butt on fire.', ch:'search', q:'clamshell exercise how to'},
        {name:'Fire Hydrants', key:'firehydrant', gear:'Bed or mat', reps:'3 x 12 each side', rest:'25 sec', cue:'On all fours, lift one bent knee out to the side. Rounds and lifts the butt beautifully.', ch:'search', q:'fire hydrant exercise how to'},
        {name:'Donkey Kicks', key:'donkeykick', gear:'Bed or mat', reps:'3 x 12 each side', rest:'25 sec', cue:'On all fours, press one heel up to the ceiling, squeeze the glute. My butt will thank me.', ch:'search', q:'donkey kicks exercise how to'}
      ]},
      { title:'Tummy, lying flat', mins:'about 6 minutes', note:'Core work I can do with my eyes half closed.', items:[
        {name:'Flutter Kicks', key:'flutter', gear:'Just my bed', reps:'3 x 20 sec', rest:'25 sec', cue:'On my back, legs straight and low, kick small and fast. Lower tummy burn.', ch:'search', q:'flutter kicks exercise how to beginner'},
        {name:'Bicycle Crunches', key:'bicycle', gear:'Just my bed', reps:'3 x 12 each side', rest:'25 sec', cue:'Slow opposite elbow toward opposite knee. The best all round tummy move, no need to rush.', ch:'search', q:'bicycle crunch how to slow beginner'},
        {name:'Dead Bug', key:'deadbug', gear:'Just my bed', reps:'2 x 8 each side', rest:'25 sec', cue:'Reach opposite arm and leg away slowly. Kind on the back, great for the deep core.', ch:'search', q:'dead bug exercise how to beginner'}
      ]},
      { title:'Arms, sitting up in bed 💪', mins:'about 5 minutes', note:'No weights. A water bottle in each hand makes them harder when I want more.', items:[
        {name:'Arm Circles', key:'armcircle', gear:'No equipment', reps:'2 x 30 sec each way', rest:'20 sec', cue:'Arms out like a T, make small fast circles forward then backward. Shoulders and the back of the arms start to burn, that is the toning.', ch:'search', q:'arm circles exercise for toned arms'},
        {name:'Triceps Kickbacks', key:'kickback', gear:'Water bottles, optional', reps:'3 x 15', rest:'25 sec', cue:'Lean forward a little, elbows tucked, straighten my arms back and squeeze. The move for the jiggly back of the arm.', ch:'search', q:'triceps kickback no weights water bottle how to'}
      ]},
      { title:'Sleepy stretch', mins:'about 3 minutes', note:'End soft, right there in bed.', items:[
        {name:'Knees to Chest', key:'child', gear:'Just my bed', reps:'hold 40 sec', rest:'', cue:'Hug both knees in, rock gently side to side. Lovely for the lower back before sleep.', ch:'search', q:'knees to chest stretch lower back'}
      ]}
    ]
  },
  bike: {
    follow: { lbl:'Rather follow a short one? These pair well after cycling:', btns:[
      {label:'Post ride stretch, Yoga With Adriene', q:'Yoga With Adriene yoga for cyclists post ride stretch'},
      {label:'10 min glutes, MadFit', q:'MadFit 10 min glutes booty workout no equipment'}
    ]},
    sections: [
      { title:'Already done a lot today 💗', mins:'10 sec', note:'A little reminder before I start.', items:[
        {name:'My commute counts', key:'bike', gear:'My bike', reps:'the mindset', rest:'', cue:'My 40 minute round trip by bike plus 10k steps at work is real cardio, already burning 300 to 400 kcal before this. So today is short: open the hips the ride tightened, and wake the glutes and core the bike misses.', ch:'search', q:'does cycling to work count as exercise'}
      ]},
      { title:'Undo the ride', mins:'about 8 minutes', note:'Cycling tightens the hips and rounds the back. This gently reverses it.', items:[
        {name:'Cat and Cow', key:'catcow', gear:'Carpet or mat', reps:'10 slow reps', rest:'', cue:'Open the mid back that curved over the handlebars.', ch:'search', q:'cat cow stretch how to'},
        {name:'Kneeling Hip Flexor Stretch', key:'hipflex', gear:'Carpet or mat', reps:'40 sec each side', rest:'', cue:'The most important one after cycling. Hips get tight from pedalling, this melts it.', ch:'search', q:'kneeling hip flexor stretch how to'},
        {name:'Glute Bridge', key:'bridge', gear:'Carpet or mat', reps:'2 x 15', rest:'30 sec', cue:'Cycling works the front of the legs but skips the glutes. Wake them up and squeeze.', ch:'search', q:'glute bridge how to beginner'}
      ]},
      { title:'Quick shape and core', mins:'about 12 minutes', note:'Short, since my legs already did the work getting home. The glutes and core the bike ignores.', items:[
        {name:'Donkey Kicks', key:'donkeykick', gear:'Carpet or mat', reps:'2 x 15 each side', rest:'25 sec', cue:'Lift and shape the butt, the muscle cycling underuses.', ch:'search', q:'donkey kicks exercise how to'},
        {name:'Clamshells', key:'clamshell', gear:'Carpet or mat', reps:'2 x 15 each side', rest:'25 sec', cue:'Side glutes, which keep the knees happy on the bike too.', ch:'search', q:'clamshell exercise how to'},
        {name:'Wall or Knee Push Up', key:'pushup', gear:'Wall, then mat', reps:'2 x 8', rest:'40 sec', cue:'A little upper body, since the commute is all legs. Wall or knees, my choice.', ch:'search', q:'wall push up knee push up progression beginner'},
        {name:'Forearm Plank', key:'plank', gear:'Carpet or mat', reps:'2 x 20 to 30 sec', rest:'40 sec', cue:'Core the bike skips. Straight line, ribs down.', ch:'search', q:'how to plank correctly beginner'}
      ]},
      { title:'Wind down', mins:'about 3 minutes', note:'Soft finish.', items:[
        {name:"Child's Pose", key:'child', gear:'Carpet or mat', reps:'hold 60 sec', rest:'', cue:'Fold forward and breathe. Legs earned this rest.', ch:'search', q:'childs pose yoga how to'}
      ]}
    ]
  }
};

/* ---------- render ---------- */
function card(e, mode, idx){
  var restHtml = e.rest ? '<span class="rest">rest '+e.rest+'</span>' : '';
  return '<div class="card" id="'+mode+'-'+idx+'">'
    + '<div class="art" data-key="'+e.key+'"><div class="figwrap"></div><div class="ribbon">'+RIBBON+'</div></div>'
    + '<div class="body">'
    +   '<div class="name">'+e.name+'</div>'
    +   '<div class="meta"><span class="badge">'+e.reps+'</span>'+restHtml+'</div>'
    +   (e.gear?'<div class="gear">'+GEAR+e.gear+'</div>':'')
    +   '<div class="cue">'+e.cue+'</div>'
    +   '<div class="actions">'
    +     '<a class="watch" href="'+yt(e.q)+'" target="_blank" rel="noopener">'+PLAY+' '+(e.ch==='search'?'Watch how':e.ch)+'</a>'
    +     '<button class="done" aria-pressed="false" onclick="toggleDone(\''+mode+'-'+idx+'\',\''+mode+'\')"><span class="box">'+HEART+'</span>Done</button>'
    +   '</div>'
    + '</div></div>';
}
function renderMode(mode){
  var d = DATA[mode], html = '', n = 0;
  if(d.follow){
    html += '<div class="followrow"><p class="lbl">'+d.follow.lbl+'</p><div class="pills">'
      + d.follow.btns.map(function(b){ return '<a class="pill" href="'+yt(b.q)+'" target="_blank" rel="noopener">'+PLAY+' '+b.label+'</a>'; }).join('')
      + '</div></div>';
  }
  d.sections.forEach(function(s){
    html += '<div class="sec"><div class="sechead"><h3>'+s.title+'</h3><span class="mins">'+s.mins+'</span></div>'
      + '<p class="secnote">'+s.note+'</p><div class="grid">'
      + s.items.map(function(it){ return card(it, mode, n++); }).join('')
      + '</div></div>';
  });
  document.getElementById(mode).innerHTML = html;
}
renderMode('walk'); renderMode('sculpt'); renderMode('cozy'); renderMode('lazy'); renderMode('bike');
restoreAll(); renderProgress();

/* ---------- interactivity ---------- */
var current = 'walk';
function itemCount(mode){ var n=0; DATA[mode].sections.forEach(function(s){ n+=s.items.length; }); return n; }
function toggleDone(cardId, mode){
  var c = document.getElementById(cardId);
  var on = c.classList.toggle('is-done');
  c.querySelector('.done').setAttribute('aria-pressed', on ? 'true' : 'false');
  persistDone(mode, cardId, on);
  if(mode===current) refresh();
}
function refresh(){
  var panel = document.getElementById(current);
  var total = panel.querySelectorAll('.card').length;
  var done = panel.querySelectorAll('.card.is-done').length;
  document.getElementById('progfill').style.width = (total ? Math.round(done/total*100) : 0) + '%';
  document.getElementById('progcount').textContent = (done===total && total>0) ? ('All '+total+' done 💖') : (done+' of '+total+' done');
  if(done===total && total>0) markSessionComplete();
}
function resetMode(){
  document.getElementById(current).querySelectorAll('.card.is-done').forEach(function(c){
    c.classList.remove('is-done');
    var b = c.querySelector('.done'); if(b) b.setAttribute('aria-pressed','false');
    persistDone(current, c.id, false);
  });
  refresh();
}
var MODE_META = {
  walk:  {accent:'var(--pink)',   time:'about 25 min'},
  sculpt:{accent:'var(--purple)', time:'about 40 min'},
  cozy:  {accent:'var(--peach)',  time:'about 35 to 40 min'},
  lazy:  {accent:'var(--pink)',   time:'about 30 min in bed'},
  bike:  {accent:'var(--teal)',   time:'about 25 min'}
};
function setMode(mode){
  current = mode;
  document.querySelectorAll('.mode').forEach(function(b){
    var on = b.dataset.mode===mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on?'true':'false');
  });
  ['walk','sculpt','cozy','lazy','bike'].forEach(function(m){
    document.getElementById('sw-'+m).classList.toggle('on', mode===m);
    document.getElementById(m).classList.toggle('show', mode===m);
  });
  document.documentElement.style.setProperty('--accent', MODE_META[mode].accent);
  var sb=document.getElementById('startBtn');
  if(sb){ sb.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24"><polygon points="6,4 20,12 6,20" fill="#fff"/></svg><span class="lbl2"><span class="l1">Start my session</span><span class="sub2">'+itemCount(mode)+' moves, '+MODE_META[mode].time+'</span></span>'; }
  initCards(mode);
  refresh();
}

/* ---------- week ---------- */
var WEEK = [
  {d:'Mon', t:'Bike or Walk', k:'walk', s:'Commute + 10k steps, then Bike or Walk day session'},
  {d:'Tue', t:'Sculpt', k:'sculpt', s:'Commute + 10k steps, then sculpt, about 40 min'},
  {d:'Wed', t:'Bike or Walk', k:'walk', s:'Commute + 10k steps, then Bike or Walk day session'},
  {d:'Thu', t:'Sculpt', k:'sculpt', s:'Commute + 10k steps, then sculpt, about 40 min'},
  {d:'Fri', t:'Bike or Walk', k:'walk', s:'Commute + 10k steps, then Bike or Walk day session'},
  {d:'Sat', t:'Sculpt', k:'sculpt', s:'Sculpt, or a long lovely walk instead'},
  {d:'Sun', t:'Rest', k:'rest', s:'Full rest, or a gentle stroll and stretch'}
];
document.getElementById('week').innerHTML = WEEK.map(function(w){
  return '<div class="day k-'+w.k+'"><div class="dn">'+w.d+'</div><span class="ty"><i class="dot"></i>'+w.t+'</span><div class="ds">'+w.s+'</div></div>';
}).join('');
document.getElementById('weekrule').innerHTML =
  '<b>How the days work.</b> My bike commute and 10k work steps happen every workday, that is my cardio base. On top of it: <b>Bike day</b> after I cycle (a short session that undoes the ride), <b>Walk day</b> when I walk to or from work instead, and <b>Sculpt days</b> fixed on Tue, Thu, Sat for shaping. If I am wiped out, it is a Lazy or Cozy day, and on rough days, especially period week, just the commute and a stretch still fully counts.';

/* ---------- apps ---------- */
var APPS = [
  {n:'My phone\u2019s step counter', free:'Built in, free', d:'Apple Health or Google Fit counts every step automatically. Watching the daily number creep up is weirdly addictive, in a good way.'},
  {n:'Nike Training Club', free:'Fully free', d:'Lovely guided beginner workouts with video, including stretching and short sessions for busy days.'},
  {n:'MyFitnessPal', free:'Free tier', d:'For learning what portions look like, not for obsessing. A couple of weeks of logging rice and desserts teaches portion sizes forever.'},
  {n:'YouTube', free:'Free', d:'GrowWithJo, MadFit, emi wong, and Lilly Sabri live here. Every Watch button on this page opens straight to them.'}
];
document.getElementById('apps').innerHTML = APPS.map(function(a){
  return '<div class="info"><h4>'+a.n+'</h4><span class="free">'+a.free+'</span><p>'+a.d+'</p></div>';
}).join('');

/* ---------- safety ---------- */
document.getElementById('safety').innerHTML =
  '<h4>The pace that actually works</h4>'
  + '<p>Half a kilo to one kilo a week, which means roughly <b>1,500 kcal a day</b> and 90 to 110 g of protein. Anything faster means losing muscle instead of fat, feeling awful, and rebounding. From 85 kg, the full trip to 55 to 60 takes <b>12 to 18 months</b>, and that is not slow, that is permanent. The scale will freeze some weeks while my body reshapes anyway; photos and how jeans fit tell the truer story.</p>'
  + '<h4>Period week is part of the plan</h4>'
  + '<p>Energy dips, cravings rise, and the scale can jump 1 to 2 kg from water alone. All normal, all temporary. That week, gentle walks and the soft walk day session count fully, the dessert budget still stands, and the water weight leaves on its own a few days later.</p>'
  + '<h4>Protecting my knees and back</h4>'
  + '<p>At the start, my joints are carrying extra load, which is exactly why everything here is low impact: no jumping, no running, chair assisted squats, wall push ups. If lunges bother my knees, I skip them and do extra glute bridges instead, and that is a fair trade forever.</p>'
  + '<div class="flags"><div class="ft"><svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M12 3l9 16H3L12 3z" stroke="#c92a2a" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 9.5v4M12 16.5h.01" stroke="#c92a2a" stroke-width="1.9" stroke-linecap="round"/></svg>Pause and check in if I feel</div>'
  + '<ul>'
  + '<li>Dizziness, faintness, or chest tightness during exercise</li>'
  + '<li>Sharp pain in a knee, hip, or my back, different from normal muscle burn</li>'
  + '<li>Constant hunger, low mood, or obsessing over food, a sign the deficit is too aggressive and I should eat a little more</li>'
  + '<li>Anything that feels wrong for more than a few days, worth a doctor visit just to be sure</li>'
  + '</ul></div>';

document.getElementById('foot').innerHTML =
  'Every Watch button opens a hand picked YouTube search that lands on the recommended tutorial, so links never die.<br>'
  + 'General guidance with love, not personal medical advice. Made for me. 💗';

/* ---------- guided player ---------- */
function buildList(mode){ var list=[], n=0; DATA[mode].sections.forEach(function(s){ s.items.forEach(function(it){ list.push({id:mode+'-'+n, it:it}); n++; }); }); return list; }
var fxList=[], fxIdx=0;
function parseRest(str){ if(!str) return 0; var m=String(str).match(/\d+/); return m? parseInt(m[0],10) : 0; }
function fxRender(){
  document.getElementById('fxRest').style.display='none';
  document.getElementById('fxEnd').style.display='none';
  document.getElementById('fxMain').style.display='flex';
  var e=fxList[fxIdx].it;
  animList = animList.filter(function(x){ return x.src!=='fx'; });
  var rec=buildAnim(document.getElementById('fxArt'), e.key);
  if(rec){ if(animReduced){ updateAnim(rec,0); } else { animList.push({rec:rec,phase:0,period:1700,src:'fx'}); kickAnim(); } }
  document.getElementById('fxName').textContent=e.name;
  document.getElementById('fxMeta').innerHTML='<span>'+e.reps+'</span>'+(e.gear?'<span class="gr">'+GEAR+' '+e.gear+'</span>':'')+(e.rest?'<span class="rst">rest '+e.rest+(parseRest(e.rest)>0?' between sets':'')+'</span>':'');
  document.getElementById('fxCue').textContent=e.cue;
  document.getElementById('fxWatch').href=yt(e.q);
  document.getElementById('fxStep').textContent=(fxIdx+1)+' / '+fxList.length;
  document.getElementById('fxFill').style.width=(fxIdx/fxList.length*100)+'%';
  document.getElementById('fxPrev').disabled=(fxIdx===0);
  document.querySelector('.focus-body').scrollTop=0;
}
function fxGo(d){ var ni=fxIdx+d; if(ni<0)ni=0; if(ni>fxList.length-1)ni=fxList.length-1; fxIdx=ni; fxRender(); }
function fxMarkDone(){
  var cur=fxList[fxIdx], c=document.getElementById(cur.id);
  if(c && !c.classList.contains('is-done')){ c.classList.add('is-done'); var b=c.querySelector('.done'); if(b) b.setAttribute('aria-pressed','true'); }
  persistDone(current, cur.id, true);
  refresh(); ensureAudio();
  if(fxIdx>=fxList.length-1){ fxComplete(); return; }
  var rs=parseRest(cur.it.rest);
  if(rs>0){ showRest(rs); } else { fxIdx++; fxRender(); }
}
function fxComplete(){
  document.getElementById('fxFill').style.width='100%';
  document.getElementById('fxStep').textContent=fxList.length+' / '+fxList.length;
  document.getElementById('fxMain').style.display='none';
  document.getElementById('fxEnd').style.display='flex';
  document.getElementById('fxPrev').style.visibility='hidden';
  document.getElementById('fxEndSub').textContent='All '+fxList.length+' moves finished. So proud. 💖';
  animList = animList.filter(function(x){ return x.src!=='fx'; });
  markSessionComplete();
}
function fxOpen(){
  fxList=buildList(current); fxIdx=0;
  clearInterval(restTimer); restTimer=null;
  document.getElementById('fxRest').style.display='none';
  var f=document.getElementById('focus');
  var AC={walk:['--pink','--pink-deep','--pink-tint'],sculpt:['--purple','--purple-deep','--purple-tint'],cozy:['--peach','--peach-deep','--peach-tint'],lazy:['--pink','--pink-deep','--pink-tint'],bike:['--teal','--teal-deep','--teal-tint']}[current];
  f.style.setProperty('--accent','var('+AC[0]+')');
  f.style.setProperty('--accent-deep','var('+AC[1]+')');
  f.style.setProperty('--accent-tint','var('+AC[2]+')');
  document.getElementById('fxMain').style.display='flex';
  document.getElementById('fxEnd').style.display='none';
  document.getElementById('fxPrev').style.visibility='visible';
  f.classList.add('open'); f.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  fxRender();
}
function fxClose(){
  var f=document.getElementById('focus');
  f.classList.remove('open'); f.setAttribute('aria-hidden','true');
  document.body.style.overflow='';
  clearInterval(restTimer); restTimer=null;
  animList = animList.filter(function(x){ return x.src!=='fx'; });
}
var restTimer=null, actx=null;
function ensureAudio(){ try{ if(!actx) actx=new (window.AudioContext||window.webkitAudioContext)(); if(actx && actx.state==='suspended') actx.resume(); }catch(e){} }
function beep(){ try{ ensureAudio(); if(!actx) return; var o=actx.createOscillator(), g=actx.createGain(); o.type='sine'; o.frequency.value=988; o.connect(g); g.connect(actx.destination); var t=actx.currentTime; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.22,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+0.28); o.start(t); o.stop(t+0.3); }catch(e){} }
function showRest(sec){
  document.getElementById('fxMain').style.display='none';
  document.getElementById('fxEnd').style.display='none';
  document.getElementById('fxRest').style.display='flex';
  var nextName=(fxIdx+1<fxList.length)? fxList[fxIdx+1].it.name : '';
  document.getElementById('fxRestNext').textContent = nextName ? ('Next: '+nextName) : '';
  var left=sec, cd=document.getElementById('fxRestCount'); cd.textContent=left;
  clearInterval(restTimer);
  restTimer=setInterval(function(){ left--; if(left<=0){ clearInterval(restTimer); restTimer=null; beep(); advanceFromRest(); } else { cd.textContent=left; } }, 1000);
}
function skipRest(){ clearInterval(restTimer); restTimer=null; advanceFromRest(); }
function advanceFromRest(){ document.getElementById('fxRest').style.display='none'; document.getElementById('fxMain').style.display='flex'; fxIdx++; fxRender(); }
document.addEventListener('keydown', function(ev){
  var f=document.getElementById('focus'); if(!f || !f.classList.contains('open')) return;
  var restVisible=document.getElementById('fxRest').style.display!=='none';
  var endVisible=document.getElementById('fxEnd').style.display!=='none';
  if(ev.key==='Escape'){ fxClose(); }
  else if(ev.key==='ArrowLeft' && !restVisible && !endVisible){ fxGo(-1); }
  else if(ev.key==='ArrowRight' && !restVisible && !endVisible){ fxGo(1); }
  else if(ev.key==='Enter'){ ev.preventDefault(); if(restVisible) skipRest(); else if(endVisible) fxClose(); else fxMarkDone(); }
});

/* ---------- calorie calculator (female, 26 yr, 158 cm, Mifflin-St Jeor) ---------- */
var calcAct=1.375, calcRate=0.75;
function setAct(btn,v){ calcAct=v; document.querySelectorAll('#cAct button').forEach(function(b){b.classList.toggle('on', b===btn);}); calcUpdate(); }
function setRate(btn,v){ calcRate=v; document.querySelectorAll('#cRate button').forEach(function(b){b.classList.toggle('on', b===btn);}); calcUpdate(); }
function calcUpdate(){
  var w=parseFloat(document.getElementById('cWeight').value);
  if(isNaN(w)||w<30||w>250){ return; }
  var bmr = 10*w + 6.25*158 - 5*26 - 161;      // Mifflin-St Jeor, female
  var maint = bmr*calcAct;
  var rawTarget = maint - calcRate*1100;         // ~1100 kcal/day deficit per 1 kg/week
  var target = Math.max(rawTarget, 1200);        // never below a safe floor
  var actualRate = ((maint - target)/1100);      // real rate once the floor is applied
  var prot = Math.round(w*1.6);                   // protein keeps muscle + fullness
  var fat  = Math.round((target*0.25)/9);
  var carb = Math.round((target - prot*4 - fat*9)/4);
  document.getElementById('oMaint').textContent = Math.round(maint/10)*10;
  document.getElementById('oTarget').textContent = Math.round(target/10)*10;
  document.getElementById('oRate').textContent = 'to lose about '+(Math.round(actualRate*10)/10)+' kg a week';
  document.getElementById('mProt').textContent = prot+' g';
  document.getElementById('mCarb').textContent = carb+' g';
  document.getElementById('mFat').textContent = fat+' g';
  document.getElementById('calcNote').innerHTML = 'This is an estimate for a 26 year old woman at 158 cm. My bike commute and 10k daily steps are already in the <b>Light, walks</b> activity setting, so I do not add them again. As I get lighter the target drifts down a little, so I recheck it every 5 kg. Carbs stay generous, that is my rice budget, and hitting the <b>protein</b> number matters most.';
}

/* ---------- Filipino everyday meals ---------- */
var MEALS = [
  {cat:'Pamahaw, breakfast 🍳', items:[
    {em:'🍳', n:'Itlog + 1 rice + dried fish', kc:'~330', tag:'Under 15 min', p:'<b>2 eggs</b> fried with barely any oil, a small piece of <b>bulad (dried fish)</b>, <b>1 rice scoop</b>, sliced tomato. The classic Cebuano pamahaw, just go easy on the bulad if watching salt.'},
    {em:'🥣', n:'Budbud + sikwate, small', kc:'~290', tag:'Weekend treat', p:'<b>1 budbud (sticky rice roll)</b> with a small cup of <b>sikwate (native hot chocolate)</b>, light on the sugar. A cozy Cebu classic, keep it to one roll.'},
    {em:'🍞', n:'Pandesal + egg + kape', kc:'~260', tag:'Grab and go', p:'<b>2 pandesal</b> with <b>1 egg</b> inside, black or lightly sweet coffee. About the cheapest filling breakfast there is.'},
    {em:'🍌', n:'Saging + boiled egg', kc:'~200', tag:'No cooking', p:'<b>1 saging (banana)</b> plus <b>2 boiled eggs</b>. Protein and fruit, perfect for a rushed or hot morning.'}
  ]},
  {cat:'Sud-an, the main dishes 🐟', items:[
    {em:'🐟', n:'Sinugbang isda + 1 rice', kc:'~380', tag:'Very Cebuano', p:'<b>1 palm of grilled fish</b> (bangus or tilapia) with <b>sinamak</b> vinegar dip, <b>1 rice scoop</b>, grilled talong or tomato on the side. Grilled beats fried, huge calorie saver, and so Cebu.'},
    {em:'🥘', n:'Tinolang isda, big bowl', kc:'~330', tag:'One pot', p:'<b>1 cup fish in clear broth</b> with lots of <b>utan (malunggay, sayote, tangkong)</b>, <b>half to 1 rice scoop</b>. Soupy meals fill me up on fewer calories, a real secret weapon.'},
    {em:'🥬', n:'Utan Bisaya + grilled fish + 1 rice', kc:'~360', tag:'Veg loaded', p:'A big bowl of the classic <b>mixed vegetable soup</b> (kalabasa, sitaw, alugbati, okra), <b>1 palm of grilled fish</b>, <b>1 rice scoop</b>. The most plan friendly plate here and dirt cheap.'},
    {em:'🍗', n:'Chicken Adobo + 1 rice', kc:'~450', tag:'Batch friendly', p:'<b>1 palm sized piece</b> with a spoon of sauce, skin off to save calories, <b>1 rice scoop</b>. Cook a big pot, it keeps for days and tastes better on day two.'},
    {em:'🍅', n:'Ginisang munggos + 1 rice', kc:'~380', tag:'Very cheap', p:'<b>1.5 cups</b> mung bean stew with a little fish or pork flakes and malunggay, <b>1 rice scoop</b>. High protein, high fibre, pennies per serving.'},
    {em:'🐷', n:'Humba, small serving + 1 rice', kc:'~470', tag:'Payday treat', p:'<b>1 modest piece</b> of the sweet Cebuano braised pork with plenty of the sauce spooned over veg, not extra meat, <b>1 rice scoop</b>. Rich, so it is an occasional treat, and skim the fat off the top.'}
  ]},
  {cat:'Snacks and sweets, planned in 🍰', items:[
    {em:'🍠', n:'Nilagang mais or kamote', kc:'~150', tag:'Merienda', p:'<b>1 cob of boiled corn</b> or <b>1 boiled kamote</b>. Naturally sweet, filling, and the cheapest merienda in Cebu. Beats a bag of chips easily.'},
    {em:'🍮', n:'Leche flan, 2 small slices', kc:'~150', tag:'Dessert budget', p:'A genuinely satisfying sweet for the calories. <b>2 thin slices</b>, savoured slowly after a meal, fits most days.'},
    {em:'🍌', n:'Saging + mani', kc:'~180', tag:'Keeps me full', p:'<b>1 banana</b> with <b>a small handful of mani (peanuts)</b>. Sweet, crunchy, and the protein stops the 4 pm hunger crash.'},
    {em:'🥤', n:'Sweet coffee and soda, the honest truth', kc:'~250+', tag:'The sneaky one', p:'A large sweetened iced coffee or a soft drink can quietly cost as much as a small meal. <b>Half the sugar, or a small size</b>, or make it the weekend treat. Watching this one drink is often the whole difference.'}
  ]}
];
(function(){
  var host=document.getElementById('meals'); if(!host) return;
  host.innerHTML = MEALS.map(function(g){
    return '<div class="mealcat">'+g.cat+'</div><div class="meals">'
      + g.items.map(function(m){
          return '<div class="meal"><div class="mtop"><span class="em">'+m.em+'</span><span class="mn">'+m.n+'</span><span class="kc">'+m.kc+'</span></div>'
            + '<p class="por">'+m.p+'</p>'
            + '<span class="tag">'+m.tag+'</span></div>';
        }).join('')
      + '</div>';
  }).join('');
})();
calcUpdate();

setMode('walk');