// Reuse the actual sticker and stamp-strip arrangements while changing which
// collection the expression names. Every piece has a fixed place and identity.
const ink='#243850',teal='#145f70',gold='#9a4b14';
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export function specifications(ui) {
  const {svg,element,button}=ui;
  function drawing(scene,width,height) {
    const frame=element(scene,'div','representation-diagram');
    frame.style.maxWidth='24rem';
    return svg(frame,'svg',{viewBox:`0 0 ${width} ${height}`,'aria-hidden':'true'});
  }
  function rectangle(g,x,y,width,height,fill='white',stroke=ink) {
    return svg(g,'rect',{x,y,width,height,fill,stroke,'stroke-width':1.2,rx:2});
  }
  function label(g,x,y,name,size,anchor='middle') {
    const t=svg(g,'text',{x,y});
    t.style.cssText=`font-size:${size}px;text-anchor:${anchor}`;
    t.textContent=name;return t;
  }
  function control(parent,name,handler) {
    const b=button(parent,'step',name);b.addEventListener('click',handler);return b;
  }
  function report(ctx,description,equation,changed,speak) {
    ctx.current.textContent=description;ctx.equation.textContent=equation;
    if(speak)ctx.status.textContent=description+' '+equation;
    ctx.setResetAvailable(changed);
  }
  function cabinets(ctx) {
    const art=drawing(ctx.scene,180,306);
    const marks=[];
    for(let c=0;c<2;c++) {
      const row=svg(art,'g',{transform:`translate(12 ${22+148*c})`});
      label(row,78,-5,'Cabinet '+(c+1),12);
      rectangle(row,0,0,156,124,'#f5f8f5');
      for(let j=0;j<3;j++) {
        rectangle(row,8,8+30*j,120,24);
        for(let n=0;n<7;n++) {
          const x=18+n*14,y=20+j*30;
          const kind=n<4?'B':n<6?'R':'G';
          const marker=svg(row,'g',{});
          svg(marker,'circle',{cx:x,cy:y,r:5.8,stroke:ink,'stroke-width':.8,fill:{B:'#cce7ee',R:'#f9d9c5',G:'#d5ead4'}[kind]});
          label(marker,x,y+2.7,kind,7.5);
          marks.push({marker,level:c?5:j?3:n===6?2:1});
        }
      }
      for(let n=0;n<5;n++) {
        const x=18+n*14,y=109;
        const marker=svg(row,'g',{});
        svg(marker,'circle',{cx:x,cy:y,r:5.8,stroke:ink,'stroke-width':.8,fill:'#f7db8b'});
        label(marker,x,y+2.7,'L',7.5);
        marks.push({marker,level:c?5:4});
      }
      label(row,92,113,'loose',11,'start');
    }
    const focus=rectangle(art,0,0,0,0,'none',teal);
    focus.setAttribute('stroke-width',2.7);
    // Each frame bounds exactly the indicated marks. In the two-cabinet view
    // the outer frame includes both container labels and every loose sticker.
    const boxes=[[22,32,85,21],[22,32,85,21],[22,32,100,21],[17,27,129,90],[9,19,162,130],[5,3,170,295]];
    const steps=[
      ['Count blue and red in this box','Each cabinet has three boxes and five loose gold stickers. Follow the first box.','2 × {3 × [(4 + 2) + 1] + 5}'],
      ['Include the green sticker','The four blue and two red stickers in one box give 6 stickers before green.','2 × {3 × [6 + 1] + 5}'],
      ['Count three boxes in one cabinet','Include the green sticker. Each box now holds 7 stickers.','2 × {3 × 7 + 5}'],
      ['Include the five loose stickers','Three boxes give 3 × 7 = 21 boxed stickers in the first cabinet. The loose stickers are outside the boxes.','2 × {21 + 5}'],
      ['Count both cabinets','The 21 boxed stickers and 5 loose stickers give 26 stickers per cabinet.','2 × 26'],
      ['Both cabinets counted','Both identical cabinets are counted. Six boxes hold 42 stickers and 10 more are loose.','2 × 26 = 52 stickers']
    ];
    let stage=0,animation=null,drawn=boxes[0];
    const forward=control(ctx.actions,steps[0][0],()=>show(stage+1));
    const back=control(ctx.actions,'Back one counting step',()=>show(stage-1));
    function paint(box) {
      drawn=box;
      ['x','y','width','height'].forEach((k,i)=>focus.setAttribute(k,box[i]));
    }
    function show(s,speak=true,immediate=false) {
      if(s<0 || s>=steps.length)return;
      stage=s;
      if(animation!==null)cancelAnimationFrame(animation);
      animation=null;
      marks.forEach(({marker,level})=>marker.setAttribute('opacity',!s || level<=s?1:.55));
      focus.style.visibility=s?'visible':'hidden';
      focus.setAttribute('stroke-width',s===1?1.8:2.7);
      const from=drawn,to=boxes[s];
      if(immediate || reduced() || !s)paint(to);
      else {
        const start=performance.now();
        function tick(now) {
          const t=reduced()?1:Math.min(1,(now-start)/360),e=t*t*(3-2*t);
          paint(to.map((v,i)=>from[i]+(v-from[i])*e));
          animation=t===1?null:requestAnimationFrame(tick);
        }
        animation=requestAnimationFrame(tick);
      }
      forward.textContent=steps[s][0];forward.disabled=s===5;back.disabled=s===0;
      report(ctx,steps[s][1],steps[s][2],s!==0,speak);
    }
    show(0,false,true);
    return ()=>show(0,true,true);
  }
  function copies(ctx) {
    const group=element(ctx.scene,'div','representation-actions');
    group.setAttribute('role','group');group.setAttribute('aria-label','Choose how many sheets');
    element(group,'strong','','Choose how many sheets').style.flexBasis='100%';
    const art=drawing(ctx.scene,170,127);
    function strips(parent,y) {
      rectangle(parent,18,y,56,12,'#d1e9e8');rectangle(parent,74,y,34,12,'#ffe0ca');
      label(parent,46,y+9.6,'28',9);label(parent,91,y+9.6,'17',9);
    }
    strips(art,10);label(art,114,20,'Reference',10,'start');
    const lanes=Array.from({length:4},(_,i)=>{
      const y=36+20*i;
      const slot=rectangle(art,18,y,90,12,'none','#91a4a6');slot.setAttribute('stroke-dasharray','2 3');
      const sheet=svg(art,'g',{});
      strips(sheet,y);label(sheet,114,y+9.5,'Copy '+(i+1),10,'start');
      return {sheet,slot};
    });
    let count=4;
    const choices=[0,1,2,4];
    const buttons=choices.map(n=>control(group,`${n} ${n===1?'sheet':'sheets'}`,()=>show(n)));
    function show(n,speak=true,immediate=false) {
      const old=count;
      count=n;
      lanes.forEach(({sheet,slot},i)=>{
        const before=getComputedStyle(sheet).opacity;
        sheet.getAnimations().forEach(a=>a.cancel());
        const on=i<n;
        sheet.style.opacity=on?'1':'0';slot.style.visibility=on?'hidden':'visible';
        if(!immediate && !reduced() && on!==(i<old))sheet.animate(
          [{opacity:before},{opacity:on?1:0}],{duration:270,easing:'ease-in-out'});
      });
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(choices[i]===n)));
      const sentence={0:'No sheets in the packet. The reference sheet stays on top.',1:'One packet sheet has the same stamp count as the reference.',2:'Two complete sheets have twice as many stamps as the reference.',4:'Four complete sheets have four times as many stamps as the reference.'};
      report(ctx,sentence[n],`${n} × (28 + 17)`,n!==4,speak);
    }
    show(4,false,true);
    return ()=>show(4,true,true);
  }
  return {
    'count-sticker-cabinets':{title:'Count from one box to two cabinets',instruction:'Which pieces belong to the next group? Follow the outline and check which number replaces that group in the expression.',setup:cabinets},
    'copy-whole-sheets':{title:'Choose complete sheets for a packet',instruction:'Predict which strips the packet will hold. Choose its sheet count and compare it with the reference sheet on top.',setup:copies}
  };
}
