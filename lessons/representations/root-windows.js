export function specifications({element,button,svg,setAttributes}) {
  function bounds(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 356 342','aria-hidden':'true'});
    const ink='#223950',rust='#944714';
    function label(x,y,s='') {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    function action(name,handler) {
      const b=button(ctx.actions,'step',name);
      b.addEventListener('click',handler);
      return b;
    }
    function axis(y) {
      const title=label(178,y-52);
      svg(g,'line',{x1:38,x2:318,y1:y,y2:y,stroke:ink,'stroke-width':2});
      const segment=svg(g,'line',{y1:y,y2:y,stroke:rust,'stroke-width':8});
      for(let i=0;i<=10;i++){
        const x=38+28*i;
        svg(g,'line',{x1:x,x2:x,y1:y-9,y2:y+9,stroke:ink,'stroke-width':1.6});
      }
      const guide=svg(g,'line',{y1:y-17,y2:y+11,stroke:ink,'stroke-width':1.5});
      const dot=svg(g,'circle',{cy:y-20,r:5,fill:'#d3ede9',stroke:ink,'stroke-width':2});
      const a=label(38,y+34),b=label(318,y+34);
      return (root,unit)=>{
        const i=Math.floor(root*unit);
        const x=38+280*(root*unit-i);
        const left=38+28*(Math.floor(root*unit*10)-10*i);
        title.textContent='Step size '+1/(10*unit);
        a.textContent=i/unit;
        b.textContent=(i+1)/unit;
        dot.setAttribute('cx',x);
        setAttributes(guide,{x1:x,x2:x});
        setAttributes(segment,{x1:left,x2:left+28});
      };
    }
    const upper=axis(80),lower=axis(232);
    const bounds=label(178,319);
    let target=2,level=1;
    const out=action('Zoom out',()=>show(target,level-1));
    const zoom=action('Zoom in',()=>show(target,level+1));
    const change=action('',()=>show(5-target,level));
    function show(n,k,announce=true) {
      target=n;
      level=k;
      const unit=10**k,root=Math.sqrt(n),scale=unit*10;
      upper(root,unit/10);
      lower(root,unit);
      const a=Math.floor(root*scale),b=a+1;
      bounds.textContent=a/scale+' < √'+n+' < '+b/scale;
      zoom.disabled=k===2;
      out.disabled=k===1;
      change.textContent='Locate √'+(5-n);
      ctx.current.textContent='The dots mark √'+n+'. The top interval marked in bold fills the lower line. Each lower step is '+1/scale+'. '+bounds.textContent+'.';
      ctx.equation.textContent=a/scale+'² = '+a*a/(scale*scale)+' and '+b/scale+'² = '+b*b/(scale*scale)+'.';
      ctx.setResetAvailable(n!==2||k!==1);
      if(announce)ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(2,1,false);
    return ()=>show(2,1);
  }
  return {bounds:{title:'Locate a square root',instruction:'Read the step sizes. Magnify the marked interval and check both new endpoints by squaring. Compare the other root at the same precision.',setup:bounds}};
}
