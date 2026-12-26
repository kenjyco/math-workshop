export function specifications({element,button,svg,setAttributes}) {
  function centers(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 430','aria-hidden':'true'});
    const ink='#223950',teal='#08656b',rust='#944714';
    const triangle=svg(g,'polygon',{stroke:ink,'stroke-width':2.5,fill:'none'});
    const ring=svg(g,'circle',{fill:'none','stroke-width':3});
    const lines=[0,1,2].map(()=>svg(g,'line',{stroke:ink,'stroke-dasharray':'5 3','stroke-width':1.8}));
    const points=lines.map(()=>svg(g,'circle',{fill:'#ffe0bc',stroke:ink,r:4}));
    const center=svg(g,'circle',{r:6,fill:ink,stroke:'white','stroke-width':1.5});
    const title=svg(g,'text',{x:176,y:22});
    const footer=svg(g,'text',{x:176,y:409});
    const names=['Plate','Acute','Obtuse','Circumcircle','Incircle'];
    let shape=0,inside=0;
    const controls=names.map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i<3?i:shape,i<3?inside:i-3));return b;
    });
    function show(i,j,announce=true){
      shape=i;inside=j;
      const h=i===2?2:6,pts=[[0,0],[8,0],[i?4:0,h]];
      const inradius=i?4*h/(4+Math.hypot(4,h)):2;
      const y=j?inradius:i?(h*h-16)/(2*h):3;
      const x=j&&!i?2:4,r=j?inradius:Math.hypot(x,y);
      const xy=([u,v])=>[176+(u-4)*21,211-21*v];
      const [cx,cy]=xy([x,y]);
      triangle.setAttribute('points',pts.map(xy).join(' '));
      setAttributes(ring,{cx,cy,r:r*21,stroke:j?rust:teal});
      setAttributes(center,{cx,cy});
      lines.forEach((line,k)=>{
        const [a,b]=pts[k],[p,q]=pts[(k+1)%3];
        const t=((x-a)*(p-a)+(y-b)*(q-b))/((p-a)**2+(q-b)**2);
        const [u,v]=xy(j?[a+t*(p-a),b+t*(q-b)]:[a,b]);
        setAttributes(line,{x1:cx,y1:cy,x2:u,y2:v});
        setAttributes(points[k],{cx:u,cy:v});
      });
      controls.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i||k===j+3)));
      const location=j||i===1?'inside':i===2?'outside':'on the hypotenuse';
      const math='Radius '+(Number.isInteger(r)?'= '+r:'≈ '+r.toFixed(3));
      const words=['Right triangle','Acute triangle','Obtuse triangle'][i]+'. '+names[3+j]+' center '+location+
        '. Equal distances to '+(j?'the three sides.':'the three vertices.');
      title.textContent=names[3+j];
      footer.textContent=math+' units';
      ctx.current.textContent=words;
      ctx.equation.textContent=footer.textContent;
      ctx.setResetAvailable(!!(i||j));
      if(announce)ctx.status.textContent=words+' '+footer.textContent;
    }
    show(0,0,false);return ()=>show(0,0);
  }
  return {centers:{title:'Which distances are equal?',instruction:'Compare the plate with two other triangles on the same scale. Follow the radii from the dark center to the pale dots. Two lie along the hypotenuse for the plate’s circumcircle.',setup:centers}};
}
