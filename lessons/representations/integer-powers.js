export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950',teal='#08656b',rust='#944714';
  const value=x=>String(x).replace('-','−');
  const raised=n=>[...String(n)].map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
  function view(ctx,h) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 344 '+h,'aria-hidden':'true'});
    function label(x,y,s='') {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    function control(s,handler) {
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',handler);
      return b;
    }
    function report(words,math,changed,announce) {
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(changed);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    return {g,label,control,report};
  }
  function ladder(ctx) {
    const {g,label,control,report}=view(ctx,378);
    label(72,22,'Power');
    label(266,22,'Value');
    const highlight=svg(g,'rect',{x:16,width:312,height:38,rx:6,fill:'#ffe0bc',stroke:rust,'stroke-width':2});
    const rows=Array.from({length:7},(_,i)=>{
      const y=58+44*i;
      return [label(72,y),label(172,y,'='),label(266,y)];
    });
    const rule=label(172,359);
    let base=2,exponent=0;
    const down=control('Lower exponent',()=>show(base,exponent-1));
    const up=control('Raise exponent',()=>show(base,exponent+1));
    const change=control('',()=>show(-base,exponent));
    function show(b,n,announce=true) {
      base=b;
      exponent=n;
      const factor=b<0?'(−2)':'2';
      const power=k=>factor+raised(k);
      const amount=k=>k>=0?value(b**k):(b**k<0?'−':'')+'1/'+(2**-k);
      rows.forEach(([left,eq,right],i)=>{
        left.textContent=power(3-i);
        right.textContent=amount(3-i);
        eq.textContent=3-i===n?'→':'=';
      });
      highlight.setAttribute('y',33+44*(3-n));
      down.disabled=n===-3;
      up.disabled=n===3;
      change.textContent='Use base '+value(-b);
      rule.textContent='One row down · divide by '+factor;
      const calculation=n===0?factor+' ÷ '+factor:n<0?'1 / '+power(-n):Array(n).fill(factor).join(' × ');
      report('Base '+value(b)+', exponent '+value(n)+'. '+(n===0?'Every nonzero base gives 1 here.':n<0?
        'Use the same base with the opposite exponent, then take the reciprocal.':'Use the base as a factor '+n+(n===1?' time.':' times.')),
        power(n)+' = '+(n===1?'':calculation+' = ')+amount(n),n!==0||b!==2,announce);
    }
    show(2,0,false);
    return ()=>show(2,0);
  }
  function roots(ctx) {
    const {g,label,control,report}=view(ctx,258);
    const x=k=>172+23*k;
    const formula=label(172,26);
    const check=label(172,64);
    svg(g,'line',{x1:18,y1:129,x2:326,y2:129,stroke:ink,'stroke-width':2});
    for(let i=-6;i<=6;i++){
      svg(g,'line',{x1:x(i),x2:x(i),y1:122,y2:136,stroke:ink,'stroke-width':1.5});
      if(i%2===0)label(x(i),161,value(i));
    }
    const points=[rust,teal].map(fill=>svg(g,'circle',{cy:129,r:7,fill,stroke:ink}));
    const sign=[label(0,107),label(0,107)];
    const result=label(172,211);
    const note=label(172,242);
    const sizes=[6,3,2];
    let side=6,cube=false;
    const options=sizes.map(s=>control('Test ±'+s,()=>show(s,cube)));
    const toggle=control('',()=>show(side,!cube));
    function show(s,cubed,announce=true) {
      side=s;
      cube=cubed;
      const p=cube?3:2,target=s**p,radical=(cube?'∛':'√')+target;
      formula.textContent='x'+raised(p)+' = '+target;
      check.textContent='(−'+s+')'+raised(p)+' = '+value((-s)**p);
      [-s,s].forEach((a,i)=>{
        const visible=i===1||!cube;
        setAttributes(points[i],{cx:x(a),visibility:visible?'visible':'hidden'});
        sign[i].setAttribute('x',x(a));
        sign[i].textContent=visible?value(a):'';
      });
      result.textContent=radical+' = '+s;
      note.textContent=cube?'Only '+s+' works':'Both −'+s+' and '+s+' work';
      options.forEach((b,i)=>b.setAttribute('aria-pressed',String(s===sizes[i])));
      toggle.textContent=cube?'Square both':'Cube both';
      report(formula.textContent+'. '+check.textContent+'. '+note.textContent+'.',
        result.textContent+'. '+(cube?'x = '+s:'x = ±'+s),cube||s!==6,announce);
    }
    show(6,false,false);
    return ()=>show(6,false);
  }
  return {
    ladder:{title:'Read a power pattern',instruction:'Move down and up through zero. Switch the base and check which rows change sign.',setup:ladder},
    roots:{title:'Which signs work?',instruction:'Choose a pair of opposites. Square or cube both. The target is the positive result. The dots show every solution.',setup:roots}
  };
}
