export function specifications({element,button,svg,setAttributes}) {
  function choices(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 395','aria-hidden':'true'});
    const ink='#223950';
    const label=(x,y,s)=>{const l=svg(g,'text',{x,y});l.textContent=s;return l};
    svg(g,'circle',{cx:176,cy:176,r:126,stroke:ink,'stroke-width':2,fill:'none'});
    svg(g,'path',{d:'M38 176 H314 M176 38 V314',stroke:ink,'stroke-width':1.5});
    label(176,23,'y');label(331,181,'x');
    const guide=svg(g,'line',{stroke:'#944714','stroke-width':2,'stroke-dasharray':'6 3'});
    const radius=svg(g,'line',{x1:176,y1:176,stroke:'#08656b','stroke-width':3});
    const dots=[0,1].map(()=>svg(g,'circle',{stroke:ink,'stroke-width':2,r:6}));
    const caption=label(176,354,'');
    const names=['I','II','III','IV'];
    const controls=names.map((s,i)=>{
      const b=button(ctx.actions,'step','Quadrant '+s);
      b.addEventListener('click',()=>show(i));return b;
    });
    function show(i,announce=true){
      const a=i===0||i===3?1:-1,b=i<2?1:-1,cy=176-b*126*.6;
      const x=sign=>176+sign*126*.8;
      setAttributes(guide,{x1:x(-1),x2:x(1),y1:cy,y2:cy});
      setAttributes(radius,{x2:x(a),y2:cy});
      dots.forEach((p,j)=>{
        const sign=j?1:-1;
        setAttributes(p,{cx:x(sign),cy,fill:a===sign?'#ffe0bc':'white',r:a===sign?7:5});
      });
      const signed=(v,s)=>(v<0?'−':'')+s;
      const math='cos t = '+signed(a,'4/5')+', sin t = '+signed(b,'3/5')+', tan t = '+signed(a*b,'3/4');
      const words='Quadrant '+names[i]+'. '+(a>0?'Right':'Left')+' and '+(b>0?'above':'below')+' the origin.';
      caption.textContent='P = ('+signed(a,'4/5')+', '+signed(b,'3/5')+')';
      controls.forEach((c,j)=>c.setAttribute('aria-pressed',String(i===j)));
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==1);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(1,false);return ()=>show(1);
  }
  return {choices:{title:'Choose a quadrant',instruction:'Keep the coordinate magnitudes 4/5 and 3/5. The radius ends at the selected point. The other dot shares its height.',setup:choices}};
}
