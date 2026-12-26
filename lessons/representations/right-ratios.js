export function specifications({element,button,svg,setAttributes}) {
  function compare(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 362','aria-hidden':'true'});
    const ink='#223950',teal='#08656b',rust='#944714';
    const title=svg(g,'text',{x:176,y:25});
    const sides=[0,1,2].map(()=>svg(g,'line',{'stroke-width':3}));
    const labels=[0,1,2].map(()=>svg(g,'text',{}));
    const square=svg(g,'path',{fill:'none',stroke:ink,'stroke-width':2});
    const angle=svg(g,'path',{fill:'#ffe0bc',stroke:ink,'stroke-width':1.6});
    const name=svg(g,'text',{});name.textContent='θ';
    const caption=svg(g,'text',{x:176,y:331});
    let scale=1,top=false;
    const controls=['× 1','× 2','× 3','Foot angle','Top angle'].map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i<3?i+1:scale,i<3?top:i===4));
      return b;
    });
    function show(n,other,announce=true) {
      scale=n;top=other;
      const a=31,b=252,x=a+92*n,y=b-69*n;
      title.textContent='Lengths in cm';
      const pts=[[a,b],[x,b],[x,y]];
      const lengths=[4*n,3*n,5*n];
      const pos=[[(a+x)/2,b+28],[x+22,(b+y)/2],[(a+x)/2-12,(b+y)/2-9]];
      sides.forEach((s,i)=>{
        const [x1,y1]=pts[i],[x2,y2]=pts[(i+1)%3],opp=i===(other?0:1);
        setAttributes(s,{x1,y1,x2,y2,stroke:i===2?ink:opp?rust:teal,'stroke-dasharray':opp?'6 3':'none'});
        setAttributes(labels[i],{x:pos[i][0],y:pos[i][1]});labels[i].textContent=lengths[i];
      });
      square.setAttribute('d','M'+(x-13)+' '+b+' v-13 h13');
      angle.setAttribute('d',other?'M'+x+' '+y+' v25 a25 25 0 0 1 -20 -10 Z':
        'M'+a+' '+b+' h25 a25 25 0 0 0 -5 -15 Z');
      setAttributes(name,{x:other?x-17:a+42,y:other?y+43:b-7});
      const [o,l,h]=[lengths[other?0:1],lengths[other?1:0],lengths[2]];
      const words=(other?'Top':'Foot')+' angle. Opposite '+o+' cm, adjacent '+l+' cm, hypotenuse '+h+' cm.';
      const math='sin θ = '+o+'/'+h+', cos θ = '+l+'/'+h+', tan θ = '+o+'/'+l;
      caption.textContent='Opposite / adjacent = '+o+'/'+l;
      controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===n-1||j===(other?4:3))));
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(n!==1||other);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(1,false);return ()=>show(1,false);
  }
  return {compare:{title:'Which side is opposite?',instruction:'Scale the same ramp or switch the marked angle θ. The opposite leg is dashed. Watch which ratios change.',setup:compare}};
}
