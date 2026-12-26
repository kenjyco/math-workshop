// Model all motion in grid units. Orthographic projection of a fold about
// the vertical axis multiplies the horizontal coordinate by cos(angle).
export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950',teal='#08656b',rust='#944714';
  const quarter=(x,y,t)=>{
    if(t===1)return [-y,x];
    const a=t*Math.PI/2;
    return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
  };
  const start=[[1,1],[4,1],[3,3],[1,3]],triangle=[[1,1],[3,1],[1,2]];
  const slide=(x,y,t)=>[x-4*t,y-3*t];
  const fold=(x,y,t)=>[x*Math.cos(Math.PI*t),y];
  const models=[
    [{name:'Slide',apply:slide}],
    [{name:'Turn',apply:quarter}],
    [{name:'Flip',apply:fold}]
  ];
  const routes=[1,2].map(k=>{
    const steps=[{name:'Turn',apply:quarter}];
    if(k===2)steps.push({name:'Double',apply:(x,y,t)=>[x*(1+t),y*(1+t)]});
    const d=k===1?4:6;
    steps.push({name:'Slide',apply:(x,y,t)=>[x+d*t,y-d*t]});
    return steps;
  });
  function plot(ctx,matching) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 360 413','aria-hidden':'true'});
    const size=matching?7:5,unit=150/size;
    const project=([x,y])=>[184+x*unit,199-y*unit];
    const text=(x,y,s)=>{
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    };
    const title=text(180,23,'');
    for(let i=-size;i<=size;i++){
      const style={stroke:i?'#bccbd5':ink,'stroke-width':i?1:1.6};
      const [u,v]=project([i,i]);
      svg(g,'line',{x1:34,x2:334,y1:v,y2:v,...style});
      svg(g,'line',{x1:u,x2:u,y1:49,y2:349,...style});
      if(i%2===0){
        const word=String(i).replace('-','−');
        text(u,370,word);
        text(15,v+5,word);
      }
    }
    text(345,204,'x');
    text(198,43,'y');
    const poly=(fill,stroke,width,dash='none')=>svg(g,'polygon',{fill,stroke,'stroke-width':width,'stroke-dasharray':dash});
    const original=poly('none',ink,1.6,'2 4');
    const lines=matching?[]:[0,1].map(()=>svg(g,'line',{stroke:rust,'stroke-dasharray':'6 3','stroke-width':2.5}));
    const shape=poly('#d3ede9',teal,2.4);
    const square=svg(g,'polyline',{fill:'none',stroke:ink,'stroke-width':2});
    const first=svg(g,'circle',{r:4,fill:ink});
    const target=poly('none',rust,2,'7 4');
    const note=text(180,400,'');
    const base=matching?triangle:start;
    const marker=[[1.4,1],[1.4,1.4],[1,1.4]];
    const pointList=list=>list.map(project).join(' ');
    original.setAttribute('points',pointList(base));
    const paths=matching?routes:models;
    const names=matching?['Target I','Target II']:['Slide','Turn','Flip'];
    let mode=0,step=0,position=0,frame;
    function action(s,handler) {
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',handler);
      return b;
    }
    const choices=names.map((s,i)=>action(s,()=>{if(i!==mode)show(i,0);}));
    const back=action('Back one move',()=>show(mode,step-1,true,true));
    const next=action('',()=>show(mode,step+1,true,true));
    function show(i,k,announce=true,animate=false) {
      cancelAnimationFrame(frame);
      const from=position;
      mode=i;
      step=k;
      const path=paths[i];
      const transform=(t,p)=>path.reduce(([x,y],move,j)=>move.apply(x,y,Math.min(1,Math.max(0,t-j))),p);
      const coords=t=>base.map(p=>transform(t,p));
      const last=path.length;
      target.setAttribute('points',pointList(coords(last)));
      function draw(t) {
        position=t;
        const points=coords(t);
        shape.setAttribute('points',pointList(points));
        square.setAttribute('points',pointList(marker.map(p=>transform(t,p))));
        const [cx,cy]=project(points[0]);
        setAttributes(first,{cx,cy});
        // Intersect each supporting line with the edges of the visible grid.
        lines.forEach((l,j)=>{
          const [x,y]=points[j?3:0];
          const angle=i===1?t*Math.PI/2:0;
          const dx=Math.cos(angle),dy=Math.sin(angle);
          const span=(a,b)=>b<1e-9?[-Infinity,Infinity]:[(-size-a)/b,(size-a)/b];
          const [u,v]=span(x,dx),[r,s]=span(y,dy);
          const ends=[Math.max(u,r),Math.min(v,s)].map(m=>project([x+m*dx,y+m*dy]));
          setAttributes(l,{x1:ends[0][0],y1:ends[0][1],x2:ends[1][0],y2:ends[1][1]});
        });
        title.textContent=names[i]+' · '+(t!==k?'moving':k===0?'start':k===last?'match':path[k-1].name);
        note.textContent=t!==k&&!matching&&i===2?'Tilted paper seen from above':
          matching?(i===1&&t>=2?'Legs 4 and 2':i===1&&t>1?'Scaling both legs':'Legs 2 and 1'):
          'AB = 3 · DC = 2 · angle A = 90°';
      }
      function move(now) {
        const time=Math.max(0,(now-begin)/1000);
        const fraction=Math.min(1,time/Math.max(.15,Math.abs(k-from)));
        draw(fraction===1?k:from+(k-from)*fraction*fraction*(3-2*fraction));
        if(fraction<1)frame=requestAnimationFrame(move);
        else settled();
      }
      const begin=performance.now();
      const moving=animate&&from!==k&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      if(k!==last)next.textContent=path[k].name+(matching?' next':' now');
      next.disabled=k===last;
      back.disabled=k===0;
      const values=coords(k).map(([x,y],j)=>(matching?'PQR':'ABCD')[j]+'('+x+', '+y+')').join(', ').replaceAll('-','−');
      const directions=matching?
        (i?'Turn 90° counterclockwise about the origin, double about the origin, then move 6 right and 6 down.':
          'Turn 90° counterclockwise about the origin, then move 4 right and 4 down.'):
        ['Move 4 left and 3 down.','Turn 90° counterclockwise about the origin.','Flip across the y-axis. The fold looks narrower while tilted.'][i];
      function settled() {
        if(k===last)next.textContent='Matched';
        ctx.current.textContent=names[i]+' · step '+k+' of '+last+'. '+directions+(matching?
          (k===last?(i?' Similar at twice the size.':' Congruent.'):''):' The two extended lines stay parallel.');
        ctx.equation.textContent=values;
        if(announce)ctx.status.textContent=ctx.current.textContent+' '+values;
        ctx.setResetAvailable(i!==0||k!==0);
      }
      if(moving) {
        if(k===last)next.textContent='Moving…';
        ctx.current.textContent=names[i]+' · moving to step '+k+' of '+last+'.';
        ctx.equation.textContent='Destination · '+values;
        ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
        ctx.setResetAvailable(true);
        frame=requestAnimationFrame(move);
      }else{
        draw(k);
        settled();
      }
    }
    show(0,0,false);
    return ()=>show(0,0);
  }
  return {
    move:{title:'Trace the window',instruction:'Choose a move, then apply it. Follow the solid window toward the dashed target. The dot marks A. Switching moves returns to the start.',setup:ctx=>plot(ctx,false)},
    sequence:{title:'Reach a target',instruction:'Match the long dashes one move at a time. Dots outline the start. The dot marks P. Switching targets returns to the start.',setup:ctx=>plot(ctx,true)}
  };
}
