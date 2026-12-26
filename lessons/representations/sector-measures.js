export function specifications({element,button,svg,setAttributes}) {
  function turn(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 445','aria-hidden':'true'});
    const ink='#223950';
    const rim=svg(g,'circle',{cx:176,cy:179,stroke:ink,fill:'none','stroke-width':2});
    const region=svg(g,'path',{fill:'#d3ede9',stroke:'#08656b','stroke-width':2});
    const arc=svg(g,'path',{fill:'none',stroke:'#944714','stroke-width':5});
    svg(g,'circle',{cx:176,cy:179,r:5,fill:ink});
    const labels=[25,357,390,422].map(y=>svg(g,'text',{x:176,y}));
    const angles=[60,90,120,180,240,270];
    let radius=3,angle=120;
    const controls=['3 cm','6 cm',...angles.map(a=>a+'°')].map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',()=>show(i<2?3*(1+i):radius,i<2?angle:angles[i-2]));return b;
    });
    const gcd=(a,b)=>b?gcd(b,a%b):a;
    function pi(num,den){
      const common=gcd(num,den),n=num/common,d=den/common;
      return (n===1?'':n)+'π'+(d===1?'':'/'+d);
    }
    function show(r,a,announce=true){
      radius=r;angle=a;
      const length=22*r;
      const at=t=>[176+length*Math.cos(t*Math.PI/180),179-length*Math.sin(t*Math.PI/180)];
      const path='M'+at(90-a/2)+' A'+length+' '+length+' 0 '+(a>180?1:0)+' 0 '+at(90+a/2);
      rim.setAttribute('r',length);
      region.setAttribute('d',path+' L176 179 Z');
      arc.setAttribute('d',path);
      const text=['r = '+r+' cm',a+'° = '+pi(a,180)+' radians','Arc = '+pi(a*r,180)+' cm','Area = '+pi(a*r*r,360)+' cm²'];
      labels.forEach((l,i)=>l.textContent=text[i]);
      controls.forEach((c,i)=>c.setAttribute('aria-pressed',String(i===r/3-1||angles[i-2]===a)));
      const words=text[0]+'. '+text[1]+'.';
      const math=text[2]+', '+text[3];
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(r!==3||a!==120);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    show(3,120,false);
    return ()=>show(3,120);
  }
  return {turn:{title:'Hold one quantity fixed',instruction:'Keep the turn while doubling the radius, then change the turn alone. Compare the thick arc with the shaded area.',setup:turn}};
}
