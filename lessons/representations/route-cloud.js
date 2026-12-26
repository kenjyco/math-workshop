// Observations on each row are paired. A model line represents predicted
// times, never an interpolation between successive recorded trips.
export function specifications({element,button,svg,setAttributes}) {
  const data=[[1,7],[1,9],[2,11],[2,10],[3,15],[5,19],[6,21],[6,23],[7,25],[3,26]];
  const ink='#223950',teal='#08656b',rust='#944714';
  function cloud(ctx,maxTime=30) {
    const point=(km,min)=>[46+35*km,307-270*min/maxTime];
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 390','aria-hidden':'true'});
    function label(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    function action(s,handler) {
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',handler);
      return b;
    }
    label(176,22,'Time (min)');
    for(let i=0;i<=8;i++){
      const x=point(i,0)[0];
      svg(g,'line',{x1:x,x2:x,y1:37,y2:307,stroke:i?'#bacbd5':ink,'stroke-width':i?1:2});
      label(x,330,i);
    }
    for(let i=0;i<=maxTime;i+=5){
      const y=point(0,i)[1];
      svg(g,'line',{x1:46,x2:326,y1:y,y2:y,stroke:i?'#bacbd5':ink,'stroke-width':i?1:2});
      label(24,y+5,i);
    }
    label(176,359,'Distance (km)');
    const marks=svg(g,'g',{});
    const dots=data.map(([x,y])=>{
      const [cx,cy]=point(x,y);
      return svg(marks,'circle',{cx,cy,r:4,stroke:ink,fill:teal,'stroke-width':1});
    });
    function report(words,math,changed,announce) {
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(changed);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    return {g,marks,dots,action,report,point};
  }
  function pattern(ctx) {
    const {g,marks,dots,action,report,point}=cloud(ctx);
    const areas=[[116,208,59,56],[256,109,52,47]].map(([cx,cy,rx,ry])=>
      svg(g,'ellipse',{cx,cy,rx,ry,fill:'#d3ede9','fill-opacity':.35,stroke:teal,'stroke-width':2,'stroke-dasharray':'5 3'}));
    const x=point(3,0)[0];
    const guide=svg(g,'line',{x1:x,x2:x,y1:73,y2:307,stroke:rust,'stroke-width':2,'stroke-dasharray':'5 3'});
    const ring=svg(g,'circle',{cx:x,cy:73,r:12,fill:'none',stroke:rust,'stroke-width':2});
    g.append(marks);
    const names=['All points','Clusters','Both 3 km trips','Possible outlier'];
    const words=['Ten deliveries. The points tend to rise from left to right.',
      'One possible grouping puts five trips from 1 to 3 km together and four trips from 5 to 7 km together. The boundaries are informal.',
      'At 3 km there are two observations. Their times differ by 11 minutes.',
      'The 3 km trip taking 26 minutes lies far above the main pattern. Keep it visible and investigate.'];
    const math=['Longer routes generally take longer.','5 + 4 + 1 = 10 deliveries','26 − 15 = 11 min','(3 km, 26 min)'];
    const choices=names.map((name,i)=>action(name,()=>show(i)));
    function show(i,announce=true) {
      areas.forEach(e=>e.setAttribute('visibility',i===1?'visible':'hidden'));
      guide.setAttribute('visibility',i===2?'visible':'hidden');
      ring.setAttribute('visibility',i===3?'visible':'hidden');
      dots.forEach((d,j)=>{
        const selected=i===2?data[j][0]===3:i===3&&j===9;
        setAttributes(d,{r:selected?7:4,fill:selected?'#ffe0bc':teal});
      });
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      report(words[i],math[i],i!==0,announce);
    }
    show(0,false);
    return ()=>show(0);
  }
  function fit(ctx) {
    const {g,marks,action,report,point}=cloud(ctx,40);
    const line=svg(g,'line',{stroke:rust,'stroke-width':2.6});
    const gaps=data.map(()=>svg(g,'line',{stroke:ink,'stroke-width':1.7,'stroke-dasharray':'3 2'}));
    g.append(marks);
    let rate=3,intercept=5;
    const less=action('Less steep',()=>show(rate-1,intercept));
    const more=action('Steeper',()=>show(rate+1,intercept));
    const lower=action('Down 3 min',()=>show(rate,intercept-3));
    const higher=action('Up 3 min',()=>show(rate,intercept+3));
    function show(m,b,announce=true) {
      rate=m;
      intercept=b;
      const xmax=8;
      const [x1,y1]=point(0,b),[x2,y2]=point(xmax,m*xmax+b);
      setAttributes(line,{x1,y1,x2,y2});
      let close=0;
      data.forEach(([x,y],i)=>{
        const predicted=m*x+b;
        if(Math.abs(predicted-y)<=2)close++;
        const [cx,cy]=point(x,y);
        setAttributes(gaps[i],{x1:cx,y1:cy,x2:cx,y2:point(x,predicted)[1]});
      });
      less.disabled=m===2;
      more.disabled=m===4;
      lower.disabled=b===2;
      higher.disabled=b===8;
      report(close+' of 10 observations are within 2 minutes. At 3 km the line gives '+(3*m+b)+' minutes. Compare 15 and 26.',
        'y = '+m+'x + '+b+'. At 4 km, y = '+(4*m+b)+' min.',m!==3||b!==5,announce);
    }
    show(3,5,false);
    return ()=>show(3,5);
  }
  return {
    pattern:{title:'Inspect the cloud',instruction:'Compare possible clusters, a repeated distance and an unusual time. The measurements stay fixed.',setup:pattern},
    fit:{title:'Try a different line',instruction:'Adjust the slope and the starting height. Compare the vertical gaps. A two-minute gap is a guide for this example.',setup:fit}
  };
}
