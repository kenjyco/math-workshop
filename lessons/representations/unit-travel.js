export function specifications({element,button,svg,setAttributes}) {
  function turn(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 405','aria-hidden':'true'});
    const ink='#223950',teal='#08656b',rust='#944714',pi=Math.PI;
    const x=a=>176+124*a,y=b=>176-124*b;
    function label(x,y,s) {
      const l=svg(g,'text',{x,y});l.textContent=s;return l;
    }
    svg(g,'circle',{cx:176,cy:176,r:124,stroke:ink,'stroke-width':2,fill:'none'});
    svg(g,'path',{d:'M36 176 H316 M176 36 V316',stroke:ink,'stroke-width':1.6});
    label(176,22,'y');label(333,181,'x');
    label(28,202,'−1');label(324,202,'1');
    const lap=svg(g,'circle',{cx:176,cy:176,r:124,fill:'none',stroke:'#78b7b1','stroke-width':8});
    const arc=svg(g,'path',{fill:'none',stroke:rust,'stroke-width':5});
    const radius=svg(g,'line',{x1:176,y1:176,stroke:teal,'stroke-width':3});
    const guide=svg(g,'path',{stroke:ink,'stroke-width':2,'stroke-dasharray':'5 3',fill:'none'});
    const point=svg(g,'circle',{r:7,fill:'#ffe0bc',stroke:ink,'stroke-width':2});
    const progress=label(176,352,''),pair=label(176,384,'');
    const angles=[-pi/2,0,1,pi/2,pi,3*pi/2,2*pi,5*pi/2];
    const names=['−π/2','0','1','π/2','π','3π/2','2π','5π/2'];
    const controls=names.map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i));return b;
    });
    let frame,value=0;
    function show(i,announce=true,animate=true) {
      cancelAnimationFrame(frame);
      const start=value,end=angles[i],begin=performance.now();
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      function draw(t,moving){
        value=t;
        const a=Math.cos(t),b=Math.sin(t),u=x(a),v=y(b);
        const rem=t%(2*pi);
        lap.setAttribute('visibility',t>=2*pi?'visible':'hidden');
        arc.setAttribute('d',rem?'M300 176 A124 124 0 '+(Math.abs(rem)>pi?1:0)+' '+(t>0?0:1)+' '+u+' '+v:'');
        setAttributes(radius,{x2:u,y2:v});setAttributes(point,{cx:u,cy:v});
        guide.setAttribute('d','M176 '+v+' H'+u+' V176');
        const approx=moving||i===2;
        const fmt=n=>(approx?n.toFixed(3):String(Math.round(n))).replace('-','−');
        progress.textContent='t '+(moving?'≈ '+fmt(t):'= '+names[i])+' rad'+(t>=2*pi?' · 1 full lap':'');
        pair.textContent='P '+(approx?'≈':'=')+' ('+fmt(a)+', '+fmt(b)+')';
      }
      function report(words,math,changed){
        ctx.current.textContent=words;
        ctx.equation.textContent=math;
        ctx.setResetAvailable(changed);
        if(announce)ctx.status.textContent=words+' '+math;
      }
      function finish(){
        draw(end,false);
        const words='From the right, '+(end<0?'clockwise. ':end>0?'counterclockwise. ':'no turn. ')+progress.textContent+'.';
        report(words,pair.textContent+'. '+(i===2?'tan t ≈ 1.557':Math.abs(Math.cos(end))<1e-9?'Tangent undefined.':'tan t = 0'),i!==1);
      }
      if(!animate||start===end||matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
      report('Turning toward '+names[i]+' radians.',end>start?'Counterclockwise':'Clockwise',true);
      function advance(now){
        const f=Math.max(0,now-begin)/Math.max(470,Math.abs(end-start)*435);
        if(f>=1){finish();return}
        draw(start+(end-start)*f,true);
        frame=requestAnimationFrame(advance);
      }
      frame=requestAnimationFrame(advance);
    }
    show(1,false,false);
    return ()=>show(1,true,false);
  }
  return {turn:{title:'Trace signed travel',instruction:'Choose a radian input. The arc measures from (1, 0). A full lap leaves a band under any extra arc. Read P as (cos t, sin t).',setup:turn}};
}
