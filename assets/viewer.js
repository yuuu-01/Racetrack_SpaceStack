(()=>{
'use strict';
const $=id=>document.getElementById(id),all=q=>Array.from(document.querySelectorAll(q));
const icons={
 share:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.7 10.5l6.6-4M8.7 13.5l6.6 4"/>',
 shrink:'<path d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5"/>',
 interval:'<path d="M3 5v14M21 5v14M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
 gate:'<path d="M3 21V5m0 0c5-5 10 5 17 0v11c-7 4-12-5-17 0"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.3"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
 cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
 plan:'<rect x="3" y="5" width="18" height="14" rx="6"/><path d="M9 12h6"/>',
 layers:'<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 mount:'<path d="m2 19 7-14 5 9 3-6 5 11zM6 11l3 2 3-2"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
 reset:'<path d="M4 11a8 8 0 1 1 2 7M4 5v6h6"/>',
 full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 focus:'<path d="M12 2v4m0 12v4M2 12h4m12 0h4"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1"/>',
 slope:'<path d="M3 19 21 5v14zM12 19a7 7 0 0 0-1.8-5"/>',
 turn:'<path d="M4 19v-5c0-6 4-8 9-8h7m-5-4 5 4-5 5M9 20v-3c0-3 2-4 4-4"/>',
 play:'<path d="M6 4v16l14-8z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M7 5v14m10-14v14" stroke-width="4"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 list:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M10 4v16"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>'
};
function icon(k){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>'}
all('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n)),mix=(a,b,t)=>a+(b-a)*t,mod=(v,n)=>(v%n+n)%n;
const fmt=(v,n=0)=>Number(v).toLocaleString('ja-JP',{minimumFractionDigits:n,maximumFractionDigits:n});
const len=v=>fmt(v,Math.abs(v-Math.round(v))>.01?1:0),signed=(x,n=2)=>(x>=.5*10**(-n)?'+':x<=-.5*10**(-n)?'−':'')+Math.abs(x).toFixed(n);
const $stage=$('stage'),profile=$('profile'),pc=profile.getContext('2d'),over=$('overlay'),ctx=over.getContext('2d');
const uiFont='"Yu Gothic UI",Meiryo,sans-serif', numFont='"Segoe UI",Arial,sans-serif';
const single=!!TRACK.single, stride=single?1:2;
const railNames=TRACK.railOffsets.map((_,i)=>String.fromCharCode(65+i)).join('');
const st={r:0,m:TRACK.defaultRoute,rem:TRACK.initialPoint,tab:'h',v:3,relief:10,theta:-.105,pitch:.68,zoom:1,dx:0,dy:0,focus:false,play:false};
let ready=false,timeID,lastMessage=0;
function say(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(timeID);timeID=setTimeout(()=>$('toast').hidden=true,2500)}
function reportError(e){
 ready=false;$('loading').classList.remove('busy');
 retry('コースを読み込めませんでした。通信を確認して、もう一度お試しください。');
 console.error(e)
}
function lookup(loop,d){
  d=clamp(d,0,loop.L);let p=loop.p,i=0,j=p.length-1;
  while(j-i>1){let k=(i+j)>>1;if(p[k][0]<=d)i=k;else j=k}
  let a=p[i],b=p[j],t=clamp((d-a[0])/(b[0]-a[0]),0,1);
  const f=k=>mix(a[k],b[k],t);
  let flag=(t<.5?a:b)[9];
  if(TRACK.curvatureBands&&flag!==3){
    const lo=f(10),hi=f(11);
    flag=Math.max(Math.abs(lo),Math.abs(hi))<=1?0:(lo>1&&hi<1.25*lo?1:2)
  }
  // A venue can mark a fitted bend and its tangent separately. The 50 m
  // circumcircle can still cross a bend when the cursor is on the straight.
  if(flag!==3&&loop.referenceStart!=null&&f(12)>=loop.referenceStart-1e-6){
    const left=loop.L-d;
    if(left>loop.straight+1e-6)flag=f(10)>1?4:3;
    else if(left>=loop.straight-70-1e-6)flag=5;
  }
  if(loop.backStraight&&flag!==3&&flag!==0){
    const [a,b]=loop.backStraight;
    if(d<=loop.tangentEnd+1e-6||d>=loop.L-loop.straight-1e-6||(d>=a-1e-6&&d<=b+1e-6))flag=5;
  }
  return {d,x:f(1),z:f(2),y:f(3),nx:f(4),nz:f(5),w:f(6),g:f(7),k:f(8),flag,minK:f(10),maxK:f(11),aRef:f(12)};
}
function loop(o){return DATA.loops[st.r*stride+o]}
let segs=[],D=0,rec,stations=[],active;
const choiceId=v=>v.id??v.m;
// Chainage here is measured from this start, never from a different rail's gate.
const rules=JSON.parse($('entryRules')?.content.textContent||'{}');
const refColor=TRACK.refColor||'#b34911',shapeColor='#217365';
const refName=p=>p.pathRef?'経路参考':'参考推定';
function entryPolicy(rail,r){return rules.routes?.[rail+'/'+choiceId(r)]}
function sectionMarks(r){
 if(!r)return [];
 return [r.line,r.tail,r.stop,...(r.ref||[]).map(a=>a[0])].filter(Number.isFinite)
}
function entryAt(p,r){
 const u=p.used,points=r.ref||[];
 p.opening=r.opening;
 if(points.length&&u>=points[0][0]-1e-7&&u<=points.at(-1)[0]+1e-7){
   let i=0;while(i<points.length-2&&points[i+1][0]<u)i++;
   const a=points[i],b=points[i+1],t=clamp((u-a[0])/(b[0]-a[0]),0,1);
   const k=j=>1000/mix(a[j],b[j],t);
   p.k=k(1);p.minK=k(3);p.maxK=k(2);p.flag=4;p.pathRef=true;
   p.pocket=r.tail!=null;
   return;
 }
 // A straight model segment alone does not supply a measured rail radius.
 p.flag=3;p.k=p.minK=p.maxK=0;
 if(r.line==null||u<=r.line+1e-7||u>=r.tail-1e-7){
   p.shape=p.spur||r.line==null||r.tail!=null?'直線':'ほぼ直線';
 }else p.gap=r.tail!=null?'曲線境界':'合流部';
}
function junctionAt(p){
 const lo=p.minK,hi=p.maxK;
 if(Math.max(Math.abs(lo),Math.abs(hi))<=1){p.flag=0;p.junction=true;return}
 if(lo>1&&p.k>1&&hi<2*lo){
   p.pathRef=true;p.junction=true;p.wide=hi>=1.25*lo;p.flag=4;
 }else{
   p.gap='接続部';p.spread=lo>1;p.k=0;
 }
}
function meaning(p){
 if(p.shape){
   if(p.opening)return '2025年の映像で正面の柵に開口を確認。端の位置は不明です。直線は推定経路の形です。';
   if(!p.spur)return '合流後の計算範囲に引込線が入ります。推定経路の形だけを表示します。';
   return '引込線の推定経路は直線です。内柵の位置や有無はこの表示から判断できません。';
 }
 if(p.gap==='曲線境界')return '直線との境目です。経路や計算範囲で半径が変わるため、数値は表示しません。';
 if(p.gap==='合流部')return '引込線と本線のつなぎ方で曲がり方が変わる区間です。';
 if(p.gap)return p.spread?'接続部で半径の最大値が最小値の2倍以上になります。':'接続部で直線と曲線の判定が分かれます。';
 if(p.pathRef)return (p.wide?'経路参考 ':'試算 ')+rangeR(p)+'｜'+(p.pocket?'経路9案 × 3通りの計算範囲':p.junction?'接続部の経路・計算条件による幅':'合流後の経路で前後30・50・70 m');
 if(p.junction)return '接続部でどの試算も低曲率です。';
 return '';
}
function category(p){
 if(p.shape)return '経路上の'+p.shape;
 if(p.gap)return p.gap;
 if(p.pathRef)return p.wide?'経路参考・変動大':'経路参考';
 if(p.junction)return '低曲率';
 return '';
}


function loopName(){return TRACK.distinctLoops?([...new Set(segs.map(s=>s.o?'外':'内'))].join('→')+'回り '):''}
function rise(l=segs.at(-1).l){return l.hill?[+l.hill[0].toFixed(1),+l.hill[2].toFixed(1)]:TRACK.climb}
function railText(i){return i?(TRACK.curveOffsets?'直'+TRACK.railOffsets[i]+' m・曲'+TRACK.curveOffsets[i]+' m':'外へ '+TRACK.railOffsets[i]+' m'):'最内柵'}
function routeFor(rail){
 const loop=o=>DATA.loops[rail*stride+o],segs=[];
 let rec=DATA.races[rail].find(v=>choiceId(v)===st.m);
 if(!rec){let o=-st.m-1;rec={o,first:loop(o).L,side:0,ext:0,d0:0,laps:[]}}
 const D=st.m<0?rec.first:rec.m;
 function add(o,from,to,ext){segs.push({o,first:from,end:to,l:loop(o),ext})}
 add(rec.o,0,rec.first,rec.ext);
 rec.laps.forEach(o=>{let a=segs[segs.length-1].end;add(o,a,a+loop(o).L,0)});
 segs[segs.length-1].end=D;
 return {rec,segs,D,policy:entryPolicy(rail,rec)};
}
function itinerary(){
 active=routeFor(st.r);({segs,rec,D}=active);
 $('remain').max=D;$('seek').max=D;$('seek').step='.1';
 const base=[0,D,...sectionMarks(active.policy),...segs.map(s=>s.end),...segs.map(s=>s.first+s.ext)];
 if(rec.holdAfter)base.push(rec.ext+rec.holdAfter);
 for(let s of segs)for(let r of (s.l.hill||TRACK.marks))if(s.end-r>=s.first)base.push(s.end-r);
 for(let d=2;d<D;d+=2)base.push(d);
 stations=[...new Set(base.map(d=>Math.round(d*1000)/1000))].sort((a,b)=>a-b).map(v=>position(v));
}
function samplePos(used,track=active){
 const {D,rec,segs}=track;
 used=clamp(used,0,D);
 let lap=segs.findIndex((s,i)=>used<=s.end+1e-6||i===segs.length-1),s=segs[lap];
 let d=clamp(s.l.L+used-s.end,0,s.l.L),dist=used-s.first;
 let p;
 if(s.ext>1e-6&&dist<s.ext){
  if(rec.branch)p={...lookup(rec.branch,dist),d};else{
  let j=lookup(s.l,rec.d0),f=dist/s.ext;
  const alt=rec.side===1?lookup(DATA.loops[1],TRACK.branchStart-(s.ext-dist)):lookup(DATA.loops[0],DATA.loops[0].L-TRACK.straight-(s.ext-dist));
  p={...j,x:mix(rec.xyz[0],j.x,f),z:mix(rec.xyz[2],j.z,f),y:alt.y,k:0,g:alt.g,flag:3,minK:0,maxK:0,d};
  }
  p.spur=1;
 }else p=lookup(s.l,d);
 p.lap=lap;p.o=s.o;p.used=used;p.rem=D-used;p.toFinish=s.end-used;
 return p;
}
const railFreeStart=r=>r.ext>0&&TRACK.railFreeStarts?.includes(choiceId(r));
function position(used,track=active){
 const {D,rec}=track;
 let p=samplePos(used,track);
 if(!p.spur&&TRACK.holdAt?.(p))p.flag=3;
 if(track.policy&&used<track.policy.stop-1e-7)entryAt(p,track.policy);
 else if(!p.spur&&p.flag===3&&rules.junctions?.includes(p.o))junctionAt(p);
 else if(rec.ext>0&&used<rec.ext+(rec.holdAfter??50)-1e-7){
   p.flag=3;
   if(!p.spur&&rec.holdAfter)p.joinHold=rec.holdAfter;
   if(railFreeStart(rec))p.railFree=true;
 }
 if(rec.ext>0&&used<rec.ext+50){
   let a=Math.max(0,used-25),b=Math.min(D,used+25);
   p.g=(samplePos(b,track).y-samplePos(a,track).y)/(b-a)*100;
 }
 return p;
}
function current(){return position(D-st.rem)}
function area(p){
 const d=p.d,t=p.toFinish;
 if(p.used<.05&&st.m>0)return TRACK.approximate?.(rec.o,D)?'発走地点（推定）':'発走地点';
 if(p.used<.05&&st.m<0)return '決勝線から出発';
 if(p.rem<.05)return 'ゴール';
 if(p.spur)return '引き込み線';
 if(t<.1||d<.1)return '決勝線を通過';
 return TRACK.area(p);
}
function passages(p){
 if(p.spur)return [];
 if(p.toFinish<.001&&segs.length>1)return segs.filter(s=>Math.abs(p.used-s.end)>.001).map(s=>samplePos(s.end));
 let out=[];
 for(let [index,s] of segs.entries()){
   if(index===p.lap)continue;
   for(let used of [s.end-p.toFinish,s.end-s.l.L+p.d]){
     if(used<s.first-.2||used>s.end+.2||Math.abs(p.used-used)<80)continue;
     let v=samplePos(used);
     if(!v.spur&&Math.hypot(p.x-v.x,p.z-v.z)<.03&&!out.some(x=>Math.abs(x.used-v.used)<2))out.push(v);
   }
 }
 return out.sort((a,b)=>a.used-b.used);
}
function updateStatic(){
 refreshTips();
 $('inL').textContent=fmt(loop(0).L,1);if(!single)$('outL').textContent=fmt(loop(1).L,1);
 $('railNote').textContent=railText(st.r);
 $('route').value=st.m;
 $('trackCaption').textContent=railNames[st.r]+'コース　'+len(D)+' m　'+loopName()+(TRACK.distinctLoops?(segs.length>1?'決勝線を2回通過':''):(TRACK.routeCaptions[st.m]||(segs.length>1?'決勝線を'+segs.length+'回通過':(single?'左回り':rec.o?'外回り':'内回り'))));
 all('#rails button').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.r===st.r));
 $('quick').replaceChildren();
 const early=TRACK.earlyCorners&&(!rec.ext&&segs.at(-1).end-segs.at(-1).first>=loop(0).L-.001)
    ?TRACK.earlyCorners.map(([a,label])=>[+(loop(0).L-stationFromA(loop(0),a)).toFixed(1),label]):[];
 $('quick').classList.toggle('allCorners',!!early.length);
 const hills=segs.at(-1).l.hill;
 const shortcuts=hills?(TRACK.descentFirst?[[hills[3],'下り'],[hills[0],'上り口'],[hills[2],'坂上']]:[[hills[0],'上り口'],[hills[2],'頂上'],[hills[3],'下り']]).map(([r,t])=>[+r.toFixed(1),t]):TRACK.shortcuts;
 for(let [r,txt] of [...early,...shortcuts]){
   let el=document.createElement('button');el.dataset.rem=r;el.setAttribute('aria-label','残り'+r+' m '+txt);el.innerHTML='<span class="n">'+r+' m</span>'+txt;el.onclick=()=>setRem(r);$('quick').appendChild(el)
 }
 if(hills){
   const button=document.createElement('button');button.id='compareHill';button.textContent='内外の坂・3〜4角';
   button.setAttribute('aria-haspopup','dialog');
   button.onclick=()=>TRACK.compare({loop,lookup,openDialog,rail:railNames[st.r],initial:st.tab,left:current().toFinish,go(o,rem,tab){
     const same=DATA.races[st.r].find(v=>v.o===o&&v.m===D&&v.m>=rem);
     const match=segs.find(s=>s.o===o&&s.end-s.first-s.ext>=rem);
     if(rec.laps.some(i=>i!==rec.o)&&match)rem+=D-match.end;
     else if(o!==segs.at(-1).o||D<rem){st.m=same?choiceId(same):-1-o;home(false);buildRoute(true)}
     st.tab=tab;updateStatic();setRem(rem)
   }});
   $('quick').appendChild(button)
 }
 $('chartTitle').textContent={h:'高低断面',g:'平均勾配',k:'曲率'}[st.tab];
 all('#chartSwitch button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.tab===st.tab));
 all('#viewMode button').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.v===st.v));
 $('scale').disabled=st.v===2;
 $('focus').setAttribute('aria-pressed',st.focus);$('focus').lastElementChild.textContent=st.focus?'全体へ':'この地点へ';
 $('gateBtn').hidden=false;
 const level=st.tab==='h'?[['#e7682d','選択経路']]:st.tab==='g'?[['#CA5820','上り'],['#54735E','ほぼ平坦'],['#176DAB','下り']]:[['#127F78','緩い'],['#933C92','急']];
 if(st.tab==='k'){
   if(stations.some(p=>p.flag===4))level.push([refColor,stations.some(p=>p.pathRef)?'経路参考':'参考推定']);
   if(stations.some(p=>p.shape))level.push([shapeColor,'推定直線']);
   if(railFreeStart(rec))level.push(['#31718c','内柵なし']);
   if(stations.some(p=>p.flag===3&&!p.shape&&!p.railFree))level.push(['#6C777B','境界']);
 }
 const short={経路参考:'参考',推定直線:'直線'};
 const label=t=>short[t]?'<span class="wideLabel">'+t+'</span><span class="shortLabel">'+short[t]+'</span>':t;
 $('legend').innerHTML=$('routeVisible').checked?level.map(([col,t])=>'<span class="tone"><i style="background:'+col+'"></i>'+label(t)+'</span>').join(''):'地点のみ';
}
function radius(p){return p.shape||(p.gap?'―（'+p.gap+'）':p.railFree?(p.spur?'―（内柵なし）':'―（合流直後）'):p.flag===3?'保留':p.flag===5?'直線':p.k<=1?'ほぼ直線':String(Math.round(1000/p.k)))}
function updateNumbers(){
 let p=current();
 $('section').textContent=area(p);
 if(document.activeElement!==$('remain'))$('remain').value=+st.rem.toFixed(1);
 $('remain').style.width=clamp((+st.rem.toFixed(1)).toString().length*(.98),2.5,6.1)+'ch';
 $('seek').value=p.used;$('seek').setAttribute('aria-valuetext','残り'+len(p.rem)+'メートル');
 $('back').disabled=p.rem<.01;$('next').disabled=p.used<.01;
 let label=single?(p.spur?'引込線（推定）':'左回り'):p.o?'外回り':'内回り';
 if(TRACK.distinctLoops&&p.spur)label+='・引込線';
 if(TRACK.usesOuterStart(st.m)&&p.lap===0&&p.toFinish<TRACK.homeJoin)label='共通区間';
 $('passNote').textContent=(segs.length>1?(p.lap===segs.length-1?'最終周':(p.lap+1)+'回目')+' · ':'')+label+'　'+(TRACK.usesOuterStart(st.m)&&p.lap===0?'決勝線まで '+len(p.toFinish)+' m':'通過 '+len(p.used)+' m');
 let alts=passages(p);
 $('passToggle').hidden=!alts.length;
 if(alts.length){
    let alt=alts.find(a=>a.used>p.used)||alts[0];
    $('passToggle').textContent=alt.lap===segs.length-1?'最終周へ ↗':(alt.lap+1)+'回目へ ↗';
    $('passToggle').onclick=()=>setRem(alt.rem);
 }
 $('heightV').textContent=signed(p.y);
 $('gradeV').textContent=signed(p.g);
 $('gradeTag').textContent=p.g>.1?'上り':p.g<-.1?'下り':'ほぼ平坦';
 let rr=radius(p),good=Number.isFinite(Number(rr));
 $('radiusV').innerHTML=good?'約 '+rr:'<span class="na">'+rr+'</span>';
 $('radiusUnit').hidden=!good;
 $('radiusV').classList.toggle('railFree',!!p.railFree||!!p.gap);
 $('radiusV').classList.toggle('connection',!!p.gap);
 $('radiusTag').textContent=p.shape?'推定経路':p.pathRef?(p.wide?'変動大':'経路参考'):TRACK.curvatureBands&&p.flag===3?(p.spur?'引込線':p.joinHold?'合流直後':TRACK.holdLabel||'接続部'):['低曲率','推定','変動大','接続部','参考推定','直線部'][p.flag];$('radiusTag').classList.toggle('warn',!p.shape&&p.flag>=2&&p.flag<=4);
 $('radiusTag').classList.toggle('shapeTag',!!p.shape);
 $('radiusTag').hidden=p.flag===0;
 if(p.railFree||p.gap)$('radiusTag').hidden=true;
 $('method').textContent=meaning(p)||(p.railFree?(p.spur?'内柵がないため、曲率と半径は表示しません。':'合流後'+p.joinHold+' m未満は計算範囲に内柵なし区間を含みます。'):p.flag===4?'参考範囲 '+rangeR(p)+'｜前後50 mの換算半径':p.flag===5?'直線上です。グラフの計算範囲にはカーブを含みます。':p.spur&&TRACK.curvatureBands?'引込線の柵位置が不確かなため、半径は保留。':p.joinHold?'合流後'+p.joinHold+' mまでは計算区間に引込線を含むため保留。':p.flag===3?TRACK.holdReason||'引き込み線や分岐・合流付近では半径の評価を保留。':p.flag===2&&TRACK.curvatureBands&&p.minK<=1?'直線との境目で、計算区間により判定が変わります。':p.flag===2?'推定条件による変動が大きい地点です。':TRACK.curvatureBands&&p.flag===1&&st.tab==='k'?'前後50 mで推定。条件別の半径は約'+Math.round(1000/p.maxK)+'〜'+Math.round(1000/p.minK)+' m。':'勾配は前後25m、曲率半径は前後50mから推定。');
 if(TRACK.distinctLoops&&st.tab!=='k'&&!p.spur&&Math.abs(loop(p.o).hill[2]-p.toFinish)<.2)$('method').textContent=TRACK.descentFirst?'上り終端の前後25 mには坂の途中が含まれます。':'頂上でも前後25 mの平均勾配は0%にならない場合があります。';
 all('#quick [data-rem]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.rem===st.rem));
 if(!st.play&&Date.now()-lastMessage>220){$('announcement').textContent='残り'+len(st.rem)+'メートル '+area(p)+'、相対高'+signed(p.y)+'メートル';lastMessage=Date.now()}
}
let interval=null;
function syncInterval(preset){
 const a=$('rangeA'),b=$('rangeB');
 interval=null;
 const enabled=!$('rangeTools').hidden;
 $('measure').setAttribute('aria-expanded',enabled);
 if(!enabled){request();return}
 a.max=b.max=D;
 if(preset==='near'){a.value=+Math.min(D,st.rem+50).toFixed(1);b.value=+Math.max(0,st.rem-50).toFixed(1)}
 if(preset==='hill'){[a.value,b.value]=rise()}
 let A=a.valueAsNumber,B=b.valueAsNumber,L=A-B,ok=Number.isFinite(L)&&L>0&&B>=0&&A<=D+.0001;
 $('toMiddle').disabled=!ok;
 if(!ok){
  $('rangeValues').textContent='始点と終点を '+len(D)+'〜0 m の範囲で、大きい順に入力してください。';
  request();return
 }
 const u=D-A,v=D-B,first=position(u),last=position(v),dh=last.y-first.y,g=dh/L*100;
 interval={A,B,u,v,dh,g,first,last};
 $('rangeValues').innerHTML='<span>区間長<b>'+len(L)+' m</b></span><span>高低差<b>'+signed(dh)+' m</b></span><span>区間勾配<b>'+signed(g)+' %</b></span>'+(L<50?'<small>50 m未満は参考値</small>':'');
 request()
}
$('measure').onclick=()=>{stop();$('rangeTools').hidden=!$('rangeTools').hidden;syncInterval('near')};
$('nearby').onclick=()=>{stop();syncInterval('near')};
 $('hillSpan').onclick=()=>{const [a,b]=rise();setRem((a+b)/2);syncInterval('hill')};
 if($('downhill'))$('downhill').onclick=()=>{
   const h=segs.at(-1).l.hill,a=+h[TRACK.descentFirst?3:2].toFixed(1),b=+h[TRACK.descentFirst?0:4].toFixed(1);
   setRem((a+b)/2);$('rangeA').value=a;$('rangeB').value=b;syncInterval()
 };
if(TRACK.backHill)$('backHill').onclick=()=>{
 const [a,b]=TRACK.backHill.map(d=>+(loop(0).L-stationFromA(loop(0),d)).toFixed(1));
 setRem((a+b)*.5);$('rangeA').value=a;$('rangeB').value=b;syncInterval()
};
$('toMiddle').onclick=()=>{if(interval)setRem((interval.A+interval.B)/2)};
for(let id of ['rangeA','rangeB']){
 $(id).oninput=()=>syncInterval();
 $(id).onkeydown=e=>{if(e.key==='Enter'&&interval){e.preventDefault();$(id).blur();$('toMiddle').click()}}
}
function intervalMap(before){
 if(!interval)return;
 let points=[viewPoint(interval.first,.1,1.35)];
 for(let i=0;i<stations.length;i++)if(stations[i].used>interval.u&&stations[i].used<interval.v)points.push(projections[i]);
 points.push(viewPoint(interval.last,.1,1.35));
 let size=clamp(Xf.scale*4,3.7,7);
 if(before){
   line(ctx,points,'#ffffffed',size+9);line(ctx,points,'#594085',size+6);
   line(ctx,points,'#e3d8fa',size+2);return
 }
 for(let [x,y] of [points[0],points.at(-1)])circ(ctx,x,y,4.4,'#51367c','white',1.7)
}
let W=0,H=0,pixel=1,chartW=0,chartH=0,plotRect=null;
function canvas(c,w,h){
 let ratio=pixel;
 if(c.width!==Math.round(w*ratio)||c.height!==Math.round(h*ratio)){c.width=Math.max(1,Math.round(w*ratio));c.height=Math.max(1,Math.round(h*ratio))}
 let x=c.getContext('2d');x.setTransform(ratio,0,0,ratio,0,0);x.clearRect(0,0,w,h)
}
function line(c,pts,col,width=1,pattern=[]){
 if(!pts.length)return;
 c.beginPath();c.lineJoin='round';c.lineCap='round';c.setLineDash(pattern);c.strokeStyle=col;c.lineWidth=width;
 c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.stroke();c.setLineDash([])
}
function circ(c,x,y,r,fill,stroke,lw){
 c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
}
function rect(c,x,y,w,h,rad,fill,stroke){
 c.beginPath();c.roundRect(x,y,w,h,rad);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}
}
function text(c,str,x,y,size,color,align='center',weight=500,font=uiFont){
 c.fillStyle=color;c.font=weight+' '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
}
function chart(){
 if(chartW<10||chartH<10)return;
 canvas(profile,chartW,chartH);
 const small=chartW<650;
 const x0=small?33:52,x1=chartW-(small?15:24),y0=29,y1=chartH-(small?27:28),w=x1-x0,h=y1-y0;
 plotRect={x0,x1,w};
 const mode=st.tab,unit=mode==='h'?'m':mode==='g'?'%':'km⁻¹';
 const axis=TRACK.axes?.[mode];
 const low=axis?axis[0]:mode==='h'?-3:mode==='g'?-2:0,high=axis?axis[1]:mode==='h'?3:mode==='g'?2.5:10;
 const use=p=>mode==='h'?p.y:mode==='g'?p.g:Math.max(0,p.k);
 const x=d=>x0+w*d/D,y=v=>y1-h*(v-low)/(high-low);
 // Show both climbs and each finish crossing.
 for(let s of segs){
   if(TRACK.backHill){
     const [lo,hi]=TRACK.backHill.map(v=>x(Math.max(s.first+s.ext,s.end-s.l.L+stationFromA(s.l,v))));
     pc.fillStyle='#e0f1ed';pc.fillRect(lo,y0,hi-lo,h);
     if(!small&&hi-lo>=40&&mode!=='g')text(pc,'向正面',(lo+hi)/2,y0+9,11,'#216857')
   }
   const [from,to]=rise(s.l);
   let a=x(Math.max(s.first,s.end-from)),b=x(Math.max(s.first,s.end-to));
   pc.fillStyle='#faf0d9';pc.fillRect(a,y0,b-a,h);
   if(!small&&b-a>=32&&mode!=='g')text(pc,s.l.hill?(TRACK.descentFirst?'急坂':'淀の坂'):single?'直線坂':'急坂',(a+b)/2,y0+9,11,'#8B631D');
   if(s.l.hill){
     const begin=TRACK.descentFirst?x(Math.max(s.first+s.ext,s.end-s.l.hill[3])):b;
     const end=TRACK.descentFirst?Math.max(a,begin):x(Math.max(s.first,s.end-s.l.hill[4]));
     pc.fillStyle='#e3f0fc';pc.fillRect(begin,y0,end-begin,h);
     if(!small&&end-begin>=37&&mode!=='g')text(pc,'下り',(end+begin)/2,y0+9,11,'#265b7b')
   }
 }
 if(interval){
  let ax=x(interval.u),bx=x(interval.v);
  pc.fillStyle='#b8a9e257';pc.fillRect(ax,y0,bx-ax,h);
  for(let xx of [ax,bx])line(pc,[[xx,y0],[xx,y1]],'#71589f',1.25,[3,3]);
  line(pc,[[ax,y1-1],[bx,y1-1]],'#533980',3)
 }
 const marks=axis?axis[2]:mode==='h'?[3,0,-3]:mode==='g'?[2,0,-2]:[10,5,0];
 for(let q of marks){
   line(pc,[[x0,y(q)],[x1,y(q)]],q===0?'#b9cac1':'#e1e8e3',1,q===0?[]:[3,4]);
   let t=(q>0&&mode!=='k'?'+':'')+q+(mode==='k'?(q===10?'': ''):unit);
   text(pc,t,x0-7,y(q),small?10:12,'#567069','right',500,numFont)
 }
 if(mode==='k')text(pc,unit,x0-5,12,11,'#567069','right',500,numFont);
 let ticks=D<=1800?(small?500:200):D<=2600?(small?500:250):(small?1000:500);
 let last=x0;const labels=[];
 const mark=(d,str,align='center')=>{
    let xx=x(d);text(pc,str,xx,y1+15,small?10.5:12,'#4f6960',align,500,numFont);
    if(d>0&&d<D)line(pc,[[xx,y1+1],[xx,y1+4]],'#a1b4aa');
    labels.push(xx);
 };
 mark(0,(small?'':'残り ')+len(D)+' m','left');
 for(let r=Math.floor(D/ticks)*ticks;r>0;r-=ticks){
    let xx=x(D-r);if(xx-last>(last===x0?(small?75:101):(small?47:55))&&xx<x1-(small?45:62)){mark(D-r,len(r));last=xx}
 }
 mark(D,'0 m','right');
 let pts=stations.map(p=>[x(p.used),y(use(p))]);
 if(mode==='k'){
   // A missing curvature estimate must not look like a straight segment.
   for(let i=0;i<pts.length;){
     const flag=stations[i].flag;let j=i+1;
     while(j<pts.length&&stations[j].flag===flag&&
        stations[j].shape===stations[i].shape&&stations[j].gap===stations[i].gap)j++;
     if(flag===3){
       const l=i?(pts[i-1][0]+pts[i][0])/2:x0,r=j<pts.length?(pts[j-1][0]+pts[j][0])/2:x1;
       const {railFree:free,shape,gap}=stations[i],label=free?'内柵なし':shape||gap||'境界';
       pc.fillStyle=shape?'#e6f3ec':free?'#e1f2f8':'#dde4e5db';pc.fillRect(l,y0,r-l,h);
       if(free){
         pc.save();pc.beginPath();pc.rect(l,y0,r-l,h);pc.clip();
         for(let a=l-h;a<r;a+=8)line(pc,[[a,y1],[a+h,y0]],'#bddde8',1);
         pc.restore();
       }
       for(const t of [l,r])line(pc,[[t,y0],[t,y1]],'#87999b',1,[3,3]);
       if(shape)line(pc,[[l,y1-1],[r,y1-1]],shapeColor,2,[3,2]);
       if(r-l>label.length*(small?10:12)+5)text(pc,label,(l+r)/2,(y0+y1)/2,small?10:12,'#526468')
     }else{
       const seg=pts.slice(i,j+(j<pts.length&&stations[j].flag!==3?1:0));
       pc.fillStyle=flag===4?'#d46b2f30':flag===2?'#dfb78142':'#95c9d54a';pc.beginPath();pc.moveTo(seg[0][0],y1);
       for(const p of seg)pc.lineTo(...p);pc.lineTo(seg[seg.length-1][0],y1);pc.closePath();pc.fill();
       line(pc,seg,flag===4?refColor:flag===2?'#a16623':'#196883',2.15)
     }
     i=j
   }
 }else if(mode==='h'||mode==='k'){
   let grad=pc.createLinearGradient(0,y0,0,y1);
   grad.addColorStop(0,mode==='h'?'#80c78eb5':'#68a8bcb0');grad.addColorStop(1,mode==='h'?'#c9e8cc40':'#c7e4eb50');
   pc.beginPath();pc.moveTo(x0,y1);for(let p of pts)pc.lineTo(p[0],p[1]);pc.lineTo(x1,y1);pc.closePath();pc.fillStyle=grad;pc.fill();
   if(mode==='h')line(pc,pts,'#177448',2.25);
   else{
    let a=0;
    for(let j=1;j<=pts.length;j++){
     if(j===pts.length||stations[j].flag!==stations[a].flag){
       let flag=stations[a].flag;
       line(pc,pts.slice(a,j+1),flag===3?'#98a8a9':flag===2?'#b07c40':'#196883',2.15,flag===3?[4,4]:[]);a=j
     }
    }
   }
 }else{
   for(let j=1;j<pts.length;j++){
    const color=stations[j].g>0?'#cb662e':'#347f9e';
    pc.fillStyle=stations[j].g>0?'#eb956749':'#6db0d149';
    pc.fillRect(pts[j-1][0],y(0),pts[j][0]-pts[j-1][0]+.2,pts[j][1]-y(0));
    line(pc,[pts[j-1],pts[j]],color,2.1);
   }
 }
 const now=current(),xp=x(now.used),yp=y(use(now)),badge='残り '+len(now.rem)+' m';
 pc.font='600 12px '+uiFont;
 const bw=pc.measureText(badge).width+22,bx=clamp(xp-bw/2,x0-6,x1-bw+6);
 for(let [i,s] of segs.entries()){
    if(i===segs.length-1)continue;
    let xx=x(s.end);line(pc,[[xx,y0-2],[xx,y1]],'#6e827b',1.2,[3,4]);
    let msg=(i+1)+'回目の決勝線';if(small)msg=(i+1)+'回目';
    let ww=small?24:46;
    if(!small&&xx-x0<114)continue;
    if((xx+ww+8<bx||xx-ww-8>bx+bw)&&xx>x0+ww&&xx<x1-ww)text(pc,msg,xx,13,small?10:11.5,'#4c6659','center',600);
 }
 if(!small&&x0+102<bx)text(pc,st.m>0?'スタート':'決勝線から',x0,13,11.5,'#587167','left',600);
 if(!small&&x1-72>bx+bw)text(pc,'ゴール',x1,13,11.5,'#587167','right',600);
 line(pc,[[xp,y0-4],[xp,y1+1]],'#D96528',1.6);
 if(!(mode==='k'&&now.flag===3))circ(pc,xp,yp,5,'#e36628','white',2);
 rect(pc,bx,2,bw,22,6,'#BE4B18');text(pc,badge,bx+bw/2,13,12,'white','center',600);
}

// Offline binary scene
let bytes,doc,binary,tex,objects=[],renderer,camera,scene,shadowPlane,texture,canGL=false;
let Xf,shadowImg;
function readGLB(ab){
 const dv=new DataView(ab),jl=dv.getUint32(12,true);
 doc=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,20,jl)));
 binary=28+jl;
 const get=id=>{
  let a=doc.accessors[id],b=doc.bufferViews[a.bufferView],size={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];
  return new ({5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType])(ab,binary+b.byteOffset,a.count*size)
 };
 objects=doc.meshes.map((mesh,i)=>{
    let p=mesh.primitives[0],a=p.attributes;
    return {name:mesh.name,id:i,P:get(a.POSITION),H:get(a._RELIEF).slice(),N:get(a.NORMAL).slice(),T:get(p.indices),
      C:a.COLOR_0===undefined?null:get(a.COLOR_0),uv:a.TEXCOORD_0===undefined?null:get(a.TEXCOORD_0)}
 });
}
function visible(obj){
 if(obj.name.startsWith('Rail_'))return obj.id===st.r&&$('showRails').checked;
 if(obj.name==='Infield_rails')return $('showRails').checked;
 if(['Grandstand','Trees','Infield'].includes(obj.name))return $('scenery').checked;
 return true
}
function makeShadow(){
 const c=document.createElement('canvas');c.width=1200;c.height=820;let s=c.getContext('2d');
 s.filter='blur(14px)';s.fillStyle='rgba(28,63,55,.25)';s.beginPath();
 for(let p of FOOTPRINT)s.lineTo(p[0]+600,p[1]+410);s.closePath();s.fill();
 s.filter='blur(4px)';s.fillStyle='rgba(17,44,36,.12)';s.fill();
 return c
}
function init3(){
 TRACK.sceneryHeights(objects,clamp,mix);
 let T=window.THREE;
 try{
   const gl=$('gl');
   if(!T||!gl.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true,alpha:true}))throw new Error('software');
   renderer=new T.WebGLRenderer({canvas:gl,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:lowPower?'low-power':'default'});
   renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;
   scene=new T.Scene();camera=new T.OrthographicCamera(-420,420,360,-360,1,5000);
   const hemi=new T.HemisphereLight(0xf7faff,0xcae4ec,1.87);scene.add(hemi);
   const sun=new T.DirectionalLight(0xfff8e4,1.54);sun.position.set(-300,610,380);scene.add(sun);
   const rim=new T.DirectionalLight(0xbadff0,.49);rim.position.set(250,230,-530);scene.add(rim);
   texture=new T.Texture(tex);texture.colorSpace=T.SRGBColorSpace;texture.flipY=false;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());texture.needsUpdate=true;
   let matte=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
   const lawn=new T.MeshLambertMaterial({map:texture,side:T.DoubleSide});
   for(let ob of objects){
     let g=new T.BufferGeometry();
     g.setAttribute('position',new T.BufferAttribute(new Float32Array(ob.P),3));
     g.setAttribute('normal',new T.BufferAttribute(ob.N,3));
     if(ob.uv)g.setAttribute('uv',new T.BufferAttribute(ob.uv,2));
     if(ob.C)g.setAttribute('color',new T.BufferAttribute(ob.C,4,true));
     g.setIndex(new T.BufferAttribute(ob.T,1));
     ob.mesh=new T.Mesh(g,ob.C?matte:lawn);
     ob.mesh.frustumCulled=false;scene.add(ob.mesh);
   }
   const map=new T.CanvasTexture(shadowImg);
   shadowPlane=new T.Mesh(new T.PlaneGeometry(1200,820),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide}));
   shadowPlane.rotation.x=-Math.PI/2;scene.add(shadowPlane);canGL=true;
   gl.addEventListener('webglcontextlost',e=>{e.preventDefault();useSoftware();request(true);say('軽量表示に切り替えました')});
 }catch(e){useSoftware()}
}
// Bound texture and CPU fallback allocations independently of the model mesh.
// The GLB, track coordinates, and inspection/export data remain untouched.
let sampler=null,sampleWidth=0,sampleHeight=0;
function smallerMap(source,maxWidth){
  const c=document.createElement('canvas');
  c.width=Math.min(maxWidth,source.width);
  c.height=Math.max(1,Math.round(source.height*c.width/source.width));
  const ctx=c.getContext('2d');
  if(!ctx)throw Error('map canvas');
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(source,0,0,c.width,c.height);
  return c
}
function limitMap(){
  // Preserve the full map on larger desktops. Use a smaller texture on
  // touch screens and WebKit to limit peak GPU upload and mipmap size.
  if(!touchDevice.matches&&!lowPower&&!mirrorResize)return;
  try{tex=smallerMap(tex,lowPower?1536:2048)}catch{}
}
function useSoftware(){
  canGL=false;
  const gl=$('gl');
  gl.hidden=true;$('flat').hidden=false;
  if(sampler)return;
  gl.width=gl.height=1;
  for(const size of [lowPower?1024:1536,768,384]){
    let c=null;
    try{
      c=smallerMap(tex,size);
      const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      sampleWidth=c.width;sampleHeight=c.height;sampler=data;
      return
    }catch{}finally{if(c)c.width=c.height=1}
  }
  // If even a tiny surface readback fails, keep geometry and routes usable.
  sampler=new Uint8ClampedArray([140,179,105,255]);sampleWidth=sampleHeight=1;
  say('地形を簡易表示しています')
}

