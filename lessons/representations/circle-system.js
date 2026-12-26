export function specifications({element,button,svg,setAttributes}) {
  function lines(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 393','aria-hidden':'true'});
    const ink='#223950',x=u=>182+22*u,y=v=>178-22*v;
    const label=(x,y,s)=>svg(g,'text',{x,y}).textContent=String(s).replace('-','−');
    label(182,20,'y');
    label(333,183,'x');
    for(let i=-6;i<=6;i++){
      const stroke=i?'#c5d4dc':ink;
      svg(g,'line',{x1:x(i),x2:x(i),y1:46,y2:310,stroke,'stroke-width':i?1:2});
      svg(g,'line',{x1:50,x2:314,y1:y(i),y2:y(i),stroke,'stroke-width':i?1:2});
      if(i%2===0){label(x(i),337,i);label(25,y(i)+5,i)}
    }
    svg(g,'circle',{cx:x(0),cy:y(0),r:110,fill:'none',stroke:'#08656b','stroke-width':3});
    const line=svg(g,'line',{stroke:'#944714','stroke-width':3});
    const dots=[0,1].map(()=>svg(g,'circle',{r:6,stroke:ink,'stroke-width':2,fill:'#ffe0bc'}));
    const caption=svg(g,'text',{x:176,y:376});
    const names=['y = x + 1','y = 0','y = 3','y = 5','y = 6'];
    const controls=names.map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      const h=[null,0,3,5,6][i];
      setAttributes(line,{x1:x(-6),y1:y(i?h:-5),x2:x(i?6:5),y2:y(i?h:6)});
      const a=h!==null&&h<=5?Math.sqrt(25-h*h):0;
      const pts=i===0?[[-4,-3],[3,4]]:h>5?[]:h===5?[[0,5]]:[[-a,h],[a,h]];
      dots.forEach((m,j)=>{
        const [u,v]=pts[j]||[0,0];
        setAttributes(m,{cx:x(u),cy:y(v),visibility:pts[j]?'visible':'hidden'});
      });
      const math=pts.length?pts.map(([u,v])=>'('+u+', '+v+')').join(' and ').replace(/-/g,'−'):'No real pair';
      caption.textContent=math;
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      const words=names[i]+'. '+['The line misses the circle.','The line is tangent.','The line cuts the circle twice.'][pts.length];
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {lines:{title:'Change the line',instruction:'Keep the radius at 5. Check which points satisfy both equations as the line changes.',setup:lines}};
}
