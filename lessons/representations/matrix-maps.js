export function specifications({element,button,svg,setAttributes}){
  const ink='#223950',teal='#08656b',rust='#944714';
  const fmt=x=>String(+x.toFixed(2)).replace('-','−');
  const pair=p=>'('+p.map(fmt).join(', ')+')';
  function text(g,x,y,s=''){const n=svg(g,'text',{x,y});n.textContent=s;return n}
  function action(ctx,s,fn){
    const b=button(ctx.actions,'step',s);b.addEventListener('click',fn);return b;
  }
  function grid(ctx){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 445','aria-hidden':'true'});
    const xy=([x,y])=>[176+x*36,160-y*36];
    const matrices=[[2,1,0,1],[1,1,0,1],[-1,0,0,1],[0,-1,1,0],[1,1,0,0]];
    const names=['Stretch and shear','Shear','Reflect','Quarter turn','Collapse'];
    const head=text(g,176,23);
    for(let i=-4;i<=4;i++){
      const [x,y]=xy([i,i]),style={stroke:i?'#bdcdd6':ink,'stroke-width':i?1:2};
      svg(g,'line',{x1:x,x2:x,y1:52,y2:268,...style});
      if(Math.abs(i)<=3)svg(g,'line',{x1:32,x2:320,y1:y,y2:y,...style});
      if(i%2===0)text(g,x,291,fmt(i));
      if(Math.abs(i)===2)text(g,13,y+5,fmt(i));
    }
    text(g,337,165,'x');text(g,176,48,'y');
    function path(stroke,width,fill='none',dash='none'){
      return svg(g,'path',{stroke,'stroke-width':width,fill,'stroke-dasharray':dash,'stroke-linejoin':'round'});
    }
    const square=[[0,0],[1,0],[1,1],[0,1]];
    const outline=v=>'M'+v.map(xy).join(' L')+' Z';
    const mesh=path(teal,2),region=path(teal,3,'#b3e6de'),fixed=path(ink,2,'none','4 3');
    fixed.setAttribute('d',outline(square));
    const ray=path(rust,2.5,'none','6 3');
    const vertices=square.map((_,j)=>svg(g,'circle',{r:j===1?7:4,stroke:ink,fill:j===1?ink:'white','stroke-width':2}));
    const point=svg(g,'circle',{r:6,stroke:ink,fill:'#ffe0bc','stroke-width':2});
    const output=text(g,176,332),area=text(g,176,373),state=text(g,176,416);
    let frame,mode=0,step=0,pos=0;
    const choices=names.map((s,i)=>action(ctx,s,()=>{if(i!==mode)show(i,0);}));
    const back=action(ctx,'Undo map',()=>show(mode,0,true));
    const apply=action(ctx,'Apply map',()=>show(mode,1,true));
    function show(i,n,animate=false,announce=true){
      cancelAnimationFrame(frame);
      const start=pos,begin=performance.now(),[a,b,c,d]=matrices[i];
      mode=i;step=n;
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      back.disabled=!step;apply.disabled=!!step;
      const name='M = [['+fmt(a)+', '+b+'], ['+c+', '+d+']]';
      head.textContent=name;
      function draw(t,moving){
        pos=t;
        const co=Math.cos(t*Math.PI/2),si=Math.sin(t*Math.PI/2);
        const [p,q,r,s]=i===3?[co,-si,si,co]:[1+(a-1)*t,b*t,c*t,1+(d-1)*t];
        const map=([x,y])=>[p*x+q*y,r*x+s*y];
        const points=square.map(map),v=map([1,2]);
        const det=p*s-q*r;
        region.setAttribute('d',outline(points));
        let lines='';
        for(const z of [-1,0,1])for(const line of [[[z,-1],[z,1]],[[-1,z],[1,z]]]){
          lines+='M'+line.map(map).map(xy).join(' L');
        }
        mesh.setAttribute('d',lines);
        ray.setAttribute('d','M176 160 L'+xy(v));
        [...points,v].forEach((q,j)=>{
          const [cx,cy]=xy(q);
          setAttributes(j===4?point:vertices[j],{cx,cy});
        });
        output.textContent='Point '+(moving?'≈ ':'')+pair(v);
        area.textContent='Square image area '+(moving?'≈ ':'= ')+fmt(Math.abs(det));
        state.textContent=moving?'Mapping the grid':!n?'Original grid':det<0?'Reversed orientation':det===0?'Collapsed to a line':'Orientation preserved';
        return [output,area,state].map(e=>e.textContent);
      }
      function report(w,e,changed){
        ctx.current.textContent=w;ctx.equation.textContent=e;ctx.setResetAvailable(changed);
        if(announce)ctx.status.textContent=w+' '+e;
      }
      function finish(){
        const [mark,size,sense]=draw(n,false);
        report(name+'. '+mark+'. First unit step ends at '+(n?pair([a,c]):'(1, 0)')+'. '+sense+'.',n?'det M = '+fmt(a*d-b*c)+'. '+size+'.':size+'.',!!(i||n));
      }
      if(!animate||n===start||matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
      report('Moving the grid and the point.',name,true);
      function advance(now){
        const f=Math.max(0,now-begin)/(1280*Math.max(.15,Math.abs(n-start)));
        if(f>=1){finish();return}
        draw(start+f*(n-start),true);frame=requestAnimationFrame(advance);
      }
      frame=requestAnimationFrame(advance);
    }
    show(0,0,false,false);return ()=>show(0,0);
  }

  // Use exact binary halves for this fixed coefficient matrix.
  function inverse(ctx){
    const M=[[1,1,0],[0,1,1],[1,0,1]];
    const totals=[[9,7,8],[8,8,8],[8,6,7],[9,7,18]];
    const augmented=M.map((row,i)=>row.concat(M.map((_,j)=>Number(i===j))));
    for(let i=0;i<3;i++){
      const pivot=augmented[i][i];
      augmented[i]=augmented[i].map(v=>v/pivot);
      augmented.forEach((row,j)=>{
        if(i!==j){
          const factor=row[i];
          augmented[j]=row.map((v,k)=>v-factor*augmented[i][k]);
        }
      });
    }
    const N=augmented.map(row=>row.slice(3));
    function times(A,v){return A.map(row=>row.reduce((sum,x,j)=>sum+x*v[j],0))}
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 418','aria-hidden':'true'});
    const columns=[60,111,162];
    text(g,111,26,'Inverse N');text(g,238,26,'B');text(g,311,26,'X');
    const boxes=[],values=[],masses=[];
    N.forEach((row,i)=>{
      const y=67+i*42;
      boxes.push(svg(g,'rect',{x:35,y:y-24,width:152,height:35,rx:3}));
      svg(g,'rect',{x:214,y:y-24,width:47,height:35,fill:'#d7f0ec',stroke:teal,rx:3});
      boxes.push(svg(g,'rect',{x:285,y:y-24,width:53,height:35,rx:3}));
      values.push(text(g,238,y));masses.push(text(g,311,y));
      row.forEach((v,j)=>text(g,columns[j],y,fmt(v)));
    });
    text(g,200,109,'×');text(g,273,109,'=');
    const rowName=text(g,176,213),sum=text(g,176,252);
    text(g,176,304,'Check · MX in kg');
    const check=text(g,176,342),valid=text(g,176,389);
    let mode=0,row=0;
    const options=totals.map((t,i)=>action(ctx,t.join(', '),()=>show(i,row)));
    const boxesByName=['x','y','z'].map((name,i)=>action(ctx,'Box '+name,()=>show(mode,i)));
    function show(i,j,announce=true){
      mode=i;row=j;
      const B=totals[i],X=times(N,B),back=times(M,X);
      options.forEach((e,k)=>e.setAttribute('aria-pressed',String(k===i)));
      boxesByName.forEach((e,k)=>e.setAttribute('aria-pressed',String(k===j)));
      boxes.forEach((b,k)=>{
        const on=Math.floor(k/2)===j;
        setAttributes(b,{fill:on?'#ffe0bc':'none',stroke:on?rust:'none','stroke-width':2});
      });
      values.forEach((t,k)=>{t.textContent=B[k];masses[k].textContent=fmt(X[k])});
      rowName.textContent='Mass of '+('xyz'[j])+' in kg';
      const terms=N[j].map((n,k)=>(n<0?'− ':k?' + ':'')+B[k]).join('').replace(/(\d)−/g,'$1 −');
      sum.textContent='('+terms+') / 2 = '+fmt(X[j]);
      check.textContent=back.join(', ');
      valid.textContent=X.some(n=>n<0)?'Negative mass · recheck':'All three masses fit';
      ctx.current.textContent='Pair totals '+B.join(', ')+'. Masses x, y, z in kg are '+X.map(fmt).join(', ')+'. '+valid.textContent+'.';
      ctx.equation.textContent=rowName.textContent+'. '+sum.textContent+'. Checked totals '+back.join(', ')+'.';
      ctx.setResetAvailable(!!(i||j));
      if(announce)ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(0,0,false);return ()=>show(0,0);
  }
  return {
    grid:{title:'Map the unit square',instruction:'Choose a matrix, then apply it. The dark dot starts at (1, 0), gold at (1, 2). Compare the shaded image with the fixed dashed square. Undo replays backward even for a collapse.',setup:grid},
    inverse:{title:'Use the pair totals',instruction:'Choose totals in kg in the order x + y, y + z, x + z. Choose a box to trace its inverse row. Check the recovered masses against all three totals.',setup:inverse}
  };
}
