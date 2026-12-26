// Coordinates are in centimeters. x runs across the floor, y toward the
// front, z up. Project only after rotating each face about its own hinge.
export function specifications({element,button,svg}) {
  function setup(ctx,pyramid) {
    const holder=element(ctx.scene,'div','representation-diagram');
    const art=svg(holder,'svg',{viewBox:'0 0 340 366','aria-hidden':'true'});
    const ink='#223950', pale='#d3ede9', cream='#ffe0bc', blue='#dce9fa';
    const face=fill=>svg(art,'polygon',{stroke:ink,'stroke-width':1.8,fill});
    const floor=face(pale), back=face(cream), left=face(blue);
    const lid=pyramid?null:face(pale);
    const front=face(cream), right=face(blue);
    const crease=svg(art,'path',{fill:'none',stroke:ink,'stroke-width':2,'stroke-dasharray':'5 4'});
    const altitude=pyramid?svg(art,'path',{fill:'none',stroke:'#944714','stroke-width':3}):null;
    const label=svg(art,'text',{x:170,y:350});
    const halfX=pyramid?3:2, halfY=pyramid?3:1.5;
    const A=[-halfX,-halfY,0],B=[halfX,-halfY,0],C=[halfX,halfY,0],D=[-halfX,halfY,0];
    const quarter=Math.PI/2;
    function render(step) {
      // First tilt the view while the entire net is still flat.
      const tilt=Math.min(1,step), turn=tilt*Math.PI/6, pitch=quarter-tilt*Math.PI/3;
      const scale=pyramid?19:25;
      function project([x,y,z]) {
        const horizontal=x*Math.cos(turn)-y*Math.sin(turn);
        const depth=x*Math.sin(turn)+y*Math.cos(turn);
        return [170+scale*horizontal,(pyramid?165:202)+scale*(Math.sin(pitch)*depth-Math.cos(pitch)*z)];
      }
      function draw(shape,...corners) {
        shape.setAttribute('points',corners.map(project).join(' '));
      }
      function segment(a,b) { return 'M '+project(a)+' L '+project(b); }
      draw(floor,A,B,C,D);
      const progress=Math.max(0,step-1);
      const angle=pyramid?progress/2*Math.acos(-3/5):Math.min(progress,1)*quarter;
      const spread=(pyramid?5:2)*Math.cos(angle);
      const z=(pyramid?5:2)*Math.sin(angle);
      const u=halfX+spread,v=halfY+spread;
      if (pyramid) {
        draw(back,A,B,[0,-v,z]);
        draw(left,D,A,[-u,0,z]);
        draw(front,C,D,[0,v,z]);
        draw(right,B,C,[u,0,z]);
        altitude.setAttribute('d',segment([0,3,0],[0,v,z]));
      } else {
        const a=[-2,-v,z],b=[2,-v,z];
        draw(back,A,B,b,a);
        draw(left,D,A,[-u,-1.5,z],[-u,1.5,z]);
        draw(front,C,D,[-2,v,z],[2,v,z]);
        draw(right,B,C,[u,1.5,z],[u,-1.5,z]);
        // The lid rides with the back wall before it folds independently.
        const hinge=angle+Math.max(0,progress-1)*quarter;
        const y=-v-3*Math.cos(hinge),h=z+3*Math.sin(hinge);
        draw(lid,a,b,[2,y,h],[-2,y,h]);
      }
      crease.setAttribute('d',progress>0?'':segment(A,B)+segment(B,C)+segment(C,D)+segment(D,A)+
        (pyramid?'':segment([-2,-3.5,0],[2,-3.5,0])));
      label.textContent=step===0?'Flat net · view from above':step===3?'Closed model · angled view':'Angled view';
    }
    let stage=0, pose=0, frame;
    const backButton=button(ctx.actions,'step','');
    const next=button(ctx.actions,'step','');
    const forward=['Tilt the view',pyramid?'Lift the triangles':'Raise the walls',pyramid?'Join the tips':'Close the lid','Closed'];
    const reverse=['Flat net','Look straight down',pyramid?'Lower the triangles':'Lower the walls',pyramid?'Separate the tips':'Lift the lid'];
    function show(n,announce=true,animate=true) {
      cancelAnimationFrame(frame);
      stage=n;
      const from=pose, start=performance.now();
      function move(now) {
        const t=Math.min(1,Math.max(0,(now-start)/720));
        pose=from+(n-from)*t*t*(3-2*t);
        if (t===1) pose=n;
        render(pose);
        if (t<1) frame=requestAnimationFrame(move);
      }
      if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) frame=requestAnimationFrame(move);
      else {pose=n;render(n);}
      next.textContent=forward[n];
      backButton.textContent=reverse[n];
      next.disabled=n===3;
      backButton.disabled=n===0;
      const what=pyramid?[
        'A 6 cm square has one triangle on each side. The marked face height is 5 cm.',
        'All five faces still lie flat. The view shortens some edges. Use the original measurements.',
        'The four tips rise together. The marked segment stays on the front triangle.',
        'All four tips meet. The back faces are hidden, but each still contributes 15 cm².'
      ]:[
        'The lid extends beyond the back wall. Both the lid and floor measure 4 cm by 3 cm.',
        'The net is still flat. Apparent lengths change with the view. The card keeps its size.',
        'Four walls stand upright. The lid extends above the back wall.',
        'The lid meets the front edge. Count the floor and the two hidden walls too.'
      ];
      ctx.current.textContent=what[n];
      ctx.equation.textContent=pyramid?'36 + 4 × 15 = 96 cm²':'2 × (12 + 8 + 6) = 52 cm²';
      ctx.setResetAvailable(n!==0);
      if (announce) ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    next.addEventListener('click',()=>show(stage+1));
    backButton.addEventListener('click',()=>show(stage-1));
    show(0,false,false);
    return ()=>show(0,true,false);
  }
  return {
    box:{title:'Fold the box',instruction:'Follow the lid as the view tilts and the sides rise. Step back to see where each face started.',setup:ctx=>setup(ctx,false)},
    pyramid:{title:'Meet at the peak',instruction:'Watch the four tips. Follow the marked face height from the flat net to the peak and back.',setup:ctx=>setup(ctx,true)}
  };
}
