export function specifications({element,button,svg,setAttributes}) {
  function plot(ctx,cart) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 365','aria-hidden':'true'});
    const ink='#223950';
    const label=(x,y,s)=>{
      const e=svg(g,'text',{x,y});
      e.textContent=s;
      return e;
    };
    const vertical=label(176,23,''),horizontal=label(176,349,'');
    const k=cart?6:4;
    const ticks=Array.from({length:k+1},(_,i)=>{
      const x=57+264*i/k,y=300-252*i/k,stroke=i?'#bbcbd4':ink;
      svg(g,'line',{x1:x,x2:x,y1:48,y2:300,stroke,'stroke-width':1.5});
      svg(g,'line',{x1:57,x2:321,y1:y,y2:y,stroke,'stroke-width':1.5});
      return [label(x,324,''),label(28,y+5,'')];
    });
    function dot(r,fill) {
      return svg(g,'circle',{r,stroke:ink,'stroke-width':1.5,fill});
    }
    const rings=cart?Array.from({length:7},()=>dot(13,'#ffe0bc')):[];
    const marks=Array.from({length:cart?7:8},()=>dot(5,'#08656b'));
    function place(mark,x,y) {
      setAttributes(mark,{cx:57+264*x,cy:300-252*y});
    }
    const options=cart?['10 slots','9 slots','8 slots','7 slots']:['Share $96','Double contacts'];
    const controls=options.map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      let words,math;
      if(cart){
        vertical.textContent='Small crates';
        horizontal.textContent='Large crates';
        ticks.forEach(([a,b],j)=>a.textContent=b.textContent=j);
        const capacity=10-i;
        marks.forEach((m,j)=>{
          for(const dot of [m,rings[j]])place(dot,j/6,(6-j)/6);
          rings[j].setAttribute('visibility',j>=2&&j+6<=capacity?'visible':'hidden');
        });
        words=capacity>=8?'Rings mark plans that fit, with at least two large crates.':'No ring remains. The minimum load needs eight slots.';
        math='6 + x ≤ '+capacity+'. '+['Three plans','Two plans','One plan','No plans'][i]+'.';
      }else{
        vertical.textContent=i?'New contacts':'Share ($)';
        horizontal.textContent=i?'Completed rounds':'Vendors';
        ticks.forEach(([a,b],j)=>{
          a.textContent=(i?1:2)*j;
          b.textContent=(i?16:24)*j;
        });
        marks.forEach((m,j)=>{
          const v=j+1;
          m.setAttribute('visibility',i&&j>4?'hidden':'visible');
          if(i&&j>4)return;
          if(i)place(m,j/4,2**j/16);
          else place(m,v/8,1/v);
        });
        words=i?'Rounds 0 to 4. Each round doubles the new contacts.':'One to eight vendors. Doubling their number halves the share.';
        math=i?'4 × 2³ = 32 new contacts':'$96 ÷ 8 = $12 per vendor';
      }
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {
    rules:{title:'Compare the patterns',instruction:'Switch models. Check the new units and scales on both axes before reading the dots.',setup:ctx=>plot(ctx,false)},
    cart:{title:'Test the cart capacity',instruction:'Choose the available slots. Look for rings among the seven possible six-crate orders.',setup:ctx=>plot(ctx,true)}
  };
}
