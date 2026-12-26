export function specifications({element,button,svg}) {
  function rename(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 340 252','aria-hidden':'true'});
    const ink='#223950',teal='#08656b',rust='#944714';
    function label(x,y,s='') {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    function action(name,fn) {
      const b=button(ctx.actions,'step',name);
      b.addEventListener('click',fn);
      return b;
    }
    const original=label(170,23);
    label(170,60,'Coefficient');
    const digits=Array.from({length:4},(_,i)=>{
      const x=41+68*i;
      svg(g,'rect',{x,y:79,width:54,height:44,fill:i===1||i===2?'#d3ede9':'white',stroke:ink});
      return label(x+27,107);
    });
    const dot=svg(g,'circle',{cy:119,r:5,fill:rust});
    const arrow=svg(g,'path',{d:'M -7 9 L 0 0 L 7 9',fill:'none',stroke:teal,'stroke-width':3});
    const equation=label(170,182),form=label(170,224);
    let index=0,shift=0;
    const left=action('Point left',()=>show(index,shift-1));
    const right=action('Point right',()=>show(index,shift+1));
    const change=action('',()=>show(1-index,shift));
    function show(i,k,announce=true) {
      index=i;
      shift=k;
      const width=i?'0.00000021':'0.000048';
      const pair=i?'21':'48';
      const coefficient=['0.'+pair,pair[0]+'.'+pair[1],pair,pair+'0'][k+1];
      const magnitude=(i?7:5)+k;
      const x=170+68*k;
      original.textContent=width+' m';
      digits.forEach((t,j)=>t.textContent=('0'+pair+'0')[j]);
      dot.setAttribute('cx',x);
      arrow.setAttribute('transform','translate('+x+' 132)');
      equation.textContent=coefficient+' × 10⁻'+'⁰¹²³⁴⁵⁶⁷⁸⁹'[magnitude]+' m';
      form.textContent=k===0?'Scientific notation':k<0?'Coefficient below 1':'Coefficient at least 10';
      left.disabled=k===-1;
      right.disabled=k===2;
      change.textContent=i?'Thicker fiber':'Thinner fiber';
      ctx.current.textContent='The width is still '+width+' m. '+form.textContent+'. A move right multiplies the coefficient by 10 and lowers the exponent by one.';
      ctx.equation.textContent=width+' m = '+equation.textContent;
      ctx.setResetAvailable(i!==0||k!==0);
      if(announce)ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(0,0,false);
    return ()=>show(0,0);
  }
  return {rename:{title:'Move the decimal point',instruction:'Track the two significant digits and the power of ten. The outside zeros hold places. Find the form with a coefficient from 1 up to, but excluding, 10.',setup:rename}};
}
