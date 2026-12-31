// Heights and sensitivity flags are calculated offline. Chainages use the A reference column.
const TRACK=Object.freeze({railFreeStarts:[2400],
 name:'京都',file:'Kyoto',single:false,left:false,defaultRoute:2400,initialPoint:828,
 distinctLoops:true,curvatureBands:true,refColor:'#b34911',holdLabel:'外4角',holdReason:'候補によって直線と曲線に分かれるため半径を保留。',
 smallPitch:1.10,smallYawDelta:.13,maxHeight:4,axes:{h:[-1,4.5,[4,2,0]],g:[-3,3,[3,0,-3]],k:[0,11.5,[10,5,0]]},
 compare({loop,lookup,openDialog,rail,initial,left,go}){
   const $=id=>document.getElementById(id),slider=$('hillSlider'),colors=['#096c51','#8652a2'];
   const loops=[loop(0),loop(1)],rows=loops.map(l=>l.p.filter(q=>l.L-q[0]>=300&&l.L-q[0]<=1250));
   const signed=x=>(x>0?'+':'')+x.toFixed(2);
   const sample=(o,r)=>{const p=lookup(loops[o],loops[o].L-r);p.o=o;return p};
   $('hillHeading').textContent=rail+'コース ｜ 淀の坂と3〜4角';
   slider.value=left>=300&&left<=1250?Math.round(left):800;
   let mode=initial;
   const x=r=>48+(1250-r)*534/950;
   const metric=(q,m)=>q[m==='h'?3:m==='g'?7:8];
   const jump=(o,r)=>{ $('hillModal').close();go(o,+r.toFixed(1),mode) };
   function draw(){
     const [lo,hi,ticks]=TRACK.axes[mode],unit={h:'m',g:'%',k:'km⁻¹'}[mode],y=v=>170-150*(v-lo)/(hi-lo);
     const label=(x,y,t,a='middle')=>'<text x="'+x+'" y="'+y+'" font-size="17" text-anchor="'+a+'" fill="#475e57">'+t+'</text>';
     let s='';
     for(const t of ticks){
       s+='<path d="M48 '+y(t)+' H582" stroke="'+(t?'#d6e4df':'#adc9c3')+'"/>'+label(40,y(t)+5,t+(mode==='k'?'':unit),'end')
     }
     if(mode==='k')s+=label(3,16,unit,'start');
     for(const r of [1200,1000,800,600,400])s+=label(x(r),195,r+'m');
     if(mode==='k'){
       const points=rows[1].filter(q=>q[9]===4),a=x(loops[1].L-points[0][0]),b=x(loops[1].straight);
       s+='<rect x="'+a+'" y="20" width="'+(b-a)+'" height="150" fill="#ffe4cf" opacity=".83"/>'+label((a+b)/2,155,'参考推定');
     }
     rows.forEach((list,o)=>{
       let d='',draw=false;
       for(const q of list){
         if(mode==='k'&&q[9]===3){draw=false;continue}
         d+=(draw?'L':'M')+x(loops[o].L-q[0]).toFixed(2)+' '+y(metric(q,mode)).toFixed(2);
         draw=true
       }
       s+='<path fill="none" d="'+d+'" stroke-linejoin="round" stroke-width="3.3" stroke="'+colors[o]+'" '+(o?'stroke-dasharray="9 4"':'')+'/>'
     });
     $('hillLines').innerHTML=s;
     document.querySelectorAll('#hillTabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.h===mode));
     $('hillGraph').setAttribute('aria-label',({h:'相対高',g:'前後25mの平均勾配',k:'前後50mの推定曲率'})[mode]+'を残り距離で比較');
     update()
   }
   function update(){
     const r=+slider.value;
     $('hillLeft').textContent='残り '+r+' m';
     const [lo,hi]=TRACK.axes[mode],y=v=>170-150*(v-lo)/(hi-lo);
     let cursor='<path d="M'+x(r)+' 19 V170" stroke="#a2400e" stroke-width="1.7"/>';
     loops.forEach((l,o)=>{
       const p=sample(o,r);
       const radius=p.flag===3?'保留':p.flag===5?'直線':p.k<=1?'ほぼ直線':'約'+Math.round(1000/p.k)+' m'+(p.flag===4?'<small style="display:block;color:'+TRACK.refColor+'">参考推定<br>'+Math.round(1000/p.maxK)+'〜'+Math.round(1000/p.minK)+' m</small>':p.flag===2?' ※':'');
       if(mode!=='k'||p.flag!==3)cursor+='<circle cx="'+x(r)+'" cy="'+y(mode==='h'?p.y:mode==='g'?p.g:p.k)+'" r="6" fill="'+colors[o]+'" stroke="white" stroke-width="2"/>';
       $('hillValues'+o).innerHTML='<th scope="row">'+(o?'外':'内')+'</th><td>'+signed(p.y)+' m</td><td>'+signed(p.g)+'%</td><td>'+radius+'</td>';
       $('jump'+o).onclick=()=>jump(o,r)
     });
     $('hillCursor').innerHTML=cursor
   }
   function pair(id,fn){
     const tr=$(id);
     loops.forEach((l,o)=>{tr.children[1+o].textContent=fn(l,o)})
   }
   pair('hillCrest',l=>'残り '+(+l.hill[2].toFixed(1))+' m');
   pair('hillRise',l=>signed(lookup(l,l.L-l.hill[2]).y-lookup(l,l.L-l.hill[0]).y)+' m');
   pair('hillFast',(_,o)=>signed(Math.min(...rows[o].map(v=>v[7])))+'%');
   pair('hillStraight',l=>l.straight+' m');
   document.querySelectorAll('#hillTabs button').forEach(b=>b.onclick=()=>{mode=b.dataset.h;draw()});
   document.querySelectorAll('#hillPins button').forEach(b=>b.onclick=()=>{slider.value=b.dataset.left;update()});
   slider.oninput=update;
   const seek=e=>{
     const rect=$('hillGraph').getBoundingClientRect();
     slider.value=Math.round(1250-((e.clientX-rect.left)*600/rect.width-48)*950/534);update()
   };
   $('hillGraph').onpointerdown=e=>{if(e.isPrimary){$('hillGraph').setPointerCapture(e.pointerId);seek(e)}};
   $('hillGraph').onpointermove=e=>{if($('hillGraph').hasPointerCapture(e.pointerId))seek(e)};
   draw();openDialog('hillModal')
 },
 railOffsets:[0,4,7,10],curveOffsets:[0,3,6,9],mapBounds:[-725,-295,1205,675],
 marks:[],exportMarks:[],routeCaptions:{},loopLabels:[[0,1110,'内回り'],[1,1160,'外回り']],
 credit:'JRA公表値・国土地理院「全国最新写真」および標高タイル DEM1A・5Aを加工した推定図',
 shortCredit:'国土地理院の写真・標高タイルを加工、JRA公表値と照合',
 sourceUrl:'https://maps.gsi.go.jp/development/ichiran.html',
 usesOuterStart(){return false},
 corners(){return [[0,174,'1角','left'],[0,405,'2角','left'],[1,-794,'3角','right'],[1,-488,'4角','right']]},
 approximate(o,m){return (!o&&m===1100)||(o&&m===2000)},
 gateDescription(e){
   if(this.approximate(e.o,e.m))return '公表距離からの逆算です。平面図から発走位置を特定できていません。';
   if(e.ext)return (e.m===2400?'4角奥の正面ポケット':'2角奥の向正面延長部')+'から入る推定経路です。';
   if(e.m===1400&&e.o)return '外回り1,400 mはC・Dで向正面の主周路から発走する想定です。';
   return ''
 },
 area(p){
   const d=p.aRef,left=(p.o?1894.3:1782.8)-d;
   if(d<88)return '決勝線通過後';
   if(d<292)return '1コーナー付近';
   if(d<506)return '2コーナー付近';
   if(d<714)return '向正面';
   if(Math.abs(left-(p.o?828:794))<10)return '淀の坂・頂上';
   if(left>(p.o?828:794))return '淀の坂・上り';
   if(left>(p.o?640:610))return '3コーナー・下り';
   if(left>(p.o?403.7:328.4))return '4コーナー付近';
   return '正面直線'
 },
 sceneryHeights(objects,clamp,mix){
   // Compress only the stand apron in exaggerated views to keep the home straight readable.
   for(const ob of objects){
     if(!['Landscape','Diorama_edge','Grandstand','Trees','Infield_rails'].includes(ob.name))continue;
     for(let i=0;i<ob.H.length;i++){
       const z=ob.P[3*i+2];
       if(z<195||ob.H[i]<-2.8)continue;
       const t=clamp((z-195)/16,0,1);
       ob.H[i]=mix(ob.H[i],-2.55,t)
     }
   }
 }
});
