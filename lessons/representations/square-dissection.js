// Coordinates are in units of the original triangle, with the drawing's
// origin at the top left. Each moving copy translates or turns rigidly.
export function specifications({element,button,svg,setAttributes}) {
  function arrange(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 350 386','aria-hidden':'true'});
    const ink='#223950';
    function text(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    const caption=text(175,22,'');
    svg(g,'rect',{x:35,y:48,width:280,height:280,stroke:ink,'stroke-width':2,fill:'white'});
    const pieces=['#d3ede9','#dcebf8','#ffe0bc','#ebdef8'].map(fill=>svg(g,'polygon',{
      fill,stroke:ink,'stroke-width':2,'stroke-linejoin':'round'
    }));
    const nums=pieces.map((_,i)=>text(0,0,i+1));
    const labels=[text(175,194,'c²'),text(95,114,'a²'),text(235,254,'b²')];
    const note=text(175,366,'');
    const move=button(ctx.actions,'step','');
    let pose=0,goal=0,frame;
    function draw(t) {
      pose=t;
      // The first triangle turns around the end of its top edge. The third
      // slides left and the fourth pivots as its lower vertex moves left.
      const c=Math.cos(t*Math.PI/2),s=Math.sin(t*Math.PI/2),x=3-3*c,y=3*s;
      const groups=[
        [[x,y],[3,0],[x+4*s,y+4*c]],
        [[7,0],[7,3],[3,0]],
        [[7-4*t,7],[4-4*t,7],[7-4*t,3]],
        [[0,7-4*s],[3*s,7-4*s-3*c],[4*c,7]]
      ];
      const moving=t!==0&&t!==1;
      pieces.forEach((p,i)=>{
        const points=groups[i].map(([u,v])=>[35+40*u,48+40*v]);
        p.setAttribute('points',points.join(' '));
        p.setAttribute('fill-opacity',moving?.73:1);
        const center=[0,1].map(j=>points.reduce((sum,q)=>sum+q[j],0)/3);
        setAttributes(nums[i],{x:center[0],y:center[1]+6,visibility:moving?'hidden':'visible'});
      });
      labels.forEach((l,i)=>l.setAttribute('visibility',(i===0?t===0:t===1)?'visible':'hidden'));
      caption.textContent=moving?'Lifting and moving the pieces':t?'Two square openings':'One square opening';
      note.textContent=moving?'Compare only after they settle':t?'3² + 4² = 25':'5² = 25';
    }
    function show(end,announce=true,animate=false) {
      cancelAnimationFrame(frame);
      const from=pose,start=performance.now();
      goal=end;
      const moving=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
      move.textContent=end?'Rebuild the center':'Pair the triangles';
      function report(words,math,canReset) {
        ctx.current.textContent=words;
        ctx.equation.textContent=math;
        ctx.setResetAvailable(canReset);
        if(announce)ctx.status.textContent=words+' '+math;
      }
      function finish() {
        draw(end);
        report(end?'Copies 1 and 2 fill one rectangle. Copies 3 and 4 fill the other. The two uncovered squares have sides 3 and 4.':
          'The four hypotenuses bound a square of side 5. The outside square has side 7.',
          end?'a² + b² = 9 + 16 = 25':'c² = 49 − 4 × 6 = 25',Boolean(end));
      }
      function step(now) {
        const t=Math.max(0,Math.min(1,(now-start)/1450));
        if(t===1)finish();
        else{
          draw(from+(end-from)*t*t*(3-2*t));
          frame=requestAnimationFrame(step);
        }
      }
      if(moving){
        report('The lifted pieces can overlap while moving. Compare the white regions once the pieces fit again.','Each triangle has area 6.',true);
        frame=requestAnimationFrame(step);
      }else finish();
    }
    move.addEventListener('click',()=>show(1-goal,true,true));
    show(0,false);
    return ()=>show(0);
  }
  return {arrange:{title:'Rearrange four triangles',instruction:'Each copy has legs 3 and 4. Follow the pieces as they turn and slide. Check the white area before and after.',setup:arrange}};
}
