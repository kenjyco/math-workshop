export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950',rust='#944714',teal='#08656b';
  function diagram(ctx,h) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 354 '+h,'aria-hidden':'true'});
    function text(x,y,s) {
      const node=svg(g,'text',{x,y});
      node.textContent=s;
      return node;
    }
    function action(name,fn) {
      const b=button(ctx.actions,'step',name);
      b.addEventListener('click',fn);
      return b;
    }
    function report(words,math,changed,announce) {
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(changed);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    return {g,text,action,report};
  }
  function pours(ctx) {
    const {g,text,action,report}=diagram(ctx,340);
    text(177,23,'Side views · radius 3 cm');
    text(85,64,'One scoop');
    text(263,64,'Cup');
    svg(g,'polygon',{points:'22,87 148,87 85,255',stroke:ink,'stroke-width':2,fill:'#ffe0bc'});
    svg(g,'line',{x1:85,x2:85,y1:87,y2:255,stroke:ink,'stroke-width':2,'stroke-dasharray':'4 3'});
    const fill=svg(g,'rect',{x:200,width:126,fill:'#d3ede9'});
    const level=svg(g,'line',{x1:200,x2:326,stroke:teal,'stroke-width':4});
    svg(g,'rect',{x:200,y:87,width:126,height:168,fill:'none',stroke:ink,'stroke-width':2});
    for(const y of [143,199])svg(g,'line',{x1:200,x2:326,y1:y,y2:y,stroke:ink,'stroke-width':2,'stroke-dasharray':'5 4'});
    text(85,284,'24π cm³');
    const amount=text(263,284,'');
    const note=text(177,322,'');
    let count=0;
    const less=action('Remove one scoop',()=>show(count-1));
    const more=action('Add one scoop',()=>show(count+1));
    function show(n,announce=true) {
      count=n;
      const y=255-56*n;
      setAttributes(fill,{y,height:n*56});
      setAttributes(level,{y1:y,y2:y,visibility:n?'visible':'hidden'});
      const height=['0','2⅔','5⅓','8'][n];
      amount.textContent=n?n*24+'π cm³':'0 cm³';
      note.textContent='Water depth '+height+' cm';
      less.disabled=n===0;
      more.disabled=n===3;
      report(n+' full '+(n===1?'scoop':'scoops')+'. The cup is '+['empty','one third full','two thirds full','full'][n]+'. '+note.textContent+'.',
        n+' × 24π cm³ = '+amount.textContent,n!==0,announce);
    }
    show(0,false);
    return ()=>show(0);
  }
  function caps(ctx) {
    const {g,text,action,report}=diagram(ctx,422);
    const title=text(177,23,'');
    const center=svg(g,'rect',{fill:'#d3ede9',stroke:ink,'stroke-width':2});
    const target=svg(g,'circle',{cx:177,cy:306,fill:'none',stroke:rust,'stroke-width':2,'stroke-dasharray':'5 4'});
    const ends=[-1,1].map(()=>svg(g,'path',{fill:'#ffe0bc',stroke:rust,'stroke-width':2}));
    const middle=text(177,225,'');
    const sphere=text(177,409,'');
    let doubled=false,apart=false,pose=0,frame;
    const move=action('Join the caps',()=>show(doubled,!apart,true,true));
    const scale=action('Double all lengths',()=>show(!doubled,apart));
    function show(big,split,announce=true,animate=false) {
      cancelAnimationFrame(frame);
      const from=pose,goal=split?1:0;
      doubled=big;
      apart=split;
      const k=big?2:1,r=33*k,w=88*k,volume=k**3;
      title.textContent='Radius '+3*k+' cm · middle '+8*k+' cm';
      setAttributes(center,{x:177-w/2,y:119-r,width:w,height:2*r});
      target.setAttribute('r',r);
      ends.forEach((p,i)=>p.setAttribute('d','M 0 '+(-r)+' A '+r+' '+r+' 0 0 '+i+' 0 '+r+' Z'));
      function draw(t) {
        pose=t;
        target.setAttribute('visibility',t===1?'hidden':'visible');
        const y=119+187*Math.min(1,2*t);
        const distance=w/2*Math.min(1,2-2*t);
        ends.forEach((p,i)=>p.setAttribute('transform','translate('+(177+(i?1:-1)*distance)+' '+y+')'));
        middle.textContent=t===1?'Cylinder · '+72*volume+'π cm³':t===0?'Capsule · '+108*volume+'π cm³':'';
        sphere.textContent=t===1?'Sphere · '+36*volume+'π cm³':t===0?'Can the caps fill this sphere?':'';
      }
      const start=performance.now();
      function step(now) {
        const t=Math.max(0,Math.min(1,(now-start)/1280));
        draw(t===1?goal:from+(goal-from)*t*t*(3-2*t));
        if(t<1)frame=requestAnimationFrame(step);
        else finish();
      }
      function finish() {
        report(title.textContent+'. '+(split?'The two half spheres form a sphere with the same radius.':'The ends and middle form one container.')+
          (big?' All lengths doubled, so each volume grew eightfold.':' The drawing uses one scale for both sizes.'),
          72*volume+'π + '+36*volume+'π = '+108*volume+'π cm³',big||split,announce);
      }
      move.textContent=split?'Reattach the caps':'Join the caps';
      scale.textContent=big?'Use original size':'Double all lengths';
      if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        report('Moving two hemispheres without changing their radius.','Radius = '+3*k+' cm',true);
        frame=requestAnimationFrame(step);
      }else{
        draw(goal);
        finish();
      }
    }
    show(false,false,false);
    return ()=>show(false,false);
  }
  return {
    pours:{title:'Compare equal volumes',instruction:'Each scoop holds a full cone of water. Add or remove that amount in the cylinder. Both containers are 8 cm high.',setup:pours},
    caps:{title:'Fit the two halves',instruction:'Watch the caps come together below the cylinder. Try doubling every length. These are side views at a fixed scale.',setup:caps}
  };
}
