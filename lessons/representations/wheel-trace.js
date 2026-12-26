export function specifications({element,button,svg,setAttributes}) {
  function height(ctx){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 465','aria-hidden':'true'});
    const ink='#223950',teal='#08656b',rust='#944714';
    const label=(x,y,s)=>{const t=svg(g,'text',{x,y});t.textContent=s;return t};
    const x=t=>51+34*t,y=h=>384-9*h;
    const rule=label(176,22,'');
    const rim=svg(g,'circle',{cx:111,cy:110,stroke:ink,'stroke-width':2,fill:'none'});
    svg(g,'line',{x1:32,x2:319,y1:182,y2:182,stroke:ink,'stroke-width':2});
    svg(g,'line',{x1:32,x2:276,y1:110,y2:110,stroke:ink,'stroke-dasharray':'3 4'});
    svg(g,'circle',{cx:111,cy:110,r:4,fill:ink});
    const radius=svg(g,'line',{x1:111,y1:110,stroke:teal,'stroke-width':3});
    const sight=svg(g,'line',{x2:250,stroke:rust,'stroke-width':2,'stroke-dasharray':'6 3'});
    const measure=svg(g,'line',{x1:250,x2:250,y1:182,stroke:rust,'stroke-width':3});
    const dot=()=>svg(g,'circle',{r:6,stroke:ink,'stroke-width':2,fill:'#ffe0bc'});
    const mark=dot();
    const level=label(290,112,'');
    label(176,217,'Height (cm)');
    for(let n=0;n<=8;n++){
      svg(g,'line',{x1:x(n),x2:x(n),y1:y(16),y2:y(0),stroke:n?'#c5d4dc':ink});
      label(x(n),410,n);
    }
    for(let n=0;n<=16;n+=4){
      svg(g,'line',{x1:x(0),x2:x(8),y1:y(n),y2:y(n),stroke:n===8?rust:n?'#c5d4dc':ink,'stroke-dasharray':n===8?'6 3':'none','stroke-width':n===8?2:1});
      label(26,y(n)+5,n);
    }
    label(176,444,'Time (s)');
    const curve=svg(g,'path',{fill:'none',stroke:teal,'stroke-width':3});
    const guide=svg(g,'line',{y2:y(0),stroke:ink,'stroke-width':2,'stroke-dasharray':'3 3'});
    const point=dot();
    let time=0,amp=6,period=8,sine=false,position=0,frame;
    function action(name,handler){
      const b=button(ctx.actions,'step',name);
      b.addEventListener('click',handler);return b;
    }
    const controls=['Top start','Rising start','Radius 6','Radius 4','8 s per turn','4 s per turn'].map((s,j)=>
      action(s,()=>show(time,j<2?j===1:sine,j===2?6:j===3?4:amp,j===4?8:j===5?4:period)));
    const back=action('Back 1 s',()=>show(time-1,sine,amp,period,true,true));
    const next=action('Advance 1 s',()=>show(time+1,sine,amp,period,true,true));
    const finish=action('Run to 8 s',()=>show(8,sine,amp,period,true,true));
    const rewind=action('Return to 0 s',()=>show(0,sine,amp,period,true,true));
    function show(t,phase,a,p,announce=true,animate=false) {
      cancelAnimationFrame(frame);
      const from=position,begin=performance.now();
      time=t;sine=phase;amp=a;period=p;
      const angle=u=>u*2*Math.PI/p+(phase?0:Math.PI/2);
      const h=u=>8+a*Math.sin(angle(u));
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===(phase?1:0)||j===(a===6?2:3)||j===(p===8?4:5))));
      next.disabled=finish.disabled=t===8;back.disabled=rewind.disabled=t===0;
      rule.textContent='H(t) = 8 + '+a+(phase?' sin':' cos')+'(πt/'+p/2+')';
      rim.setAttribute('r',a*9);
      curve.setAttribute('d',Array.from({length:321},(_,i)=>(i?'L':'M')+x(i/40)+' '+y(h(i/40))).join(' '));
      function draw(u){
        position=u;
        const v=h(u),cx=111+9*a*Math.cos(angle(u)),cy=182-9*v;
        setAttributes(radius,{x2:cx,y2:cy});setAttributes(mark,{cx,cy});
        setAttributes(sight,{x1:cx,y1:cy,y2:cy});
        setAttributes(measure,{y2:cy});
        level.setAttribute('y',cy+5);level.textContent=v.toFixed(2);
        setAttributes(guide,{x1:x(u),x2:x(u),y1:y(v)});
        setAttributes(point,{cx:x(u),cy:y(v)});
      }
      function report(words,math,changed) {
        ctx.current.textContent=words;
        ctx.equation.textContent=math;
        ctx.setResetAvailable(changed);
        if(announce)ctx.status.textContent=words+' '+math;
      }
      function settle(){
        draw(t);
        const value=h(t),exact=Math.abs(value-Math.round(value))<1e-8;
        const math='At '+t+' s, height '+(exact?'= '+Math.round(value):'≈ '+value.toFixed(2))+' cm.';
        report('Midline 8 cm, amplitude '+a+' cm, frequency 1/'+p+' cycle per second. '+(sine?'Rising':'Top')+' start.',math,t!==0||phase||p!==8||a!==6);
      }
      if(!animate||from===t||matchMedia('(prefers-reduced-motion: reduce)').matches){settle();return}
      report('Following the rim and graph together.','Destination '+t+' s',true);
      function advance(now){
        const f=Math.max(0,now-begin)/Math.max(200,Math.abs(from-t)*545);
        if(f>=1){settle();return}
        draw(from+f*(t-from));frame=requestAnimationFrame(advance);
      }
      frame=requestAnimationFrame(advance);
    }
    show(0,false,6,8,false);
    return ()=>show(0,false,6,8);
  }
  return {height:{title:'Follow the same height twice',instruction:'Step through time or run the clock to 8 seconds. Compare the rim mark with the dot on the graph. Change the start, radius or period at the selected time.',setup:height}};
}
