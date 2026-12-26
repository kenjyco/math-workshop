export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950',teal='#08656b',rust='#944714',pale='#d3ede9',sand='#ffe0bc';
  const pi=Math.PI;
  function diagram(ctx,h) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 '+h,'aria-hidden':'true'});
    const text=(x,y,s='')=>{const t=svg(g,'text',{x,y});t.textContent=s;return t};
    const line=(a,b,stroke=ink,w=2,dashed=false)=>svg(g,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke,'stroke-width':w,'stroke-dasharray':dashed?'6 4':'none'});
    const shape=(fill,stroke=ink,w=2)=>svg(g,'polygon',{fill,stroke,'stroke-width':w});
    function controls(names,choose){
      return names.map((name,j)=>{
        const b=button(ctx.actions,'step',name);
        b.addEventListener('click',()=>choose(j));return b;
      });
    }
    function report(words,math,changed,announce){
      ctx.current.textContent=words;ctx.equation.textContent=math;
      ctx.setResetAvailable(changed);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    return {g,text,line,shape,controls,report};
  }
  function select(buttons,...indices){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(indices.includes(i))));
  }
  function rim(ctx){
    const {g,text,shape,controls,report}=diagram(ctx,386);
    const outer=shape('none',rust,2.5);
    outer.setAttribute('stroke-dasharray','6 3');
    svg(g,'circle',{cx:176,cy:162,r:119,stroke:ink,'stroke-width':3,fill:'none'});
    const inner=shape(pale,teal,2.5);
    const triangle=shape(sand),altitude=svg(g,'line',{x1:176,y1:162,x2:176,stroke:ink,'stroke-width':2});
    const lower=text(176,337),upper=text(176,368);
    const counts=[6,12,24,48];
    const buttons=controls(counts.map(n=>n+' sides'),show);
    function show(i,announce=true){
      const n=counts[i],a=pi/n;
      const point=(r,j)=>[176+r*Math.sin(a*j),162-r*Math.cos(a*j)];
      outer.setAttribute('points',Array.from({length:n},(_,k)=>point(119/Math.cos(a),2*k+1)).join(' '));
      inner.setAttribute('points',Array.from({length:n},(_,k)=>point(119,2*k+1)).join(' '));
      triangle.setAttribute('points',[[176,162],point(119,-1),point(119,1)].join(' '));
      altitude.setAttribute('y2',162-119*Math.cos(a));
      const p=6*n*Math.sin(a),q=6*n*Math.tan(a);
      lower.textContent='Inner ≈ '+p.toFixed(3)+' cm';upper.textContent='Outer ≈ '+q.toFixed(3)+' cm';
      select(buttons,i);
      report(n+' sides each. Apothem inside ≈ '+(3*Math.cos(a)).toFixed(3)+' cm.',
        lower.textContent+'. '+upper.textContent+'. Gap from unrounded lengths ≈ '+(q-p).toFixed(3)+' cm.',i!==0,announce);
    }
    show(0,false);return ()=>show(0);
  }
  function levels(ctx){
    const {g,text,controls,report}=diagram(ctx,306);
    text(86,24,'Pyramid');text(264,24,'Cone');
    svg(g,'rect',{x:20,y:78,width:132,height:132,fill:'none',stroke:ink,'stroke-dasharray':'5 4','stroke-width':2});
    svg(g,'circle',{cx:264,cy:144,r:132/Math.sqrt(pi),fill:'none',stroke:ink,'stroke-dasharray':'5 4','stroke-width':2});
    const square=svg(g,'rect',{fill:pale,stroke:teal,'stroke-width':3});
    const disk=svg(g,'circle',{cx:264,cy:144,fill:sand,stroke:rust,'stroke-width':3});
    for(const cx of [86,264])svg(g,'circle',{cx,cy:144,r:3,fill:ink});
    const fraction=text(176,257),area=text(176,288);
    const names=['Peak','1/6','1/3','1/2','2/3','5/6','Base'];
    const buttons=controls(names,show);
    function show(i,announce=true){
      select(buttons,i);
      setAttributes(square,{x:86-11*i,y:144-11*i,width:22*i,height:22*i});
      disk.setAttribute('r',22*i/Math.sqrt(pi));
      fraction.textContent=i===0?'At the peak':i===6?'At the base':names[i]+' of the way down';
      area.textContent='Each section '+i*i+' cm²';
      report('Distance below peak '+i*1.5+' cm. Square side '+i+' cm, circle radius '+(i?i+'/√π':'0')+' cm.',
        'Each area = '+i*i+' cm².',i!==3,announce);
    }
    show(3,false);return ()=>show(3);
  }
  function cut(ctx){
    const {g,text,line,shape,controls,report}=diagram(ctx,489);
    const xy=([x,y,z])=>[176+160*(x-.48*z-.26),135+160*(-y+.32*z+.34)];
    const chosen=shape(pale,teal,3);
    for(let v=0;v<8;v++)for(let k=0;k<3;k++){
      const vertex=n=>xy([n&1,(n>>1)&1,n>>2]);
      if(!(v&(1<<k)))line(vertex(v),vertex(v+(1<<k)),ink,1.6,v===0);
    }
    const edges=shape('none',teal,3);
    const dots=Array.from({length:6},()=>svg(g,'circle',{r:4,fill:sand,stroke:ink,'stroke-width':1.5}));
    const title=text(176,280),actual=shape(sand);
    const pts=[
      [[0,.5,0],[1,.5,0],[1,.5,1],[0,.5,1]],
      [[0,0,0],[1,0,1],[1,1,1],[0,1,0]],
      [[1,0,0],[0,1,0],[0,0,1]],
      [[.5,0,1],[1,0,.5],[1,.5,0],[.5,1,0],[0,1,.5],[0,.5,1]]
    ];
    const buttons=controls(['Level','Across diagonal','Corner','Six midpoints'],show);
    function show(i,announce=true){
      const p=pts[i],screen=p.map(xy);
      chosen.setAttribute('points',screen.join(' '));edges.setAttribute('points',screen.join(' '));
      dots.forEach((dot,j)=>{
        dot.setAttribute('visibility',p[j]?'visible':'hidden');
        if(p[j])setAttributes(dot,{cx:screen[j][0],cy:screen[j][1]});
      });
      const side=Math.SQRT2;
      const face=i<2?[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[a*(i?side:1)/2,b/2]):
        p.map((_,j)=>{const a=j*2*pi/p.length-(i===2?pi/2:0),r=i===2?Math.sqrt(2/3):1/side;return [r*Math.cos(a),r*Math.sin(a)]});
      actual.setAttribute('points',face.map(([x,y])=>[176+101*x,389+101*y]).join(' '));
      select(buttons,i);
      const name=['Square','Rectangle','Equilateral triangle','Regular hexagon'][i];
      title.textContent='True shape · '+name;
      report(['Halfway up.','Vertical through a floor diagonal.','Through the three neighbors of one corner.','Through six edge midpoints.'][i],
        name+[' of side 1.',' of sides 1 and √2.',' of side √2.',' of side √2/2.'][i],i!==0,announce);
    }
    show(0,false);return ()=>show(0);
  }
  function sweep(ctx){
    const {g,text,line,shape,controls,report}=diagram(ctx,468);
    const c=Math.sqrt(1-.32**2);
    // An orthographic view from above. Curves are wire traces, including the back.
    const xy=(r,y,a)=>[176+34*r*Math.cos(a),151+34*(.32*r*Math.sin(a)-c*y)];
    line([176,12],[176,290],ink,2,true);
    const path=(stroke,w,fill='none')=>svg(g,'path',{fill,stroke,'stroke-width':w});
    const wire=Array.from({length:12},()=>path('#7e939f',1.4));
    const traces=path(teal,2.5);
    const start=shape('none',ink);
    start.setAttribute('stroke-dasharray','4 3');
    const profile=shape('#d3ede980',ink);
    const middle=path(rust,4);
    const title=text(176,312);
    const plan=path(teal,2,sand);
    const segment=path(rust,4);
    svg(g,'circle',{cx:176,cy:390,r:2.5,fill:ink});
    let kind=0,stop=0,position=0,frame;
    const names=['Rectangle','Right triangle','Half disk','Offset rectangle'];
    const choices=controls(names,i=>show(i,stop));
    const actions=controls(['Back ¼','Turn ¼','Finish turn','Unwind'],i=>show(kind,[stop-1,stop+1,4,0][i],true,true));
    function show(i,k,announce=true,move=false){
      cancelAnimationFrame(frame);
      const from=position;
      kind=i;stop=k;
      select(choices,i);
      actions[0].disabled=actions[3].disabled=k===0;
      actions[1].disabled=actions[2].disabled=k===4;
      const lo=i===3?1:0,hi=i===1?1.5:i===3?4:3;
      const outline=[
        [[0,-3],[3,-3],[3,3],[0,3]],
        [[0,-3],[3,-3],[0,3]],
        Array.from({length:61},(_,j)=>[3*Math.sin(pi*j/60),-3*Math.cos(pi*j/60)]),
        [[1,-3],[4,-3],[4,3],[1,3]]
      ][i];
      const at=a=>outline.map(([r,y])=>xy(r,y,a));
      start.setAttribute('points',at(0).join(' '));
      const rails=i===2?[[3,0],[2.4,1.8],[2.4,-1.8]]:i===1?[[3,-3],[1.5,0]]:i===0?[[3,-3],[3,3],[3,0]]:[[4,-3],[4,3],[1,-3],[1,3],[4,0],[1,0]];
      const flat=(r,a)=>[176+16*r*Math.cos(a),390+16*r*Math.sin(a)];
      const pathOf=pts=>'M'+pts.join(' L');
      function draw(u){
        position=u;
        const end=u*pi/2,count=Math.max(1,Math.ceil(40*u));
        const angles=Array.from({length:count+1},(_,j)=>end*j/count);
        profile.setAttribute('points',at(end).join(' '));
        wire.forEach((p,j)=>{
          const a=(j+1)*pi/6;
          p.setAttribute('d',a<end?pathOf(at(a))+' Z':'');
        });
        traces.setAttribute('d',rails.map(([r,y])=>pathOf(angles.map(a=>xy(r,y,a)))).join(' '));
        middle.setAttribute('d',pathOf([xy(lo,0,end),xy(hi,0,end)]));
        plan.setAttribute('d',pathOf([...angles.map(a=>flat(hi,a)),...angles.slice().reverse().map(a=>flat(lo,a))])+' Z');
        segment.setAttribute('d',pathOf([flat(lo,end),flat(hi,end)]));
        title.textContent='Midheight from above · '+Math.round(90*u)+'°';
      }
      function settle(){
        draw(k);
        const result=['cylinder','cone','solid sphere','hollow cylinder'][i];
        report(names[i]+', '+90*k+'°.'+(k===4?' Full turn makes a '+result+'.':''),
          'Midheight radii from '+lo+' to '+hi+'.',k!==0||i!==0,announce);
      }
      if(!move||from===k||matchMedia('(prefers-reduced-motion: reduce)').matches){settle();return}
      report('Tracing the '+names[i].toLowerCase()+'.','Turning to '+90*k+'°.',true);
      const begin=performance.now();
      function advance(now){
        const f=Math.max(0,now-begin)/Math.max(180,Math.abs(k-from)*720);
        if(f>=1){settle();return}
        draw(from+f*(k-from));frame=requestAnimationFrame(advance);
      }
      frame=requestAnimationFrame(advance);
    }
    show(0,0,false);return ()=>show(0,0);
  }
  function layout(ctx){
    const {g,text,line,controls,report}=diagram(ctx,277);
    text(176,24,'Wall · 12 m');
    line([20,46],[332,46],ink,6);
    svg(g,'rect',{x:20,y:50,width:312,height:104,stroke:ink,'stroke-width':1.6,'stroke-dasharray':'4 3',fill:'none'});
    const cells=Array.from({length:24},()=>svg(g,'rect',{width:26,height:26,fill:pale,stroke:ink}));
    const ends=svg(g,'path',{stroke:rust,'stroke-width':5,fill:'none'});
    const front=svg(g,'path',{stroke:teal,'stroke-width':4});
    const border=text(176,193),bill=text(176,226),price=text(176,259);
    let depth=2,cost=5;
    const choices=controls(['2 m deep','3 m deep','4 m deep','Ends at $5/m','Ends at $9/m'],j=>show(j<3?j+2:depth,j<3?cost:j===3?5:9));
    function show(d,r,announce=true){
      depth=d;cost=r;
      const n=24/d,left=176-13*n,right=176+13*n,bottom=50+26*d;
      cells.forEach((cell,j)=>setAttributes(cell,{x:left+26*(j%n),y:50+26*Math.floor(j/n)}));
      ends.setAttribute('d','M'+left+' 50 V'+bottom+' M'+right+' 50 V'+bottom);
      front.setAttribute('d','M'+left+' '+bottom+' H'+right);
      border.textContent='Front '+n+' m + ends '+(2*d)+' m';
      bill.textContent='Front $'+5*n+' + ends $'+2*d*r;
      price.textContent='Total $'+(5*n+2*d*r);
      select(choices,d-2,r===5?3:4);
      report(n+' m by '+d+' m. Front $5/m and ends $'+r+'/m.',
        (n+2*d)+' m costs $'+(5*n+2*d*r)+'.',d!==2||r!==5,announce);
    }
    show(2,5,false);return ()=>show(2,5);
  }
  return {
    rim:{title:'Narrow the gap',instruction:'Change the number of sides. Watch the highlighted triangle and the gap from the inner polygon to the dashed outer boundary. At high counts the outlines may look like one line.',setup:rim},
    levels:{title:'Cut at matching heights',instruction:'Choose a fraction down from the peak. Compare the filled sections with the dashed bases at one scale. Dots mark the centers.',setup:levels},
    cut:{title:'Look straight at the cut',instruction:'Choose a plane in the transparent cube. Dots show where the boundary meets edges or corners. Compare the projection above with the true shape below.',setup:cut},
    sweep:{title:'Turn a filled profile',instruction:'Follow the thick middle segment about the dashed vertical axis. The wire view includes paths at the back. Below, watch the same segment sweep out a region from above.',setup:sweep},
    layout:{title:'Price the three edges',instruction:'Choose a depth and a price for each meter of the two ends. Every cell is one square meter. The front always costs $5 per meter.',setup:layout}
  };
}
