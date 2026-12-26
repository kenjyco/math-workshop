export function specifications({element,button,svg,setAttributes}){
  const ink='#223950',teal='#08656b',rust='#944714',pi=Math.PI;
  const fmt=n=>String(+n.toFixed(2)).replace('-','−');
  function number([a,b]){
    if(!b)return fmt(a);
    const imag=(Math.abs(b)===1?'':fmt(Math.abs(b)))+'i';
    return (a?fmt(a)+(b>0?' + ':' − '):b<0?'−':'')+imag;
  }
  function setup(ctx,product){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 428','aria-hidden':'true'});
    const xy=([u,v])=>[176+31*u,179-31*v];
    function text(x,y,s=''){const n=svg(g,'text',{x,y});n.textContent=s;return n}
    text(176,20,'Imaginary coefficient');text(176,350,'Real part');
    for(let i=-4;i<=4;i++){
      const [x,y]=xy([i,i]),style={stroke:i?'#bdcdd6':ink,'stroke-width':i?1:2};
      svg(g,'line',{x1:x,x2:x,y1:55,y2:303,...style});
      svg(g,'line',{x1:52,x2:300,y1:y,y2:y,...style});
      if(i%2===0){text(x,325,fmt(i));text(30,y+5,fmt(i))}
    }
    const path=(stroke,w,dash='none')=>svg(g,'path',{fill:'none',stroke,'stroke-width':w,'stroke-dasharray':dash});
    const fixed=path(ink,2.5,'5 3'),trail=path(rust,2,'4 3'),move=path(teal,3.5);
    const arrow=path(teal,3),dot=(fill,r)=>svg(g,'circle',{fill,r,stroke:ink,'stroke-width':2});
    const source=dot('white',6),ref=dot(ink,5),end=dot('#ffe0bc',6);
    const result=text(176,398);
    const start=product?[1,1]:[1,2],origin=[0,0];
    const options=product?[[0,2],[0,-1],[-2,0],[.5,0],[0,0]]:[[3,-1],[-2,1],[1,2]];
    let mode=0,step=0,frame,pos=0;
    function action(s,fn){
      const b=button(ctx.actions,'step',s);b.addEventListener('click',fn);return b;
    }
    const choices=options.map((p,i)=>action((product?'× ':'w = ')+number(p),()=>{if(i!==mode)show(i,0);}));
    const back=product?action('Back one step',()=>show(mode,step-1,true)):null;
    const next=product?action('',()=>show(mode,step+1,true)):null;
    const actions=product?[]:['Add w','Subtract w','Conjugate z','Find midpoint'].map((s,i)=>action(s,()=>show(mode,i+1,true)));
    const position=(p,q)=>{const [cx,cy]=xy(q);setAttributes(p,{cx,cy})};
    const line=(path,pts)=>path.setAttribute('d',pts.length?'M'+pts.map(xy).join(' L'):'');
    const mix=(a,b,t)=>a.map((n,j)=>n+t*(b[j]-n));
    function vector(a,b){
      line(move,[a,b]);
      const [x,y]=xy(b),[u,v]=xy(a),r=Math.hypot(x-u,y-v);
      if(r<19){arrow.setAttribute('d','');return}
      const dx=(x-u)/r,dy=(y-v)/r;
      const wing=s=>[x-14*dx+s*6*dy,y-14*dy-s*6*dx];
      arrow.setAttribute('d','M'+wing(-1)+' L'+[x-4*dx,y-4*dy]+' L'+wing(1));
    }
    position(source,start);
    function show(i,k,animate=false,announce=true){
      cancelAnimationFrame(frame);
      const from=product?pos:0,begin=performance.now();
      mode=i;step=k;
      const w=options[i],a=start[0],b=start[1],u=w[0],v=w[1];
      const degrees=[90,-90,180,0,0][i],factor=Math.hypot(u,v),turn=degrees*pi/180;
      const both=product&&(i===0||i===2);
      const goal=product?[a*u-b*v,a*v+b*u]:[start,[a+u,b+v],[a-u,b-v],[a,-b],mix(start,w,.5)][k];
      const rotated=i===0?[-1,1]:[-1,-1];
      const value=product?(k===0?start:both&&k===1?rotated:goal):goal;
      choices.forEach((c,j)=>c.setAttribute('aria-pressed',String(i===j)));
      actions.forEach((c,j)=>c.setAttribute('aria-pressed',String(k===j+1)));
      if(product){
        back.disabled=k===0;next.disabled=k===(both?2:1);
        next.textContent=next.disabled?'Complete':both&&k?'Double length':i===3?'Halve length':i===4?'Shrink to zero':'Turn '+fmt(degrees)+'°';
      }
      const name=number(w);
      const square=(a-u)**2+(b-v)**2;
      const distance=square?'√'+square:'0';
      const words=product?('Start at 1 + i. Factor '+name+'. '+(!k?'Length √2 at 45°.':!factor?'Zero has no direction.':'Direction '+fmt(45+degrees)+'°. Length '+(both&&k===1||factor===1?'√2':factor===.5?'√2/2':'2√2')+'.')):
        'z = 1 + 2i, w = '+name+'. '+[i===2?'The two inputs coincide.':'The open point is z and the dark point is w.','Copy the step for w from z.','Copy the dashed step for −w from z.','Reverse the vertical coordinate of z.','The distance is '+distance+'. Go halfway from w to z.'][k]+(k&&i===2?' The two inputs coincide.':'');
      const equation=product?(!k?'z = 1 + i':both&&k===1?(i===0?'iz = −1 + i':'−z = −1 − i'):'('+name+')z = '+number(value)):
        ['z','z + w','z − w','Conjugate','Midpoint'][k]+' = '+number(value);
      function draw(t,moving){
        pos=t;line(trail,[]);
        ref.setAttribute('visibility',product?'hidden':'visible');
        end.setAttribute('visibility',!product&&!k?'hidden':'visible');
        position(ref,w);
        if(product){
          const f=Math.min(t,1),r=1+(factor-1)*(both?Math.max(0,t-1):t);
          const at=j=>[Math.cos(j*turn)-Math.sin(j*turn),Math.sin(j*turn)+Math.cos(j*turn)];
          const q=at(f).map(n=>n*r);
          line(fixed,[origin,start]);
          if(degrees)line(trail,Array.from({length:91},(_,j)=>at(f*j/90)));
          vector(origin,q);position(end,q);
        }else{
          line(fixed,k===4?[w,start]:k===3?[[a,b],[a,-b]]:[origin,k===2?[-u,-v]:w]);
          if(k===1||k===2){
            const delta=k===1?w:[-u,-v],tail=mix(origin,start,t),q=mix(delta,goal,t);
            if(moving)line(trail,[delta,q]);
            vector(tail,q);position(end,q);
          }else if(k){
            const first=k===3?start:w,q=mix(first,goal,t);
            vector(first,q);position(end,q);
          }else{line(move,[]);line(arrow,[])}
        }
        result.textContent=moving?(product?'Transforming z':'Tracing the step'):equation;
      }
      function report(msg,eq,changed){
        ctx.current.textContent=msg;ctx.equation.textContent=eq;ctx.setResetAvailable(changed);
        if(announce)ctx.status.textContent=msg+' '+eq;
      }
      const target=product?k:1;
      function finish(){draw(target,false);report(words,equation,!!(i||k))}
      if(!animate||target===from||matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
      report(product?'Changing length or direction.':'Moving to the new position.','z = '+number(start),true);
      function advance(now){
        const f=Math.max(0,now-begin)/(930*Math.max(.15,Math.abs(target-from)));
        if(f>=1){finish();return}
        draw(from+(target-from)*f,true);frame=requestAnimationFrame(advance);
      }
      frame=requestAnimationFrame(advance);
    }
    show(0,0,false,false);return ()=>show(0,0);
  }
  return {
    product:{title:'Turn or change length',instruction:'Choose a factor. Follow the gold point from 1 + i. Each square is one unit wide. Changing the factor returns to the start.',setup:ctx=>setup(ctx,true)},
    steps:{title:'Compare two complex points',instruction:'Choose w, then an operation. Follow the gold point to the result. Each square is one unit wide. Choose an operation again to replay.',setup:ctx=>setup(ctx,false)}
  };
}
