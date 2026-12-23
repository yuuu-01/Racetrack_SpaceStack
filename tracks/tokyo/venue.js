// Tokyo turf, left handed. Coordinates and joins are approximate.
// backHill uses stations from the A finishing line. climb uses metres remaining.
const TRACK=Object.freeze({
 name:'東京',file:'Tokyo',single:true,left:true,defaultRoute:2400,initialPoint:380,
 straight:525.9,climb:[460,300],backHill:[750,914],curvatureBands:true,earlyCorners:[[147,'1角側'],[480,'2角側']],
 credit:'東京都デジタルサービス局「東京都デジタルツイン 多摩地域点群データ」の点群・オルソ画像を加工（G空間情報センター、CC BY 4.0）',
 sourceUrl:'https://www.geospatial.jp/ckan/dataset/tokyopc-tama-2023',
 railOffsets:[0,3,6,9],mapBounds:[-540,-300,1080,660],
 marks:[1059,800,600,525.9,460,380,300],exportMarks:[1333.1,1169.1,1059,800,600,525.9,460,380,300],
 shortcuts:[[1059,'3角側'],[600,'4角側'],[460,'坂の始点'],[300,'坂の終点']],
 loopLabels:[],routeCaptions:{1600:'向正面の引込線',1800:'斜めの引込線',2000:'曲線の引込線',2400:'日本ダービー'},
 gateDescriptions:{1600:'向正面の延長から入ります。',1800:'2コーナーへ斜めに進みます。',2000:'曲線を通って向正面へ合流します。'},
 usesOuterStart(){return false},
 corners(){return [[0,147,'1角','right'],[0,480,'2角','right'],[0,-925,'3角','left'],[0,-630,'4角','left']]},
 area(p){
   const d=p.aRef;
   if(p.toFinish<=460&&p.toFinish>=300)return '直線の上り坂';
   if(p.toFinish<525.9)return 'ホームストレッチ';
   if(d<34.5)return 'ゴール板通過後';
   if(d<275)return '1コーナー付近';
   if(d<577.6)return '2コーナー付近';
   if(d>=750&&d<=914)return '向正面の上り坂';
   if(d<1024.7)return '向正面';
   if(d<1300)return '3コーナー付近';
   return '4コーナー付近'
 },
 sceneryHeights(objects,clamp,mix){
   // Keep the stand below the sightline to the home straight in relief views.
   for(const ob of objects){
     if(ob.name==='Grandstand')ob.H.fill(-2.55);
     if(!['Landscape','Diorama_edge','Trees'].includes(ob.name))continue;
     for(let i=0;i<ob.H.length;i++){
       const x=ob.P[i*3],z=ob.P[i*3+2];
       if(z<215||x< -255||x>391||ob.H[i]< -2.8)continue;
       const t=clamp((z-215)/19,0,1)*clamp(Math.min(x+255,391-x)/32,0,1);
       ob.H[i]=mix(ob.H[i],-2.55,t)
     }
   }
 }
});
