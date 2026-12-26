export function specifications({element,button,svg,setAttributes}) {
  function diagonals(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 330','aria-hidden':'true'});
    const ink='#223950',teal='#08656b',rust='#944714';
    const outline=svg(g,'polygon',{fill:'#ecf7f6',stroke:ink,'stroke-width':2});
    const lines=[teal,rust].map((stroke,i)=>svg(g,'line',{stroke,'stroke-width':3,'stroke-dasharray':i?'7 3':'none'}));
    const center=svg(g,'circle',{r:6,fill:'#ffe0bc',stroke:ink});
    const labels=Array.from('ABCD',s=>{
      const t=svg(g,'text',{});t.textContent=s;return t;
    });
    const title=svg(g,'text',{x:176,y:24});
    const first=svg(g,'text',{x:176,y:284}),second=svg(g,'text',{x:176,y:313});
    const names=['Slanted frame','Rectangle','Isosceles trapezoid'];
    const controls=names.map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true){
      const [top,shift]=[[8,2],[8,0],[4,0]][i];
      const pts=[[-4,0],[4,0],[top/2+shift,6],[-top/2+shift,6]];
      const xy=([u,v])=>[176+22*(u-shift/2),217-22*v];
      const view=pts.map(xy);
      outline.setAttribute('points',view.join(' '));
      view.forEach(([x,y],j)=>setAttributes(labels[j],{x,y:y+(j<2?24:-15)}));
      lines.forEach((line,j)=>setAttributes(line,{x1:view[j][0],y1:view[j][1],x2:view[j+2][0],y2:view[j+2][1]}));
      const fraction=8/(8+top),[a,b]=view[0],[c,d]=view[2];
      setAttributes(center,{cx:a+(c-a)*fraction,cy:b+(d-b)*fraction});
      const squared=j=>(pts[j][0]-pts[j+2][0])**2+36;
      title.textContent=names[i];
      first.textContent='AC² = '+squared(0)+', BD² = '+squared(1);
      second.textContent=i===2?'AM = 2MC, BM = 2MD':'AM = MC, BM = MD';
      const words=names[i]+'. '+['Both bisected, unequal diagonals.','Both bisected, equal diagonals.','Equal diagonals, neither bisected.'][i];
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      ctx.current.textContent=words;
      ctx.equation.textContent=first.textContent+'. '+second.textContent;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+ctx.equation.textContent;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {diagonals:{title:'Does it have right angles?',instruction:'Keep the base at 8 and height at 6. M marks the crossing. Test equal lengths and equal halves separately.',setup:diagonals}};
}
