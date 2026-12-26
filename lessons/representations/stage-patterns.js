export function specifications({element,button,svg,setAttributes}) {
  function stages(ctx,heat) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 369','aria-hidden':'true'});
    const ink='#223950',teal='#08656b',sand='#ffe0bc';
    function text(x,y,s) {
      const e=svg(g,'text',{x,y});
      e.textContent=s;
      return e;
    }
    const x=i=>heat?78+56*i:53+44*i,y=v=>277-2.4*v;
    text(176,23,heat?'Temperature (°C)':'Tiles');
    text(176,341,heat?'Ten-minute intervals':'Stage');
    for(let v=0;v<=100;v+=20){
      svg(g,'line',{x1:53,x2:317,y1:y(v),y2:y(v),stroke:v?'#bbcbd5':ink});
      text(28,y(v)+5,v);
    }
    const room=[],bars=[],add=[],twice=[];
    if(heat){
      for(let i=0;i<=4;i++){
        text(x(i),307,i);
        room.push(svg(g,'rect',{x:x(i)-16,y:y(20),width:32,height:48,fill:'#d3ede9',stroke:ink}));
        bars.push(svg(g,'rect',{x:x(i)-16,width:32,fill:sand,stroke:ink}));
      }
    }else{
      for(let i=1;i<=6;i++){
        text(x(i),307,i);
        twice.push(svg(g,'circle',{cx:x(i),cy:y(3*2**(i-1)),r:7,stroke:ink,fill:sand}));
        add.push(svg(g,'rect',{x:x(i)-4,y:y(3*i)-4,width:8,height:8,fill:teal}));
      }
    }
    const options=heat?['64° excess','32° excess','80° excess']:['Both','Add 3','Double'];
    const controls=options.map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      let words,math;
      if(heat){
        const start=[64,32,80][i];
        bars.forEach((bar,n)=>setAttributes(bar,{y:y(20+start/2**n),height:2.4*start/2**n}));
        words='Keep the bottom 20 °C. The excess above it halves every ten minutes.';
        math='Temperatures (°C) · '+bars.map((b,n)=>20+start/2**n).join(', ');
      }else{
        add.forEach(m=>m.setAttribute('visibility',i===2?'hidden':'visible'));
        twice.forEach(m=>m.setAttribute('visibility',i===1?'hidden':'visible'));
        words=['Squares and circles coincide at the first two stages.','Squares show adding three tiles per stage.','Circles show doubling at each stage.'][i];
        math=['A(6) = 18 and B(6) = 96','A(6) = 3 + 5 × 3 = 18','B(6) = 3 × 2⁵ = 96'][i];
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
    tiles:{title:'Compare the stages',instruction:'Separate the two patterns, then compare their heights on the same scale.',setup:ctx=>stages(ctx,false)},
    heat:{title:'Change the starting excess',instruction:'Choose the number of Celsius degrees above the room at the start. Compare the upper blocks.',setup:ctx=>stages(ctx,true)}
  };
}
