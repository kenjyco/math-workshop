export function specifications({element,button,svg,setAttributes}) {
  function angle(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 395','aria-hidden':'true'});
    const ink='#223950',a=39,b=285,x=291;
    const label=(x,y,s)=>{const t=svg(g,'text',{x,y});t.textContent=s;return t};
    label(176,20,'Horizontal run 24 m');
    svg(g,'line',{x1:14,y1:b+16.8,x2:338,y2:b+16.8,stroke:ink,'stroke-width':2});
    svg(g,'line',{x1:a,y1:b,x2:x,y2:b,stroke:ink,'stroke-dasharray':'5 3','stroke-width':2});
    svg(g,'line',{x1:a,y1:b,x2:a,y2:b+16.8,stroke:'#944714','stroke-width':4});
    const pole=svg(g,'line',{x1:x,x2:x,y1:b+16.8,stroke:ink,'stroke-width':4});
    const sight=svg(g,'line',{x1:a,y1:b,x2:x,stroke:'#08656b','stroke-width':3});
    const arc=svg(g,'path',{fill:'none',stroke:'#944714','stroke-width':2});
    svg(g,'circle',{cx:a,cy:b,r:5,fill:ink});
    const angleText=label(119,270,'');
    const height=label(317,0,'h');
    label(94,330,'Eye at 1.6 m');
    const caption=label(176,373,'');
    const angles=[25,34,35,36,45];
    const controls=angles.map((s,i)=>{
      const c=button(ctx.actions,'step',s+'°');
      c.addEventListener('click',()=>show(i));return c;
    });
    function show(i,announce=true) {
      const degrees=angles[i],t=degrees*Math.PI/180,rise=24*Math.tan(t),top=b-rise*10.5;
      setAttributes(pole,{y2:top});setAttributes(sight,{y2:top});
      setAttributes(height,{y:(top+b)/2+5});
      arc.setAttribute('d','M89 285 A50 50 0 0 0 '+(a+50*Math.cos(t))+' '+(b-50*Math.sin(t)));
      angleText.textContent=degrees+'°';
      const math='Height ≈ '+(rise+1.6).toFixed(2)+' m';
      caption.textContent=math;
      controls.forEach((c,j)=>c.setAttribute('aria-pressed',String(i===j)));
      const words=degrees+'° elevation. Rise h ≈ '+rise.toFixed(2)+' m. Sight length ≈ '+(24/Math.cos(t)).toFixed(2)+' m.';
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==2);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(2,false);return ()=>show(2);
  }
  return {angle:{title:'Test the sight reading',instruction:'Choose a possible angle. Compare the predicted top of the pole and the rise above the eye. Extra digits help compare predictions.',setup:angle}};
}
