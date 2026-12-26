export function specifications({element,button,svg,setAttributes}) {
  function compare(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 356','aria-hidden':'true'});
    const ink='#223950';
    const x=a=>184+16*a,y=b=>162-42*b;
    const label=(x,y,s)=>svg(g,'text',{x,y}).textContent=String(s).replace('-','−');
    label(176,18,'Root');
    for(let a=-8;a<=8;a+=2){
      svg(g,'line',{x1:x(a),x2:x(a),y1:y(3),y2:y(-3),stroke:a?'#bbcbd5':ink});
      label(x(a),316,a);
    }
    for(let b=-3;b<=3;b++){
      svg(g,'line',{x1:x(-9),x2:x(9),y1:y(b),y2:y(b),stroke:b?'#bbcbd5':ink});
      label(21,y(b)+5,b);
    }
    label(176,346,'Input');
    // Parameterize by output so the drawing is well sampled near x = 0.
    const square=svg(g,'path',{d:'M184 162 Q184 99 328 36',fill:'none',stroke:'#08656b','stroke-width':3});
    const samples=[x(-9)+','+y(-Math.cbrt(9))];
    for(let j=-120;j<=120;j++){
      const v=j/60;
      samples.push(x(v**3)+','+y(v));
    }
    samples.push(x(9)+','+y(Math.cbrt(9)));
    const cube=svg(g,'polyline',{points:samples.join(' '),stroke:'#944714','stroke-width':3,'stroke-dasharray':'6 3',fill:'none'});
    const marks=Array.from({length:5},()=>svg(g,'circle',{r:5,stroke:ink,fill:'#ffe0bc'}));
    const choices=['Square root','Cube root','Both'].map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      square.setAttribute('visibility',i===1?'hidden':'visible');
      cube.setAttribute('visibility',i===0?'hidden':'visible');
      const values=[[0,1,2,3],[-2,-1,0,1,2],[0,1]][i];
      marks.forEach((m,j)=>{
        const b=values[j]??0;
        setAttributes(m,{cx:x(b**(i===1?3:2)),cy:y(b),visibility:j<values.length?'visible':'hidden'});
      });
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      const words=['The solid curve starts at zero. No negative input has a real square root.',
        'The dashed curve continues past both ends of the plotted sample, including negative inputs.',
        'The solid square root and dashed cube root have two shared points, marked here.'][i];
      const math=['√4 = 2 and √9 = 3','∛(−8) = −2 and ∛8 = 2','(0, 0) and (1, 1)'][i];
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {compare:{title:'Compare the two roots',instruction:'Keep both scales fixed. Choose a rule to see its reference points or compare both curves.',setup:compare}};
}
