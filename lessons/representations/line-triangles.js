export function specifications({element,button,svg,setAttributes}) {
  function slope(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 348 366','aria-hidden':'true'});
    const ink='#223950',teal='#08656b',rust='#944714';
    const point=(x,y)=>[48+44*x,303-44*y];
    function text(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    const title=text(174,20,'');
    for(let i=0;i<=6;i++){
      const [x,y]=point(i,i);
      const style={stroke:i?'#b6cad8':ink,'stroke-width':i?1:2};
      svg(g,'line',{x1:x,x2:x,y1:39,y2:303,...style});
      svg(g,'line',{x1:48,x2:312,y1:y,y2:y,...style});
      text(x,326,i);
      text(27,y+5,i);
    }
    text(331,309,'x');
    text(27,22,'y');
    const triangles=['#d3ede9','#ffe0bc'].map((fill,i)=>svg(g,'polygon',{fill,stroke:i?rust:teal,'stroke-width':2}));
    const corners=triangles.map(()=>svg(g,'path',{fill:'none',stroke:ink,'stroke-width':1.6}));
    const main=svg(g,'line',{x1:48,y1:171,x2:312,stroke:ink,'stroke-width':3});
    const dots=Array.from({length:3},(_,i)=>svg(g,'circle',{r:6,stroke:ink,'stroke-width':2,fill:i===1?'#ffe0bc':teal}));
    const ratios=text(174,356,'');
    let rate=.5,split=2;
    function action(name,fn) {
      const b=button(ctx.actions,'step',name);
      b.addEventListener('click',fn);
      return b;
    }
    const rates=[.5,-.5,0];
    const options=rates.map((m,j)=>action(['Rising','Falling','Level'][j],()=>show(m,split)));
    const toggle=action('',()=>show(rate,6-split));
    function show(m,a,announce=true) {
      rate=m;
      split=a;
      const y=x=>3+m*x,xs=[0,a,6];
      const coords=xs.map(x=>point(x,y(x)));
      main.setAttribute('y2',coords[2][1]);
      dots.forEach((p,i)=>setAttributes(p,{cx:coords[i][0],cy:coords[i][1]}));
      triangles.forEach((p,i)=>{
        const [x,v]=point(xs[i+1],y(xs[i]));
        p.setAttribute('points',[coords[i],[x,v],coords[i+1]].join(' '));
        p.setAttribute('visibility',m?'visible':'hidden');
        corners[i].setAttribute('d',m?'M '+(x-10)+' '+v+' v '+(-Math.sign(m)*10)+' h 10':'');
      });
      const fraction=run=>String(run*m).replace('-','−')+'/'+run;
      title.textContent=m>0?'y = ½x + 3':m<0?'y = −½x + 3':'y = 3';
      ratios.textContent=fraction(a)+' = '+fraction(6-a)+' = '+(m>0?'½':m<0?'−½':'0');
      toggle.textContent='Split at x = '+(6-a);
      options.forEach((b,i)=>b.setAttribute('aria-pressed',String(m===rates[i])));
      ctx.current.textContent=title.textContent+'. Compare (0, 3), ('+a+', '+y(a)+') and (6, '+y(6)+'). '+
        (m?'The two triangles have the same signed rise per unit run.':'Both rises are zero. The triangles flatten into segments.');
      ctx.equation.textContent=ratios.textContent;
      ctx.setResetAvailable(a!==2||m!==.5);
      if(announce)ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(.5,2,false);
    return ()=>show(.5,2);
  }
  return {slope:{title:'Compare two runs',instruction:'Move the shared point to change both runs. Compare the rise per unit. Then change the slope while the intercept stays fixed.',setup:slope}};
}
