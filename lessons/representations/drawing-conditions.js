export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950', teal='#08656b', rust='#944714';
  function drawing(ctx,h) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 344 '+h,'aria-hidden':'true'});
    function label(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    function choices(names,show) {
      const controls=names.map((name,i)=>{
        const b=button(ctx.actions,'step',name);
        b.addEventListener('click',()=>show(i));
        return b;
      });
      return (i,words,math,announce)=>{
        controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
        ctx.current.textContent=words;
        ctx.equation.textContent=math;
        ctx.setResetAvailable(i!==0);
        if (announce) ctx.status.textContent=words+' '+math;
      };
    }
    return {g,label,choices};
  }
  function plan(ctx) {
    const {g,label,choices}=drawing(ctx,275);
    const title=label(172,23,'');
    const squares=Array.from({length:96},(_,i)=>svg(g,'rect',{
      x:22+i%12*25,y:42+Math.floor(i/12)*25,width:25,height:25,
      stroke:ink,fill:i===0?'#ffe0bc':'#d3ede9'
    }));
    const size=label(172,268,'');
    const set=choices(['1 cm for 2 m','1 cm for 4 m','1 cm for 1 m'],show);
    function show(i,announce=true) {
      const s=[2,4,1][i],w=12/s,h=8/s;
      squares.forEach((r,j)=>setAttributes(r,{
        transform:'translate('+(12-w)*12.5+' '+(8-h)*12.5+')',
        visibility:j%12<w&&Math.floor(j/12)<h?'visible':'hidden'
      }));
      title.textContent='One square represents '+s*s+' m²';
      size.textContent='Plan '+w+' cm by '+h+' cm';
      set(i,'The drawing has '+w*h+' squares. The actual courtyard is always 12 m by 8 m.',
        w*h+' × '+s*s+' = 96 m²',announce);
    }
    show(0,false);
    return ()=>show(0);
  }
  function triangle(ctx) {
    const {g,label,choices}=drawing(ctx,274);
    const title=label(172,23,'');
    const fill=svg(g,'polygon',{fill:'#d3ede9',stroke:ink,'stroke-width':2});
    const arcs=[teal,rust].map(stroke=>svg(g,'path',{stroke,'stroke-width':2,'stroke-dasharray':'5 3',fill:'none'}));
    const base=svg(g,'line',{y1:220,y2:220,stroke:ink,'stroke-width':3});
    const marker=svg(g,'circle',{cx:172,r:5,fill:rust});
    const length=label(172,255,'');
    const set=choices(['Sides 5, 5, 6','Sides 3, 3, 6','Sides 2, 2, 6','Three 60° · 4 cm base','Three 60° · 6 cm base'],show);
    function show(i,announce=true) {
      const angles=i>2, b=i===3?4:6, r=[5,3,2,4,6][i], possible=i===0||angles;
      const a=172-16*b,c=172+16*b,y=220-32*Math.sqrt(Math.max(0,r*r-b*b/4));
      setAttributes(base,{x1:a,x2:c});
      setAttributes(fill,{points:a+',220 '+c+',220 172,'+y,visibility:possible?'visible':'hidden'});
      setAttributes(marker,{cy:y,visibility:i===2?'hidden':'visible'});
      const R=32*r;
      arcs.forEach((arc,j)=>{
        const x=j?c:a,d=j?-1:1;
        arc.setAttribute('d',angles?'M '+x+' 220 L '+(172+d*12)+' '+(y-12*Math.sqrt(3)):
          'M '+(x+d*R)+' 220 A '+R+' '+R+' 0 0 '+j+' '+x+' '+(220-R));
      });
      title.textContent=angles?'Angles 60°, 60°, 60°':'Two arcs of radius '+r+' cm';
      length.textContent='Base '+b+' cm';
      set(i,angles?'The two 60° rays meet above the base. Change its length. All three angles stay at 60°.':
        ['One crossing above the base gives a triangle. A flip would give the same size and shape.',
         'The arcs meet only on the base. The height is zero.',
         'The arcs cannot meet. Even straightened, the two sides fall short by 2 cm.'][i],
        angles?'Three equal sides of '+b+' cm.':r+' + '+r+(i===0?' > ':i===1?' = ':' < ')+'6',announce);
    }
    show(0,false);
    return ()=>show(0);
  }
  return {
    plan:{title:'Redraw the courtyard',instruction:'Choose the number of meters each paper centimeter represents. Compare the marked square and total count.',setup:plan},
    triangle:{title:'Test the construction',instruction:'Compare three side lengths. Then test three 60° angles with two different bases. All lengths use the same scale.',setup:triangle}
  };
}