function prep(){
 // On tall mobile stages the long back-straight extension otherwise leaves a very shallow projection.
 const tall=TRACK.smallPitch?clamp((H/W-.55)/.24,0,1):0;
 const boost=tall*((TRACK.smallPitch??.68)-.68);
 const tilt=st.pitch+boost*clamp(Math.min((st.pitch-.14)/.54,(1.51-st.pitch)/.83),0,1);
 const top=st.v===2,theta=top?0:st.theta+tall*(TRACK.smallYawDelta||0),pitch=top?Math.PI*.5:tilt;
 const ct=Math.cos(theta),sn=Math.sin(theta),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const scaleY=top?1:st.relief;
 let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 for(let p of FOOTPRINT){
   let x=p[0]*ct-p[1]*sn,z=p[0]*sn+p[1]*ct;
   minX=Math.min(minX,x);maxX=Math.max(maxX,x);
   minY=Math.min(minY,z*sp);maxY=Math.max(maxY,z*sp)
 }
 minY-=cp*(scaleY*(TRACK.maxHeight??2.6)+7);maxY+=cp*(scaleY*2.89+10);
 let gapY=W<520?85:99;
 let scale=Math.min((W-(W<520?19-4*tall:74))/(maxX-minX),(H-gapY)/(maxY-minY))*st.zoom;
 scale=Math.max(.12,scale);
 let tx=W/2-(minX+maxX)*.5*scale+st.dx,ty=H/2+3-(minY+maxY)*.5*scale+st.dy;
 if(st.focus){
    const p=current();tx=W/2-(p.x*ct-p.z*sn)*scale;ty=H/2+5-((p.x*sn+p.z*ct)*sp-p.y*scaleY*cp)*scale
 }
 Xf={ct,sn,sp,cp,tx,ty,scale,sy:scaleY};
}
function projectXYZ(x,y,z){
 const {ct,sn,sp,cp,scale,tx,ty}=Xf;
 return [tx+scale*(x*ct-z*sn),ty+scale*((x*sn+z*ct)*sp-y*cp)]
}
function viewPoint(p,extra=0,raise=0){return projectXYZ(p.x+extra*p.nx,p.y*Xf.sy+raise,p.z+extra*p.nz)}
// Some WebKit compositors stop presenting a resized WebGL canvas even
// though its framebuffer is intact. Use the same GPU render via the spare
// 2D canvas only after the drawing buffer changes size on those engines.
const mirrorResize= navigator.vendor==='Apple Computer, Inc.' || CSS.supports('-webkit-touch-callout','none');
let renderSize='',mirrorContext=null;
function presentResizedCanvas(gl){
  const size=gl.width+'x'+gl.height;
  if(renderSize&&renderSize!==size){
    const mirror=$('flat');
    if(!mirrorContext)mirrorContext=mirror.getContext('2d');
    if(mirrorContext){
      mirror.width=gl.width;mirror.height=gl.height;
      mirror.hidden=false;gl.style.opacity='0';
    }
  }
  renderSize=size;
  if(!mirrorContext)return;
  mirrorContext.clearRect(0,0,gl.width,gl.height);
  mirrorContext.drawImage(gl,0,0);
}
function renderGL(){
 const {ct,sn,sp,cp,scale,tx,ty,sy}=Xf;
 if(renderer.domElement.width!==Math.floor(W*pixel)||renderer.domElement.height!==Math.floor(H*pixel)){
    renderer.setPixelRatio(pixel);renderer.setSize(W,H,false);
 }
 camera.left=-tx/scale;camera.right=(W-tx)/scale;camera.top=ty/scale;camera.bottom=(ty-H)/scale;
 camera.position.set(sn*cp*2050,sp*2050,ct*cp*2050);
 camera.up.set(-sn*sp,cp,-ct*sp);camera.lookAt(0,0,0);camera.updateProjectionMatrix();
 for(let ob of objects){
   ob.mesh.visible=visible(ob);
   if(ob.sy!==sy){
     let att=ob.mesh.geometry.attributes.position,p=att.array;
     for(let j=0,i=1;j<ob.H.length;j++,i+=3)p[i]=ob.P[i]+(sy-1)*ob.H[j];
     att.needsUpdate=true;
     if(ob.uv)ob.mesh.geometry.computeVertexNormals();
     ob.sy=sy;
   }
 }
 shadowPlane.position.set(3,-2.89*sy-10.5,7);
 renderer.render(scene,camera);
 if(mirrorResize)presentResizedCanvas(renderer.domElement)
}
// Identical triangles and camera in a small software rasterizer if WebGL is not available.
function renderSoft(){
 let canvas=$('flat'),c=canvas.getContext('2d');
 const factor=Math.min(dragging?.85:1.35,Math.sqrt((dragging?400000:1350000)/Math.max(W*H,1)),pixel);
 let width=canvas.width=Math.ceil(W*factor),height=canvas.height=Math.ceil(H*factor);
 const {ct,sn,sp,cp,scale,tx,ty,sy}=Xf;
 const image=c.createImageData(width,height),out=image.data,zbuf=new Float32Array(width*height).fill(-1e9);
 const srgb=Array.from({length:256},(_,i)=>Math.round(255*Math.pow(i/255,1/2.2)));
 for(let ob of objects){
   if(!visible(ob))continue;
   const {P,H:gs,N,C,T,uv}=ob;
   const pos=new Float32Array(P.length),shade=new Float32Array(gs.length);
   for(let j=0,i=0;j<gs.length;j++,i+=3){
      let x=P[i],y=P[i+1]+(sy-1)*gs[j],z=P[i+2],w=x*sn+z*ct;
      pos[i]=(tx+scale*(x*ct-z*sn))*factor;
      pos[i+1]=(ty+scale*(w*sp-y*cp))*factor;
      pos[i+2]=y*sp+w*cp;
      shade[j]=.805+.24*Math.max(0,N[i+1]*.77+N[i+2]*.49-N[i]*.4);
   }
   for(let i=0;i<T.length;i+=3){
     let a=3*T[i],b=3*T[i+1],d=3*T[i+2];
     let x0=pos[a],x1=pos[b],x2=pos[d],y0=pos[a+1],y1=pos[b+1],y2=pos[d+1];
     let l=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),r=Math.min(width-1,Math.floor(Math.max(x0,x1,x2))),t=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),bt=Math.min(height-1,Math.floor(Math.max(y0,y1,y2)));
     if(l>r||t>bt)continue;
     const ax=x1-x0,ay=y1-y0,bx=x2-x0,by=y2-y0,det=ax*by-ay*bx;
     if(Math.abs(det)<.00001)continue;
     let k=(shade[T[i]]+shade[T[i+1]]+shade[T[i+2]])/3,ri,gi,bi;
     if(C){let j=4*T[i];ri=srgb[C[j]];gi=srgb[C[j+1]];bi=srgb[C[j+2]]}
     for(let yy=t;yy<=bt;yy++)for(let xx=l;xx<=r;xx++){
        let v=((xx-x0)*by-(yy-y0)*bx)/det,w=(ax*(yy-y0)-ay*(xx-x0))/det,u=1-v-w;
        if(Math.min(u,v,w)<-.0001)continue;
        let o=yy*width+xx,depth=u*pos[a+2]+v*pos[b+2]+w*pos[d+2];
        if(depth<zbuf[o])continue;zbuf[o]=depth;
        if(uv){
          let j=T[i]*2,j1=T[i+1]*2,j2=T[i+2]*2;
          let uu=(uv[j]*u+uv[j1]*v+uv[j2]*w)*sampleWidth|0,vv=(uv[j+1]*u+uv[j1+1]*v+uv[j2+1]*w)*sampleHeight|0;
          let f=4*(Math.min(vv,sampleHeight-1)*sampleWidth+Math.min(uu,sampleWidth-1));ri=sampler[f];gi=sampler[f+1];bi=sampler[f+2]
        }
        out[o*4]=ri*k;out[o*4+1]=gi*k;out[o*4+2]=bi*k;out[o*4+3]=255;
     }
   }
 }
 c.putImageData(image,0,0)
}
let projections=[],regions=[],hover=null;
function canPlace(x,y,w,h,check=true){
 if(x<4||x+w>W-4||y<4||y+h>H-4)return false;
 return !check||!regions.some(([a,b,c,d])=>x<c+4&&x+w>a-4&&y<d+4&&y+h>b-4)
}
function reserve(x,y,w,h){regions.push([x,y,x+w,y+h])}
function label(pt,label,orient='up',kind='corner',shift=0){
 const [x,y]=pt;
 if(x<-10||x>W+10||y<-10||y>H+10)return;
 const small=W<625,sz=small?11:12,light=kind==='corner'||kind==='dist';
 const h=kind==='dist'?17:small?22:25;
 ctx.font=(light?600:650)+' '+sz+'px '+uiFont;
 let w=ctx.measureText(label).width+(light?14:20);
 const options={up:[-w/2,-h-21],down:[-w/2,20],left:[-w-20,-h/2],right:[20,-h/2],ur:[11,-h-18],ul:[-w-11,-h-18],dl:[-w-12,13],dr:[12,13]};
 let pref=light?[orient,'up','down','left','right']:[orient,'up','down','ul','ur','dl','dr','left','right'];
 if(kind==='dist')pref=[orient,'up','down'];
 for(let o of pref){
   let [a,b]=options[o];a=Math.round(x+a+shift);b=Math.round(y+b);
   if(!canPlace(a,b,w,h))continue;
   reserve(a,b,w,h);
   let fg=light?'#203e34':'#fff',bg=kind==='corner'?'#fffffff2':kind==='dist'?'#ffffffe8':kind==='finish'?'#233c38':kind==='start'?'#0a6748':'#b44615';
   let anchor=[clamp(x,a+4,a+w-4),clamp(y,b+4,b+h-4)];
   line(ctx,[[x,y],anchor],'#ffffffba',3);
   line(ctx,[[x,y],anchor],kind==='now'?'#bc4f19':'#4e6b5a',1.1);
   if(kind!=='now')circ(ctx,x,y,kind==='dist'?2:3,light?'#416d50':bg,'white',1.3);
   ctx.save();ctx.shadowColor='#11271926';ctx.shadowBlur=5;ctx.shadowOffsetY=1;
   rect(ctx,a,b,w,h,kind==='dist'?4:6,bg,light?'#ccdace':null);ctx.restore();
   text(ctx,label,a+w/2,b+h/2-.1,sz,fg,'center',600);return
 }
}
function overlay(){
 canvas(over,W,H);
 projections=stations.map(p=>viewPoint(p,.1,1.3));
 regions=[];let frame=$stage.getBoundingClientRect();
 for(const el of document.querySelectorAll('.tools .row,.relief,.stageHint,.zoom')){
  const r=el.getBoundingClientRect();reserve(r.x-frame.x-3,r.y-frame.y-3,r.width+6,r.height+6)
 }

 const p=current(),pt=viewPoint(p,.1,1.3);
 intervalMap(true);
 if(st.v===2){
   const n=[200,100,50,20,10,5,2,1].find(x=>x*Xf.scale<(W<540?68:103))||1;
   const ww=n*Xf.scale,xx=W-ww-(W<540?19:30),yy=W<540?58:67;
   reserve(xx-9,yy-3,ww+18,29);
   rect(ctx,xx-9,yy-3,ww+18,29,6,'#ffffffef','#dae5dd');
   text(ctx,n+' m',xx+ww*.5,yy+6,11,'#254b3d','center',600,numFont);
   line(ctx,[[xx,yy+14],[xx,yy+19],[xx+ww,yy+19],[xx+ww,yy+14]],'#254b3d',1.5)
 }
 if($('routeVisible').checked){
   const pathColor='#f4752e',lw=clamp(Xf.scale*2.2,2.25,5.8);
   // identical traversals share a trace. The selected passage is read from the linked profile.
   line(ctx,projections,'rgba(91,51,13,.23)',lw+3.6);
   line(ctx,projections,'#fff7de',lw+2.25);
   const lineColor=p=>st.tab==='h'?pathColor:st.tab==='g'?(p.g>.10?'#CA5820':p.g<-.10?'#176DAB':'#54735E'):(p.flag===4?refColor:p.shape?shapeColor:p.railFree?'#31718c':p.flag===3?'#6C777B':p.k>6?'#933C92':'#127F78');
   if(st.tab==='h')line(ctx,projections,pathColor,lw);
   else {
     let a=0;
     for(let j=1;j<=stations.length;j++){
       if(j===stations.length||lineColor(stations[j])!==lineColor(stations[a])){
        line(ctx,projections.slice(a,j+1),lineColor(stations[a]),lw+.5);a=j
       }
     }
   }
   let usedPoints=[];
   for(let seg of segs){
     for(let i=seg.end-102;i>seg.first+35;i-=190){
       const a=viewPoint(samplePos(i-2),.1,1.3),b=viewPoint(samplePos(i+2),.1,1.3),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
       if(usedPoints.some(q=>Math.hypot(x-q[0],y-q[1])<56))continue;
       usedPoints.push([x,y]);
       ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
       const l=clamp(Xf.scale*6,5,9);
       const arr=[[-l*.8,-l*.65],[l*.73,0],[-l*.8,l*.65]];
       line(ctx,arr,'#fff8ec',4.3);line(ctx,arr,st.tab==='h'?'#C64A16':lineColor(samplePos(i)),2.3);
       ctx.restore();
     }
   }
 }
 if(st.focus){
    const x=12,y=64;const status='残り '+len(st.rem)+' m  ·  '+area(p);
    ctx.font='600 12px '+uiFont;let w=ctx.measureText(status).width+22;
    reserve(x,y,w,27);rect(ctx,x,y,w,27,7,'#fffffff2','#becfc3');text(ctx,status,x+w/2,y+13.5,12,'#285342','center',600)
 }
 intervalMap(false);
 const movable=pt[0]>0&&pt[0]<W&&pt[1]>0&&pt[1]<H;
 if(movable&&st.rem>.1&&p.used>.1){
    reserve(pt[0]-8,pt[1]-8,16,16);
    label(pt,'残り '+len(st.rem)+' m',p.z>120?'up':'down','now')
 }
 if($('showLabels').checked){
   const start=projections[0],finish=projections[projections.length-1];
   label(finish,st.m<0?'発着点':'ゴール','up','finish');
   if(st.m>=0)label(start,TRACK.approximate?.(rec.o,D)?'推定発走':'スタート','ur','start');
   const points=TRACK.corners(st.m);
   for(let [o,d,t,f] of points){
    let b=loop(o),s=d>0?d: b.L+d;
    let a=lookup(b,s);
    label(viewPoint(a,a.w*.65,1.1),t,f)
   }
   if(W>660&&st.zoom<1.7){
     for(let [o,d,t] of TRACK.loopLabels){
       let a=lookup(loop(o),d);
       label(viewPoint(a,a.w/2,1),t,'up','corner')
     }
   }
 }
 if($('showDist').checked){
   let marks=[];
   for(let r=200;r<D-5;r+=200){
     let a=samplePos(D-r),b=viewPoint(a,.1,1.3);
     if(!marks.some(v=>Math.hypot(v[0]-b[0],v[1]-b[1])<(W<600?42:56))){
       label(b,len(r),a.z>140?'down':'up','dist');marks.push(b)
     }
   }
 }
 if(movable){
   ctx.save();ctx.shadowColor='#85422169';ctx.shadowBlur=7;ctx.shadowOffsetY=2;
   circ(ctx,pt[0],pt[1],8,'#fa7130','#fff',2.7);ctx.restore();
   circ(ctx,pt[0],pt[1],2.5,'#fff')
 }
 if(hover&&!dragging&&!st.play&&Math.abs(hover.used-p.used)>6){
   const b=viewPoint(hover,.1,1.3);
   circ(ctx,b[0],b[1],4,'#173f31','white',1.7);
   let t='残り '+len(Math.round(hover.rem))+' m';
   ctx.font='600 12px '+uiFont;
   let ww=ctx.measureText(t).width+18,xx=clamp(b[0]-ww/2,4,W-ww-4),yy=b[1]<58?b[1]+10:b[1]-37;
   rect(ctx,xx,yy,ww,24,6,'#193d34ee');text(ctx,t,xx+ww/2,yy+12,12,'white','center',600)
 }
}

