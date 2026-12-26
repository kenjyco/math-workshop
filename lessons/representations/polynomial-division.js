export function specifications({element,button,svg}) {
  function rows(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 365','aria-hidden':'true'});
    const ink='#223950';
    function text(x,y,s) {
      const e=svg(g,'text',{x,y});
      e.textContent=s;
      return e;
    }
    text(176,24,'Divide by x − 2');
    const quotient=text(176,65,'');
    const focus=svg(g,'rect',{y:104,width:68,height:100,fill:'#d3ede9',stroke:ink,'stroke-width':2});
    text(176,94,'Current polynomial');
    const cells=[137,190,253].map(y=>Array.from({length:4},(_,j)=>text(59+78*j,y,'')));
    text(16,190,'−');
    svg(g,'path',{d:'M12 216 H340',stroke:ink,'stroke-width':2});
    const product=text(176,301,''),remainder=text(176,342,'');
    // Each row uses the same cubic, square, linear and constant columns.
    const stages=[
      [['x³','+ 0x²','− 3x','+ 2'],['x³','− 2x²','',''],['','2x²','− 3x','+ 2']],
      [['','2x²','− 3x','+ 2'],['','2x²','− 4x',''],['','','x','+ 2']],
      [['','','x','+ 2'],['','','x','− 2'],['','','','4']]
    ];
    const terms=['x²','2x','1'];
    const controls=terms.map((s,i)=>{
      const b=button(ctx.actions,'step','Term '+(i+1));
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      focus.setAttribute('x',25+78*i);
      cells.forEach((row,j)=>row.forEach((e,k)=>e.textContent=stages[i][j][k]));
      quotient.textContent='Quotient so far · '+terms.slice(0,i+1).join(' + ');
      product.textContent='Subtract ('+terms[i]+')(x − 2)';
      remainder.textContent=i===2?'Stop. Degree 0 is below 1.':'Carry the bottom row forward.';
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      const words='Cancel '+stages[i][0][i]+' by subtracting the entire product. Left over · '+stages[i][2].filter(Boolean).join(' ')+'.';
      const math=product.textContent+'. '+quotient.textContent+'.';
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {rows:{title:'Check a division row',instruction:'Choose a quotient term. The highlighted column cancels when you subtract the second row from the first.',setup:rows}};
}
