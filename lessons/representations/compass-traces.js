export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950',teal='#08656b',rust='#944714';
  function compass(ctx,polygon) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 389','aria-hidden':'true'});
    const tau=2*Math.PI;
    const paths=Array.from({length:12},()=>svg(g,'path',{fill:'none','stroke-linejoin':'round'}));
    const marks=Array.from({length:10},()=>svg(g,'circle',{r:5,fill:'#ffe0bc',stroke:ink,'stroke-width':2}));
    const labels=marks.map(()=>svg(g,'text',{}));
    const arm=svg(g,'line',{stroke:ink,'stroke-width':2,'stroke-dasharray':'5 3'});
    const tip=svg(g,'circle',{r:4,fill:ink});
    const title=svg(g,'text',{x:176,y:24});
    const note=svg(g,'text',{x:176,y:374});
    let mode=0,step=0,frame,position=0;
    const names=polygon?['Six steps','Square']:['Radius AB','Half AB','Less than half'];
    const six=['Mark B','Mark C','Mark D','Mark E','Mark F','Check A','Join six sides','Join A, C and E'];
    const square=['Draw JL','Strike from J','Strike from L','Draw KM','Join four sides'];
    const choices=names.map((s,i)=>action(s,()=>{if(i!==mode)show(i,0);}));
    const back=action('Back one step',()=>show(mode,step-1,true,true));
    const next=action('',()=>show(mode,step+1,true,true));
    function action(s,fn) {
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',fn);
      return b;
    }
    function show(i,k,announce=true,animate=false) {
      cancelAnimationFrame(frame);
      const start=position,begin=performance.now();
      mode=i;step=k;
      const steps=polygon?(i?square:six):['Draw circle at A','Draw circle at B',...(!i?['Join U and V']:[])];
      const status=polygon?(i?['Start at J on a circle centered at O.','JL is a diameter.','Keep the compass opening fixed.','Two equal arcs cross twice.','The perpendicular bisector gives diameter KM.','All four chords match. Each corner measures 90°.']:
        ['Start at A with the radius as the compass opening.','AB equals the radius.','BC equals the radius.','D lies opposite A.','E is four steps from A.','F is one step short of a full turn.','The sixth step returns to A.','Six equal sides, six equal angles.','Every other vertex gives an equilateral triangle.']):
        ['Choose an opening for both centers.','Every point on this circle is the chosen distance from A.',
          ['Two crossings are equally far from A and B.','The circles touch at M. One point cannot determine a line.','The circles do not meet.'][i],
          'Their connecting line bisects AB at right angles.'];
      const facts=polygon?(i?['Circle and center','J, O and L in line','Opening greater than OJ','Two crossings','Four 90° angles','Four equal sides'][k]:
        'At O, '+(k<7?k+' × 60° = '+60*k+'°':k===7?'6 × 60° = 360°':'3 × 120° = 360°')):
        ['r = AB','r = AB/2','r = 3AB/8'][i]+(k===3?', AM = MB':'');
      function draw(t,moving) {
        position=t;
        let count=0,n=0,pointing=false;
        const part=j=>Math.max(0,Math.min(1,t-j));
        function mark([cx,cy],s,dx=0,dy=0){
          setAttributes(marks[n],{cx,cy,visibility:'visible'});
          setAttributes(labels[n],{x:cx+dx,y:cy+dy,visibility:s?'visible':'hidden'});
          labels[n++].textContent=s;
        }
        function path(pts,stroke,w=2.5,dash='none'){
          setAttributes(paths[count++],{d:'M'+pts.join(' L'),stroke,'stroke-width':w,'stroke-dasharray':dash,visibility:'visible'});
        }
        function sweep(center,r,a,b,f,color) {
          if(!f)return;
          const at=q=>[center[0]+r*Math.cos(q),center[1]+r*Math.sin(q)];
          const end=a+f*(b-a);
          path(Array.from({length:241},(_,j)=>at(a+(end-a)*j/240)),color);
          if(moving&&f<1){
            pointing=true;
            const [x1,y1]=center,[x2,y2]=at(end);
            setAttributes(arm,{x1,y1,x2,y2,visibility:'visible'});
            setAttributes(tip,{cx:x2,cy:y2,visibility:'visible'});
          }
        }
        function trace(pts,f,color,width=3,dash='none') {
          if(!f)return;
          const length=f*(pts.length-1),m=Math.min(pts.length-2,Math.floor(length));
          const end=pts[m].map((u,j)=>u+(length-m)*(pts[m+1][j]-u));
          path([...pts.slice(0,m+1),end],color,width,dash);
        }
        if(!polygon){
          const a=[124,186],b=[228,186],r=[104,52,39][i],h=Math.sqrt(Math.max(0,r*r-52*52));
          path([a,b],ink);mark(a,'A',i?0:-16,25);mark(b,'B',i?0:16,25);
          sweep(a,r,0,tau,part(0),teal);
          sweep(b,r,Math.PI,3*Math.PI,part(1),rust);
          if(t>=2&&!i){mark([176,186-h],'U',17,-23);mark([176,186+h],'V',17,35)}
          if(t>=2&&i===1)mark([176,186],'M',0,43);
          if(t>=3)mark([176,186],'M',-15,26);
          trace([[176,47],[176,327]],part(2),ink);
          if(t>=3)path([[176,171],[191,171],[191,186]],ink,2);
        }else{
          const o=[176,186],r=115;
          sweep(o,r,0,tau,1,ink);
          mark(o,'O',-17,19);
          const pt=(j,m)=>[176+r*Math.sin(tau*j/m),186-r*Math.cos(tau*j/m)];
          function vertex(j,m){
            const [u,v]=pt(j,m);
            mark([u,v],(m===6?'ABCDEF':'JKLM')[j],(u-176)*.2,5+(v-186)*.2);
          }
          vertex(0,i?4:6);
          if(!i){
            const p=Array.from({length:6},(_,j)=>pt(j,6));
            for(let j=0;j<6;j++){
              const angle=Math.PI/6+j*Math.PI/3;
              sweep(p[j],r,angle-.2,angle+.2,part(j),rust);
              if(t>=j+1&&j<5)vertex(j+1,6);
            }
            trace([...p,p[0]],part(6),teal,3);
            trace([p[0],p[2],p[4],p[0]],part(7),rust,3,'7 3');
          }else{
            const p=Array.from({length:4},(_,j)=>pt(j,4));
            trace([p[0],p[2]],part(0),teal);
            if(t>=1)vertex(2,4);
            sweep(p[0],138,.76,Math.PI-.76,part(1),rust);
            sweep(p[2],138,-.76,-Math.PI+.76,part(2),rust);
            if(t>=3)for(const s of [-1,1])mark([176+s*Math.sqrt(138**2-r**2),186],'');
            trace([p[3],p[1]],part(3),teal);
            if(t>=4){vertex(1,4);vertex(3,4)}
            trace([...p,p[0]],part(4),ink);
          }
        }
        for(let j=count;j<paths.length;j++)paths[j].setAttribute('visibility','hidden');
        for(let j=n;j<marks.length;j++)for(const el of [marks[j],labels[j]])el.setAttribute('visibility','hidden');
        if(!pointing)for(const el of [arm,tip])el.setAttribute('visibility','hidden');
        title.textContent=names[i];
        note.textContent=moving?'Tracing the construction':facts;
      }
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      back.disabled=k===0;next.disabled=k===steps.length;
      next.textContent=steps[k]||'Complete';
      function report(words,math,changed){
        ctx.current.textContent=words;
        ctx.equation.textContent=math;
        ctx.setResetAvailable(changed);
        if(announce)ctx.status.textContent=words+' '+math;
      }
      function finish(){draw(k,false);report(status[k],facts,!!(i||k))}
      if(!animate||start===k||matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
      report('Tracing toward step '+k+'.',names[i],true);
      function advance(now){
        const f=Math.max(0,now-begin)/(980*Math.max(.15,Math.abs(k-start)));
        if(f>=1){finish();return}
        draw(start+f*(k-start),true);
        frame=requestAnimationFrame(advance);
      }
      frame=requestAnimationFrame(advance);
    }
    show(0,0,false);
    return ()=>show(0,0);
  }
  return {
    bisect:{title:'Test the compass opening',instruction:'Choose the opening first. Draw the two circles. How many points can guide the straightedge?',setup:ctx=>compass(ctx,false)},
    inscribe:{title:'Trace an inscription',instruction:'For six steps, follow the compass tip to each new crossing. For a square, use equal arcs to make the second diameter. Switching figures clears the marks.',setup:ctx=>compass(ctx,true)}
  };
}
