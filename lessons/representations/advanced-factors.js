export function specifications({element,button,svg,setAttributes}){
  const ink='#223950',teal='#08656b',rust='#944714',sand='#ffe0bc';
  const sign=x=>String(x).replaceAll('-','−');
  function view(ctx,h){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 '+h,'aria-hidden':'true'});
    const text=(x,y,s='')=>{const p=svg(g,'text',{x,y});p.textContent=sign(s);return p};
    const action=(s,fn)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',fn);return b;
    };
    function report(words,math,change,announce){
      ctx.current.textContent=words;ctx.equation.textContent=math;
      ctx.setResetAvailable(change);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    return {g,text,action,report};
  }
  function plane(ctx,pair){
    const {g,text,action,report}=view(ctx,407);
    const x0=pair?1:0,step=pair?34:27.2,n=pair?4:5;
    const x=u=>183+(u-x0)*step,y=v=>184-v*step;
    const line=(x1,y1,x2,y2,stroke,w=1)=>svg(g,'line',{x1,y1,x2,y2,stroke,'stroke-width':w});
    text(176,22,'Imaginary coefficient');
    for(let k=-n;k<=n;k++){
      line(x(k+x0),48,x(k+x0),320,k+x0?'#c0d1d9':ink,k+x0?1:2);
      line(47,y(k),319,y(k),k?'#c0d1d9':ink,k?1:2);
      text(x(k+x0),345,k+x0);text(24,y(k)+5,k);
    }
    text(176,375,'Real part');
    const radius=line(0,0,0,0,teal,3),reverse=line(0,0,0,0,rust,3);
    reverse.setAttribute('stroke-dasharray','6 3');
    const a=svg(g,'circle',{r:6,fill:sand,stroke:ink,'stroke-width':2});
    const b=svg(g,'rect',{width:14,height:14,fill:'white',stroke:rust,'stroke-width':2.5});
    const ring=svg(g,'circle',{r:11,fill:'none',stroke:rust,'stroke-width':2.5});
    const labels=pair?['+9','+4','+1','0','−1','−4','−9']:['3 + 4i','3 − 4i','−4i','−3','0','1 + 2i'];
    const choices=labels.map((s,j)=>action(s,()=>show(j)));
    function show(j,announce=true){
      choices.forEach((el,k)=>el.setAttribute('aria-pressed',String(j===k)));
      const r=Math.abs(3-j);
      const [u,v]=pair?[j>3?1+r:1,j<3?r:0]:[[3,4],[3,-4],[0,-4],[-3,0],[0,0],[1,2]][j];
      const other=pair?2-u:u;
      setAttributes(a,{cx:x(u),cy:y(v)});
      setAttributes(b,{x:x(other)-7,y:y(-v)-7,visibility:v||other!==u?'visible':'hidden'});
      setAttributes(ring,{cx:x(u),cy:y(v),visibility:v||other!==u?'hidden':'visible'});
      setAttributes(radius,{x1:x(x0),y1:y(0),x2:x(u),y2:y(v)});
      setAttributes(reverse,{x1:x(x0),y1:y(0),x2:x(other),y2:y(-v)});
      if(pair){
        const roots=j<3?'1 + '+(r===1?'':r)+'i and 1 − '+(r===1?'':r)+'i':j===3?'1 twice':u+' and '+sign(other);
        report('Added constant '+labels[j]+'. '+(j===3?'One double root.':'Two distinct roots.'),'Roots '+roots+'.',j!==0,announce);
      }else{
        const product=u*u+v*v;
        const name=['3 − 4i','3 + 4i','4i','−3','0','1 − 2i'][j];
        report('Number '+labels[j]+'. Conjugate '+name+'.','Product '+product+' and modulus '+(product===5?'√5':Math.sqrt(product))+'.',j!==0,announce);
      }
    }
    show(0,false);return ()=>show(0);
  }
  function choices(ctx){
    const {g,text,action,report}=view(ctx,445);
    const heading=text(176,24);
    const rows=Array.from({length:10},()=>Array.from({length:5},()=>{
      const tile=svg(g,'rect',{width:38,height:28,stroke:ink,'stroke-width':1.5});
      const label=text(0,0);
      return {tile,label};
    }));
    const count=text(176,427);
    let n=4,k=2;
    const modes=[3,4,5].map(i=>action(i+' factors',()=>show(i,Math.min(k,i))));
    const fewer=action('One fewer y',()=>show(n,k-1));
    const more=action('One more y',()=>show(n,k+1));
    function show(size,number,announce=true){
      n=size;k=number;
      modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+3===n)));
      fewer.disabled=k===0;more.disabled=k===n;
      const selections=[];
      for(let j=0;j<2**n;j++){
        const letters=Array.from({length:n},(_,i)=>j&(1<<(n-1-i))?'y':'x');
        if(letters.filter(ch=>ch==='y').length===k)selections.unshift(letters);
      }
      heading.textContent='Choose y in '+k+' of '+n+' positions';
      rows.forEach((row,j)=>row.forEach(({tile,label},i)=>{
        const letter=selections[j]?.[i],x=176+(i-(n-1)/2)*51,y=55+36*j;
        const visibility=letter?'visible':'hidden';
        setAttributes(tile,{x:x-19,y:y-14,visibility,fill:letter==='y'?sand:'white'});
        setAttributes(label,{x,y:y+5,visibility});
        label.textContent=letter||'';
      }));
      const finalY=selections.filter(a=>a[n-1]==='y').length,finalX=selections.length-finalY;
      count.textContent='C('+n+', '+k+') = '+finalX+' + '+finalY+' = '+selections.length;
      const exp=['','','²','³','⁴','⁵'];
      const term=(selections.length===1?'':selections.length)+(n-k?'x'+exp[n-k]:'')+(k?'y'+exp[k]:'');
      report(finalX+' ending in x and '+finalY+' ending in y.','Combined term '+term+'.',n!==4||k!==2,announce);
    }
    show(4,2,false);return ()=>show(4,2);
  }
  return {
    mirror:{title:'Reflect the number',instruction:'Choose a number. A dot shows the number and a square shows its conjugate. A ring around the dot means they coincide.',setup:ctx=>plane(ctx,false)},
    pair:{title:'Move a pair of roots',instruction:'Choose the constant added to (x − 1)². Look for roots on the complex plane. A ring around a dot means two roots coincide.',setup:ctx=>plane(ctx,true)},
    choices:{title:'Sort the products',instruction:'Choose the number of factors, then change how many contribute y. Compare rows by the last letter. Reducing the factor count also lowers the maximum possible y count.',setup:choices}
  };
}
