export function specifications({element,button,svg}) {
  function reduce(ctx) {
    // A short reduction has only two rows. Keep the three right sides
    // above the work so changing case cannot move the choices.
    const settings=element(ctx.scene,'div','representation-actions');
    settings.setAttribute('role','group');
    settings.setAttribute('aria-label','Right side');
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 346 315','aria-hidden':'true'});
    const ink='#223950';
    const rows=Array.from({length:4},(_,i)=>{
      const y=34+72*i;
      const box=svg(g,'rect',{x:18,y:y-24,width:310,height:38,rx:6,stroke:ink});
      const terms=[100,173,246].map(x=>svg(g,'text',{x,y}));
      const operation=svg(g,'text',{x:173,y:y+42});
      return {box,terms,operation};
    });
    const cases=[
      [['4x − 2','2x + 5','Subtract 2x on both sides'],['2x − 2','5','Add 2 on both sides'],['2x','7','Divide both sides by 2'],['x','7/2','One solution']],
      [['4x − 2','4x − 2','Subtract 4x on both sides'],['−2','−2','True for every real x']],
      [['4x − 2','4x + 5','Subtract 4x on both sides'],['−2','5','False for every real x']]
    ];
    let choice=0,step=0;
    function action(s,handle,parent=ctx.actions) {
      const b=button(parent,'step',s);
      b.addEventListener('click',handle);
      return b;
    }
    const choices=cases.map((c,i)=>action(c[0][1],()=>{if(choice!==i)show(i,0);},settings));
    const back=action('Previous line',()=>show(choice,step-1));
    const next=action('',()=>show(choice,step+1));
    function show(i,k,announce=true) {
      choice=i;
      step=k;
      const data=cases[i],last=data.length-1;
      g.setAttribute('viewBox','0 0 346 '+(last===1?168:315));
      rows.forEach(({box,terms,operation},j)=>{
        const [left,right,change]=data[j]||[];
        box.setAttribute('visibility',j<=k?'visible':'hidden');
        box.setAttribute('fill',j===k?'#ffe0bc':'white');
        terms.forEach((t,n)=>t.textContent=j<=k?[left,'=',right][n]:'');
        operation.textContent=j<=k?change:'';
      });
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      back.disabled=k===0;
      next.disabled=k===last;
      next.textContent=k===last?'Complete':['Subtract terms','Add 2','Divide by 2'][k];
      ctx.equation.textContent=data[k][0]+' = '+data[k][1];
      ctx.current.textContent=k<last?'Next move. '+data[k][2]+'.':[
        'Only 7/2 satisfies the starting equation.','The two sides match for every real input.','No input can make −2 equal 5.'][i];
      ctx.setResetAvailable(k!==0||i!==0);
      if(announce)ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(0,0,false);
    return ()=>show(0,0);
  }
  return {reduce:{title:'Choose the right side',instruction:'Start after distributing. Choose a right side, then apply the indicated operation to both sides. Read the last equality before deciding how many values work.',setup:reduce}};
}
