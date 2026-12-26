export function specifications({element,button,svg,setAttributes}) {
  function terms(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 376','aria-hidden':'true'});
    const ink='#223950',x=m=>56+43*(m-1);
    const label=(x,y,s)=>{const l=svg(g,'text',{x,y});l.textContent=s;return l};
    label(176,23,'Month end');
    label(305,56,'Effect');
    const columns=Array.from({length:6},(_,i)=>[
      label(x(i+1),56,i+1),svg(g,'line',{x1:x(i+1),x2:x(i+1),y1:68,y2:330,stroke:'#bbcbd4'})
    ]);
    const rows=columns.map((_,i)=>{
      const y=98+i*44;
      const line=svg(g,'line',{x1:x(i+1),y1:y,y2:y,stroke:'#08656b','stroke-width':4});
      const start=svg(g,'circle',{cx:x(i+1),cy:y,r:6,fill:'#ffe0bc',stroke:ink});
      const effect=label(305,y+5,'');
      const steps=columns.map((_,j)=>label(x(j+1)+21.5,y-8,'×r'));
      return {line,start,effect,steps};
    });
    const caption=label(176,358,'');
    const controls=[2,3,4,5,6].map(n=>{
      const b=button(ctx.actions,'step',n+' payments');
      b.addEventListener('click',()=>show(n));
      return b;
    });
    function show(n,announce=true) {
      const visible=(el,on)=>el.setAttribute('visibility',on?'visible':'hidden');
      columns.forEach((col,i)=>col.forEach(el=>visible(el,i<n)));
      rows.forEach(({line,start,effect,steps},i)=>{
        [line,start,effect].forEach(el=>visible(el,i<n));
        setAttributes(line,{x2:x(n)});
        effect.textContent=['P','Pr','Pr²','Pr³','Pr⁴','Pr⁵'][n-1-i]||'';
        steps.forEach((el,j)=>visible(el,i<=j&&j<n-1));
      });
      const payment=1000*1.01**n*0.01/(1.01**n-1);
      const math='P ≈ '+payment.toFixed(4)+' credits';
      const words=n+' months at 1%. The first payment affects '+(n-1)+' later increase'+(n===2?'':'s')+', the last affects none.';
      controls.forEach((c,i)=>c.setAttribute('aria-pressed',String(i===n-2)));
      caption.textContent=math;
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(n!==4);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(4,false);
    return ()=>show(4);
  }
  return {terms:{title:'Move the payoff date',instruction:'Keep the starting balance of 1,000 credits. Read from each payment dot to the final month. Count one factor r = 1.01 for each remaining interval.',setup:terms}};
}
