// Two repeatable streams of simulated draws. Every display uses a prefix
// of the selected run, including the first eight draws in the reader.
export function specifications({element,button,svg,setAttributes}) {
  function frequency(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 350 348','aria-hidden':'true'});
    const ink='#223950',teal='#08656b',rust='#944714';
    function text(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    const runs=[78319,78412].map(seed=>{
      let count=0;
      const first=[];
      const counts=Array.from({length:400},(_,i)=>{
        seed=seed*48271%2147483647;
        const letter='ABCD'[Math.floor(4*seed/2147483647)];
        if(i<8)first.push(letter);
        if(letter==='B')count++;
        return count;
      });
      return {first,counts};
    });
    const title=text(175,23,'');
    text(175,53,'Share of B draws');
    const y=f=>262-180*f;
    for(let i=0;i<=4;i++){
      const row=y(i/4);
      svg(g,'line',{x1:49,x2:334,y1:row,y2:row,stroke:i===1?rust:ink,'stroke-width':i===1?2:1,'stroke-dasharray':i===1?'5 3':'none'});
      text(24,row+5,['0','¼','½','¾','1'][i]);
    }
    const x=(i,n)=>49+285*i/n;
    const ticks=Array.from({length:5},(_,i)=>text(x(i,4),288,''));
    text(175,322,'Draws · dashed line at ¼');
    const points=runs[0].counts.map(()=>svg(g,'circle',{fill:teal}));
    const end=svg(g,'circle',{r:7,stroke:ink,fill:'#ffe0bc','stroke-width':2});
    const counts=[8,40,100,400];
    let run=0,size=8;
    const choices=counts.map(n=>{
      const b=button(ctx.actions,'step',n+' draws');
      b.addEventListener('click',()=>show(n,run));
      return b;
    });
    const change=button(ctx.actions,'step','');
    change.addEventListener('click',()=>show(size,1-run));
    function show(n,k,announce=true) {
      size=n;
      run=k;
      const sample=runs[k].counts,hits=sample[n-1];
      title.textContent='Run '+(k+1)+' · '+n+' draws';
      ticks.forEach((tick,i)=>tick.textContent=i*n/4);
      points.forEach((p,i)=>setAttributes(p,{
        cx:x(Math.min(n,i+1),n),r:n===8?5:n===40?3:1.6,
        cy:y(sample[i]/(i+1)),visibility:i<n?'visible':'hidden'}));
      setAttributes(end,{cx:x(n,n),cy:y(hits/n)});
      change.textContent='See run '+(2-k);
      choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===counts[i])));
      ctx.current.textContent='Run '+(k+1)+'. '+(n===8?'First draws in order are '+runs[k].first.join(', ')+'. ':'')+'The large dot shows the latest share. In '+n+' draws we predicted about '+n/4+' Bs and got '+hits+'.';
      ctx.equation.textContent=hits+' ÷ '+n+' = '+hits/n+' compared with 0.25';
      if (announce) ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
      ctx.setResetAvailable(n!==8||k!==0);
    }
    show(8,0,false);
    return ()=>show(8,0);
  }
  return {frequency:{title:'Track the share of Bs',instruction:'Each dot uses all draws up to that point. Extend the run or compare another run at the same count. The horizontal scale fits the run. The share scale stays fixed.',setup:frequency}};
}
