export function specifications({element,button,svg,setAttributes}) {
  function medians(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 364','aria-hidden':'true'});
    const ink='#223950',xy=([x,y])=>[44+22*x,268-22*y];
    const triangle=svg(g,'polygon',{fill:'#f2faf9',stroke:ink,'stroke-width':2});
    const connector=svg(g,'line',{stroke:'#944714','stroke-width':4});
    const lines=[0,1,2].map(()=>svg(g,'line',{stroke:'#08656b','stroke-width':2,'stroke-dasharray':'6 3'}));
    const center=svg(g,'circle',{r:6,fill:'#ffe0bc',stroke:ink,'stroke-width':2});
    const labels=Array.from('ABC',s=>{const t=svg(g,'text',{});t.textContent=s;return t});
    const caption=svg(g,'text',{x:176,y:343});
    const vertices=[[3,9],[6,6],[9,9],[6,3]];
    const controls=vertices.map(([u,v],i)=>{
      const b=button(ctx.actions,'step','C at ('+u+', '+v+')');
      b.addEventListener('click',()=>show(i));return b;
    });
    function line(el,[x1,y1],[x2,y2]){setAttributes(el,{x1,y1,x2,y2})}
    function show(i,announce=true){
      const points=[[0,0],[12,0],vertices[i]],view=points.map(xy);
      triangle.setAttribute('points',view.join(' '));
      view.forEach(([x,y],j)=>setAttributes(labels[j],{x,y:y+(j===2?-17:26)}));
      const mid=points.map((_,j)=>xy([0,1].map(k=>(points[(j+1)%3][k]+points[(j+2)%3][k])/2)));
      line(connector,mid[0],mid[1]);
      lines.forEach((l,j)=>line(l,view[j],mid[j]));
      const [u,v]=vertices[i],centroid=[(12+u)/3,v/3];
      const [cx,cy]=xy(centroid);
      setAttributes(center,{cx,cy});
      const math='G = ('+centroid.join(', ')+'), midsegment = 6';
      caption.textContent=math;
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      const words='C at ('+u+', '+v+'). The three medians meet two thirds of the way from each corner.';
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {medians:{title:'Change the peak',instruction:'Keep the base from (0, 0) to (12, 0). Compare the solid midsegment with the three dashed medians. The dot marks G.',setup:medians}};
}
