export function specifications({element,button,svg}) {
  const ink='#223950',rust='#944714',teal='#08656b';
  const rad=d=>d*Math.PI/180;
  const offset=([x,y],r,a)=>[x+r*Math.cos(rad(a)),y-r*Math.sin(rad(a))];
  function view(ctx,h) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 '+h,'aria-hidden':'true'});
    function line(a,b,dash=false) {
      return svg(g,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:ink,'stroke-width':2,'stroke-dasharray':dash?'6 3':'none'});
    }
    function label([x,y],s) {
      const t=svg(g,'text',{x,y:y+5});
      t.textContent=s;
      return t;
    }
    function arc(center,r,lo,hi,c,dashed=false) {
      return svg(g,'path',{d:'M '+offset(center,r,lo)+' A '+r+' '+r+' 0 0 0 '+offset(center,r,hi),fill:'none',stroke:c,
        'stroke-width':3.5,'stroke-dasharray':dashed?'4 2':'none'});
    }
    function options(values,display) {
      const buttons=values.map(a=>{
        const b=button(ctx.actions,'step',a+'°');
        b.addEventListener('click',()=>display(a));
        return b;
      });
      return (a,words,math,announce)=>{
        buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(a===values[i])));
        ctx.current.textContent=words;
        ctx.equation.textContent=math;
        ctx.setResetAvailable(a!==values[0]);
        if(announce)ctx.status.textContent=words+' '+math;
      };
    }
    return {g,line,label,arc,options};
  }
  function crossings(ctx) {
    const {g,line,label,arc,options}=view(ctx,336);
    const state=options([60,45,75],show);
    line([16,105],[336,105]);
    line([16,231],[336,231]);
    const slant=line([0,0],[0,0]);
    const groups=[0,1].map(i=>svg(g,'g',{}));
    const extras=groups.map((group,i)=>{
      const marks=[label([-17,-26],i?'V':'U'),arc([0,0],35,0,60,rust),arc([0,0],35,180,240,teal,true),
        label([62,-23],'60°'),label([-62,23],'60°'),label([24,38],'120°')];
      group.append(...marks);
      return marks;
    });
    const point=(n,p)=>{
      n.setAttribute('x',p[0]);
      n.setAttribute('y',p[1]+5);
    };
    function show(a,announce=true) {
      const mid=[176,168];
      slant.setAttribute('x1',offset(mid,-143/Math.sin(rad(a)),a)[0]);
      slant.setAttribute('y1',311);
      slant.setAttribute('x2',offset(mid,143/Math.sin(rad(a)),a)[0]);
      slant.setAttribute('y2',25);
      groups.forEach((group,i)=>{
        const c=offset(mid,(i?-63:63)/Math.sin(rad(a)),a);
        group.setAttribute('transform','translate('+c.join(' ')+')');
        const [,upper,opposite,t,u,v]=extras[i];
        upper.setAttribute('d','M 35 0 A 35 35 0 0 0 '+offset([0,0],35,a));
        opposite.setAttribute('d','M -35 0 A 35 35 0 0 0 '+offset([0,0],35,a+180));
        t.textContent=u.textContent=a+'°';
        v.textContent=(180-a)+'°';
        point(t,offset([0,0],68,a/2));
        point(u,offset([0,0],68,180+a/2));
        point(v,offset([0,0],51,270+a/2));
      });
      state(a,'Both upper-right angles are '+a+'°. The dashed angle at U equals the solid one at V. The two interior angles on the right make a straight angle together.',
        a+'° + '+(180-a)+'° = 180°',announce);
    }
    show(60,false);
    return ()=>show(60);
  }
  function triangle(ctx) {
    const {g,line,label,arc,options}=view(ctx,393);
    const state=options([50,35,70],show);
    const A=[42,286],B=[242,286];
    const face=svg(g,'polygon',{fill:'#d3ede9',stroke:ink,'stroke-width':2});
    line(B,[336,286]);
    label([42,308],'A');
    label([242,308],'B');
    const parallel=line([14,0],[338,0],true);
    const tip=label([0,0],'C');
    const left=arc(A,36,0,50,rust),right=arc(B,36,120,180,teal,true);
    const copyA=arc([0,0],41,180,230,rust),copyB=arc([0,0],41,300,360,teal,true);
    const exterior=arc(B,49,0,120,ink);
    const labels=[label([0,0],''),label([0,0],'60°'),label([0,0],'')];
    const sum=label([176,349],'');
    label([176,378],'Exterior at B · 120°');
    function arcAt(path,c,r,lo,hi) {
      path.setAttribute('d','M '+offset(c,r,lo)+' A '+r+' '+r+' 0 0 0 '+offset(c,r,hi));
    }
    function move(t,x,y) {
      t.setAttribute('x',x);
      t.setAttribute('y',y+5);
    }
    function show(a,announce=true) {
      const h=200/(1/Math.tan(rad(a))+1/Math.tan(rad(60)));
      const C=[42+h/Math.tan(rad(a)),286-h];
      const third=120-a;
      face.setAttribute('points',[A,B,C].join(' '));
      parallel.setAttribute('y1',C[1]);
      parallel.setAttribute('y2',C[1]);
      move(tip,C[0],C[1]-19);
      arcAt(left,A,36,0,a);
      arcAt(copyA,C,41,180,180+a);
      arcAt(copyB,C,41,300,360);
      labels[0].textContent=a+'°';
      labels[2].textContent=third+'°';
      move(labels[0],...offset(C,75,180+a/2));
      move(labels[1],...offset(C,75,330));
      move(labels[2],...offset(C,59,(480+a)/2));
      sum.textContent=a+'° + '+third+'° + 60° = 180°';
      state(a,'The solid arc at A is '+a+'° and the dashed arc at B is 60°. Their copies leave '+third+'° at C. The exterior at B stays at 120°.',
        'Exterior angle = '+a+'° + '+third+'° = 120°',announce);
    }
    show(50,false);
    return ()=>show(50);
  }
  return {
    crossings:{title:'Change the transversal',instruction:'Choose the upper-right angle at U. Look for its equal at V, then compare the openings between the parallel lines.',setup:crossings},
    triangle:{title:'Make a straight angle',instruction:'Choose angle A. Follow equal arc patterns to the parallel through C. Watch the two angles that make the exterior angle at B.',setup:triangle}
  };
}
