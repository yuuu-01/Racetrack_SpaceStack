// Geometry, annotation and distance conventions for Nakayama only.
// Labels mark approximate regions. All distances are in metres.
const TRACK = Object.freeze({
  name:'中山', file:'Nakayama', defaultRoute:2500, initialPoint:420,
  straight:310, climb:[180,70], homeJoin:628, branchStart:392,
  railOffsets:[0,3,6], mapBounds:[-420,-300,840,620],
  marks:[310,239,180,70,420,670], exportMarks:[670,570,470,420,370,310,239,180,70],
  shortcuts:[[670,'3角側'],[420,'4角側'],[180,'坂の始点'],[70,'坂の終点']],
  loopLabels:[[0,671,'内回り'],[1,777,'外回り']],
  routeCaptions:{2500:'外回り発走 → 内回り1周',3200:'外回り → 内回り'},
  gateDescriptions:{2500:'外回りから発走し、最初の決勝線を越えて内回りを1周します。'},
  usesOuterStart(m){return m===2500},
  corners(m){
    const outer=m===-2||[1200,1600,2200,2600,4000].includes(m);
    return [[0,202,'1角','left'],outer?[1,575,'2角','left']:[0,420,'2角','left'],
      outer?[1,-829,'3角','right']:[0,-700,'3角','right'],[0,-431,'4角','right']];
  },
  area(p){
    const t=p.toFinish;
    if(t<=this.climb[0]&&t>=this.climb[1])return '直線の急坂';
    if(t<this.straight)return 'ホームストレッチ';
    if(t<550)return '4コーナー付近';
    if(t<(p.o?900:790))return '3コーナー付近';
    if(p.d<75)return 'ゴール板通過後';
    if(p.d<315)return '1コーナー付近';
    if(p.d<(p.o?700:565))return '2コーナー付近';
    return '向正面'
  },
  sceneryHeights(objects,clamp,mix){
    // Lower the illustrative stand apron only when relief is exaggerated.
    for(const ob of objects){
      if(ob.name==='Grandstand')ob.H.fill(-2.42);
      if(!['Landscape','Diorama_edge','Trees'].includes(ob.name))continue;
      for(let i=0;i<ob.H.length;i++){
        const x=ob.P[3*i],z=ob.P[3*i+2];
        if(z<237||Math.abs(x)>222||ob.H[i]<-2.8)continue;
        const t=clamp((z-237)/14,0,1)*clamp((222-Math.abs(x))/28,0,1);
        ob.H[i]=mix(ob.H[i],-2.42,t)
      }
    }
  }
});
