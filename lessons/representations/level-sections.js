export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950', teal='#08656b', rust='#944714', pale='#d3ede9', sand='#ffe0bc';
  function drawing(ctx,h) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 340 '+h,'aria-hidden':'true'});
    function text(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    function polygon(fill) {
      return svg(g,'polygon',{stroke:ink,fill,'stroke-width':1.8});
    }
    function line(dashed=false) {
      return svg(g,'line',{stroke:ink,'stroke-width':1.8,'stroke-dasharray':dashed?'5 3':'none'});
    }
    function action(name,fn) {
      const b=button(ctx.actions,'step',name);
      b.addEventListener('click',fn);
      return b;
    }
    function report(words,formula,changed,announce) {
      ctx.current.textContent=words;
      ctx.equation.textContent=formula;
      ctx.setResetAvailable(changed);
      if (announce) ctx.status.textContent=words+' '+formula;
    }
    return {g,text,polygon,line,action,report};
  }
  const draw=(p,...ps)=>p.setAttribute('points',ps.join(' '));
  const connect=(l,[x1,y1],[x2,y2])=>setAttributes(l,{x1,y1,x2,y2});
  function slice(ctx) {
    const {g,text,polygon,line,action,report}=drawing(ctx,413);
    const title=text(170,22,'');
    // One unit projects to (30,0), (15,-9) or (0,-30).
    const square=(z,scale)=>[[-3,-2],[3,-2],[3,2],[-3,2]].map(([x,y])=>
      [170+(30*x+15*y)*scale,243-9*y*scale-30*z]);
    const base=square(0,1);
    const uprights=base.map((_,i)=>line(i===3));
    const floor=polygon('none');
    draw(floor,...base);
    floor.setAttribute('stroke-dasharray','5 3');
    const top=polygon('none');
    const cut=polygon(sand);
    cut.setAttribute('stroke',rust);
    const front=[line(),line()];
    const near=line();
    const point=svg(g,'circle',{r:4,fill:rust});
    text(170,294,'From above · same scale');
    const outline=svg(g,'rect',{x:110,y:306,width:120,height:80,fill:'none',stroke:ink,'stroke-dasharray':'5 3'});
    const section=svg(g,'rect',{fill:pale,stroke:teal,'stroke-width':2});
    const mark=svg(g,'circle',{cx:170,cy:346,r:4,fill:rust});
    let level=3, pyramid=false;
    const lower=action('Down 1½ cm',()=>show(level-1.5,pyramid));
    const higher=action('Up 1½ cm',()=>show(level+1.5,pyramid));
    const change=action('',()=>show(level,!pyramid));
    function show(z,peak,announce=true) {
      level=z;
      pyramid=peak;
      const ratio=peak?1-z/6:1;
      const high=square(6,peak?0:1);
      const vertices=square(z,ratio);
      title.textContent=(peak?'Pyramid':'Prism')+' · cut at '+z+' cm';
      uprights.forEach((l,i)=>connect(l,base[i],high[i]));
      draw(top,...high);
      draw(cut,...vertices);
      connect(front[0],base[0],base[1]);
      connect(front[1],base[1],base[2]);
      connect(near,base[1],high[1]);
      setAttributes(point,{cx:vertices[0][0],cy:vertices[0][1],visibility:ratio?'hidden':'visible'});
      setAttributes(section,{x:170-60*ratio,y:346-40*ratio,width:120*ratio,height:80*ratio});
      mark.setAttribute('visibility',ratio?'hidden':'visible');
      lower.disabled=z===0;
      higher.disabled=z===6;
      change.textContent=peak?'Use the prism':'Use the pyramid';
      report(title.textContent+' above the base. '+(!ratio?'At the peak the plane meets only one point.':!z?'The cutting plane coincides with the base.':
        peak?'The edge points are closer together as the cut rises. Compare with the dashed base outline below.':
          'The section matches the base. Depth is shortened in the upper picture.'),
        ratio?6*ratio+' cm × '+4*ratio+' cm = '+24*ratio*ratio+' cm²':'Area = 0 cm²',peak||z!==3,announce);
    }
    show(3,false,false);
    return ()=>show(3,false);
  }
  function join(ctx) {
    const {text,polygon,line,action,report}=drawing(ctx,400);
    // Both prisms share the same 6 by 8 footprint. Reveal both faces at the join.
    const P=(x,y,z)=>[54+22*x+12*y,354-7*y-22*z];
    const region=(fill,...corners)=>{
      const face=polygon(fill);
      draw(face,...corners);
      return face;
    };
    const base=[P(0,0,4),P(6,0,4),P(6,8,4),P(0,8,4)];
    region(pale,P(0,0,0),P(6,0,0),base[1],base[0]);
    region('#dbe9f7',P(6,0,0),P(6,8,0),base[2],base[1]);
    region(sand,...base);
    const title=text(170,23,'');
    const edges=base.map(()=>line(true));
    const bottom=polygon(sand),back=line(true),roof=polygon('#dbe9f7'),gable=polygon(pale);
    const high=text(170,389,'');
    let together=false,pose=0,frame;
    const toggle=action('',()=>show(!together,true,true));
    function show(joined,announce=true,animate=false) {
      cancelAnimationFrame(frame);
      const from=pose, to=joined?1:0;
      together=joined;
      function render(t) {
        pose=t;
        const offset=(1-t)*91;
        const shifted=base.map(([x,y])=>[x,y-offset]);
        const tips=[P(3,0,8),P(3,8,8)].map(([x,y])=>[x,y-offset]);
        edges.forEach((l,i)=>connect(l,base[i],shifted[i]));
        draw(bottom,...shifted);
        connect(back,shifted[3],tips[1]);
        back.setAttribute('visibility',t===1?'hidden':'visible');
        draw(roof,shifted[1],shifted[2],tips[1],tips[0]);
        draw(gable,shifted[0],shifted[1],tips[0]);
        for (const face of [roof,gable]) face.setAttribute('fill-opacity',.12+.88*t);
        bottom.setAttribute('stroke','#944714');
        bottom.setAttribute('visibility',t===1?'hidden':'visible');
      }
      const start=performance.now();
      function move(now) {
        const t=Math.min(1,Math.max(0,(now-start)/760));
        render(t===1?to:from+(to-from)*t*t*(3-2*t));
        if (t<1) frame=requestAnimationFrame(move);
      }
      if (animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)frame=requestAnimationFrame(move);
      else render(to);
      title.textContent=joined?'Two faces hidden':'Two matching 6 × 8 faces';
      high.textContent=joined?'Exterior area 264 cm²':'Separate area 360 cm²';
      toggle.textContent=joined?'Lift the roof':'Join the prisms';
      report(joined?'The roof bottom and the body top touch. Neither is exposed. Volume stays at 288 cm³.':
        'The lifted roof is shown with its bottom face visible through the transparent roof. It matches the top of the body. Depth is shortened.',
        joined?'360 − 2 × 48 = 264 cm²':'208 + 152 = 360 cm²',joined,announce);
    }
    show(false,false);
    return ()=>show(false);
  }
  return {
    slice:{title:'Move a horizontal cut',instruction:'Move the section up or down. Switch solids at the same level. Both top views use one scale.',setup:slice},
    join:{title:'Hide two faces',instruction:'Find the two marked rectangles. Lower the roof and see which faces disappear. Lift it again to check.',setup:join}
  };
}
