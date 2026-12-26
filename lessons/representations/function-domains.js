export function specifications({element,button,svg,setAttributes}){
  const ink='#223950',teal='#08656b',rust='#944714',sand='#ffe0bc',grid='#bcccd6';
  const sign=s=>String(s).replaceAll('-','−');
  function scene(ctx,h){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 '+h,'aria-hidden':'true'});
    const text=(x,y,s='')=>{const t=svg(g,'text',{x,y});t.textContent=sign(s);return t};
    const line=(x1,y1,x2,y2,stroke=ink,w=2,dash='none')=>svg(g,'line',{x1,y1,x2,y2,stroke,'stroke-width':w,'stroke-dasharray':dash});
    const curve=()=>svg(g,'path',{stroke:teal,'stroke-width':3,fill:'none'});
    const dot=(r=5,fill=sand)=>svg(g,'circle',{r,fill,stroke:ink,'stroke-width':2});
    function options(names,fn){
      const buttons=names.map((s,i)=>{
        const b=button(ctx.actions,'step',s);
        b.addEventListener('click',()=>fn(i));return b;
      });
      return (...selected)=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(selected.includes(i))));
    }
    function report(words,math,changed,announce){
      ctx.current.textContent=words;ctx.equation.textContent=math;
      ctx.setResetAvailable(changed);if(announce)ctx.status.textContent=words+' '+math;
    }
    return {g,text,line,curve,dot,options,report};
  }
  function gap(ctx){
    const {text,line,curve,dot,options,report}=scene(ctx,400);
    const x=u=>48+19*(u+6),y=v=>313-19*(v+6);
    const rule=text(176,23);
    for(let i=-6;i<=8;i++){
      line(x(i),47,x(i),313,i?grid:ink,i?1:2);
      line(48,y(i),314,y(i),i?grid:ink,i?1:2);
      if(i%2===0){text(x(i),341,i);text(25,y(i)+5,i)}
    }
    text(335,y(0)+5,'x');
    line(48,y(1),314,y(1),rust,2.5,'6 4');line(x(2),47,x(2),313,rust,2.5,'6 4');
    const pieces=[curve(),curve(),curve()],mark=dot(6),zero=dot(4),caption=text(176,378);
    let index=0,omit=true;
    const values=[4,2,-2,-4];
    const select=options(['k = 4','k = 2','k = −2','k = −4','Exclude 1','Include 1'],j=>show(j<4?j:index,j<4?omit:j===4));
    function show(j,excluded,announce=true){
      index=j;omit=excluded;
      select(j,excluded?4:5);
      const k=values[j],f=u=>1+k/(u-2);
      rule.textContent='y = 1 '+(k>0?'+':'−')+' '+Math.abs(k)+'/(x − 2)';
      const gap=Math.abs(k)/7;
      [[-6,1],[1,2-gap],[2+gap,8]].forEach(([a,b],i)=>{
        const data=Array.from({length:241},(_,s)=>{
          const u=a+(b-a)*s/240;return [x(u),y(f(u))];
        });
        pieces[i].setAttribute('d','M'+data.join(' L'));
      });
      setAttributes(mark,{cx:x(1),cy:y(f(1)),fill:omit?'white':ink});
      setAttributes(zero,{cx:x(2-k),cy:y(0)});
      caption.textContent=(omit?'Hole':'Included')+' at (1, '+sign(f(1))+')';
      report('k = '+sign(k)+'. '+caption.textContent+'. Zero at x = '+sign(2-k)+'.',
        'Asymptotes x = 2 and y = 1.',j!==0||!omit,announce);
    }
    show(0,true,false);return ()=>show(0,true);
  }
  function chain(ctx){
    const {g,text,line,curve,dot,options,report}=scene(ctx,476);
    const radius=text(176,24);
    const paper=dot(0,'#d3ede9');setAttributes(paper,{cx:176,cy:120});
    const arm=line(176,120,176,120,ink,3);setAttributes(dot(3,ink),{cx:176,cy:120});
    const x=t=>54+43*t,y=a=>408-9*a;
    text(176,239,'Area (cm²)');
    for(let j=0;j<=16;j+=4){line(54,y(j),312,y(j),j?grid:ink,1.5);text(28,y(j)+5,j?j+'π':0)}
    for(let j=0;j<=6;j++){line(x(j),264,x(j),408,j?grid:ink,1.5);text(x(j),435,j)}
    text(176,464,'Time (s)');
    const a=t=>(1+t/2)**2;
    curve().setAttribute('d','M'+Array.from({length:121},(_,i)=>[x(i/20),y(a(i/20))]).join(' L'));
    const guide=line(0,408,0,0,rust,2,'4 3'),point=dot(6);
    const select=options(['0 s','1 s','2 s','3 s','4 s','5 s','6 s'],show);
    function show(t,announce=true){
      select(t);
      const r=1+t/2;
      paper.setAttribute('r',r*20);arm.setAttribute('x2',176+r*20);
      radius.textContent='Radius '+r+' cm';
      setAttributes(guide,{x1:x(t),x2:x(t),y2:y(a(t))});setAttributes(point,{cx:x(t),cy:y(a(t))});
      report(t+' s gives a radius of '+r+' cm.','Area '+(t?a(t):'')+'π cm².',t!==4,announce);
    }
    show(4,false);return ()=>show(4);
  }
  function branch(ctx){
    const {text,line,curve,dot,options,report}=scene(ctx,411);
    const x=u=>52+44*(u+1),y=v=>308-29*v;
    text(176,22,'Output');
    for(let j=-1;j<=5;j++){
      line(x(j),47,x(j),308,j?grid:ink,j?1:2);text(x(j),335,j);
    }
    for(let j=0;j<=9;j++){
      line(52,y(j),316,y(j),j?grid:ink,j?1:2);text(29,y(j)+5,j);
    }
    text(176,363,'Input');
    const sides=[-1,1].map(s=>{
      const path=curve();
      path.setAttribute('d','M'+Array.from({length:121},(_,j)=>[x(2+s*j/40),y((j/40)**2)]).join(' L'));
      return {path,drop:line(0,0,0,308,rust,2,'5 3')};
    });
    const height=line(52,0,316,0,rust,2);
    sides.forEach(o=>{o.point=dot(6)});
    const label=text(176,396);
    let mode=0,index=2;
    const outputs=[0,1,4,9];
    const select=options(['Both sides','Left only','Right only',...outputs.map(v=>'Output '+v)],j=>show(j<3?j:mode,j<3?index:j-3));
    function show(i,j,announce=true){
      mode=i;index=j;select(i,j+3);
      const h=outputs[j],values=new Set();
      setAttributes(height,{y1:y(h),y2:y(h)});
      sides.forEach(({path,drop,point},k)=>{
        const active=i===0||i===k+1;
        const u=2+(k?1:-1)*j;
        if(active)values.add(u);
        const visibility=active?'visible':'hidden';
        setAttributes(path,{stroke:active?teal:'#728799','stroke-dasharray':active?'none':'4 5','stroke-width':active?3:2});
        setAttributes(drop,{visibility,x1:x(u),x2:x(u),y1:y(h)});setAttributes(point,{visibility,cx:x(u),cy:y(h)});
      });
      label.textContent=(values.size===1?'Input ':'Inputs ')+[...values].map(sign).join(' and ');
      report(['Full domain [−1, 5].','Left branch [−1, 2].','Right branch [2, 5].'][i]+' Output '+h+'.',
        label.textContent+(i?'.':'. No inverse function on the full domain.'),i!==0||j!==2,announce);
    }
    show(0,2,false);return ()=>show(0,2);
  }
  return {
    gap:{title:'Restore a missing value',instruction:'Choose the numerator k. Include or exclude the input 1. An open point means missing. Compare that change with the fixed dashed asymptotes.',setup:gap},
    chain:{title:'Follow the units',instruction:'Choose a time. Compare the radius segment and the filled area with the point on the graph. Equal time steps give equal radius changes.',setup:chain},
    branch:{title:'Trace an output back',instruction:'Choose a height and a domain. Read only the solid branches. A dashed curve shows the part removed by the restriction.',setup:branch}
  };
}
