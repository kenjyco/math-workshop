export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950',teal='#08656b',rust='#944714';
  function view(ctx,height,names,paint) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 '+height,'aria-hidden':'true'});
    const label=(x,y,s)=>{
      const e=svg(g,'text',{x,y});
      e.textContent=s;
      return e;
    };
    const controls=names.map((name,i)=>{
      const b=button(ctx.actions,'step',name);
      b.addEventListener('click',()=>show(i));
      return b;
    });
    const update=paint(g,label);
    function show(i,announce=true) {
      const [words,math]=update(i);
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,false);
    return ()=>show(0);
  }
  function rates(ctx) {
    return view(ctx,256,['Clock time','Staff time'],(g,label)=>{
      const title=label(176,24,'');
      const bars=['Oak','Elm'].map((name,i)=>{
        const y=51+i*110;
        label(28,y+21,name);
        const cells=Array.from({length:6},(_,j)=>svg(g,'rect',{x:57+j*41,y,width:41,height:32,stroke:ink,fill:i?'#ffe0bc':'#d3ede9'}));
        return {cells,rate:label(0,y+22,''),work:label(176,y+63,'')};
      });
      return staff=>{
        title.textContent=staff?'Meals per worker-minute':'Meals per minute';
        bars.forEach(({cells,rate,work},i)=>{
          const time=(i?12:10)*(staff&&!i?3:1),count=i?48:60;
          const value=count/time;
          cells.forEach((cell,j)=>cell.setAttribute('visibility',j<value?'visible':'hidden'));
          setAttributes(rate,{x:75+41*value});
          rate.textContent=value;
          work.textContent=count+' ÷ '+time+' = '+value;
        });
        return staff?['Elm serves more meals per worker-minute. Oak uses three workers.','Oak uses 3 × 10 = 30 worker-minutes.']:
          ['Oak serves more meals per minute.','Oak serves 6 per minute. Elm serves 4.'];
      };
    });
  }
  function clock(ctx) {
    return view(ctx,389,['From 11:40','From 11:00'],(g,label)=>{
      label(176,23,'Meals served');
      const ticks=[];
      for(let i=0;i<4;i++){
        const x=53+i*90,y=283-i*80,stroke=i?'#bacbd5':ink;
        svg(g,'line',{x1:x,x2:x,y1:43,y2:283,stroke,'stroke-width':1.5});
        svg(g,'line',{x1:53,x2:323,y1:y,y2:y,stroke,'stroke-width':1.5});
        label(25,y+5,30*i);
        ticks.push(label(x,310,''));
      }
      const axis=label(176,342,'');
      svg(g,'line',{x1:53,y1:283,x2:323,y2:43,stroke:rust,'stroke-width':3,'stroke-dasharray':'6 4'});
      [0,31,60,84].forEach((count,i)=>{
        const cx=53+i*90,cy=283-count*8/3;
        svg(g,'circle',{cx,cy,r:5,fill:teal,stroke:ink});
        label(cx+(i===0?18:-23),cy+[ -35,-14,-14,28 ][i],count);
      });
      const span=label(176,376,'');
      return early=>{
        const start=early?40:0;
        ticks.forEach((e,i)=>e.textContent=start+5*i);
        axis.textContent='Minutes after '+(early?'11:00':'11:40');
        span.textContent=(start+15)+' − '+start+' = 15 minutes';
        return ['The dots show counts. The dashed model still reaches 90 after 15 minutes.',
          early?'y = 6(x − 40), from x = 40 to 55.':'y = 6t, from t = 0 to 15.'];
      };
    });
  }
  return {
    rates:{title:'Change the denominator',instruction:'Compare meals per clock minute or per worker-minute. Each cell is one unit on the chosen scale.',setup:rates},
    clock:{title:'Change the time origin',instruction:'Watch the horizontal axis. Keep the same counts and time window as you change the reference time.',setup:clock}
  };
}
