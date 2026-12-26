export function specifications({element,button,svg,setAttributes}){
  const ink='#223950',teal='#08656b',rust='#944714';
  const round=n=>String(Number(n.toFixed(2))).replace('-','−');
  function setup(ctx,reach){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 411','aria-hidden':'true'});
    const text=(x,y,s='')=>{const a=svg(g,'text',{x,y});a.textContent=s;return a};
    const path=(stroke,w=2,dashed=false,fill='none')=>svg(g,'path',{stroke,'stroke-width':w,fill,'stroke-dasharray':dashed?'5 4':'none'});
    const dot=(fill='#ffe0bc')=>svg(g,'circle',{r:5,stroke:ink,'stroke-width':2,fill});
    const place=(p,x,y)=>setAttributes(p,{cx:x,cy:y});
    const base=reach?233:245;
    const shape=path(ink,2,false,'#e1f2ef');
    const disk=reach?svg(g,'circle',{cx:176,cy:168,stroke:teal,'stroke-width':2.5,fill:'none'}):null;
    const start=reach?176-65*Math.sqrt(3):150;
    path(ink,2,true).setAttribute('d','M12 '+base+' H'+start);
    path(ink,3).setAttribute('d','M'+start+' '+base+' H'+(reach?339:318));
    const height=path(rust,2.5,true),corner=path(rust);
    const links=[path(teal,3),path(teal,3)];
    place(dot(ink),start,base);
    const foot=dot('white'),top=dot(ink),spots=[dot(),dot()];
    if(reach)foot.setAttribute('visibility','hidden');
    const vertex=text(start,base+25,reach?'A':'C');
    const heading=text(176,344),detail=text(176,383);
    const tag=text(0,0);
    if(!reach){text(318,base+25,'B');text(234,base+25,'8 m')}
    const cases=reach?[4,5,7,10,12]:[30,60,90,120,150];
    const choices=cases.map((v,i)=>{
      const b=button(ctx.actions,'step',reach?'a = '+v:v+'°');
      b.addEventListener('click',()=>show(i));return b;
    });
    function show(i,announce=true){
      const v=cases[i],a=v*Math.PI/180;
      const u=reach?176:start+126*Math.cos(a),w=reach?168:base-126*Math.sin(a);
      place(top,u,w);place(foot,u,base);
      setAttributes(tag,{x:u,y:w-16});tag.textContent=reach?'C':'A';
      height.setAttribute('d','M'+u+' '+w+' V'+base);
      corner.setAttribute('d','M'+u+' '+(base-12)+' h12 v12');
      shape.setAttribute('d','M'+start+' '+base+' L'+u+' '+w+(reach?'':' L318 '+base+' Z'));
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      if(reach){
        disk.setAttribute('r',13*v);
        const hits=v<5?[]:v===5?[0]:[-Math.sqrt(v*v-25),Math.sqrt(v*v-25)];
        const valid=hits.filter(d=>176+13*d>start+.001);
        spots.forEach((p,k)=>{
          const use=k<hits.length,x=176+13*hits[k];
          p.setAttribute('visibility',use?'visible':'hidden');
          if(use){
            place(p,x,base);
            setAttributes(p,{fill:x>start+.001?'#ffe0bc':'white'});
          }
          links[k].setAttribute('d',use&&x>start+.001?'M176 168 L'+x+' '+base:'');
        });
        heading.textContent=valid.length+(valid.length===1?' triangle':' triangles');
        detail.textContent=valid.length?'AB ≈ '+valid.map(d=>round(5*Math.sqrt(3)+d)).join(' or '):'Radius below altitude';
        ctx.current.textContent='Radius '+v+'. '+heading.textContent+'. '+['No intersection.','One point at the foot.','Two forward points.','Discard A itself.','Discard the point behind A.'][i];
      }else{
        const h=6*Math.sin(a),p=6*Math.cos(a);
        const end=168;
        place(spots[0],start+end,base);
        spots[1].setAttribute('visibility','hidden');
        links[0].setAttribute('d','M'+start+' '+base+' L'+u+' '+w);
        vertex.textContent=v===90?'C = H':'C';
        heading.textContent='Height ≈ '+round(h)+' m · area ≈ '+round(4*h)+' m²';
        detail.textContent='AB ≈ '+round(Math.sqrt(100-96*Math.cos(a)))+' m';
        ctx.current.textContent='C = '+v+'°. Foot '+(v===90?'at C':'about '+round(Math.abs(p))+' m '+(v>90?'left':'right')+' of C')+'. '+heading.textContent+'.';
      }
      ctx.equation.textContent=detail.textContent+'.';
      ctx.setResetAvailable(i!==(reach?2:3));
      if(announce)ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(reach?2:3,false);return ()=>show(reach?2:3);
  }
  return {
    altitude:{title:'Where does the height land?',instruction:'Keep BC = 8 m and CA = 6 m. Choose angle C. Follow the altitude to the open foot H. At 90° it coincides with AC. Compare angles that add to 180°.',setup:ctx=>setup(ctx,false)},
    reach:{title:'Count possible endpoints',instruction:'The ray starts at A. Change the radius about C. Filled pale points are possible positions for B. An open intersection at or behind A cannot be used.',setup:ctx=>setup(ctx,true)}
  };
}
