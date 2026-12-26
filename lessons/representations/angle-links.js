export function specifications({element,button,svg,setAttributes}){
  const ink='#223950',teal='#08656b',rust='#944714',cream='#ffe0bc',gray='#a2b5bf';
  const pi=Math.PI;
  const number=v=>(Math.abs(v)<1e-9?'0':String(Number(v.toFixed(3)))).replace('-','−');
  function scene(ctx,unit=true){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 396','aria-hidden':'true'});
    const text=(x,y,s='')=>{const t=svg(g,'text',{x,y});t.textContent=s;return t};
    const line=(color=ink,w=2,dash='none')=>{
      const l=svg(g,'line',{stroke:color,'stroke-width':w,'stroke-dasharray':dash});
      return ([x1,y1],[x2,y2])=>setAttributes(l,{x1,y1,x2,y2});
    };
    const mark=(r,fill=cream)=>svg(g,'circle',{r,fill,stroke:ink,'stroke-width':2});
    const place=(p,[cx,cy])=>setAttributes(p,{cx,cy});
    const xy=(x,y)=>[176+123*x,174-123*y];
    const polar=(a,r=1)=>xy(r*Math.cos(a),r*Math.sin(a));
    const o=xy(0,0);
    if(unit){
      place(mark(123,'none'),o);
      line(ink,1.5)([21,174],[332,174]);line(ink,1.5)([176,22],[176,326]);
      text(176,16,'y');text(341,179,'x');
    }
    function control(s,fn){
      const b=button(ctx.actions,'step',s);b.addEventListener('click',fn);return b;
    }
    function options(names,fn){
      const btns=names.map((s,j)=>control(s,()=>fn(j)));
      return (...indices)=>btns.forEach((b,i)=>b.setAttribute('aria-pressed',String(indices.includes(i))));
    }
    function report(words,math,changed,announce){
      ctx.current.textContent=words;ctx.equation.textContent=math;
      ctx.setResetAvailable(changed);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    return {g,text,line,mark,place,xy,polar,o,control,options,report};
  }
  function reflect(ctx){
    const {text,line,mark,place,polar,o,options,report}=scene(ctx);
    const base=line(ink,2.5,'5 4'),ray=line(teal,4),link=line(rust,2,'3 3');
    const start=mark(10,'white'),result=mark(6);
    const title=text(176,354),pair=text(176,382);
    const angles=[30,45,60,90,135,-30],moves=['x','π − x','π + x','2π − x'];
    let index=0,mode=1;
    const select=options(['π/6','π/4','π/3','π/2','3π/4','−π/6',...moves],
      j=>show(j<6?j:index,j<6?mode:j-6));
    function show(i,m,announce=true){
      index=i;mode=m;select(i,m+6);
      const x=angles[i]*pi/180,a=[x,pi-x,pi+x,2*pi-x][m],p=polar(x),q=polar(a);
      base(o,p);ray(o,q);link(p,q);
      place(start,p);place(result,q);
      const c=Math.cos(a),s=Math.sin(a);
      title.textContent=moves[m]+' at x = '+number(angles[i])+'°';
      pair.textContent='(cos, sin) ≈ ('+number(c)+', '+number(s)+')';
      report(title.textContent+'. '+pair.textContent+'.',
        Math.abs(c)<1e-9?'Tangent undefined.':'Tangent ≈ '+number(s/c)+'.',i!==0||m!==1,announce);
    }
    show(0,1,false);return ()=>show(0,1);
  }
  function steps(ctx){
    const {text,line,mark,place,polar,o,options,control,report}=scene(ctx);
    const first=line(gray,2,'4 3'),last=line(gray,2,'4 3'),radius=line(ink,2);
    const across=line(teal,4),up=line(rust,4,'6 3');
    const joint=mark(4,ink),end=mark(6);
    const title=text(176,353),pair=text(176,382);
    const a=[45,60,-45],b=[30,-30,120];
    let i=0,j=0,turned=false,position=0,frame;
    const select=options(['A = 45°','A = 60°','A = −45°','B = 30°','B = −30°','B = 120°'],k=>{
      if(k!==i && k!==j+3)show(k<3?k:i,k<3?j:k-3,turned);
    });
    const back=control('Undo turn',()=>show(i,j,false,true,true));
    const next=control('Turn by A',()=>show(i,j,true,true,true));
    function show(u,v,rotate,announce=true,motion=false){
      cancelAnimationFrame(frame);
      const from=position,to=rotate?a[u]:0,angle=b[v]*pi/180;
      i=u;j=v;turned=rotate;
      select(u,v+3);
      next.disabled=turned;back.disabled=!turned;
      first(o,polar(0,Math.cos(angle)));last(polar(0,Math.cos(angle)),polar(angle));
      function draw(d){
        position=d;
        const theta=d*pi/180,q=polar(theta,Math.cos(angle)),p=polar(theta+angle);
        radius(o,p);across(o,q);up(q,p);place(joint,q);place(end,p);
        title.textContent='Direction '+number(b[v]+d)+'°';
        pair.textContent='(cos, sin) ≈ ('+number(Math.cos(theta+angle))+', '+number(Math.sin(theta+angle))+')';
      }
      function settle(){
        draw(to);
        const turn=(rotate?'Turned by':'Ready to turn by')+' A = '+number(a[u])+'°.';
        report('B = '+number(b[v])+'°. '+turn+' '+title.textContent+'.',pair.textContent+'.',u!==0||v!==0||rotate,announce);
      }
      if(!motion||from===to||matchMedia('(prefers-reduced-motion: reduce)').matches){settle();return}
      report('Rotating both steps.','Destination '+number(b[v]+to)+'°.',true);
      const begin=performance.now();
      function move(now){
        const f=Math.max(0,now-begin)/Math.max(250,20*Math.abs(to-from));
        if(f>=1){settle();return}
        draw(from+(to-from)*f);frame=requestAnimationFrame(move);
      }
      frame=requestAnimationFrame(move);
    }
    show(0,0,false,false);return ()=>show(0,0,false);
  }
  function principal(ctx){
    const {g,text,line,mark,place,polar,xy,o,options,report}=scene(ctx);
    const arc=svg(g,'path',{stroke:teal,'stroke-width':6,fill:'none'});
    const guide=line(rust,2,'5 3'),ray=line(ink,3);
    const limits=[mark(7),mark(7)],point=mark(5);
    const output=text(176,352),angle=text(176,381);
    const labels=['arcsin','arccos','arctan'];
    let mode=0,index=3;
    const select=options([...labels,'−1','−0.5','0','0.5','1'],j=>show(j<3?j:mode,j<3?index:j-3));
    function show(i,j,announce=true){
      mode=i;index=j;select(i,j+3);
      const v=j/2-1,a=[Math.asin,Math.acos,Math.atan][i](v);
      const start=i===1?0:-pi/2;
      const pts=Array.from({length:181},(_,k)=>polar(start+pi*k/180));
      arc.setAttribute('d','M'+pts.join(' L'));
      limits.forEach((m,k)=>{
        place(m,pts[k*180]);m.setAttribute('fill',i===2?'white':ink);
      });
      if(i===0)guide(xy(-1.15,v),xy(1.15,v));
      if(i===1)guide(xy(v,-1.15),xy(v,1.15));
      if(i===2)guide(xy(-1,-v),xy(1,v));
      ray(o,polar(a));place(point,polar(a));
      output.textContent=labels[i]+'('+number(v)+')';
      angle.textContent='Angle ≈ '+number(a)+' rad';
      report(output.textContent+'. '+['Right semicircle, ends included.','Upper semicircle, ends included.','Right semicircle, open ends.'][i],angle.textContent+'.',i!==0||j!==3,announce);
    }
    show(0,3,false);return ()=>show(0,3);
  }
  function times(ctx){
    const {g,text,line,mark,place,options,report}=scene(ctx,false);
    const x=t=>46+15.5*t,y=h=>275-14*(h-2);
    text(176,25,'Height (cm)');
    for(let t=0;t<=18;t+=3){
      line(t?gray:ink,1.5)([x(t),51],[x(t),275]);text(x(t),300,t);
    }
    for(let h=2;h<=18;h+=2){
      line(h===2?ink:gray,1.5)([46,y(h)],[325,y(h)]);text(22,y(h)+5,h);
    }
    text(176,329,'Time (s)');
    const curve=Array.from({length:721},(_,j)=>[x(j/40),y(10+6*Math.sin(pi*j/240))]);
    svg(g,'path',{stroke:teal,'stroke-width':3,fill:'none',d:'M'+curve.join(' L')});
    const level=line(rust,2.5,'5 3'),points=Array.from({length:4},()=>mark(6));
    const title=text(176,373);
    const heights=[4,6,10,14,16,17];
    const select=options(heights.map(h=>h+' cm'),show);
    function show(i,announce=true){
      select(i);
      const h=heights[i],solutions=[];
      level([46,y(h)],[325,y(h)]);
      if(h<=16){
        const t=6*Math.asin((h-10)/6)/pi;
        for(const u of [t,6-t,t+12,18-t].sort((a,b)=>a-b)){
          if(u>=0&&u<=18&&!solutions.some(s=>Math.abs(s-u)<1e-8))solutions.push(u);
        }
      }
      points.forEach((p,j)=>{
        p.setAttribute('visibility',j<solutions.length?'visible':'hidden');
        if(j<solutions.length)place(p,[x(solutions[j]),y(h)]);
      });
      title.textContent=h+' cm · '+solutions.length+(solutions.length===1?' time':' times');
      report('Target '+h+' cm during 0 through 18 seconds.',
        solutions.length?'Times in seconds '+(solutions.some(t=>!Number.isInteger(t))?'≈ ':'')+solutions.map(number).join(', ')+'.':'No matching height.',i!==3,announce);
    }
    show(3,false);return ()=>show(3);
  }
  return {
    reflect:{title:'Change a direction',instruction:'Choose x and a rule. The large circle marks the starting direction. The smaller dot marks the result. If they coincide the dot sits inside the circle.',setup:reflect},
    steps:{title:'Turn the two steps together',instruction:'Start at direction B. Predict where a turn by A will put the endpoint, then choose Turn by A. The solid and dashed steps turn together about the origin. Compare with the faint original path.',setup:steps},
    principal:{title:'Choose the principal arc',instruction:'Choose an inverse and its input. The dashed guide fixes a height, a horizontal coordinate or a slope. Find the marked point on the heavier arc. Empty ends are excluded.',setup:principal},
    times:{title:'Move the camera height',instruction:'Choose a target. Count contacts at peaks and endpoints too. Compare the marked times in this 18-second interval.',setup:times}
  };
}
