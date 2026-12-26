export function specifications({element,button,svg,setAttributes}) {
  function shift(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 393','aria-hidden':'true'});
    const ink='#223950';
    const x=n=>99+44*n,y=n=>290-12*n;
    const text=(x,y,t)=>svg(g,'text',{x,y}).textContent=String(t).replace('-','−');
    text(176,22,'Output');
    for(let u=-1;u<=5;u++){
      svg(g,'line',{x1:x(u),x2:x(u),y1:50,y2:338,stroke:u?'#bbcbd5':ink});
      text(x(u),360,u);
    }
    for(let u=-4;u<=20;u+=4){
      svg(g,'line',{x1:55,x2:319,y1:y(u),y2:y(u),stroke:u?'#bbcbd5':ink,'stroke-width':u?1:2});
      text(29,y(u)+5,u);
    }
    text(176,386,'Input');
    const curve=svg(g,'path',{fill:'none',stroke:'#08656b','stroke-width':3});
    const roots=[0,1].map(()=>svg(g,'circle',{cy:y(0),stroke:ink,r:6,fill:'#ffe0bc','stroke-width':2}));
    const choices=[9,1,0,-1,-4].map(h=>{
      const b=button(ctx.actions,'step','h = '+String(h).replace('-','−'));
      b.addEventListener('click',()=>show(h));
      return {b,h};
    });
    function show(h,announce=true) {
      curve.setAttribute('d','M55 '+y(h+9)+' Q187 '+y(h-9)+' 319 '+y(h+9));
      const gap=Math.sqrt(Math.abs(h));
      roots.forEach((r,i)=>setAttributes(r,{cx:x(2+(i?1:-1)*gap),visibility:h<0||(!h&&!i)?'visible':'hidden'}));
      choices.forEach(c=>c.b.setAttribute('aria-pressed',String(c.h===h)));
      const words=h>0?'No horizontal intercepts. The roots are nonreal.':h===0?'One horizontal intercept. The root is repeated.':'Two distinct horizontal intercepts.';
      const solutions=h===0?'2 twice':h<0?(2-gap)+' and '+(2+gap):'2 ± '+(gap===1?'':gap)+'i';
      const math='D = '+String(-4*h).replace('-','−')+'. Roots · '+solutions+'.';
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(h!==9);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(9,false);
    return ()=>show(9);
  }
  return {shift:{title:'Vary the vertex height',instruction:'Choose h in y = (x − 2)² + h. Look for marked horizontal intercepts in this window.',setup:shift}};
}
