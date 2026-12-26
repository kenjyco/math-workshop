export function specifications({element,button,svg,setAttributes}){
  const ink='#223950',rust='#944714',teal='#08656b';
  function setup(ctx,days){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 455','aria-hidden':'true'});
    function text(x,y,s=''){const n=svg(g,'text',{x,y});n.textContent=s;return n}
    const heading=text(176,25),note=text(176,56);
    text(176,97,'Probability');
    const x=j=>82+75*j;
    for(const [i,s] of ['0','1/2','1'].entries()){
      const y=311-86*i;
      svg(g,'line',{x1:48,y1:y,x2:344,y2:y,stroke:i?'#bdcdd6':ink,'stroke-width':1.5});
      text(24,y+6,s);
    }
    const bars=Array.from({length:4},(_,j)=>{
      text(x(j),339,j);
      const bar=svg(g,'rect',{x:x(j)-22,width:44,fill:'#d7f0ec',stroke:teal,'stroke-width':2});
      return [bar,text(x(j),0)];
    });
    text(192,370,days?'Minutes':'Gold count');
    svg(g,'line',{x1:x(0),x2:x(3),y1:397,y2:397,stroke:ink,'stroke-width':2});
    const mark=svg(g,'path',{fill:rust,stroke:ink});
    const caption=text(176,437);
    const log=[0,1,1,2,0,3,1,2,1,0,2,1];
    const extra=[[],[0,0,1,1],[2,2,3,3]];
    const names=days?['Original log','Add 0, 0, 1, 1','Add 2, 2, 3, 3']:['0','1/4','1/2','3/4','1'];
    const initial=days?0:2;
    const choices=names.map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i));return b;
    });
    function show(i,announce=true){
      const counts=[0,0,0,0];
      if(days){
        const records=log.concat(extra[i]);
        for(const value of records)counts[value]++;
        heading.textContent=records.length+' days in the log';
        note.textContent='Counts · '+counts.join(', ');
      }else{
        for(let j=0;j<4;j++)counts[j]=[1,3,3,1][j]*i**j*(4-i)**(3-j);
        heading.textContent='P(gold) = '+names[i];
        note.textContent='Three spins · 64 sector lists';
      }
      const n=counts.reduce((s,c)=>s+c,0),sum=counts.reduce((s,c,j)=>s+j*c,0),mean=sum/n;
      const masses=counts.map(c=>c+'/'+n);
      bars.forEach(([bar,t],j)=>{
        const height=172*counts[j]/n;
        setAttributes(bar,{y:311-height,height});
        setAttributes(t,{y:300-height,'paint-order':'stroke',stroke:'white','stroke-width':4});t.textContent=masses[j];
      });
      const u=x(mean);
      mark.setAttribute('d','M'+u+' 385 l8 12 l-8 12 l-8 -12 Z');
      const value=days&&!i?'7/6':String(mean);
      caption.textContent='Mean = '+value+(days?' min':' golds');
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      ctx.current.textContent=heading.textContent+'. Probabilities for 0, 1, 2, 3 are '+masses.join(', ')+'.';
      ctx.equation.textContent=caption.textContent+'. '+(days?'24-day estimate = '+24*mean+' min.':'Weighted total = '+sum+' over 64 lists.');
      ctx.setResetAvailable(i!==initial);
      if(announce)ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(initial,false);return ()=>show(initial);
  }
  return {
    spins:{title:'Change the chance of gold',instruction:'Choose a probability per spin. Imagine four equal sectors and independent spins. Compare the bars with the diamond marking the mean on the same 0 to 3 scale.',setup:ctx=>setup(ctx,false)},
    days:{title:'How much can four days change?',instruction:'Choose the log alone or append one set of four delays to it. The diamond below the bars marks the mean on the same minute scale.',setup:ctx=>setup(ctx,true)}
  };
}
