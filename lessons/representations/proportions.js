export function specifications({element,button,svg,setAttributes}) {
  const teal='#08656b',rust='#944714',ink='#223950',pale='#d3ede9',sand='#ffe0bc';
  function paper(ctx,height) {
    const art=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 344 '+height,'aria-hidden':'true'});
    function label(x,y,text) {
      const t=svg(art,'text',{x,y});
      t.textContent=text;
      return t;
    }
    const line=(x1,y1,x2,y2,stroke=ink,width=2)=>svg(art,'line',{x1,y1,x2,y2,stroke,'stroke-width':width});
    const block=(x,y,width,height,fill)=>svg(art,'rect',{x,y,width,height,fill,stroke:ink});
    function action(name,fn) {
      const b=button(ctx.actions,'step',name);
      b.addEventListener('click',fn);
      return b;
    }
    function report(words,equation,changed,announce) {
      ctx.current.textContent=words;
      ctx.equation.textContent=equation;
      ctx.setResetAvailable(changed);
      if (announce) ctx.status.textContent=words+' '+equation;
    }
    return {art,label,line,block,action,report};
  }
  function walk(ctx) {
    const {label,line,block,action,report}=paper(ctx,224);
    const times=['0','⅛','¼','⅜','½','⅝','¾','⅞','1'];
    const miles=['0','¼','½','¾','1','1¼','1½','1¾','2'];
    label(172,22,'Time (hours)');
    label(172,213,'Distance (miles)');
    const pairs=Array.from({length:8},(_,i)=>[
      block(24+i*37,61,37,22,'white'),block(24+i*37,135,37,22,'white')
    ]);
    times.forEach((v,i)=>{
      label(24+37*i,51,v);
      label(24+37*i,181,miles[i]);
    });
    const link=line(0,59,0,159,rust,4);
    let count=3;
    const less=action('Back ⅛ hour',()=>show(count-1));
    const more=action('Add ⅛ hour',()=>show(count+1));
    const unit=action('Reach 1 hour',()=>show(8));
    function show(n,announce=true) {
      count=n;
      pairs.forEach(([a,b],i)=>{
        a.setAttribute('fill',i<n?pale:'white');
        b.setAttribute('fill',i<n?sand:'white');
      });
      setAttributes(link,{x1:24+37*n,x2:24+37*n});
      less.disabled=n===0;
      unit.disabled=more.disabled=n===8;
      report(n?'Each part pairs ⅛ hour with ¼ mile. '+(n===8?'Eight parts give the hourly rate.':'Count the filled parts on each strip.'):
        'At the start both readings are zero. To find a rate, choose a positive time.',
        times[n]+' h  →  '+miles[n]+' mi'+(n?' at 2 mph':''),n!==3,announce);
    }
    show(3,false);
    return ()=>show(3);
  }
  function tanks(ctx) {
    const {art,label,line,action,report}=paper(ctx,337);
    const X=t=>44+64*t,Y=v=>241-14*v;
    label(80,23,'Total (L)');
    for (let i=0;i<=14;i+=2) {
      line(X(0),Y(i),X(4),Y(i),i?'#acc3c6':ink,i?1:2);
      label(22,Y(i)+5,i);
    }
    for (let i=0;i<=4;i++) {
      line(X(i),Y(0),X(i),Y(14),i?'#acc3c6':ink,i?1:2);
      label(X(i),265,i);
    }
    label(172,290,'Time (min)');
    const path=line(X(0),0,X(4),0,teal,4);
    const vertical=line(0,Y(0),0,0,rust,2),horizontal=line(X(0),0,0,0,rust,2);
    for (const l of [vertical,horizontal]) l.setAttribute('stroke-dasharray','5 3');
    const pins=[0,1].map(t=>svg(art,'rect',{x:X(t)-5,width:10,height:10,fill:ink,stroke:'white'}));
    const dot=svg(art,'circle',{r:8,fill:rust,stroke:'white','stroke-width':2});
    const row=label(172,323,'');
    let t=1,k=2,b=0;
    const back=action('Back ½ min',()=>show(t-.5,k,b));
    const next=action('Add ½ min',()=>show(t+.5,k,b));
    const rate=action('',()=>show(t,5-k,b));
    const start=action('',()=>show(t,k,2-b));
    function show(minute,speed,initial,announce=true) {
      t=minute;
      k=speed;
      b=initial;
      const volume=b+k*t,x=X(t),y=Y(volume);
      setAttributes(path,{y1:Y(b),y2:Y(b+4*k)});
      setAttributes(vertical,{x1:x,x2:x,y2:y});
      setAttributes(horizontal,{x2:x,y1:y,y2:y});
      pins.forEach((p,i)=>p.setAttribute('y',Y(b+k*i)-5));
      setAttributes(dot,{cx:x,cy:y});
      row.textContent=t+' min   →   '+volume+' L';
      back.disabled=t===0;
      next.disabled=t===4;
      rate.textContent='Pump '+(5-k)+' L/min';
      start.textContent=b?'Start empty':'Start with 2 L';
      report('Pump rate '+k+' L/min. Start at (0, '+b+'). At 1 minute the total is '+(b+k)+' L. '+
        (b?'The line misses the origin. Only the added water is proportional to time.':'The total is proportional to time.'),
        'V = '+(b?'2 + ':'')+k+'t. Point ('+t+', '+volume+').',t!==1||k!==2||b!==0,announce);
    }
    show(1,2,0,false);
    return ()=>show(1,2,0);
  }
  function prices(ctx) {
    const {label,line,block,action,report}=paper(ctx,288);
    const money=n=>'$'+n.toFixed(2);
    const bars=[42,114,186].map(y=>[label(172,y-15,''),block(28,y,180,27,pale)]);
    const gain=block(208,114,45,27,sand);
    const removed=block(0,186,0,27,'none');
    setAttributes(removed,{'stroke-dasharray':'4 3',stroke:rust,'stroke-width':2});
    line(28,230,298,230);
    for (let n=0;n<=90;n+=15) {
      const x=28+3*n;
      line(x,225,x,235);
      label(x,254,'$'+n);
    }
    label(172,281,'Before tax');
    let up=25,down=20;
    const markup=action('',()=>show(75-up,down));
    const discounts=[0,20,25].map(n=>action(n+'% off',()=>show(up,n)));
    function show(m,d,announce=true) {
      up=m;
      down=d;
      const extra=60*m/100, marked=60+extra, cut=marked*d/100, price=marked-cut;
      bars[0][0].textContent='Cost $60';
      bars[1][0].textContent=m+'% markup  →  '+money(marked);
      bars[2][0].textContent=d+'% off  →  '+money(price);
      gain.setAttribute('width',3*extra);
      bars[2][1].setAttribute('width',3*price);
      setAttributes(removed,{x:28+3*price,width:3*cut,visibility:cut?'visible':'hidden'});
      markup.textContent='Mark up '+(75-m)+'%';
      discounts.forEach((b,i)=>b.setAttribute('aria-pressed',String([0,20,25][i]===d)));
      report('Add '+money(extra)+' to cost. '+(cut?'The dashed part removes '+money(cut)+' from '+money(marked)+'.':'No discount is taken.')+
        (price===60?' The changes cancel.':''),
        '$60 × '+(1+m/100)+' × '+(1-d/100)+' = '+money(price),m!==25||d!==20,announce);
    }
    show(25,20,false);
    return ()=>show(25,20);
  }
  return {
    walk:{title:'Build one hour',instruction:'Advance by eighths of an hour. Match each time to the distance covered at the same pace.',setup:walk},
    tanks:{title:'Test the origin and unit point',instruction:'Change the start or the pump rate. Follow the dot and compare the readings at zero and one minute. Assume room for 14 L.',setup:tanks},
    prices:{title:'Change the percent base',instruction:'Compare the extra piece on the marked price with the piece removed at the sale. The dollar scale stays fixed.',setup:prices}
  };
}
