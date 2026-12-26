export function specifications({element,button,svg,setAttributes}) {
  function ratio(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 314','aria-hidden':'true'});
    const ink='#223950',a=[142.8,70],b=[45.6,199.6],c=[315.6,199.6];
    svg(g,'polygon',{points:[a,b,c].join(' '),fill:'none',stroke:ink,'stroke-width':2});
    function label(x,y,s) {
      const t=svg(g,'text',{x,y});t.textContent=s;return t;
    }
    label(a[0],46,'A');label(32,223,'B');label(326,223,'C');label(180,238,'BC = 15 cm');
    const guide=svg(g,'line',{stroke:ink,'stroke-dasharray':'5 3','stroke-width':2});
    const bar=svg(g,'line',{stroke:'#08656b','stroke-width':4});
    const dots=['D','E'].map(s=>[svg(g,'circle',{r:5,stroke:ink,fill:'#ffe0bc'}),label(0,0,s)]);
    const caption=label(176,286,'');
    const choices=['AD = 3','AD = 6','AE = 4','AE = 8','AE = 9'];
    let left=1,right=1;
    const controls=choices.map((s,i)=>{
      const action=button(ctx.actions,'step',s);
      action.addEventListener('click',()=>show(i<2?i:left,i<2?right:i-2));
      return action;
    });
    function show(i,j,announce=true){
      left=i;right=j;
      const ad=[3,6][i],ae=[4,8,9][j];
      const cut=(p,k)=>a.map((s,n)=>s+k*(p[n]-s));
      const [d,e]=[cut(b,ad/9),cut(c,ae/12)];
      setAttributes(guide,{x1:d[0],y1:d[1],x2:cut(c,ad/9)[0],y2:d[1]});
      setAttributes(bar,{x1:d[0],y1:d[1],x2:e[0],y2:e[1]});
      dots.forEach(([p,l],n)=>{
        const [cx,cy]=n?e:d;
        setAttributes(p,{cx,cy});setAttributes(l,{x:cx+(n?17:-17),y:cy-7});
      });
      const match=ad*12===ae*9;
      const math=ad+'/9 '+(match?'=':'≠')+' '+ae+'/12';
      caption.textContent=math;
      const words='AD = '+ad+' cm and AE = '+ae+' cm. '+(match?'Parallel. DE = '+(ad*15/9)+' cm.':'DE is tilted.');
      controls.forEach((el,n)=>el.setAttribute('aria-pressed',String(n===i||n===j+2)));
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==1||j!==1);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(1,1,false);return ()=>show(1,1);
  }
  return {ratio:{title:'Set the two cuts',instruction:'AB is 9 cm, AC is 12 cm. Change the distance from A on either side. If the bar tilts, a dashed parallel through D shows where E would have to land.',setup:ratio}};
}
