export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950',teal='#08656b';
  function grid(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 344 340','aria-hidden':'true'});
    function text(x,y,words) {
      const t=svg(g,'text',{x,y});
      t.textContent=words;
      return t;
    }
    const title=text(172,23,'');
    text(193,57,'Second draw');
    const side=text(0,0,'First draw');
    side.setAttribute('transform','translate(21 206) rotate(-90)');
    for(const [i,a] of [...'ABC'].entries()){
      text(109+84*i,89,a);
      text(49,143+66*i,a);
    }
    const cells=Array.from({length:9},(_,i)=>{
      const row=Math.floor(i/3),col=i%3,x=109+84*col,y=137+66*row;
      const on=row===1||col===1;
      const box=svg(g,'rect',{x:x-39,y:y-29,width:78,height:58,stroke:ink});
      const pair='ABC'[row]+'ABC'[col];
      const label=text(x,y-4,pair);
      const value=text(x,y+17,'');
      return {box,label,value,on,pair};
    });
    const footer=text(172,326,'');
    function mark(cell,on,note) {
      setAttributes(cell.box,{fill:on?'#d3ede9':'white','stroke-width':on?3:1,stroke:on?teal:ink});
      cell.value.textContent=note;
      cell.label.setAttribute('y',+cell.box.getAttribute('y')+(note?25:35));
    }
    function action(name,handler) {
      const b=button(ctx.actions,'step',name);
      b.addEventListener('click',handler);
      return b;
    }
    function report(words,math,changed,announce) {
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(changed);
      if (announce) ctx.status.textContent=words+' '+math;
    }
    return {title,cells,footer,mark,action,report};
  }
  function event(ctx) {
    const {title,cells,footer,mark,action,report}=grid(ctx);
    const cases=['At least one B','Exactly one B','Two Bs','No B'];
    const buttons=cases.map((s,i)=>action(s,()=>show(i)));
    function show(i,announce=true) {
      title.textContent=cases[i];
      const pairs=[];
      cells.forEach(c=>{
        const count=Number(c.pair[0]==='B')+Number(c.pair[1]==='B');
        const on=[count>0,count===1,count===2,count===0][i];
        if(on)pairs.push(c.pair);
        mark(c,on,on?'yes':'');
      });
      const n=pairs.length;
      footer.textContent=n+' of 9 equal chances';
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      report(cases[i]+'. Count each of these once. '+pairs.join(', ')+'.',
        'Probability = '+n+'/9',i!==0,announce);
    }
    show(0,false);
    return ()=>show(0);
  }
  function run(ctx) {
    const {title,cells,footer,mark,action,report}=grid(ctx);
    const lengths=[10,50,200,1000];
    // Simulate the printed digit rule. A skipped nine never advances a pair.
    const trials=[78412,787].map(seed=>{
      function letter() {
        let digit;
        do {
          seed=seed*48271%2147483647;
          digit=Math.floor(seed*10/2147483647);
        } while (digit===9);
        return Math.floor(digit/3);
      }
      return Array.from({length:1000},()=>3*letter()+letter());
    });
    let size=10,stream=0;
    const buttons=lengths.map(n=>action(n+' pairs',()=>show(n,stream)));
    const switchRun=action('',()=>show(size,1-stream));
    function show(n,k,announce=true) {
      size=n;
      stream=k;
      title.textContent='Run '+(k+1)+' · '+n+' pairs';
      const counts=Array(9).fill(0);
      for(const index of trials[k].slice(0,n))counts[index]++;
      let hits=0;
      cells.forEach((c,i)=>{
        if(c.on)hits+=counts[i];
        mark(c,c.on,String(counts[i]));
      });
      footer.textContent='Thick borders · at least one B';
      switchRun.textContent='See run '+(2-k);
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(n===lengths[j])));
      const places=cells.flatMap((c,i)=>c.on?[counts[i]]:[]);
      const misses=cells.flatMap((c,i)=>c.on?[]:[c.pair+' '+counts[i]]);
      report('Run '+(k+1)+' · '+n+' pairs. AB, BA, BB, BC and CB give '+places.join(' + ')+' = '+hits+' successes. Other pairs are '+misses.join(', ')+'.',
        hits+'/'+n+' = '+hits/n+' compared with 5/9 ≈ 0.556',n!==10||k!==0,announce);
    }
    show(10,0,false);
    return ()=>show(10,0);
  }
  return {
    event:{title:'Which pairs count?',instruction:'Change the condition. Read across a row for one first letter. Check whether BB belongs.',setup:event},
    run:{title:'Collect pairs',instruction:'Read the count in each cell. Extend one simulation or switch runs. The five successful cells stay fixed.',setup:run}
  };
}
