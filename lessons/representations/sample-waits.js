// Random samples replay the same ticket numbers as the printed investigation.
export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950',teal='#08656b',rust='#944714',pale='#d3ede9';
  function plot(ctx,h) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 348 '+h,'aria-hidden':'true'});
    function text(x,y,words='',fill=ink) {
      const t=svg(g,'text',{x,y,fill});
      t.textContent=words;
      return t;
    }
    const line=(x1,y1,x2,y2,dash=false)=>svg(g,'line',{x1,y1,x2,y2,stroke:ink,'stroke-width':2,'stroke-dasharray':dash?'4 3':'none'});
    const dot=(cx,cy,fill)=>svg(g,'circle',{cx,cy,r:8,fill,stroke:ink,'stroke-width':1.5});
    function action(name,fn) {
      const b=button(ctx.actions,'step',name);
      b.addEventListener('click',fn);
      return b;
    }
    function report(words,math,changed,announce) {
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      if (announce) ctx.status.textContent=words+' '+math;
      ctx.setResetAvailable(changed);
    }
    return {g,text,line,dot,action,report};
  }
  function draw(ctx) {
    const {g,text,line,dot,action,report}=plot(ctx,365);
    const waits=[5,7,4,6,4,4,8,12,9,10,11,10,8,10,6,9,6,7,9,7,8,6,7,7];
    const samples=[[5,14,6,12,16,23],[19,15,5,12,8,10],[1,23,7,15,21,18],
      [19,15,2,23,13,18],[21,11,1,6,24,10],[4,20,5,2,8,1],[6,2,4,9,17,23]];
    const title=text(174,22);
    const cells=waits.map((_,i)=>{
      const x=22+52*(i%6),y=38+36*Math.floor(i/6);
      const box=svg(g,'rect',{x,y,width:44,height:30,stroke:ink});
      text(x+22,y+21,i+1);
      return box;
    });
    text(174,208,'One dot per sample mean');
    const x=m=>30+(m-6)*96;
    line(30,289,318,289);
    for(let i=0;i<=18;i++){
      const u=30+16*i;
      line(u,289,u,i%6?294:299);
      if(i%6===0)text(u,320,6+i/6);
    }
    text(174,350,'Minutes · ticks in sixths');
    const census=line(x(7.5),222,x(7.5),289,true);
    const marks=samples.map(()=>dot(0,0,teal));
    let index=0, reveal=false;
    const prev=action('Previous sample',()=>show(index-1,reveal));
    const next=action('Next sample',()=>show(index+1,reveal));
    const all=action('',()=>show(index,!reveal));
    function show(i,check,announce=true) {
      index=i;
      reveal=check;
      title.textContent='Sample '+(i+1)+' · ticket numbers';
      cells.forEach((c,j)=>{
        const on=samples[i].includes(j+1);
        setAttributes(c,{fill:on?pale:'white','stroke-width':on?3:1,'stroke-dasharray':on?'none':'3 2'});
      });
      const heights=new Map(),means=[];
      marks.forEach((mark,j)=>{
        const total=samples[j].reduce((sum,id)=>sum+waits[id-1],0);
        if(j<=i)means.push(Math.floor(total/6)+['','⅙','⅓','½','⅔','⅚'][total%6]);
        const count=heights.get(total)||0;
        heights.set(total,count+1);
        setAttributes(mark,{cx:x(total/6),cy:272-23*count,fill:j===i?'#ffe0bc':teal,
          r:j===i?10:7,visibility:j<=i?'visible':'hidden'});
      });
      census.setAttribute('visibility',check?'visible':'hidden');
      prev.disabled=i===0;
      next.disabled=i===samples.length-1;
      all.textContent=check?'Hide census':'Show census';
      const values=samples[i].map(id=>waits[id-1]);
      const total=values.reduce((a,b)=>a+b);
      const mean=means[i];
      report('Sample '+(i+1)+' of 7. Tickets '+samples[i].join(', ')+'. Waits in minutes are '+values.join(', ')+'. The large dot marks this sample.'+
        (i?' Means so far in minutes are '+means.join(', ')+'.':'')+
        (check?' The dashed line shows the full-day mean of 7½ minutes.':''),
        total+' ÷ 6 = '+mean+' min',i!==0||check,announce);
    }
    show(0,false,false);
    return ()=>show(0,false);
  }
  function compare(ctx) {
    const {text,line,dot,action,report}=plot(ctx,340);
    const x=m=>26+(m-6)*37;
    const rows=[0,1].map(i=>{
      const y=105+146*i;
      const label=text(174,y-80);
      line(26,y,322,y);
      for(let k=6;k<=14;k++){
        line(x(k),y,x(k),y+6);
        text(x(k),y+26,k);
      }
      const center=line(0,y-60,0,y,true);
      const marks=[0,0,1,0,1,0].map(level=>dot(0,y-16-22*level,i?rust:teal));
      return {label,center,marks};
    });
    text(174,316,'Wait in minutes');
    const choices=[2,0,4].map(d=>action(d+' min gap',()=>show(d)));
    function show(d,announce=true) {
      rows.forEach(({label,center,marks},i)=>{
        const m=8+i*d;
        label.textContent=(i?'South':'North')+' · mean '+m+' min';
        setAttributes(center,{x1:x(m),x2:x(m)});
        [-2,-1,-1,1,1,2].forEach((v,j)=>marks[j].setAttribute('cx',x(m+v)));
      });
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String([2,0,4][j]===d)));
      const words=d===2?'The original ranges overlap from 8 to 10.':d===0?
        'The two patterns coincide.':'The ranges touch only at 10.';
      report(words+' North averages 8 minutes and South '+(8+d)+'. Shifting every South wait together keeps both MADs at 1⅓ minutes.',
        d+' ÷ (4/3) = '+(d===2?'1½':d*3/4)+' MADs',d!==2,announce);
    }
    show(2,false);
    return ()=>show(2);
  }
  return {
    draw:{title:'Draw six of 24',instruction:'Replay seven simulated samples. Follow the six solid frames and the large dot. Compare with the census.',setup:draw},
    compare:{title:'Change the gap',instruction:'Try other possible South waits by moving the entire row. Watch the overlap and the distance between the dashed mean marks.',setup:compare}
  };
}
