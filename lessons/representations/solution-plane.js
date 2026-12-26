// The two demonstrations share a four-unit square window. Its edges are never constraints.
export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950',teal='#08656b',rust='#944714';
  function plane(ctx,regions) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 370','aria-hidden':'true'});
    const shade=regions?svg(g,'polygon',{fill:'#a9e1db'}):null;
    const x=u=>54+66*u,y=v=>307-66*v;
    function text(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    text(54,22,'y');
    text(340,313,'x');
    for(let i=0;i<=4;i++){
      const stroke=i?'#b8cbd2':ink;
      svg(g,'line',{x1:x(i),x2:x(i),y1:y(0),y2:y(4),stroke,'stroke-width':1.5});
      svg(g,'line',{x1:x(0),x2:x(4),y1:y(i),y2:y(i),stroke,'stroke-width':1.5});
      text(x(i),332,i);
      text(32,y(i)+5,i);
    }
    const solid=svg(g,'line',{stroke:teal,'stroke-width':3});
    const dashed=svg(g,'line',{stroke:rust,'stroke-width':3,'stroke-dasharray':'6 4'});
    function draw(line,[a,b,c,d]) {
      setAttributes(line,{x1:x(a),y1:y(b),x2:x(c),y2:y(d)});
    }
    draw(solid,regions?[0,1,3,4]:[0,4,4,0]);
    const mark=svg(g,'circle',{cx:x(regions?1:5/3),cy:y(regions?2:7/3),r:7,fill:regions?'white':'#ffe0bc',stroke:ink,'stroke-width':2});
    const caption=text(176,361,'');
    const names=regions?['Both','On or below','Above only']:['B','B + A','B − A'];
    const controls=names.map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      let words,math;
      if(regions){
        draw(dashed,[0,2,4,2]);
        const points=[[[1,2],[3,4],[4,4],[4,2]],[[0,0],[4,0],[4,4],[3,4],[0,1]],[[0,2],[0,4],[4,4],[4,2]]][i];
        shade.setAttribute('points',points.map(([u,v])=>x(u)+','+y(v)).join(' '));
        solid.setAttribute('visibility',i===2?'hidden':'visible');
        dashed.setAttribute('visibility',i===1?'hidden':'visible');
        mark.setAttribute('visibility',i===0?'visible':'hidden');
        words=['Keep only the overlap. The open corner fails the strict test.',
          'Include the solid edge and every point below it.','Exclude the dashed edge. Keep every point above it.'][i];
        math=['2 < y ≤ x + 1','y ≤ x + 1','y > 2'][i];
        caption.textContent=math;
      }else{
        draw(dashed,[[.5,0,2.5,4],[5/3,0,5/3,4],[0,1.5,4,3.5]][i]);
        const eq=['2x − y = 1','3x = 5','x − 2y = −3'][i];
        caption.textContent=names[i]+' gives '+eq;
        words='Keep solid A. The dashed line shows '+names[i]+'. Both pass through (5/3, 7/3).';
        math='A is x + y = 4. '+names[i]+' gives '+eq+'.';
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
    rows:{title:'Keep one equation',instruction:'Choose the second equation. Compare the dashed line and the fixed crossing. Dashes distinguish equations here.',setup:ctx=>plane(ctx,false)},
    overlap:{title:'Compare the regions',instruction:'Show one inequality at a time or both. A dashed edge is excluded in this inequality graph.',setup:ctx=>plane(ctx,true)}
  };
}
