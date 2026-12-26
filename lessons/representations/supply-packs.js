export function specifications({element, button, svg}) {
  const ink = '#223950', teal = '#08656b', rust = '#944714';
  function canvas(ctx,height) {
    const frame = element(ctx.scene, 'div', 'representation-diagram');
    return svg(frame,'svg',{viewBox:'0 0 300 '+height,'aria-hidden':'true'});
  }
  function label(g,x,y,text) {
    const t = svg(g,'text',{x,y});
    t.textContent = text;
    return t;
  }
  function select(ctx,choices,name,update) {
    const controls = choices.map(n => {
      const b = button(ctx.actions,'step',name(n));
      b.addEventListener('click',()=>update(n));
      return b;
    });
    return n => controls.forEach((b,i) => b.setAttribute('aria-pressed',String(choices[i]===n)));
  }
  function packs(ctx) {
    const art = canvas(ctx,290);
    label(art,150,20,'48 pencils');
    const pencils = Array.from({length:48},() => svg(art,'rect',{width:14,height:5,fill:teal,rx:2}));
    const erasers = Array.from({length:60},() => svg(art,'rect',{width:9,height:9,stroke:rust,fill:'#ffdfbf'}));
    const outlines = Array.from({length:12},() => svg(art,'rect',{fill:'none',stroke:ink,y:29,height:180,rx:3}));
    label(art,150,231,'60 erasers');
    const leftover = label(art,106,271,'');
    const selected = select(ctx,[6,8,12],n=>n+' packs',show);
    function show(n,speak=true) {
      selected(n);
      const width = 276/n, each = Math.floor(60/n), extra = 60%n;
      outlines.forEach((r,i)=>{
        r.setAttribute('visibility', i<n ? 'visible':'hidden');
        r.setAttribute('x',i<n ? 13+i*width : 0);
        r.setAttribute('width',width-2);
      });
      for (const [items,y,dx,dy] of [[pencils,37,7,8],[erasers,101,4.5,10.5]]) {
        items.forEach((item,i)=>{
          const outside = i>=n*Math.floor(items.length/n);
          item.setAttribute('x',outside ? 192+(i-n*each)*20 : 12+(i%n+.5)*width-dx);
          item.setAttribute('y',outside ? 261 : y+Math.floor(i/n)*dy);
        });
      }
      leftover.textContent = extra ? '4 left over' : 'None left over';
      ctx.current.textContent = (48/n)+' pencils and '+each+' erasers in each pack. '+
        (extra ? 'Four erasers cannot give every pack one more.' : n===12 ? 'No larger factor appears on both lists.' : 'Each pack can still split in half.');
      ctx.equation.textContent = '48 = '+n+' × '+48/n+' and 60 = '+n+' × '+each+(extra ? ' + '+extra : '');
      ctx.setResetAvailable(n!==8);
      if(speak)ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(8,false);
    return ()=>show(8);
  }
  function signals(ctx) {
    const art = canvas(ctx,190);
    label(art,150,21,'Every 8 minutes');
    const lower = label(art,150,180,'');
    const x = minute => 18+5.5*minute;
    const match = svg(art,'rect',{y:30,width:16,height:127,rx:4,fill:'#ffe0ab',stroke:rust});
    for(const y of [53,135]){
      svg(art,'line',{x1:18,x2:282,y1:y,y2:y,stroke:ink});
      for(let i=0;i<=48;i++)svg(art,'line',{x1:x(i),x2:x(i),y1:y-4,y2:y+4,stroke:ink});
    }
    for(let i=0;i<=48;i+=8)svg(art,'circle',{cx:x(i),cy:53,r:6,fill:teal});
    const marks=Array.from({length:9},()=>svg(art,'rect',{y:129,width:12,height:12,stroke:rust,fill:'#ffdfbf'}));
    for(let i=0;i<=48;i+=8)label(art,x(i),85,i);
    const labels=Array.from({length:9},()=>label(art,0,116,''));
    const selected=select(ctx,[6,8,10,12],n=>n+' min',show);
    function show(n,speak=true) {
      selected(n);
      lower.textContent = 'Every '+n+' minutes';
      marks.forEach((mark,i)=>{
        const on=i*n<=48;
        mark.setAttribute('visibility',on?'visible':'hidden');
        mark.setAttribute('x',on?x(i*n)-6:0);
        labels[i].setAttribute('x',on?x(i*n):0);
        labels[i].textContent=on?i*n:'';
      });
      let first=8;
      while(first%n)first+=8;
      match.setAttribute('x',x(first)-8);
      ctx.current.textContent='The first shared mark after zero is at '+first+' minutes. Count the gaps between sounds. There are '+first/8+' on top and '+first/n+' below.';
      ctx.equation.textContent='8 × '+first/8+' = '+n+' × '+first/n+' = '+first;
      ctx.setResetAvailable(n!==12);
      if(speak)ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(12,false);
    return ()=>show(12);
  }
  return {
    'equal-packs':{title:'Try a pack count',instruction:'Each column is one pack. Do the pencil marks and square erasers both divide evenly?',setup:packs},
    signals:{title:'Set the second timer',instruction:'Keep the top timer at 8 minutes. Before choosing a new interval below, predict when the timers will first sound together after zero. Check the highlighted minute on both tracks. Each small interval is one minute.',setup:signals}
  };
}
