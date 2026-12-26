// Keep the incoming and outgoing remainders in separate columns.
export function specifications({element,button,svg}) {
  function setup(ctx) {
    const art=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 340 246','aria-hidden':'true'});
    function label(x,y,text) {
      const t=svg(art,'text',{x,y});
      t.textContent=text;
      return t;
    }
    const title=label(170,24,'');
    label(68,60,'Divide');
    label(169,60,'Digit');
    label(266,60,'Left over');
    const rows=Array.from({length:3},(_,i)=>{
      const y=91+42*i;
      return {
        frame:svg(art,'rect',{x:12,y:y-23,width:316,height:36,rx:4,fill:'white',stroke:'#748a97'}),
        cells:[label(68,y,''),label(169,y,''),label(266,y,'')]
      };
    });
    const conclusion=label(170,226,'');
    let mode=0, step=0;
    function action(text,fn) {
      const b=button(ctx.actions,'step',text);
      b.addEventListener('click',fn);
      return b;
    }
    const cases=['3 ÷ 8','5 ÷ 6'].map((name,i)=>action(name,()=>{if (i!==mode)show(i,0);}));
    const back=action('Undo a digit',()=>show(mode,step-1));
    const next=action('Write next digit',()=>show(mode,step+1));
    function show(i,n,announce=true) {
      mode=i;
      step=n;
      const [a,b]=i?[5,6]:[3,8];
      let r=a, digits='', last;
      rows.forEach(({frame,cells},j)=>{
        const before=r, value=10*r, digit=Math.floor(value/b);
        r=value-b*digit;
        const visible=j<n;
        if (visible) {
          digits+=digit;
          last={before,value,digit,r};
        }
        const same=visible&&i&&j>=1;
        frame.setAttribute('fill',same?'#ffe0bc':j===n-1?'#d3ede9':'white');
        [value+' ÷ '+b,digit,value+' − '+(b*digit)+' = '+r].forEach((text,k)=>{
          cells[k].textContent=visible?text:'';
        });
      });
      title.textContent=a+' ÷ '+b+'   →   0.'+digits+'□'.repeat(3-n)+(i&&n===3?'…':'');
      conclusion.textContent=n===3?(i?'2 returns → repeat 3':'0 left → stop'):
        n?'Carry '+last.r+' to the next place':'Begin with '+a+' ones';
      const places=['ones','tenths','hundredths','thousandths'];
      ctx.current.textContent=!n?'The dividend is smaller than the divisor. Write zero ones.':
        'Regroup '+last.before+' '+places[n-1]+' as '+last.value+' '+places[n]+'. Write '+last.digit+'. '+
        (n<3?'The remainder is '+last.r+'.':i?'The same 2 remains after dividing 20 by 6 again. Every later digit is 3.':
          'The remainder is zero. Every later digit is zero.');
      ctx.equation.textContent=n===3?(i?'5/6 = 0.8333…':'3/8 = 0.375'):
        n?last.value+' = '+b+' × '+last.digit+' + '+last.r:a+' < '+b;
      cases.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
      back.disabled=n===0;
      next.disabled=n===3;
      ctx.setResetAvailable(n!==0||i!==0);
      if (announce) ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(0,0,false);
    return ()=>show(0,0);
  }
  return {steps:{title:'Trace the remainders',instruction:'Choose a division. Write one decimal digit at a time and compare what remains in each row.',setup}};
}
