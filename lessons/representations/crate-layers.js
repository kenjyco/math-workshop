// Receding edges are shortened. One local group is one whole 4 by 3 layer.
export function specifications({element,button,svg}) {
  function stack(ctx) {
    const frame=element(ctx.scene,'div','representation-diagram');
    const art=svg(frame,'svg',{viewBox:'0 0 320 304','aria-hidden':'true'});
    const ink='#223950';
    function label(x,y,text) {
      const t=svg(art,'text',{x,y});
      t.textContent=text;
      return t;
    }
    label(160,21,'4 × 3 cubes in each layer');
    const p=(i,j,k)=>[43+44*i+19*j,248-12*j-44*k];
    const layers=Array.from({length:3},(_,k)=>{
      const g=svg(art,'g',{});
      const face=(points,fill)=>svg(g,'polygon',{points:points.join(' '),fill,stroke:ink,'stroke-width':1.5});
      for (let i=0;i<4;i++) {
        face([p(i,0,k),p(i+1,0,k),p(i+1,0,k+1),p(i,0,k+1)],k%2?'#d3ede9':'white');
        for (let j=0;j<3;j++) face([p(i,j,k+1),p(i+1,j,k+1),p(i+1,j+1,k+1),p(i,j+1,k+1)],'#d3ede9');
      }
      for (let j=0;j<3;j++) face([p(4,j,k),p(4,j+1,k),p(4,j+1,k+1),p(4,j,k+1)],'#ffe0bc');
      return g;
    });
    const caption=label(160,282,'');
    const less=button(ctx.actions,'step','Remove a layer');
    const more=button(ctx.actions,'step','Add a layer');
    let count=1;
    function draw(n,announce=true,animate=false) {
      const previous=count;
      count=n;
      layers.forEach((layer,i)=>{
        for (const a of layer.getAnimations()) a.cancel();
        layer.setAttribute('visibility',i<n?'visible':'hidden');
        if (animate && i===Math.max(previous,n)-1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const frames=[{transform:'translateY(-42px)',opacity:0,visibility:'visible'},
                        {transform:'translateY(0)',opacity:1,visibility:'visible'}];
          layer.animate(n>previous?frames:frames.reverse(),{duration:450,easing:'ease-in-out'});
        }
      });
      less.disabled=n===1;
      more.disabled=n===3;
      caption.textContent=n+' × 12 = '+12*n+' small cubes';
      ctx.current.textContent='Height '+n/2+' ft. Each small cube occupies ⅛ ft³. '+(n===3?'The crate is full.':
        n===2?'One layer of space remains.':'This is the bottom layer. Two more fit above it.');
      ctx.equation.textContent=12*n+' × ⅛ = '+1.5*n+' ft³';
      ctx.setResetAvailable(n!==1);
      if (announce) ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    less.addEventListener('click',()=>draw(count-1,true,true));
    more.addEventListener('click',()=>draw(count+1,true,true));
    draw(1,false);
    return ()=>draw(1);
  }
  return {stack:{title:'Pack the crate',instruction:'Add or remove a whole layer. Each edge of a small cube is half a foot. Slanting edges show depth.',setup:stack}};
}
