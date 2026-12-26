// Each path is a rigid circular sector. Only the center and heading change
// during a rearrangement. Radius and arc length stay fixed.
export function specifications({element,button,svg}) {
  function arrange(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 316','aria-hidden':'true'});
    const R=87,ink='#223950';
    const top=svg(g,'text',{x:176,y:23});
    const guide=svg(g,'path',{stroke:ink,fill:'none','stroke-width':2});
    const pieces=Array.from({length:64},(_,i)=>svg(g,'path',{
      fill:i%2?'#ffe0bc':'#d3ede9',stroke:ink,'stroke-linejoin':'round'
    }));
    const bottom=svg(g,'text',{x:176,y:297});
    let count=8, arranged=false, pose=0, frame;
    const change=button(ctx.actions,'step','');
    const options=[8,16,32,64].map(n=>{
      const b=button(ctx.actions,'step',n+' sectors');
      b.addEventListener('click',()=>{if (n!==count)show(n,arranged);});
      return b;
    });
    function show(n,strip,announce=true,animate=false) {
      cancelAnimationFrame(frame);
      const from=pose,to=strip?1:0;
      count=n;
      arranged=strip;
      const w=R*Math.sin(Math.PI/n), h=R*Math.cos(Math.PI/n);
      pieces.forEach((piece,i)=>{
        piece.setAttribute('visibility',i<n?'visible':'hidden');
        piece.setAttribute('stroke-width',n<=16?1.6:n===32?1.1:.75);
        piece.setAttribute('d','M 0 0 L '+(-w)+' '+(-h)+' A 87 87 0 0 1 '+w+' '+(-h)+' Z');
      });
      function draw(t) {
        pose=t;
        pieces.slice(0,n).forEach((piece,i)=>{
          const x=176+t*(i-(n-1)/2)*w,y=152+t*(i%2?-1:1)*h/2;
          const start=360*i/n,target=i%2?180:0;
          const rotation=start+t*((target-start+540)%360-180);
          piece.setAttribute('transform','translate('+x+' '+y+') rotate('+rotation+')');
        });
        guide.setAttribute('d',t===1?'M '+(176-(n-1)*w/2)+' 224 v 7 h '+n*w+' v -7':'');
        bottom.textContent=t===1?'Arcs total half the rim':t===0?'Radius 3 m':'Moving the same pieces';
      }
      const start=performance.now();
      function move(now) {
        const t=Math.min(1,Math.max(0,(now-start)/1120));
        draw(t===1?to:from+(to-from)*t*t*(3-2*t));
        if (t<1) frame=requestAnimationFrame(move);
      }
      if (animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches) frame=requestAnimationFrame(move);
      else draw(to);
      top.textContent=n+' sectors of '+360/n+'° each';
      options.forEach((b,i)=>b.setAttribute('aria-pressed',String(8*2**i===n)));
      change.textContent=strip?'Rebuild the circle':'Alternate the sectors';
      ctx.current.textContent=top.textContent+'. '+(strip?n/2+' arcs on each long edge. The strip is nearly rectangular. More sectors make the scallops shallower.':
        'Every sector reaches from the center to the rim. The pieces together make a full turn.');
      ctx.equation.textContent=strip?'Half the rim = 3π m. Area = 3π × 3 = 9π m².':'C = 6π m. Area = 9π m².';
      ctx.setResetAvailable(strip||n!==8);
      if (announce) ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    change.addEventListener('click',()=>show(count,!arranged,true,true));
    show(8,false,false);
    return ()=>show(8,false);
  }
  return {arrange:{title:'Follow the rim',instruction:'Rearrange the circle. Compare the curves at 8 and 64 sectors. Find the straight radius at either end.',setup:arrange}};
}
