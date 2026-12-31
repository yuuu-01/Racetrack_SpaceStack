// Stations and curve intervals are computed from the model before export.
const TRACK=Object.freeze({
 name:'阪神',file:'Hanshin',single:false,left:false,defaultRoute:2200,initialPoint:130,
 distinctLoops:true,curvatureBands:true,descentFirst:true,
 smallPitch:1.06,smallYawDelta:.12,maxHeight:1.3,axes:{h:[-2.15,1,[1,0,-1,-2]],g:[-1.25,1.8,[1.5,0,-1]],k:[0,11,[10,5,0]]},
 compare({loop,lookup,openDialog,rail,initial,left,go}){
   const $=id=>document.getElementById(id),slider=$('hillSlider'),colors=['#096c51','#8652a2'];
   const loops=[loop(0),loop(1)],rows=loops.map(l=>l.p.filter(q=>l.L-q[0]>=0&&l.L-q[0]<=1200));
   const signed=x=>(x>0?'+':'')+x.toFixed(2);
   const sample=(o,r)=>{const p=lookup(loops[o],loops[o].L-r);p.o=o;return p};
   $('hillHeading').textContent=rail+'コース ｜ 下りと最後の急坂';
   slider.value=left>=0&&left<=1200?Math.round(left):800;
   let mode=initial;
   const x=r=>48+(1200-r)*534/1200;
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
     for(const r of [1100,900,700,500,300,100])s+=label(x(r),195,r+'m');
     s+='<rect x="'+x(190)+'" y="20" width="'+(x(70)-x(190))+'" height="150" fill="#fce5a8" opacity=".58"/>';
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
   pair('hillCrest',l=>'残り '+(+l.hill[3].toFixed(1))+' m');
   pair('hillRise',l=>signed(lookup(l,l.L-l.hill[2]).y-lookup(l,l.L-l.hill[0]).y)+' m');
   pair('hillFast',(_,o)=>signed(Math.min(...rows[o].map(v=>v[7])))+'%');
   pair('hillStraight',l=>l.straight+' m');
   document.querySelectorAll('#hillTabs button').forEach(b=>b.onclick=()=>{mode=b.dataset.h;draw()});
   document.querySelectorAll('#hillPins button').forEach(b=>b.onclick=()=>{slider.value=b.dataset.left;update()});
   slider.oninput=update;
   const seek=e=>{
     const rect=$('hillGraph').getBoundingClientRect();
     slider.value=Math.round(1200-((e.clientX-rect.left)*600/rect.width-48)*1200/534);update()
   };
   $('hillGraph').onpointerdown=e=>{if(e.isPrimary){$('hillGraph').setPointerCapture(e.pointerId);seek(e)}};
   $('hillGraph').onpointermove=e=>{if($('hillGraph').hasPointerCapture(e.pointerId))seek(e)};
   draw();openDialog('hillModal')
 },
 railOffsets:[0,3],curveOffsets:[0,4],mapBounds:[-276,-515,1030,750],
 marks:[],exportMarks:[],routeCaptions:{},loopLabels:[[0,943,'内回り'],[1,1220,'外回り']],
 credit:'JRA公表値と兵庫県地形・表層モデル（産総研シームレス標高タイル、CC BY 4.0）を加工。国土地理院資料と照合した推定図',
 shortCredit:'兵庫県・産総研（CC BY 4.0）を加工、国土地理院資料・JRA公表値と照合',
 sourceUrl:'https://tiles.gsj.jp/tiles/elev2/index.html https://creativecommons.org/licenses/by/4.0/',
 usesOuterStart(){return false},
 corners(m){
   const o=m===-2||[11400,1600,1800,2400,2600].includes(m)?1:0;
   return [[0,110,'1角','left'],[0,300,'2角','left'],[o,o?-965:-820,'3角','right'],[o,o?-585:-467,'4角','right']]
 },
 gateDescription(e){
   if(e.m===3200)return '外回りで最初の決勝線を通過し、内回りを1周します。';
   if(e.m===3000)return '内回りを使用。Aは向正面の延長部、Bは周路から発走する計算です。';
   if(e.ext)return (e.m>=2200?'正面直線':'向正面')+'の延長部から入る推定経路です。';
   return '発走座標は推定です。'
 },
 area(p){
   const d=p.aRef,r=p.toFinish;
   if(d<19.5)return '決勝線通過後';
   if(d<200)return '1コーナー付近';
   if(d<384)return '2コーナー付近';
   if(d<(p.o?933:732))return '向正面';
   if(r>=(p.o?850:680))return '3コーナー付近';
   if((p.o?2089:1689)-d>(p.o?473.6:356.5))return '4コーナー付近';
   if(r>190)return '正面直線・下り';
   if(r>=70)return '正面直線・急坂';
   return '坂上から決勝線へ'
 },
 sceneryHeights(objects,clamp,mix){
   // Compress only the stand apron in exaggerated views to keep the home straight readable.
   for(const ob of objects){
     if(!['Landscape','Diorama_edge','Grandstand','Trees','Infield_rails'].includes(ob.name))continue;
     for(let i=0;i<ob.H.length;i++){
       const z=ob.P[3*i+2];
       if(z<37||ob.H[i]<-2.8)continue;
       const t=clamp((z-37)/16,0,1);
       ob.H[i]=mix(ob.H[i],-2.45,t)
     }
   }
 }
});