let dirty=false,nextDraw=0,dragging=false,resizeTimer;
function draw(){
 if(!ready||!W||!H||!chartW||!chartH){nextDraw=0;return}
 if(dirty){prep();if(canGL)renderGL();else renderSoft()}
 overlay();chart();dirty=false;nextDraw=0
}
function request(model=false){if(ready&&!st.play&&!dragging)later();dirty=dirty||model;if(!nextDraw&&ready)nextDraw=requestAnimationFrame(draw)}
function resize(){
 let a=$stage.getBoundingClientRect(),b=$('profileBox').getBoundingClientRect();
 W=Math.round(a.width);H=Math.round(a.height);chartW=Math.round(b.width);chartH=Math.round(b.height);
 pixel=Math.min(lowPower?1.5:2,Math.max(1,window.devicePixelRatio||1),Math.sqrt((lowPower?1400000:mirrorResize?2200000:3800000)/Math.max(W*H,1)));request(true);
}
function setRem(x,force=false){
 if(!force)hasMoved=true;
 if(!Number.isFinite(x))return;
 st.rem=clamp(+x.toFixed(2),0,D);hover=null;
 if(!force)stop();
 updateNumbers();request(st.focus)
}
function buildRoute(reset){
 let atStart=Math.abs(st.rem-D)<.1;
 stop();itinerary();hasMoved=true;st.rem=reset||atStart?D:Math.min(st.rem,D);
 if(!$('rangeTools').hidden)syncInterval(reset||!interval||interval.A>D?'near':'');
 hover=null;updateStatic();updateNumbers();request(true)
}
function endFocus(){
 if(!st.focus)return;
 if(Xf){
    const {tx,ty}=Xf;st.focus=false;st.dx=st.dy=0;prep();st.dx=tx-Xf.tx;st.dy=ty-Xf.ty
 }else st.focus=false;
 updateStatic()
}
function home(full=true){
 Object.assign(st,{focus:false,dx:0,dy:0,theta:-.105,pitch:.68,zoom:1});
 if(full)st.v=3;hover=null;updateStatic();request(true)
}
function zoom(f,x=W/2,y=H/2){
 let v=clamp(st.zoom*f,.63,8.5);
 if(!st.focus){
    st.dx=x-W/2-(x-W/2-st.dx)*v/st.zoom;st.dy=y-H/2-(y-H/2-st.dy)*v/st.zoom
 }
 st.zoom=v;request(true)
}
function rotate(dx,dy){
 if(st.v===2){endFocus();st.dx+=dx;st.dy+=dy}
 else{st.theta+=dx*.008;st.pitch=clamp(st.pitch+dy*.006,.14,1.51)}
 request(true)
}
function near(x,y,margin=22){
 let found=null,best=Infinity;
 const lap=current().lap;
 for(let i=0;i<projections.length;i++){
   const p=projections[i],v=stations[i];
   const dis=Math.hypot(p[0]-x,p[1]-y);
   if(dis>margin)continue;
   // Prefer the selected passage where the same line is traversed more than once.
   const score=dis+(v.lap===lap?0:clamp(1.1*Xf.scale,.75,3));
   if(score<best){best=score;found=v}
 }
 if(found&&found.lap!==lap) return passages(found).find(q=>q.lap===lap)||found;
 return found
}
let pointers=new Map(),oldDrag=null;
function relative(el,e){
 let b=el.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]
}
over.addEventListener('contextmenu',e=>e.preventDefault());
over.addEventListener('pointerdown',e=>{
 if(!ready||!Xf)return;
 over.setPointerCapture(e.pointerId);let p=relative(over,e);pointers.set(e.pointerId,p);
 dragging=true;hover=null;over.className='panning';
 if(pointers.size>1){oldDrag.moved=true;endFocus();return}
 oldDrag={p,moved:false,pan:e.button===2||e.button===1||e.shiftKey};
});
over.addEventListener('pointermove',e=>{
 let [x,y]=relative(over,e);
 if(!ready)return;
 if(!pointers.has(e.pointerId)||!oldDrag){
    if(e.pointerType==='touch')return;
    hover=near(x,y,18);over.className=hover?'aim':'';request();return
 }
 let a=pointers.get(e.pointerId);pointers.set(e.pointerId,[x,y]);
 const dx=x-a[0],dy=y-a[1];
 if(pointers.size>2)return;
 if(pointers.size===2){
    let b=[...pointers].find(p=>p[0]!==e.pointerId)[1];
    zoom(Math.hypot(x-b[0],y-b[1])/Math.max(4,Math.hypot(a[0]-b[0],a[1]-b[1])),(a[0]+b[0])/2,(a[1]+b[1])/2);
    if(!st.focus){st.dx+=dx/2;st.dy+=dy/2}
    return
 }
 if(Math.hypot(x-oldDrag.p[0],y-oldDrag.p[1])>=3)oldDrag.moved=true;
 if(!oldDrag.moved)return;
 if(oldDrag.pan){endFocus();st.dx+=dx;st.dy+=dy;request(true)}
 else rotate(dx,dy)
});
function endDrag(e){
 if(!pointers.has(e.pointerId))return;
 if(e.type==='pointerup'&&Xf&&oldDrag&&!oldDrag.moved&&!oldDrag.pan){
    let p=near(...relative(over,e),Math.max(22,24*Xf.scale));
    if(p)setRem(p.rem)
 }
 pointers.delete(e.pointerId);
 if(pointers.size===0){oldDrag=null;dragging=false;over.className='';request(!canGL)}
}
for(let evt of ['pointerup','pointercancel','lostpointercapture'])over.addEventListener(evt,endDrag);
over.addEventListener('pointerleave',()=>{hover=null;request()});
over.addEventListener('wheel',e=>{
 e.preventDefault();zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:1),-200,200)*.00165),...relative(over,e))
},{passive:false});
over.addEventListener('dblclick',e=>{if(!near(...relative(over,e),20))home(false)});
function graphPick(e){
 if(!plotRect)return;
 let x=relative(profile,e)[0],frac=clamp((x-plotRect.x0)/plotRect.w,0,1);
 setRem(frac===0?D:Math.round(D*(1-frac)))
}
$('seek').oninput=e=>setRem(D-e.target.valueAsNumber);
$('remain').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur()}};
$('remain').onblur=e=>{
 const v=e.target.valueAsNumber;
 if(Number.isFinite(v))setRem(v);e.target.value=+st.rem.toFixed(1)
};
$('remain').onfocus=e=>e.target.select();
$('remain').onchange=e=>{let v=e.target.valueAsNumber;if(Number.isFinite(v))setRem(v)};
$('back').onclick=()=>setRem(st.rem-10);$('next').onclick=()=>setRem(st.rem+10);
$('route').onchange=e=>{st.m=+e.target.value;home(false);buildRoute(true)};
all('#rails button').forEach(b=>b.onclick=()=>{st.r=+b.dataset.r;buildRoute(false)});
all('#viewMode button').forEach(b=>b.onclick=()=>{st.v=+b.dataset.v;home(false)});
all('#chartSwitch button').forEach(b=>b.onclick=()=>{st.tab=b.dataset.tab;updateStatic();request()});
$('scale').onchange=e=>{st.relief=+e.target.value;request(true)};
$('focus').onclick=()=>{if(st.focus)home(false);else{st.focus=true;st.zoom=2.55;st.dx=st.dy=0;updateStatic();request(true)}};
$('plus').onclick=()=>zoom(1.24);$('minus').onclick=()=>zoom(1/1.24);$('reset').onclick=()=>home();
function panel(v){$('layers').setAttribute('aria-expanded',v);$('layerPanel').hidden=!v}
$('layers').onclick=()=>panel($('layerPanel').hidden);
for(let b of all('#layerPanel input'))b.onchange=()=>{updateStatic();request(true)};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#layerPanel,#layers'))panel(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')panel(false);
 if(document.querySelector('dialog[open]')||['SELECT','INPUT','TEXTAREA'].includes(document.activeElement.tagName)||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();setRem(st.rem+(e.key==='ArrowLeft'?1:-1)*(e.shiftKey?100:10));
 }else if(e.key==='+'||e.key==='=')zoom(1.18);
 else if(e.key==='-')zoom(1/1.18);
 else if(e.key==='Home')home();
 else if(e.code==='Space'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();togglePlay()}
});
let playID,tbase,initial;
function stop(){
 if(!st.play)return;
 st.play=false;cancelAnimationFrame(playID);later();
 $('play').innerHTML=icon('play');$('play').setAttribute('aria-label','経路を再生');
 $('play').title='経路を一定速度でたどる';
}
function tick(now){
 if(!st.play)return;
 let delta=Math.min(.15,(now-tbase)/1000);tbase=now;
 initial=Math.max(0,initial-65*delta);
 setRem(Math.round(initial),true);
 if(initial<=0)stop();else playID=requestAnimationFrame(tick)
}
function togglePlay(){
 if(st.play){stop();return}
 if(!ready)return;
 if(st.rem<=0||!hasMoved)setRem(D);
 hasMoved=true;st.play=true;hover=null;
 $('play').innerHTML=icon('pause');$('play').title='経路の再生を一時停止';$('play').setAttribute('aria-label','一時停止');
 initial=st.rem;tbase=performance.now();playID=requestAnimationFrame(tick)
}
let hasMoved=false;
$('play').onclick=togglePlay;
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
function openDialog(id){
 stop();panel(false);const d=$(id);
 if(d.open)return;
 if(document.fullscreenElement=== $stage)$stage.appendChild(d);
 else if(d.parentElement!==document.body)document.body.appendChild(d);
 d.showModal();d.scrollTop=0;
}
$('help').onclick=()=>openDialog('notes');$('export').onclick=()=>{if(ready)openDialog('exports')};
for(let el of all('dialog')){
 el.querySelector('.close').onclick=()=>el.close();el.addEventListener('click',e=>{if(e.target===el&&e.clientX<el.getBoundingClientRect().left||e.target===el&&e.clientX>el.getBoundingClientRect().right)el.close()})
}
function download(blob,suffix,base){
 let a=document.createElement('a');const url=URL.createObjectURL(blob);
 a.href=url;a.download=(base||TRACK.file+'_'+(railNames[st.r])+'_'+(st.m>0?(TRACK.distinctLoops?(rec.laps.some(i=>i!==rec.o)?'outer_inner_':rec.o?'outer_':'inner_'):'')+D+'m':single?'lap':st.m===-1?'inner':'outer'))+suffix;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),40000);$('exports').close()
}
function summary(){
 let p=current(),r=radius(p);
 return TRACK.name+'芝'+(st.m>0?loopName()+len(D)+'m':single?'左回り1周':st.m===-1?'内回り1周':'外回り1周')+' '+(railNames[st.r])+'コース ／ 残り'+len(st.rem)+'m　'+area(p)+' ／ 相対高 '+signed(p.y)+'m ／ 平均勾配 '+signed(p.g)+'% ／ 曲率半径 '+(isFinite(+r)?'約'+r+'m':r)+(p.flag===4?'（'+refName(p)+(p.wide?'・変動大':'')+' '+rangeR(p)+'）':p.shape?'（推定経路）':p.flag===2?'（変動大）':p.railFree&&p.joinHold?' 内柵なし区間を含む':p.joinHold?'（合流直後）':'')+'　※推定値'+(TRACK.credit?' ／ '+TRACK.credit:'')
}
$('copy').onclick=async()=>{
 const s=summary();
 try{await navigator.clipboard.writeText(s);$('exports').close();say('選択した地点の情報をコピーしました')}
 catch{let e=document.createElement('textarea');e.value=s;$('exports').append(e);e.select();if(document.execCommand('copy')){$('exports').close();say('選択した地点の情報をコピーしました')}else window.prompt('以下をコピーしてください',s);e.remove()}
};
$('saveTable').onclick=()=>{
 const rows=[[TRACK.name+'芝','仮柵','選択距離m','経過m','残りm','通過区間番号','区間','次の決勝線までm','推定X_m','相対高Y_m','推定Z_m','平均勾配pct','推定曲率_1km','推定半径_m','曲率の扱い','感度半径下端_m','感度半径上端_m','同断面のA周回残り_m']];
 if(TRACK.credit)rows[0].push('出典と加工');
 const ds=[0,D,...sectionMarks(active.policy),...segs.map(s=>s.end),rec.ext];
 if(rec.holdAfter)ds.push(rec.ext+rec.holdAfter);
 for(let v=10;v<D;v+=10)ds.push(v);
 for(let s of segs){
   for(let m of (s.l.hill||TRACK.exportMarks))if(s.end-m>s.first)ds.push(s.end-m);
   if(TRACK.backHill)for(let m of [...TRACK.backHill,...(TRACK.earlyCorners||[]).map(v=>v[0])]){
     const u=s.end-s.l.L+stationFromA(s.l,m);
     if(u>s.first+s.ext)ds.push(u)
   }
 }
 for(let u of [...new Set(ds.map(x=>+x.toFixed(3)))].sort((a,b)=>a-b)){
  if(rec.ext)for(const v of [rec.ext,...sectionMarks(active.policy),rec.ext+(rec.holdAfter??50)])if(Math.abs(u-v)<.00051)u=v;
  let p=position(u);
  rows.push([st.m>0?loopName()+'距離別':(single?'芝1周':st.m===-1?'内1周':'外1周'),railNames[st.r],D,+u.toFixed(3),+p.rem.toFixed(3),1+p.lap,p.spur?'引き込み線':single?'主周路':p.o?'外':'内',+p.toFinish.toFixed(3),p.x.toFixed(3),p.y.toFixed(3),p.z.toFixed(3),p.g.toFixed(3),p.flag===3?'':p.k.toFixed(3),p.k>1&&p.flag!==3&&p.flag!==5?(1000/p.k).toFixed(1):'',category(p)||(p.railFree?(p.spur?'内柵なし':'内柵なし区間を含む'):p.joinHold?'合流直後保留':p.spur&&TRACK.curvatureBands?'引込線保留':p.flag===3&&TRACK.holdLabel?TRACK.holdLabel+'保留':['低曲率','区間比較可','変動大','接続部保留','参考推定','直線内・窓に曲線'][p.flag]),p.flag!==3&&p.flag!==5&&p.k>1&&p.maxK>1?(1000/p.maxK).toFixed(1):'',p.flag!==3&&p.flag!==5&&p.k>1&&p.minK>1?(1000/p.minK).toFixed(1):'',p.spur?'':(DATA.loops[p.o].L-p.aRef).toFixed(3)])
  if(TRACK.credit)rows.at(-1).push(TRACK.shortCredit?(rows.length===2?TRACK.credit+' '+TRACK.sourceUrl:TRACK.shortCredit):rows.length===2?TRACK.credit+' '+TRACK.sourceUrl+' https://creativecommons.org/licenses/by/4.0/':'東京都・多摩地域点群等を加工（CC BY 4.0）')
 }
 download(new Blob(['\uFEFF',rows.map(r=>r.join(',')).join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}),'.csv')
};
$('saveGLB').onclick=()=>{
 // Repack just the chosen scene, including only its texture and vertex buffers.
 const obj=JSON.parse(JSON.stringify(doc)),selected=doc.scenes[st.r].nodes;
 obj.scenes=[obj.scenes[st.r]];obj.scene=0;obj.extras.rail=railNames[st.r];
 obj.nodes=selected.map(i=>obj.nodes[i]);obj.meshes=selected.map(i=>obj.meshes[doc.nodes[i].mesh]);
 obj.scenes[0].nodes=obj.nodes.map((n,i)=>n.mesh=i);
 obj.accessors=[];obj.bufferViews=[];
 let total=0;const chunks=[];
 function addView(index){
   let view={...doc.bufferViews[index]},start=binary+view.byteOffset,n=4*Math.ceil(view.byteLength/4);
   chunks.push(new Uint8Array(bytes,start,n));view.byteOffset=total;total+=n;
   return obj.bufferViews.push(view)-1
 }
 function addAccessor(index){
   let a={...doc.accessors[index]};
   a.bufferView=addView(a.bufferView);
   return obj.accessors.push(a)-1
 }
 obj.images[0].bufferView=addView(doc.images[0].bufferView);
 for(let m of obj.meshes)for(let p of m.primitives){
  for(let k of Object.keys(p.attributes))p.attributes[k]=addAccessor(p.attributes[k]);
  p.indices=addAccessor(p.indices)
 }
 obj.buffers[0].byteLength=total;
 const head=new TextEncoder().encode(JSON.stringify(obj)),size=4*Math.ceil(head.length/4);
 const b=new Uint8Array(28+size);b.fill(32);
 let v=new DataView(b.buffer);
 [0x46546c67,2,28+size+total,size,0x4e4f534a].forEach((p,i)=>v.setUint32(i*4,p,true));
 b.set(head,20);v.setUint32(20+size,total,true);v.setUint32(24+size,0x004e4942,true);
 download(new Blob([b,...chunks],{type:'model/gltf-binary'}),'.glb',TRACK.file+'_'+(railNames[st.r]))
};
$('saveImage').onclick=()=>{
 hover=null;dirty=true;draw();
 let s=document.createElement('canvas'),c=s.getContext('2d'),w=Math.max(W,760),ratio=Math.min(2,2100/w);
 let h=H*w/W,gh=chartH*w/chartW;
 s.width=Math.round(w*ratio);s.height=Math.round((h+gh+138)*ratio);
 c.scale(ratio,ratio);c.fillStyle='#fff';c.fillRect(0,0,w,h+gh+150);
 text(c,TRACK.name+'競馬場　芝 '+loopName()+len(D)+'m　'+(railNames[st.r])+'コース',18,24,17,'#164935','left',700);
 text(c,(st.v===2?'平面':'高さ '+st.relief+'倍')+' ・ '+$('chartTitle').textContent,w-18,24,13,'#425d51','right');
 text(c,summary(),18,51,w<850?11:12,'#435d53','left');
 if(interval){
   let msg='区間　残り '+len(interval.A)+' → '+len(interval.B)+' m　高低差 '+signed(interval.dh)+' m　平均 '+signed(interval.g)+' %';
   if(w>1060)text(c,msg,w-18,51,12,'#533980','right',600)
   else text(c,msg,16,h+gh+95,11,'#533980','left',600)
 }
 c.fillStyle='#eef4ee';c.fillRect(0,70,w,h);
 c.drawImage($(canGL?'gl':'flat'),0,70,w,h);c.drawImage(over,0,70,w,h);
 c.drawImage(profile,0,h+83,w,gh);
 text(c,TRACK.shortCredit?'Racetrack_SpaceStack ｜ '+TRACK.credit+'。':TRACK.credit?'Racetrack_SpaceStack ｜ JRA公表値・国土地理院資料・東京都デジタルサービス局 多摩地域点群等（CC BY 4.0）を加工。推定図。':'Racetrack_SpaceStack  ｜  JRA公表値・国土地理院の空中写真等を加工。位置・形状は推定。',16,h+gh+114,TRACK.credit?10.5:12,'#567060','left');
 s.toBlob(b=>{if(b)download(b,'.png')},'image/png')
};
const gateColors=['#07593c','#1853a6','#892769','#9a4c0d'];
let compareMode='gate',compareRows=[];
function stationFromA(l,a){
 const tab=l.p;let i=0,j=tab.length-1;
 while(j-i>1){let k=(i+j)>>1;if(tab[k][12]<=a)i=k;else j=k}
 return mix(tab[i][0],tab[j][0],clamp((a-tab[i][12])/(tab[j][12]-tab[i][12]),0,1))
}
function comparePoints(){
 let p=current();
 return TRACK.railOffsets.map((_,rail)=>{
  let t=routeFor(rail),used=0;
  if(compareMode==='remain')used=t.D-st.rem;
  if(compareMode==='aligned'){
   if(p.spur)return null;
   let s=t.segs[p.lap];if(!s)return null;
   used=s.end-s.l.L+stationFromA(s.l,p.aRef);
   if(used<s.first+s.ext-.001)return null;
  }
  if(used<-.001||used>t.D+.001)return null;
  used=clamp(used,0,t.D);
  return {t,p:position(used,t),rail}
 })
}
function smallRadius(p){
 let r=radius(p);
 return isFinite(+r)?'約 '+r+' m'+(p.flag===4?'<small style="display:block;color:'+refColor+'">'+refName(p)+(p.wide?' ※':'')+'</small>':p.flag===2?'<span class="uncertain"> ※</span>':''):p.shape?r+'<small style="display:block;color:#217365">推定経路</small>':r
}
function rangeR(p){
 if(p.flag===3||p.flag===5||p.k<=1||p.minK<=1)return '—';
 return Math.round(1000/p.maxK)+'〜'+Math.round(1000/p.minK)+' m'
}
function gatePlot(){
 if(!$('gateModal').open||!tex)return;
 const start=compareMode==='gate',aligned=compareMode==='aligned';
 const base=current();
 const rows=compareRows=comparePoints();
 const available=rows.filter(Boolean);
 if(!available.length)return;
 $('gateTitle').textContent=(st.m>0?'芝 '+loopName()+len(D)+' m':single?'芝 左回り1周':st.m===-1?'芝 内回り1周':'芝 外回り1周')+' ｜ 仮柵比較';
 for(let b of all('#compareMode button')){
   b.disabled=b.dataset.mode==='gate'?st.m<0:b.dataset.mode==='aligned'&&!!base.spur;
   b.setAttribute('aria-pressed',b.dataset.mode===compareMode)
 }
 let table=$('gateTbl');table.classList.toggle('compare',!start);
 table.tHead.innerHTML=start?'<tr><th>仮柵</th><th>Aからの移動量</th><th>最初の決勝線まで</th><th>その後の距離</th></tr>':'<tr><th>仮柵</th><th>残り距離</th><th>平均勾配</th><th>曲率半径</th><th>半径の変動範囲</th></tr>';
 table.tBodies[0].innerHTML=rows.map((v,i)=>{
  let key='<tr class="'+(i===st.r?'current':'')+'"><td><button type="button" data-g="'+i+'" '+(v?'':'disabled')+' aria-label="'+(railNames[i])+'コースに切り替え" style="--color:'+gateColors[i]+'">'+(railNames[i])+'</button></td>';
  if(!v)return key+'<td class="unseen" colspan="3">この経路の発走前</td><td>—</td></tr>';
  if(start)return key+'<td>'+railText(i)+'</td><td>'+fmt(v.t.rec.first,1)+' m</td><td>'+(D===v.t.rec.first?'—':fmt(D-v.t.rec.first,1)+' m')+'</td></tr>';
  let p=v.p;
  return key+'<td>'+len(p.rem)+' m</td><td>'+signed(p.g)+' %</td><td>'+smallRadius(p)+'</td><td>'+rangeR(p)+'</td></tr>'
 }).join('');
 let no=base.lap===segs.length-1?'最終周':(base.lap+1)+'回目';
 const ref='基準は'+(railNames[st.r])+'の'+(segs.length>1?no+'・':'')+'残り'+len(st.rem)+'m。';
 $('gateDest').textContent=start?('決勝線を固定し、測定線で距離を逆算しました。'+(TRACK.gateDescription?TRACK.gateDescription(rec):TRACK.gateDescriptions[st.m]||'')):ref+(aligned?'Aの測定線に垂直な同じ断面を比較します。この先にカーブがあると、外側ほど残り距離が長くなります。':'ゴールまでの残り距離をそろえています。仮柵によって、同じカーブでも指す場所がずれます。');
 if(!start){
   const k=available.map(v=>v.p).filter(p=>(p.flag===1||p.flag===4)&&p.minK>1);
   if(k.length>=2&&Math.min(...k.map(v=>v.maxK))>=Math.max(...k.map(v=>v.minK)))$('gateDest').textContent+=' 半径の変動範囲が重なるため、柵ごとの小さな差は判定を保留します。';
 }
 $('gateExplain').textContent=(start?'丸印が発走候補です。実際のゲート設置位置は未確認です。':'丸印が比較地点です。※は推定条件による変動が大きい地点です。半径の変動範囲は写真・平滑化・計算区間などを変えた試算です。')+' 表の'+[...railNames].join('・')+'を押して、その地点を表示できます。';
 const c=$('gateCanvas'),g=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight;
 canvas(c,w,h);
 const mid=(rows[1]||rows[st.r]||available[0]).p;
 let angle=TRACK.left?Math.atan2(-mid.nx,mid.nz):Math.atan2(mid.nx,-mid.nz);
 let C=Math.cos(angle),S=Math.sin(angle);
 const toLocal=(x,z)=>[(x-mid.x)*C+(z-mid.z)*S,-(x-mid.x)*S+(z-mid.z)*C];
 const pts=available.map(v=>toLocal(v.p.x,v.p.z));
 const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);
 const x1=Math.min(...xs),x2=Math.max(...xs),z1=Math.min(...zs),z2=Math.max(...zs);
 const scale=Math.min((w-36)/Math.max(start?74:94,x2-x1+30),(h-56)/Math.max(36,z2-z1+18));
 const cx=w/2-(x1+x2)*.5*scale,cy=h*.53-(z1+z2)*.5*scale;
 g.fillStyle='#edf2e9';g.fillRect(0,0,w,h);
 g.save();g.translate(cx,cy);g.rotate(-angle);g.scale(scale,scale);g.translate(-mid.x,-mid.z);
 g.beginPath();FOOTPRINT.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));g.closePath();g.clip();
 g.drawImage(tex,...TRACK.mapBounds);g.restore();
 g.fillStyle='#f9fffa30';g.fillRect(0,0,w,h);
 let anchors=[];
 for(let [j,v] of available.entries()){
  const {t,p,rail}=v,col=gateColors[rail];
  const sx=cx+pts[j][0]*scale,sy=cy+pts[j][1]*scale;
  let path=[];
  let lo=Math.max(0,p.used-w/scale),hi=Math.min(t.D,p.used+w/scale);
  for(let u=lo;u<hi+.4999;u+=.5){
    let q=samplePos(Math.min(hi,u),t);
    const [a,b]=toLocal(q.x,q.z);path.push([cx+scale*a,cy+scale*b])
  }
  line(g,path,'#ffffffee',4.5);line(g,path,col,2.35);
  anchors.push({sx,sy,col,rail});
 }
 let tight=anchors.some((a,i)=>anchors.some((b,k)=>k!==i&&Math.abs(a.sx-b.sx)<39));
 if(tight&&!start){
    const x=anchors[0].sx;
    if(aligned)line(g,[[x,h*.20],[x,h*.81]],'#284b4099',1.35,[4,4]);
 }
 for(let {sx,sy,col,rail:j} of anchors){
   const offset=Math.min(90,w*.205);
   const bx=clamp(tight?w*.5+(railNames.length===4?(j%2?-offset:offset):(j===1?-offset:offset)):sx,18,w-18);
   let by=tight?sy+(railNames.length===4?(j<2?-37:37):(j===0?32:j===1?-25:-38)):sy+(j%2===0?37:-37);
   if(railNames.length===4&&!tight){
     const near=anchors.filter(v=>Math.abs(v.sx-bx)<w*.85);
     const hi=Math.min(...near.map(v=>v.sy)),lo=Math.max(...near.map(v=>v.sy));
     by=j<2?hi-38:lo+38;
   }
   if(bx>w-122&&by<51)by=51;
   if(bx<43+(scale<3?20:10)*scale&&by>h-51)by=h-51;
   by=clamp(by,26,h-19);
   line(g,[[sx,sy],[bx,by]],'#fff',3.6);line(g,[[sx,sy],[bx,by]],col,1.8);
   circ(g,sx,sy,5.4,col,'#fff',2);circ(g,bx,by,13,col,'#fff',2);text(g,railNames[j],bx,by,14,'#fff','center',700,numFont)
 }
 const scaleM=scale<3?20:10,scaleW=scaleM*scale;
 rect(g,9,h-35,scaleW+20,28,5,'#ffffffed');line(g,[[19,h-17],[19,h-12],[19+scaleW,h-12],[19+scaleW,h-17]],'#274638',1.4);text(g,scaleM+' m',19+scaleW*.5,h-25,11,'#274638');
 rect(g,w-102,8,94,26,6,'#fff');text(g,'進行方向  →',w-55,21,12,'#214830','center',600);
 c.setAttribute('aria-label',start?'芝コースを真上から見た発走候補。進行方向は右です。':$('gateDest').textContent+'進行方向は右です。');
}
$('gateBtn').onclick=()=>{if(ready){compareMode=st.m<0?'remain':'gate';openDialog('gateModal');gatePlot();$('gateModal').scrollTop=0}};
all('#compareMode button').forEach(b=>b.onclick=()=>{compareMode=b.dataset.mode;gatePlot()});
$('gateTbl').addEventListener('click',e=>{
 let b=e.target.closest('button[data-g]');if(!b||b.disabled)return;
 let v=compareRows[+b.dataset.g];if(!v)return;
 st.r=v.rail;$('gateModal').close();if(compareMode==='gate')home(false);
 buildRoute(false);setRem(v.p.rem)
});
window.addEventListener('resize',gatePlot);

