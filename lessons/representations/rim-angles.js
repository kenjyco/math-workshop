export function specifications({element,button,svg,setAttributes}) {
  function view(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 395','aria-hidden':'true'});
    const ink='#223950',rust='#944714',teal='#08656b';
    function at(angle,r=119) {
      const rad=angle*Math.PI/180;
      return [176+r*Math.cos(rad),182-r*Math.sin(rad)];
    }
    function mark(name,fill){
      const p=svg(g,'circle',{r:5,stroke:ink,'stroke-width':2,fill});
      const t=svg(g,'text',{});t.textContent=name;
      return d=>{
        const [cx,cy]=at(d),[x,y]=at(d,141);
        setAttributes(p,{cx,cy});
        setAttributes(t,{x,y:y+5});
      };
    }
    svg(g,'circle',{cx:176,cy:182,r:119,fill:'none',stroke:ink,'stroke-width':1.5});
    const arc=svg(g,'path',{fill:'none',stroke:rust,'stroke-width':6});
    const diameter=svg(g,'line',{stroke:ink,'stroke-width':2,'stroke-dasharray':'5 4'});
    const rays=svg(g,'polyline',{fill:'none',stroke:teal,'stroke-width':3});
    const corner=svg(g,'path',{fill:'#ffe0bc',stroke:teal,'stroke-width':1.6});
    mark('A',ink)(150);mark('B',ink)(30);
    const observer=mark('V','#ffe0bc');
    svg(g,'circle',{cx:176,cy:182,r:4,fill:ink});
    const caption=svg(g,'text',{x:176,y:369});
    const positions=[270,210,180,330,90];
    const controls=['Bottom','Opposite B','Far left','Opposite A','Top'].map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i));return b;
    });
    function show(i,announce=true) {
      const d=positions[i],[x,y]=at(d),[u,v]=at(d+180),a=at(150),b=at(30);
      const major=i===4;
      observer(d);
      setAttributes(diameter,{x1:x,y1:y,x2:u,y2:v});
      rays.setAttribute('points',[a,[x,y],b].join(' '));
      arc.setAttribute('d','M'+a+' A119 119 0 '+(major?'1 0 ':'0 1 ')+b);
      const toward=([h,k])=>{
        const scale=22/Math.hypot(h-x,k-y);
        return [x+scale*(h-x),y+scale*(k-y)];
      };
      corner.setAttribute('d','M'+[x,y]+' L'+toward(a)+' A22 22 0 0 '+(major?'0 ':'1 ')+toward(b)+' Z');
      const math='∠AVB = '+(major?'240° ÷ 2 = 120°':'120° ÷ 2 = 60°');
      const words=controls[i].textContent+'. '+(major?'Intercept the longer arc.':'Intercept the shorter arc.')+' Center '+
        (i===2?'outside the angle.':i===1||i===3?'on one ray.':'inside the angle.');
      controls.forEach((c,j)=>c.setAttribute('aria-pressed',String(i===j)));
      caption.textContent=math;
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {view:{title:'Choose a place on the rim',instruction:'Move V among five viewpoints. Look for the thick arc away from V. The diameter through V and the center dot is dashed unless it lies along a chord.',setup:view}};
}
