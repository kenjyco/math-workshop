export function specifications({element,button,svg,setAttributes}) {
  function counts(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 378','aria-hidden':'true'});
    const ink='#223950', colors=['#08656b','#ffe0bc','#823c18'];
    function label(x,y,s) {
      const el=svg(g,'text',{x,y});
      el.textContent=s;
      return el;
    }
    label(176,23,'Bulbs');
    const levels=Array.from({length:5},(_,i)=>{
      const y=266-54*i;
      svg(g,'line',{x1:50,x2:334,y1:y,y2:y,stroke:i?'#c5d4dc':ink});
      return label(26,y+5,'');
    });
    const stages=Array.from({length:7},(_,i)=>({
      name:label(0,291,i),
      bars:colors.map(fill=>svg(g,'rect',{stroke:ink,fill,'stroke-width':0.8}))
    }));
    label(176,320,'Stage');
    ['L','Q','E'].forEach((s,i)=>{
      svg(g,'rect',{x:48+i*102,y:340,width:16,height:19,fill:colors[i],stroke:ink});
      label(84+i*102,356,s);
    });
    const controls=[2,3,4,5,6].map(n=>{
      const b=button(ctx.actions,'step','Through '+n);
      b.addEventListener('click',()=>show(n));
      return b;
    });
    function show(n,announce=true) {
      const top=[20,40,64,128,256][n-2],step=282/(n+1),w=step/4;
      levels.forEach((l,i)=>l.textContent=i*top/4);
      let values;
      stages.forEach(({name,bars},i)=>{
        const x=51+step*(i+0.5),visibility=i<=n?'visible':'hidden';
        setAttributes(name,{x,visibility});
        const v=[4+6*i,4+4*i*i-2*i,4*2**i];
        if(i===n)values=v;
        bars.forEach((bar,j)=>{
          const height=216*v[j]/top;
          setAttributes(bar,{x:x+w*(j-1.5),width:w-1,y:266-height,height,visibility});
        });
      });
      controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+2===n)));
      const words='Stage '+n+'. '+(n===2?'All three agree.':n===3?'Quadratic leads.':'Exponential leads.')+' Scale to '+top+' bulbs.';
      const math='L = '+values[0]+', Q = '+values[1]+', E = '+values[2];
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(n!==3);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(3,false);
    return ()=>show(3);
  }
  return {counts:{title:'Extend the comparison',instruction:'Choose the last stage. In each group read linear, quadratic and exponential counts from left to right. Check the vertical scale each time.',setup:counts}};
}
