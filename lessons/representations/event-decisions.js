export function specifications({element,button,svg,setAttributes}){
  const ink='#223950',teal='#08656b',rust='#944714',sand='#ffe0bc',pale='#d7f0ec';
  const fmt=x=>String(+x.toFixed(2)).replace('-','−');
  function setup(ctx,kind){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 428','aria-hidden':'true'});
    function label(x,y,s=''){const n=svg(g,'text',{x,y});n.textContent=s;return n}
    function line(x1,y1,x2,y2,stroke=ink,w=2,dash='none'){
      return svg(g,'line',{x1,y1,x2,y2,stroke,'stroke-width':w,'stroke-dasharray':dash});
    }
    function choices(names,fn){
      const buttons=names.map((s,i)=>{
        const c=button(ctx.actions,'step',s);c.addEventListener('click',()=>fn(i));return c;
      });
      return i=>buttons.forEach((c,j)=>c.setAttribute('aria-pressed',String(i===j)));
    }
    function report(w,e,changed,announce){
      ctx.current.textContent=w;ctx.equation.textContent=e;ctx.setResetAvailable(changed);
      if(announce)ctx.status.textContent=w+' '+e;
    }
    if(kind==='fees'){
      label(176,25,'Net tokens on ten slips');
      const slips=Array.from({length:10},(_,j)=>{
        const x=44+66*(j%5),y=50+59*Math.floor(j/5);
        return [svg(g,'rect',{x:x-28,y,width:56,height:44,stroke:ink,'stroke-width':1.5,rx:3}),label(x,y+28)];
      });
      label(176,200,'Expected net · tokens');
      const x=v=>145+57*v;
      line(x(-2),257,x(3),257);
      for(let j=-2;j<=3;j++){line(x(j),251,x(j),264);label(x(j),287,fmt(j))}
      line(x(1),222,x(1),264,ink,3,'5 3');
      const mark=svg(g,'circle',{cy:257,r:7,stroke:ink,'stroke-width':2,fill:sand});
      const net=label(176,329),loss=label(176,366),decision=label(176,404);
      let fee=2,prizes=0;
      const amounts=[2,2.4,3,4];
      const fees=choices(amounts.map(n=>'Fee '+n),i=>show(i,prizes));
      const tops=choices(['One top prize','Two top prizes','Three top prizes'],j=>show(fee,j));
      function show(i,j,announce=true){
        fees(i);tops(j);fee=i;prizes=j;
        const cost=amounts[i],top=j+1;
        const values=slips.map((pair,n)=>(n<7-top?0:n<10-top?4:12)-cost);
        slips.forEach(([box,t],n)=>{
          box.setAttribute('fill',values[n]<0?sand:pale);
          t.textContent=fmt(values[n]);
        });
        const mean=(12+12*top)/10-cost;
        mark.setAttribute('cx',x(mean));
        net.textContent='Draw mean = '+fmt(mean);
        loss.textContent='Chance of loss = '+values.filter(v=>v<0).length+'/10';
        decision.textContent=mean>1?'Higher mean · draw':mean===1?'Equal means':'Higher mean · sure 1';
        report('Fee '+cost+'. Slips paying 12, 4 and 0 tokens number '+top+', 3 and '+(7-top)+'. '+loss.textContent+'.',net.textContent+'. '+decision.textContent+'.',i!==2||j!==0,announce);
      }
      show(2,0,false);return ()=>show(2,0);
    }
    if(kind==='fair'){
      label(176,26,'Face → group or repeat');
      const faces=Array.from({length:6},(_,j)=>{
        const x=36+56*j;
        label(x,63,j+1);
        return [svg(g,'rect',{x:x-22,y:77,width:44,height:41,stroke:ink,rx:3}),label(x,104)];
      });
      label(176,158,'Eventual chance');
      const bars=Array.from('ABCD',(s,j)=>{
        const y=195+j*44;label(29,y+6,s);
        return [svg(g,'rect',{x:58,y:y-12,height:24,stroke:ink,fill:pale}),label(304,y+6)];
      });
      const key=label(176,384);
      const assignments=['AABBCD','ABCDAA','ABCDRR'];
      const modes=choices(['Two extra shares','Extras to A','Repeat extras'],i=>show(i));
      function show(i,announce=true){
        modes(i);
        const list=assignments[i],decisive=list.replaceAll('R','').length;
        faces.forEach(([box,t],j)=>{
          t.textContent=list[j];box.setAttribute('fill',list[j]==='R'?sand:pale);
        });
        const probabilities=bars.map(([bar,t],j)=>{
          const group='ABCD'[j],n=[...list].filter(x=>x===group).length;
          bar.setAttribute('width',400*n/decisive);
          t.textContent=n+'/'+decisive;
          return group+' '+t.textContent;
        });
        key.textContent=i===2?'Equal chances':'Unequal chances';
        report('Faces 1 to 6 give '+list.split('').join(', ')+'. '+key.textContent+'.',probabilities.join(', ')+'.',i!==0,announce);
      }
      show(0,false);return ()=>show(0);
    }
    label(176,24,'Expected number served');
    const x=p=>59+252*p,y=n=>273-1.75*n;
    for(const n of [0,30,60,84,120]){
      line(59,y(n),311,y(n),n?'#bdcdd6':ink,1.5);
      label(30,y(n)+5,n);
    }
    for(const p of [0,.5,1]){
      line(x(p),63,x(p),273,p?'#bdcdd6':ink,1.5);
      label(x(p),298,p*100+'%');
    }
    label(176,326,'Wet chance');
    const court=line(59,y(120),311,y(30),teal,3);
    line(59,y(84),311,y(84),rust,3,'7 4');
    const cursor=line(59,63,59,273,ink,2,'3 4');
    const hall=svg(g,'rect',{y:y(84)-7,width:14,height:14,fill:'white',stroke:rust,'stroke-width':2});
    const selected=svg(g,'circle',{r:5,stroke:teal,'stroke-width':2,fill:pale});
    const totals=label(176,368),choice=label(176,405);
    let limit=0,prob=2;
    const levels=[0,.1,.2,.4,.6,1];
    const plans=choices(['Full demand','Cap at 90'],i=>show(i,prob));
    const chances=choices(levels.map(p=>p*100+'%'),j=>show(limit,j));
    function show(i,j,announce=true){
      limit=i;prob=j;plans(i);chances(j);
      const p=levels[j],dry=i?90:120,v=dry-(dry-30)*p;
      court.setAttribute('y1',y(dry));
      setAttributes(cursor,{x1:x(p),x2:x(p)});
      hall.setAttribute('x',x(p)-7);
      setAttributes(selected,{cx:x(p),cy:y(v)});
      totals.textContent='Courtyard '+fmt(v)+' · hall 84';
      choice.textContent=v===84?'Tie by mean':v>84?'Higher mean · courtyard':'Higher mean · hall';
      report('Courtyard dry '+dry+', wet 30. Wet chance '+p*100+'%. '+choice.textContent+'.',totals.textContent+' expected.',i!==0||j!==2,announce);
    }
    show(0,2,false);return ()=>show(0,2);
  }
  return {
    fees:{title:'Compare with a sure token',instruction:'Change the entry fee or replace blank slips with 12-token prizes. The dot shows the draw mean. The dashed mark is the sure gain of 1.',setup:ctx=>setup(ctx,'fees')},
    fair:{title:'Where do the extra faces go?',instruction:'Compare three rules for a fair die. R means roll again. The bars show each group’s chance after allowing for any repeats.',setup:ctx=>setup(ctx,'fair')},
    venue:{title:'Move the forecast',instruction:'Choose demand and wet chance. Compare the solid courtyard line and round point with the dashed hall line and square point. Which venue has the higher mean?',setup:ctx=>setup(ctx,'venue')}
  };
}