// Public links encode model parameters only. Do not retain incoming campaign or private keys.
const layerKeys = ['routeVisible','showLabels','showDist','showRails','scenery'];
const chartKeys = {h:'elevation', g:'grade', k:'curve'};
const query = new URL(location.href).searchParams;
const base = new URL('./',location.protocol==='file:'?document.querySelector('link[rel=canonical]').href:location.href);
const touchDevice = matchMedia('(any-pointer:coarse)');
const lowPower = (navigator.deviceMemory && navigator.deviceMemory <= 4)
  || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)
  || !!navigator.connection?.saveData;
let syncJob, pseudoFull=false;

// Short labels for narrow native distance pickers.
if(single){
 const pick=$('route'),captions=Array.from(pick.options,o=>o.textContent);
 const compact=()=>{
   const w=pick.clientWidth;
   Array.from(pick.options,(o,i)=>{
     const full=captions[i],value=Number(o.value);
     const label=w<160&&value>0?full.split(' ｜ ')[0]+(value===2400&&w>=133?' ダービー':''):
       w<196&&value>0?full.replace(' ｜ ',' ').replace('日本ダービー','ダービー').replace('ダイヤモンドS','長距離'):full;
     if(o.textContent!==label)o.textContent=label
   })
 };
 compact();window.addEventListener('resize',compact)
}
function readState(){
  const route=query.get('distance'), chosen=query.get('rail');
  if (chosen?.length===1&&railNames.includes(chosen)) st.r=railNames.indexOf(chosen);
  if(single&&route==='lap')st.m=-1;
  else if (!single&&(route==='inner'||route==='outer')) st.m=route==='inner'?-1:-2;
  else {
    const all=DATA.races[st.r].filter(a=>String(a.m)===route),kind=query.get('loop');
    const selected=TRACK.distinctLoops&&kind?all.find(a=>kind===(a.o?'outer':'inner')):all[0];
    if(selected)st.m=choiceId(selected)
  }
  if (query.get('view')==='top') st.v=2;
  if (['1','5','10','15'].includes(query.get('height'))) st.relief=Number(query.get('height'));
  $('scale').value=String(st.relief);
  st.tab=Object.keys(chartKeys).find(k=>chartKeys[k]===query.get('chart'))||'h';
  if(query.get('follow')==='1'){st.focus=true;st.zoom=2.55}
  const flags=query.get('layers')||'';
  if(/^[01]{5}$/.test(flags)) layerKeys.forEach((k,i)=>$(k).checked=flags[i]==='1');
  itinerary();
  const left=query.get('left');
  if(left&&/^\d{1,4}(\.\d{1,2})?$/.test(left)&&+left<=D) {st.rem=Number(left);hasMoved=true}
  const span=query.get('span')?.match(/^(\d{1,4}(?:\.\d{1,8})?)-(\d{1,4}(?:\.\d{1,8})?)$/);
  if(span&&+span[1]<=D&&+span[1]>+span[2]){
    $('rangeTools').hidden=false;$('rangeA').value=span[1];$('rangeB').value=span[2];syncInterval();
  }
}
function linkForView(){
  const url=new URL(base), p=url.searchParams;
  p.set('rail',railNames[st.r]);
  p.set('distance',st.m===-1?(single?'lap':'inner'):st.m===-2?'outer':String(D));
  if(st.m>0&&TRACK.distinctLoops)p.set('loop',rec.o?'outer':'inner');
  p.set('left',String(+st.rem.toFixed(2)));
  if(st.tab!=='h') p.set('chart',chartKeys[st.tab]);
  if(st.v===2) p.set('view','top');
  if(st.relief!==10) p.set('height',st.relief);
  if(st.focus) p.set('follow','1');
  if(interval) p.set('span',String(+interval.A.toFixed(8))+'-'+String(+interval.B.toFixed(8)));
  const bits=layerKeys.map(k=>$(k).checked?'1':'0').join('');
  if(bits!=='11011') p.set('layers',bits);
  return url.href
}
let previousLink;
function remember(){
  clearTimeout(syncJob);
  const link=linkForView();
  if(location.protocol==='file:'||!previousLink||link===previousLink)return;
  try{history.replaceState(null,'',link);previousLink=link}catch{}
}
function later(){
  clearTimeout(syncJob);
  if(ready&&!st.play) syncJob=setTimeout(remember,240)
}
window.addEventListener('pagehide',e=>{
  if(ready)remember();
  if(e.persisted||!ready)return;
  // Relinquish the page's GPU and canvas storage when navigation is final.
  stop();ready=false;cancelAnimationFrame(nextDraw);
  renderer?.dispose();
  for(const c of [$('gl'),$('flat'),over,profile,$('gateCanvas'),tex,shadowImg]){
    if(c instanceof HTMLCanvasElement)c.width=c.height=1
  }
  sampler=null;
});
function refreshTips(){
  const top=st.v===2;
  $('gesture').textContent=touchDevice.matches?
   (top?'1本指で移動　ピンチで拡大':'1本指で回転　2本指で移動・拡大'):
   (top?'ドラッグで移動　ホイールで拡大　走路をクリックして選択':'ドラッグで回転　ホイールで拡大　走路をクリックして選択');
  $('touchTip').textContent=top?'ドラッグで移動':'ドラッグで回転';
  if(touchDevice.matches) $('touchTip').innerHTML=top?'1本指で移動 <span>ピンチで拡大</span>':'1本指で回転 <span>2本指で移動・拡大</span>';
}
$('fold').onclick=()=>{
  const fold=document.body.classList.toggle('folded');
  $('fold').setAttribute('aria-expanded',!fold);
  $('fold').querySelector('span').textContent=fold?'詳細を開く':'詳細を閉じる';
};
$('share').onclick=()=>{
  if(!D)return;
  stop();remember();
  $('shareText').textContent=TRACK.name+'芝 '+(st.m>0?loopName()+len(D)+' m':single?'左回り 1周':st.m===-1?'内回り 1周':'外回り 1周')+'　'+railNames[st.r]+'コース';
  $('sharePosition').textContent=area(current())+' ・ 残り '+len(st.rem)+' m ・ '+$('chartTitle').textContent;
  $('link').value=linkForView();
  $('shareStatus').textContent='';
  $('native').hidden=typeof navigator.share!=='function';
  openDialog('sharing');
};
$('link').onclick=e=>e.target.select();
$('copyLink').onclick=async()=>{
  const input=$('link');
  let copied=false;
  try{await navigator.clipboard.writeText(input.value);copied=true}
  catch{
    input.focus();input.select();input.setSelectionRange(0,input.value.length);
    try{copied=document.execCommand('copy')}catch{}
  }
  $('shareStatus').textContent=copied?'この地点のURLをコピーしました':'上のURLを選択してコピーしてください';
};
$('native').onclick=async()=>{
  try{
    await navigator.share({title:document.title,text:$('shareText').textContent+'　'+$('sharePosition').textContent,url:$('link').value});
  }catch(err){if(err.name!=='AbortError')$('shareStatus').textContent='共有できない場合は、URLをコピーしてください'}
};
function syncFull(){
  const full=pseudoFull||!!document.fullscreenElement;
  document.documentElement.classList.toggle('wide-mode',pseudoFull);
  const b=$('expand');
  b.title=full?'全画面を終了':'全画面表示';
  b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',full);
  b.innerHTML=icon(full?'shrink':'full');
  requestAnimationFrame(resize);
}
$('expand').onclick=async()=>{
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch{}return}
  if(!pseudoFull&&document.fullscreenEnabled&&$stage.requestFullscreen){
    try{await $stage.requestFullscreen();return}catch{}
  }
  pseudoFull=!pseudoFull;syncFull();
};
document.addEventListener('fullscreenchange',syncFull);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&pseudoFull&&!document.querySelector('dialog[open]')&&$('layerPanel').hidden){
    pseudoFull=false;syncFull()
  }
},true);
function retry(message){
  const box=$('loadmsg');$('loading').hidden=false;
  for(const control of document.querySelectorAll('.shell button,.shell select,.shell input,#export,#share'))control.disabled=true;
  box.textContent=message;
  const b=document.createElement('button');
  b.textContent='再読み込み';b.onclick=()=>location.reload();box.append(b);
}
async function readScene(){
  function verified(buf){
    if(buf.byteLength!==MODEL.size)throw Error('model length');
    const head=new DataView(buf);
    if(head.getUint32(0,true)!==0x46546c67||head.getUint32(4,true)!==2||head.getUint32(8,true)!==MODEL.size)throw Error('model data');
    return buf
  }
  const response=await window.sceneResponse;
  window.sceneResponse=null;
  if(!response)throw Error('scene offline');
  if(packed){
    try{
      if(!response.ok)throw Error('model '+response.status);
      // Let HTTP decoding finish before unzipping the file. This also avoids
      // sending a live network stream through two gzip decoders in WebKit.
      const bytes=await response.arrayBuffer();
      const payload=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      return verified(await new Response(payload).arrayBuffer());
    }catch{
      // Browser or intermediary could not decode the packed file.
      const raw=await fetch(MODEL.raw,{credentials:'same-origin'});
      if(!raw.ok)throw Error('model '+raw.status);
      return verified(await raw.arrayBuffer())
    }
  }
  if(!response.ok)throw Error('model '+response.status);
  return verified(await response.arrayBuffer())
}

