export function specifications({element,button,svg,setAttributes}) {
  const teal='#08656b',ink='#223950',rust='#944714';
  function plot(ctx,rate) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 356','aria-hidden':'true'});
    function label(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    const title=label(176,24,''),units=label(176,345,'');
    const grid=svg(g,'g',{});
    const curve=svg(g,'path',{stroke:teal,'stroke-width':3,fill:'none'});
    const secant=svg(g,'line',{stroke:rust,'stroke-width':3,'stroke-dasharray':'6 4'});
    const marks=svg(g,'g',{});
    const options=rate?['1 to 3 s','0 to 3 s','2 to 4 s','1.5 to 3.5 s','0.5 to 2.5 s']:['Tank','Tickets'];
    const controls=options.map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      const tickets=!rate&&i===1;
      const nx=tickets||rate?4:6,ny=tickets?3:4,step=rate?4:tickets?5:6;
      const x=u=>55+264*u/nx,y=v=>285-240*v/(ny*step);
      grid.replaceChildren();
      marks.replaceChildren();
      function dot(a,b) {
        svg(marks,'circle',{cx:x(a),cy:y(b),r:5,stroke:ink,fill:rate?'#ffe0bc':teal});
      }
      for(let k=0;k<=nx;k++){
        svg(grid,'line',{x1:x(k),x2:x(k),y1:45,y2:285,stroke:k?'#bbcbd4':ink});
        svg(grid,'text',{x:x(k),y:311}).textContent=k;
      }
      for(let k=0;k<=ny;k++){
        const pos=y(k*step);
        svg(grid,'line',{x1:55,x2:319,y1:pos,y2:pos,stroke:k?'#bbcbd4':ink});
        svg(grid,'text',{x:28,y:pos+5}).textContent=k*step;
      }
      let words,math;
      secant.setAttribute('visibility',rate?'visible':'hidden');
      curve.setAttribute('visibility',tickets?'hidden':'visible');
      if(rate){
        title.textContent='Distance (m)';
        units.textContent='Time (s)';
        curve.setAttribute('d','M55 285 Q187 285 319 45');
        const [a,b]=[[1,3],[0,3],[2,4],[1.5,3.5],[.5,2.5]][i];
        setAttributes(secant,{x1:x(a),y1:y(a*a),x2:x(b),y2:y(b*b)});
        dot(a,a*a);dot(b,b*b);
        const gain=b*b-a*a;
        words='From '+a+' to '+b+' seconds the cart travels '+gain+' meters.';
        math='('+b*b+' − '+a*a+') / ('+b+' − '+a+') = '+gain/(b-a)+' m/s';
      }else if(tickets){
        title.textContent='Price ($)';
        units.textContent='Tickets';
        [5,10,15,15].forEach((v,k)=>dot(k+1,v));
        words='Only four ticket counts are allowed. Two outputs coincide.';
        math='g(3) = g(4) = $15';
      }else{
        title.textContent='Water (L)';
        units.textContent='Time (min)';
        curve.setAttribute('d','M55 45 L319 285');
        dot(0,24);dot(6,0);dot(2.5,14);
        words='Every time from zero to six minutes is allowed, including 2.5 minutes.';
        math='f(2.5) = 14 L';
      }
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {
    readings:{title:'Which inputs work?',instruction:'Switch situations. Check the axis units and whether you may read between dots.',setup:ctx=>plot(ctx,false)},
    secant:{title:'Compare intervals',instruction:'Choose the start and finish. Read the rise and run of the dashed segment on the same curve.',setup:ctx=>plot(ctx,true)}
  };
}
