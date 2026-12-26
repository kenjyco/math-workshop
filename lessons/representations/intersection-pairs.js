export function specifications({element,button,svg,setAttributes}) {
  function graphs(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 422','aria-hidden':'true'});
    const ink='#223950',x=u=>183+44*u,y=v=>182-44*v;
    const label=(x,y,s)=>{const l=svg(g,'text',{x,y});l.textContent=String(s).replace('-','−');return l};
    label(183,24,'Output');
    for(let i=-3;i<=3;i++){
      const pen={stroke:i?'#c5d4dc':ink,'stroke-width':i?1:2};
      svg(g,'line',{x1:x(i),x2:x(i),y1:50,y2:314,...pen});
      svg(g,'line',{x1:51,x2:315,y1:y(i),y2:y(i),...pen});
      label(x(i),338,i);
      label(26,y(i)+5,i);
    }
    label(183,365,'Input x');
    const f=svg(g,'path',{fill:'none',stroke:'#08656b','stroke-width':3});
    const h=svg(g,'path',{fill:'none',stroke:'#944714','stroke-width':3,'stroke-dasharray':'7 4'});
    const dots=[0,1].map(()=>svg(g,'circle',{r:6,fill:'#ffe0bc',stroke:ink,'stroke-width':2}));
    const caption=label(176,401,'');
    function plot(a,b,fn) {
      return Array.from({length:401},(_,j)=>{
        const u=a+(b-a)*j/400;
        return (j?'L':'M')+x(u)+' '+y(fn(u));
      }).join(' ');
    }
    const names=['2/x and x','|x| and 3 − x²','2^(−x) and log₂(x)'];
    const controls=names.map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      const a=[Math.SQRT2,(Math.sqrt(13)-1)/2][i];
      let points;
      if(i===0){
        f.setAttribute('d',plot(-3,-2/3,u=>2/u)+' '+plot(2/3,3,u=>2/u));
        h.setAttribute('d',plot(-3,3,u=>u));
        points=[[-a,-a],[a,a]];
      }else if(i===1){
        f.setAttribute('d',plot(-3,3,Math.abs));
        h.setAttribute('d',plot(-Math.sqrt(6),Math.sqrt(6),u=>3-u*u));
        points=[[-a,a],[a,a]];
      }else{
        f.setAttribute('d',plot(-Math.log2(3),3,u=>2**(-u)));
        h.setAttribute('d',plot(1/8,3,Math.log2));
        let left=1,right=2;
        for(let k=0;k<40;k++){
          const mid=(left+right)/2;
          if(2**(-mid)>Math.log2(mid))left=mid;else right=mid;
        }
        points=[[left,2**(-left)]];
      }
      dots.forEach((d,j)=>{
        const [u,v]=points[j]||[0,0];
        setAttributes(d,{cx:x(u),cy:y(v),visibility:points[j]?'visible':'hidden'});
      });
      const math='x ≈ '+points.map(p=>p[0].toFixed(4).replace('-','−')).join(' or ');
      const words=names[i]+'. '+['Exclude zero. Two crossings.','All real inputs allowed. Two crossings.','Common domain x > 0. One crossing.'][i];
      caption.textContent=names[i];
      controls.forEach((c,j)=>c.setAttribute('aria-pressed',String(i===j)));
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {graphs:{title:'Compare three pairs',instruction:'The first rule is solid and the second dashed. Find where both have the same height. Read the inputs under the dots.',setup:graphs}};
}
