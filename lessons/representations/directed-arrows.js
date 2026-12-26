export function specifications({element,button,svg,setAttributes}){
  const ink='#223950',teal='#08656b',rust='#944714';
  const fmt=n=>String(+n.toFixed(2)).replace('-','−');
  const pair=([a,b])=>'⟨'+fmt(a)+', '+fmt(b)+'⟩';
  const add=(a,b)=>a.map((x,j)=>x+b[j]);
  const mul=(a,k)=>a.map(x=>x*k);
  const orig=[0,0];
  function setup(ctx,kind){
    const scale=kind==='scale',sub=kind==='difference';
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 433','aria-hidden':'true'});
    const unit=scale?'km':'m/s';
    const [ox,oy,k]=scale?[176,180,22]:sub?[176,245,31]:[142,183,26];
    const xy=([u,v])=>[ox+k*u,oy-k*v];
    function label(x,y,s=''){const n=svg(g,'text',{x,y});n.textContent=s;return n}
    label(176,23,'North · '+unit);
    const bounds=scale?[-6,6,-5,5]:sub?[-4,4,-2,6]:[-4,7,-4,4];
    const [l,r,b,t]=bounds;
    for(let j=l;j<=r;j++){
      const x=ox+j*k;
      svg(g,'line',{x1:x,x2:x,y1:oy-t*k,y2:oy-b*k,stroke:j?'#bdcdd6':ink,'stroke-width':j?1:2});
      if(j%2===0)label(x,332,fmt(j));
    }
    for(let j=b;j<=t;j++){
      const y=oy-j*k;
      svg(g,'line',{x1:ox+l*k,x2:ox+r*k,y1:y,y2:y,stroke:j?'#bdcdd6':ink,'stroke-width':j?1:2});
      if(j%2===0)label(17,y+6,fmt(j));
    }
    label(176,358,'East · '+unit);
    const answer=label(176,405);
    function arrow(stroke,dashed=false,width=3){
      const pen=()=>svg(g,'path',{stroke,'stroke-width':width,'stroke-linejoin':'round',fill:'none'});
      const shaft=pen(),head=pen();
      if(dashed)shaft.setAttribute('stroke-dasharray','6 4');
      const zero=svg(g,'circle',{fill:'#ffe0bc',stroke,r:6,'stroke-width':2});
      return (tail,tip)=>{
        const show=!!tail;
        const [u,v]=xy(tail||orig),[x,y]=xy(tip||orig);
        const d=Math.hypot(x-u,y-v),dx=(x-u)/(d||1),dy=(y-v)/(d||1),size=Math.min(13,d*.5);
        const wing=s=>[x-size*(dx+s*.45*dy),y-size*(dy-s*.45*dx)];
        shaft.setAttribute('d',show&&d?'M'+[u,v]+' L'+[x,y]:'');
        head.setAttribute('d',show&&d?'M'+wing(-1)+' L'+[x,y]+' L'+wing(1):'');
        setAttributes(zero,{cx:x,cy:y,visibility:show&&!d?'visible':'hidden'});
      };
    }
    const a=arrow(ink,false,4),w=arrow(teal,true,3),copy=arrow(teal,false,2.5),side=arrow(ink,true,2),result=arrow(rust,false,3.5);
    const u=scale?[4,3]:sub?[0,4]:[4,0];
    const values=scale?[-1.5,-1,0,.5,1,1.5]:sub?[[3,0],[-3,0],[2,1],[0,4]]:[[0,3],[3,0],[-3,0],[-4,0],[-2,2]];
    const names=scale?values.map(x=>'× '+fmt(x)):values.map(pair);
    const start=scale?4:0;
    let index=start,step=0,pos=scale?1:0,frame;
    function buttonFor(s,fn){
      const n=button(ctx.actions,'step',s);
      n.addEventListener('click',fn);return n;
    }
    const choices=names.map((s,i)=>buttonFor(s,()=>{if(i!==index)show(i,0,scale);}));
    const back=scale?null:buttonFor('Back one step',()=>show(index,step-1,true));
    const next=scale?null:buttonFor('',()=>show(index,step+1,true));
    function show(i,n,animate=false,announce=true){
      cancelAnimationFrame(frame);
      index=i;step=n;
      const v=values[i],target=scale?v:n,from=pos,begin=performance.now();
      const total=scale?mul(u,v):add(u,mul(v,sub?-1:1));
      const speed=Math.hypot(...total),len=scale||Number.isInteger(speed)?String(speed):'√'+total.reduce((s,x)=>s+x*x,0);
      const angle=speed?(Math.atan2(total[1],total[0])*180/Math.PI+360)%360:0;
      const direction=speed?'Direction '+(Number.isInteger(angle)?'':'about ')+fmt(angle)+'° counterclockwise from east.':'No direction.';
      const facts=scale?fmt(v)+' × '+pair(u)+' = '+pair(total):
        sub?['Target '+pair(u)+', current '+pair(v),'Connector '+pair(total),'Boat '+pair(total)]:
        ['Boat '+pair(u)+', current '+pair(v),'End to end at '+pair(total),'Sum '+pair(total)];
      const math=(scale?facts:n===2?pair(u)+(sub?' − ':' + ')+pair(v)+' = '+pair(total):facts[n])+' '+unit;
      const end=scale||n===2;
      const guide=scale?'':sub?'From the target tip, add the opposite current. ':v[1]===0?'The arrows lie on one line. ':'The second dashed arrow copies the boat velocity. ';
      const words=end?guide+(scale?'Length ':'Speed ')+len+' '+unit+'. '+direction:
        sub?['Start both velocities at the origin.','Connect the current tip to the target tip.'][n]:
        ['Start both velocities at the origin.','The current copy keeps its direction and length.'][n];
      choices.forEach((c,j)=>c.setAttribute('aria-pressed',String(j===i)));
      if(!scale){
        back.disabled=n===0;next.disabled=n===2;
        next.textContent=(sub?['Join the tips','Slide to zero']:['Slide the current','Draw the sum'])[n]||'Complete';
      }
      function draw(t,moving){
        pos=t;
        a(orig,u);w();copy();side();result();
        let q=total;
        if(scale){
          q=mul(u,t);result(orig,q);

        }else{
          w(orig,v);
          const f=Math.min(t,1),p=Math.max(t-1,0);
          if(sub){
            if(t>0){
              const tail=mul(v,1-p);
              result(tail,add(tail,mul(total,f)));
              if(p)side(u,add(u,mul(v,-p)));
            }
          }else{
            if(t>0){
              const tail=mul(u,f);
              copy(tail,add(tail,v));
            }
            if(p){
              side(v,add(v,mul(u,p)));
              result(orig,mul(total,p));
            }
          }
        }
        answer.textContent=moving?(scale?'Changing the factor':'Tracing the arrows'):scale?'Length '+len+' '+unit:n===0?'Common tail':pair(q)+' '+unit;
      }
      function report(s,e,changed){
        ctx.current.textContent=s;ctx.equation.textContent=e;ctx.setResetAvailable(changed);
        if(announce)ctx.status.textContent=s+' '+e;
      }
      function finish(){draw(target,false);report(words,math,i!==start||n!==0)}
      if(!animate||from===target||matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
      report(scale?'Changing the factor.':'Moving the arrows.',scale?'Factor '+fmt(v):'Toward step '+n,true);
      function advance(now){
        const f=Math.max(0,now-begin)/(910*(scale?1:Math.max(.15,Math.abs(target-from))));
        if(f>=1){finish();return}
        draw(from+(target-from)*f,true);frame=requestAnimationFrame(advance);
      }
      frame=requestAnimationFrame(advance);
    }
    show(start,0,false,false);return ()=>show(start,0);
  }
  return {
    scale:{title:'Scale one displacement',instruction:'Change the factor on ⟨4, 3⟩. Follow the moving tip. A dot at the origin means zero length. Each square is 1 km wide.',setup:ctx=>setup(ctx,'scale')},
    sum:{title:'Slide a copy of the current',instruction:'The boat makes ⟨4, 0⟩. Choose the current in m/s. Its dashed arrow starts at zero. Follow a copy to the boat tip and compare the two routes. A dot marks a zero sum.',setup:ctx=>setup(ctx,'sum')},
    difference:{title:'Work backward from the target',instruction:'Aim for ⟨0, 4⟩. Choose the current in m/s. Its dashed arrow starts at zero. Connect the tips, then slide that difference to the origin. A dot means zero.',setup:ctx=>setup(ctx,'difference')}
  };
}