// Tap or drag horizontally to select. Leave vertical swipes to the browser.
let plotFinger=null;
profile.addEventListener('pointerdown',e=>{
  if(!ready||!e.isPrimary)return;
  profile.setPointerCapture(e.pointerId);
  plotFinger={id:e.pointerId,x:e.clientX,y:e.clientY,picked:e.pointerType!=='touch'};
  if(plotFinger.picked)graphPick(e);
});
profile.addEventListener('pointermove',e=>{
  if(!plotFinger||plotFinger.id!==e.pointerId||!profile.hasPointerCapture(e.pointerId))return;
  const dx=Math.abs(e.clientX-plotFinger.x),dy=Math.abs(e.clientY-plotFinger.y);
  if(!plotFinger.picked&&dx>4&&dx>=dy)plotFinger.picked=true;
  if(plotFinger.picked)graphPick(e);
});
function finishPlot(e){
 if(!plotFinger||plotFinger.id!==e.pointerId)return;
 if(e.type==='pointerup'&&(plotFinger.picked||Math.abs(e.clientY-plotFinger.y)<9))graphPick(e);
 plotFinger=null;
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])profile.addEventListener(type,finishPlot);
$('focus').addEventListener('click',()=>{
  if(st.focus&&$stage.getBoundingClientRect().top<-25)$stage.scrollIntoView({block:'start',behavior:'instant'});
});

async function init(){
 $('export').disabled=true;$('gateBtn').disabled=true;
 readState();updateStatic();updateNumbers();resize();
 previousLink=linkForView();
 bytes=await readScene();
 readGLB(bytes);
 let view=doc.bufferViews[doc.images[0].bufferView];
 const url=URL.createObjectURL(new Blob([new Uint8Array(bytes,binary+view.byteOffset,view.byteLength)],{type:'image/jpeg'}));
 tex=new Image();tex.src=url;await tex.decode();URL.revokeObjectURL(url);
 limitMap();shadowImg=makeShadow();init3();ready=true;
 new ResizeObserver(resize).observe($stage);new ResizeObserver(resize).observe($('profileBox'));window.addEventListener('resize',resize);
 $('loading').hidden=true;$('export').disabled=false;$('gateBtn').disabled=false;
 resize();draw();
}
init().catch(reportError);
})();
