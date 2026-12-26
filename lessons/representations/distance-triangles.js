export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950',teal='#08656b',rust='#944714';
  const number=x=>String(x).replace('-','−');
  function view(ctx,h) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 354 '+h,'aria-hidden':'true'});
    function line([x1,y1],[x2,y2],color=ink,width=2,dashed=false) {
      return svg(g,'line',{x1,y1,x2,y2,stroke:color,'stroke-width':width,'stroke-dasharray':dashed?'5 3':'none'});
    }
    function label(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    function action(s,handler) {
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',handler);
      return b;
    }
    function report(words,math,changed,announce) {
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(changed);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    return {g,line,label,action,report};
  }
  function grid(ctx) {
    const {g,line,label,action,report}=view(ctx,370);
    const P=(x,y)=>[178+32*x,173-32*y];
    for(let i=-4;i<=4;i++){
      const c=i?'#bed0dc':ink;
      line(P(i,-4),P(i,4),c,i?1:2);
      line(P(-4,i),P(4,i),c,i?1:2);
      label(P(i,0)[0],324,number(i));
      label(26,P(0,i)[1]+5,number(i));
    }
    label(329,178,'x');
    label(178,28,'y');
    const note=label(177,357,'');
    const walk=svg(g,'polyline',{fill:'none',stroke:rust,'stroke-width':4,'stroke-dasharray':'6 3'});
    const direct=line(P(-2,-1),P(4,3),teal,3);
    const mark=svg(g,'path',{fill:'none',stroke:ink,'stroke-width':2});
    const dots=[0,1].map(i=>svg(g,'circle',{fill:i?'#ffe0bc':ink,r:i?6:8,stroke:ink,'stroke-width':2}));
    const cases=[[4,3],[-4,3],[4,-3],[4,-1],[-2,3],[-2,-1]];
    const choices=cases.map(([u,v])=>action('('+number(u)+', '+number(v)+')',()=>show(u,v)));
    function show(x,y,announce=true) {
      const start=P(-2,-1),corner=P(x,-1),end=P(x,y);
      const dx=x+2,dy=y+1,s=dx*dx+dy*dy;
      const dist=Number.isInteger(Math.sqrt(s))?String(Math.sqrt(s)):'√'+s;
      walk.setAttribute('points',[start,corner,end].join(' '));
      setAttributes(direct,{x2:end[0],y2:end[1]});
      mark.setAttribute('d',dx&&dy?'M '+(corner[0]-10*Math.sign(dx))+' '+corner[1]+' v '+(-10*Math.sign(dy))+' h '+(10*Math.sign(dx)):'');
      [start,end].forEach(([cx,cy],i)=>setAttributes(dots[i],{cx,cy}));
      choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(cases[i][0]===x&&cases[i][1]===y)));
      note.textContent='Changes · '+number(dx)+' m, '+number(dy)+' m';
      report('From (−2, −1) to ('+number(x)+', '+number(y)+'). '+note.textContent+'. '+(!s?'The points coincide.':dx&&dy?
        'The direct path is shorter than going around the corner.':'The routes lie on one segment.'),
        'd² = '+dx*dx+' + '+dy*dy+' = '+s+' m². d = '+dist+' m.',x!==4||y!==3,announce);
    }
    show(4,3,false);
    return ()=>show(4,3);
  }
  function space(ctx) {
    const {g,line,label,action,report}=view(ctx,441);
    // A unit of height points right here. The rear face is shifted to
    // show depth. The second triangle below uses a single length scale.
    const P=(x,y,z)=>[32+20*z+11*y,169-20*x-8*y];
    const title=label(177,23,'');
    const face=svg(g,'polygon',{fill:'#ffe0bc',stroke:rust,'stroke-width':2});
    for(const z of [0,12]){
      for(const y of [0,4])line(P(0,y,z),P(3,y,z),ink,1.6,z===0&&y===4);
      for(const x of [0,3])line(P(x,0,z),P(x,4,z),ink,1.6,z===0&&x===0);
    }
    for(const x of [0,3])for(const y of [0,4])line(P(x,y,0),P(x,y,12),ink,1.6,x===0&&y===4);
    line(P(0,0,0),P(3,4,0),rust,3,true);
    const diagonal=line(P(0,0,0),P(3,4,12),teal,3,true);
    label(177,202,'Wire frame · depth shortened');
    const flat=svg(g,'polygon',{fill:'#d3ede9',stroke:ink,'stroke-width':2});
    const right=svg(g,'path',{fill:'none',stroke:ink,'stroke-width':2});
    const labels=[0,1,2].map(()=>label(0,0,''));
    label(177,426,'Actual triangle proportions');
    const choice=action('',()=>show(!raised));
    let raised=false;
    function show(second,announce=true) {
      raised=second;
      title.textContent=second?'Through the box':'Across the 3 by 4 end';
      face.setAttribute('points',[P(0,0,0),second?P(3,4,12):P(3,0,0),P(3,4,0)].join(' '));
      diagonal.setAttribute('visibility',second?'visible':'hidden');
      const a=second?12:4,b=second?5:3,c=second?13:5;
      const x=177-a*10,y=365;
      flat.setAttribute('points',[[x,y],[x+20*a,y],[x,y-20*b]].join(' '));
      right.setAttribute('d','M '+(x+12)+' '+y+' v -12 h -12');
      [[177,391,a],[x-18,y-b*10+5,b],[188,y-b*10-15,c]].forEach(([u,v,n],i)=>{
        setAttributes(labels[i],{x:u,y:v});
        labels[i].textContent=n;
      });
      choice.textContent=second?'Use the end face':'Use the inside triangle';
      report(second?'The 5 cm end diagonal meets the 12 cm edge at a right angle. The new hypotenuse runs through the interior.':
        'The end has sides 3 cm and 4 cm. Its diagonal is the hypotenuse of the first triangle.',
        b+'² + '+a+'² = '+c+'². Length = '+c+' cm.',second,announce);
    }
    show(false,false);
    return ()=>show(false);
  }
  return {
    grid:{title:'Change the endpoint',instruction:'Start at the dark dot. Choose an endpoint and compare the direct path with the two coordinate changes. One step is 1 m.',setup:grid},
    space:{title:'Use one diagonal twice',instruction:'The box is turned on its side. Compare the highlighted triangle with its true shape below. All lengths are in centimeters.',setup:space}
  };
}
