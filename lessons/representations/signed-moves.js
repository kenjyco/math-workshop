// Each half unit has the same width on both sides of zero.
export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950', teal='#08656b', rust='#944714';
  const number=n=>String(n).replace('-','−');
  const group=n=>n<0?'('+number(n)+')':number(n);
  function setup(ctx,kind) {
    const times=kind==='repeat', sub=kind==='subtract';
    const frame=element(ctx.scene,'div','representation-diagram');
    const art=svg(frame,'svg',{viewBox:'0 0 352 204','aria-hidden':'true'});
    const radius=times?5:4;
    const X=x=>176+x*150/radius;
    const line=(x1,y1,x2,y2,stroke=ink,width=2)=>svg(art,'line',{x1,y1,x2,y2,stroke,'stroke-width':width});
    function label(x,y,s) {
      const t=svg(art,'text',{x,y});
      t.textContent=s;
      return t;
    }
    const start=times?0:sub?1.5:-1.5;
    const first=times?3:sub?-2.5:2.5;
    let input=first, origin=start, frameId;
    const top=label(176,24,'');
    const heading=label(176,52,'');
    line(26,120,326,120);
    for (let i=-2*radius;i<=2*radius;i++) {
      const x=X(i/2), h=i%2?5:10;
      line(x,120-h,x,120+h);
      if (!(i%2)) label(x,151,number(i/2));
    }
    label(176,188,sub?'Degrees Celsius':times?'Total change ($)':'Balance ($)');
    const stem=line(0,82,0,120);
    stem.setAttribute('stroke-dasharray','4 3');
    const anchor=svg(art,'rect',{width:12,height:12,y:114,fill:'white',stroke:ink,'stroke-width':2});
    const legs=Array.from({length:times?3:1},()=>({
      arrow:svg(art,'path',{fill:'none','stroke-width':3,'stroke-linejoin':'round'}),
      drop:svg(art,'line',{y1:82,y2:120,'stroke-dasharray':'4 3','stroke-width':1.5})
    }));
    const dot=svg(art,'circle',{cy:120,r:6,stroke:'white','stroke-width':1.5});
    function action(name,fn) {
      const b=button(ctx.actions,'step',name);
      b.addEventListener('click',fn);
      return b;
    }
    const delta=times?1:.5, bound=times?3:2.5;
    const less=action(times?'Decrease by 1':'Decrease q by ½',()=>show(origin,input-delta));
    const more=action(times?'Increase by 1':'Increase q by ½',()=>show(origin,input+delta));
    const reverse=action(times?'Reverse the group':'Use the opposite q',()=>show(origin,-input));
    const starts=times?[]:[-1.5,0,1.5].map(n=>action('p = '+number(n),()=>show(n,input)));
    const replay=action('Replay move',()=>show(origin,input));
    function show(p,q,announce=true,animate=true) {
      cancelAnimationFrame(frameId);
      input=q;
      origin=p;
      const shift=times?-1.5*q:sub?-q:q;
      const count=times?Math.abs(q):q===0?0:1;
      const direction=Math.sign(shift), color=direction<0?rust:teal;
      const result=p+shift;
      setAttributes(stem,{x1:X(p),x2:X(p)});
      anchor.setAttribute('x',X(p)-6);
      dot.setAttribute('fill',color);
      const value=times?group(q)+' × (−1.5)':number(p)+(sub?' − ':' + ')+group(q);
      top.textContent=value+' = '+number(result);
      heading.textContent=shift===0?'No change':times?count+' '+(count===1?'step':'steps')+' of '+number(shift/count):
        'Move '+Math.abs(shift)+(shift>0?' right':' left');
      function draw(progress) {
        const size=count?shift/count:0;
        legs.forEach(({arrow,drop},i)=>{
          const fraction=Math.max(0,Math.min(1,count*progress-i));
          const a=X(p+i*size), b=X(p+(i+fraction)*size);
          const visible=fraction>0?'visible':'hidden';
          const head=Math.min(9,Math.abs(b-a)*.55);
          const h=b-direction*head;
          setAttributes(arrow,{visibility:visible,stroke:color,
            d:'M '+a+' 82 H '+b+' M '+h+' '+(82-head*.7)+' L '+b+' 82 L '+h+' '+(82+head*.7)});
          setAttributes(drop,{visibility:visible,stroke:color,x1:b,x2:b});
        });
        dot.setAttribute('cx',X(p+shift*progress));
      }
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const now=performance.now();
      function travel(time) {
        const t=Math.min(1,Math.max(0,(time-now)/(times?300*count:620)));
        draw(t);
        if (t<1) frameId=requestAnimationFrame(travel);
      }
      if (animate&&shift&&!reduced) {draw(0);frameId=requestAnimationFrame(travel);}
      else draw(1);
      less.disabled=q===-bound;
      more.disabled=q===bound;
      reverse.disabled=!q;
      replay.disabled=!shift||reduced;
      starts.forEach((b,i)=>b.setAttribute('aria-pressed',String((i-1)*1.5===p)));
      ctx.current.textContent=times?(
        !q?'Zero entries make zero change.':q>0?'Each charge moves the total left by $1.50.':
        'Undo each charge with a $1.50 move to the right.'):
        'Start at p = '+number(p)+'. '+(sub?'Subtract q = '+number(q)+' by adding '+number(-q):'Add q = '+number(q))+
          '. '+(!shift?'The endpoint equals the start.':'Travel '+Math.abs(shift)+(shift>0?' right.':' left.'));
      ctx.equation.textContent=value+(sub?' = '+number(p)+' + '+group(-q):'')+' = '+number(result);
      ctx.setResetAvailable(p!==start||q!==first);
      if (announce) ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(start,first,false,false);
    return ()=>show(start,first,true,false);
  }
  return {
    add:{title:'Add from a starting balance',instruction:'Choose the start p. Change the deposit or withdrawal q by half a dollar. Find a change that brings p to zero.',setup:ctx=>setup(ctx,'add')},
    subtract:{title:'Reverse the second move',instruction:'Keep the start p fixed and vary q. In p − q, which way does the dot move when q is negative?',setup:ctx=>setup(ctx,'subtract')},
    repeat:{title:'Apply or reverse charges',instruction:'Each entry is a charge of $1.50. Choose how many to apply or undo. Trace the change from zero.',setup:ctx=>setup(ctx,'repeat')}
  };
}
