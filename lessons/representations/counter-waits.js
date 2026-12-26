// All four views use the same eight observations. The axis stays fixed within each view.
export function specifications({element,button,svg,setAttributes}) {
  const waits=[2,3,3,4,4,5,5,6], wider=waits.map(n=>4+2*(n-4));
  const ink='#223950', teal='#08656b', rust='#944714';
  function view(ctx,height,upper=8) {
    const frame=element(ctx.scene,'div','representation-diagram');
    const g=svg(frame,'svg',{viewBox:'0 0 352 '+height,'aria-hidden':'true'});
    const X=n=>36+288*n/upper;
    const line=(x1,y1,x2,y2,stroke=ink,w=2)=>svg(g,'line',{x1,y1,x2,y2,stroke,'stroke-width':w});
    function label(x,y,text) {
      const t=svg(g,'text',{x,y});
      t.textContent=text;
      return t;
    }
    function axis(y) {
      line(36,y,324,y);
      for (let n=0;n<=upper;n+=upper/8) {
        line(X(n),y,X(n),y+6);
        label(X(n),y+26,n);
      }
    }
    function dots(y) {
      const marks=waits.map(()=>svg(g,'circle',{r:7,fill:teal,stroke:ink}));
      return values=>values.forEach((v,i)=>{
        const copies=values.slice(0,i).filter(n=>n===v).length;
        setAttributes(marks[i],{cx:X(v),cy:y-12-20*copies});
      });
    }
    function options(names,choose) {
      const controls=names.map((name,i)=>{
        const b=button(ctx.actions,'step',name);
        b.addEventListener('click',()=>choose(i));
        return b;
      });
      return (selected,words,math,announce)=>{
        controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
        ctx.current.textContent=words;
        ctx.equation.textContent=math;
        ctx.setResetAvailable(selected!==0);
        if (announce) ctx.status.textContent=words+' '+math;
      };
    }
    return {g,X,line,label,axis,dots,options};
  }
  function spread(ctx) {
    const {X,line,label,axis,dots,options}=view(ctx,200);
    const distance=line(0,44,0,44,rust,3);
    const limits=[0,1].map(()=>line(0,36,0,52,rust,3));
    const width=label(180,24,'');
    axis(125);
    label(180,184,'Wait (min)');
    const plot=dots(125);
    const select=options(['Line A','Line B'],show);
    function show(i,announce=true) {
      const data=i?wider:waits;
      plot(data);
      const min=data[0],max=data[7];
      setAttributes(distance,{x1:X(min),x2:X(max)});
      [min,max].forEach((v,j)=>setAttributes(limits[j],{x1:X(v),x2:X(v)}));
      width.textContent='Range '+(max-min)+' min';
      select(i,'Eight waits from '+min+' to '+max+' minutes. The stacks balance around 4 minutes.',
        'Range = '+max+' − '+min+' = '+(max-min)+' min',announce);
    }
    show(0,false);
    return ()=>show(0);
  }
  function bins(ctx) {
    const {g,X,line,label,axis,dots,options}=view(ctx,346);
    label(180,20,'Individual waits (min)');
    axis(78);
    label(91,135,'Customers');
    for (let i=0;i<=5;i++) {
      const y=278-i*24;
      line(36,y,324,y,'#b1c8cc',1);
      label(17,y+5,i);
    }
    axis(278);
    line(36,158,36,278);
    label(180,333,'Wait (min)');
    const bars=waits.map(()=>svg(g,'rect',{fill:'#d3ede9',stroke:ink,'stroke-width':2}));
    const edges=Array.from({length:7},()=>line(0,31,0,78,rust,1.5));
    for (const edge of edges) edge.setAttribute('stroke-dasharray','4 3');
    dots(78)(waits);
    const select=options(['2 min bins','1 min bins','4 min bins'],show);
    function show(i,announce=true) {
      const step=[2,1,4][i], counts=[];
      bars.forEach((bar,j)=>{
        const a=j*step,b=a+step;
        const count=waits.filter(v=>a<=v&&v<b).length;
        if (a<8) counts.push(count);
        setAttributes(bar,{x:a<8?X(a):36,y:278-count*24,width:X(step)-36,height:count*24,
          visibility:count?'visible':'hidden'});
      });
      // A reading exactly on a dashed boundary belongs in the bin to its right.
      edges.forEach((e,j)=>setAttributes(e,{x1:X(j+1),x2:X(j+1),visibility:(j+1)%step?'hidden':'visible'}));
      select(i,'Each bin includes its left edge. A dot on a divider counts to the right. The first bin begins at 0.',
        'Bin counts give '+counts.join(' + ')+' = 8 customers.',announce);
    }
    show(0,false);
    return ()=>show(0);
  }
  function distances(ctx) {
    const {g,X,line,label,axis,options}=view(ctx,328);
    label(180,22,'Distance from the mean (min)');
    axis(252);
    label(180,308,'Wait (min)');
    const reference=line(X(4),38,X(4),252,rust,3);
    reference.setAttribute('stroke-dasharray','5 3');
    const rows=waits.map((_,i)=>{
      const y=51+26*i;
      return [line(X(4),y,0,y,teal,4),svg(g,'circle',{cy:y,r:6,fill:ink}),label(0,y+5,'')];
    });
    const select=options(['Line A','Line B'],show);
    function show(i,announce=true) {
      const values=i?wider:waits;
      const lengths=values.map(v=>Math.abs(v-4));
      rows.forEach(([segment,mark,number],j)=>{
        const x=X(values[j]);
        segment.setAttribute('x2',x);
        mark.setAttribute('cx',x);
        number.setAttribute('x',x+(values[j]<4?-19:19));
        number.textContent=lengths[j];
      });
      select(i,'Each row shows one wait. Its distance to the dashed line at 4 minutes is labeled. Two waits have distance zero.',
        'MAD = ('+lengths.join(' + ')+') ÷ 8 = '+(i?2:1)+' min',announce);
    }
    show(0,false);
    return ()=>show(0);
  }
  function delay(ctx) {
    const {g,X,line,label,axis,dots,options}=view(ctx,292,16);
    const average=label(180,21,'');
    const arrow=svg(g,'path',{fill:rust});
    const plot=dots(100);
    axis(100);
    const right=line(X(5),170,0,170);
    const cap=line(0,157,0,183);
    line(X(2),170,X(3),170);
    line(X(2),157,X(2),183);
    svg(g,'rect',{x:X(3),y:148,width:X(5)-X(3),height:44,fill:'#d3ede9',stroke:ink,'stroke-width':2});
    line(X(4),148,X(4),192,rust,4);
    axis(215);
    label(180,274,'Wait (min)');
    const choices=[6,8,10,12,14];
    const select=options(choices.map(n=>n+' min'),show);
    function show(i,announce=true) {
      const n=choices[i], mean=(26+n)/8, x=X(mean);
      plot([...waits.slice(0,7),n]);
      average.textContent='Mean '+mean+' min';
      arrow.setAttribute('d','M '+(x-8)+' 33 h 16 l -8 17 Z');
      right.setAttribute('x2',X(n));
      setAttributes(cap,{x1:X(n),x2:X(n)});
      select(i,'The longest wait is '+n+' minutes. The box still spans 3 to 5 minutes with its median at 4. The triangle marks the mean.',
        'Mean = (26 + '+n+') ÷ 8 = '+mean+' min',announce);
    }
    show(0,false);
    return ()=>show(0);
  }
  return {
    dots:{title:'Compare the two lines',instruction:'Switch lines. Check the two stacks at the ends and compare how far apart they are.',setup:spread},
    bins:{title:'Change the bin width',instruction:'Read the dots. Before choosing a new bin width, predict how many waits will go in each bar. Switch widths to check. The minute scale stays the same.',setup:bins},
    distances:{title:'Compare eight distances',instruction:'Read from shortest to longest wait, top to bottom. Compare how far the dots lie from 4.',setup:distances},
    delay:{title:'Change one wait',instruction:'Choose the longest wait. Compare the mean marker with the median line and the right whisker.',setup:delay}
  };
}
