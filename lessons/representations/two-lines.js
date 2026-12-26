export function specifications({element,button,svg,setAttributes}) {
  function common(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 350 365','aria-hidden':'true'});
    const ink='#223950',teal='#08656b',rust='#944714';
    const point=(x,y)=>[43+39*x,309-39*y];
    function text(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    text(175,21,'Solid · y = x + 1');
    for(let i=0;i<=7;i++){
      const [x,y]=point(i,i);
      const style={stroke:i?'#bccbd5':ink,'stroke-width':i?1:2};
      svg(g,'line',{x1:x,x2:x,y1:36,y2:309,...style});
      svg(g,'line',{x1:43,x2:316,y1:y,y2:y,...style});
      text(x,330,i);
      text(25,y+5,i);
    }
    text(332,314,'x');
    text(25,20,'y');
    const label=text(175,356,'');
    svg(g,'line',{x1:43,y1:270,x2:277,y2:36,stroke:teal,'stroke-width':5});
    const line=svg(g,'line',{stroke:rust,'stroke-width':3.5,'stroke-dasharray':'9 5'});
    const across=svg(g,'polyline',{points:[[0,3.5],[2.5,3.5],[2.5,0]].map(p=>point(...p)).join(' '),stroke:ink,'stroke-width':2,fill:'none','stroke-dasharray':'3 3'});
    const markers=Array.from({length:4},()=>svg(g,'circle',{r:6,fill:'#ffe0bc',stroke:ink,'stroke-width':2}));
    const cases=['y = 6 − x','y = x + 3','2y = 2x + 2'];
    const choices=cases.map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      const [[x1,y1],[x2,y2]]=[[[0,6],[6,0]],[[0,3],[4,7]],[[0,1],[6,7]]][i].map(p=>point(...p));
      setAttributes(line,{x1,y1,x2,y2});
      label.textContent='Dashed · '+cases[i];
      across.setAttribute('visibility',i===0?'visible':'hidden');
      const xs=[[2.5],[],[0,2,4,6]][i];
      markers.forEach((m,j)=>{
        const x=xs[j]??0,[cx,cy]=point(x,x+1);
        setAttributes(m,{cx,cy,visibility:j<xs.length?'visible':'hidden'});
      });
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      ctx.current.textContent='Compare y = x + 1 with '+cases[i]+'. '+[
        'The dotted guides meet at the only point on both lines.',
        'The dashed line stays two units above the solid one. They never meet.',
        'The dashed line lies on the solid line. Four example points are marked. Every point along the line works.'
      ][i];
      ctx.equation.textContent=['(2.5, 3.5) · one solution','No solution','Infinitely many solutions'][i];
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {common:{title:'Change the second line',instruction:'Keep the solid line. Choose a second equation and look for points on both graphs. The lines continue beyond this window.',setup:common}};
}
