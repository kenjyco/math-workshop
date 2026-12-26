export function specifications({element,button,svg}) {
  function products(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 275','aria-hidden':'true'});
    const ink='#223950';
    const text=(x,y,s)=>svg(g,'text',{x,y}).textContent=s;
    text(176,23,'(2x² − 3)(x − 4)');
    const factors=['2x²','−3','x','−4'],entries=['2x³','−8x²','−3x','12'];
    factors.forEach((s,i)=>text(i<2?43:144+121*(i-2),i<2?115+64*i:65,s));
    const boxes=entries.map((value,i)=>{
      const x=83+121*(i%2),y=78+64*Math.floor(i/2);
      const rect=svg(g,'rect',{x,y,width:121,height:64,stroke:ink,'stroke-width':1.5});
      text(x+60,y+37,value);
      return rect;
    });
    const note=svg(g,'text',{x:176,y:249});
    const controls=['All','2x² row','−3 row','x column','−4 column'].map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      const chosen=[[0,1,2,3],[0,1],[2,3],[0,2],[1,3]][i];
      boxes.forEach((box,j)=>{
        box.setAttribute('fill',chosen.includes(j)?'#d3ede9':'white');
        box.setAttribute('stroke-width',chosen.includes(j)?3:1);
      });
      const math=['2x³ − 8x² − 3x + 12','2x³ − 8x²','−3x + 12','2x³ − 3x','−8x² + 12'][i];
      note.textContent=math;
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      const words=i?'Collect both products with factor '+factors[i-1]+'.':'Every row factor meets every column factor.';
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {products:{title:'Group the products',instruction:'Select a row or column. Add the two products inside the heavy outline.',setup:products}};
}
