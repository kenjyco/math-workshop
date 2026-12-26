export function specifications({element,button,svg,setAttributes}) {
  function sign(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 178','aria-hidden':'true'});
    const ink='#223950',teal='#08656b';
    const formula=svg(g,'text',{x:176,y:25});
    svg(g,'line',{x1:17,y1:89,x2:335,y2:89,stroke:ink,'stroke-width':2});
    for(let i=-4;i<=4;i++){
      const x=176+35*i;
      svg(g,'line',{x1:x,y1:81,x2:x,y2:97,stroke:ink,'stroke-width':2});
      svg(g,'text',{x,y:123}).textContent=String(i).replace('-','−');
    }
    const segment=svg(g,'line',{y1:89,y2:89,stroke:teal,'stroke-width':5});
    const heads=[-1,1].map(d=>svg(g,'path',{d:'M'+(176+d*149)+' 81 l'+(10*d)+' 8 l'+(-10*d)+' 8',fill:'none',stroke:teal,'stroke-width':4}));
    const end=svg(g,'circle',{cy:89,r:7,fill:'white',stroke:ink,'stroke-width':2});
    const answer=svg(g,'text',{x:176,y:162});
    const choices=['k = 2','k = −2','k = 0','k = 1','k = −1'].map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      const k=[2,-2,0,1,-1][i],x=k?176+140/k:176;
      setAttributes(segment,{x1:k<0?x:17,x2:k>0?x:335});
      heads.forEach((p,j)=>p.setAttribute('visibility',!k||j===Number(k<0)?'visible':'hidden'));
      setAttributes(end,{cx:x,visibility:k?'visible':'hidden'});
      formula.textContent=['2x','−2x','0x','x','−x'][i]+' + 3 < 7';
      const math=k?'x '+(k>0?'< ':'> ')+String(4/k).replace('-','−'):'All real numbers';
      answer.textContent=math;
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      const words=k?(k<0?'Division reverses the order.':'Division keeps the order.')+' The endpoint is excluded.':'The test 3 < 7 always holds.';
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {sign:{title:'Change the coefficient',instruction:'Before choosing a new k in kx + 3 < 7, predict the endpoint and direction of the ray. What if k is zero? Choose k to check.',setup:sign}};
}
