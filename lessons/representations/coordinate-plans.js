export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950',teal='#08656b',rust='#944714';
  const sign=s=>String(s).replaceAll('-','−');
  const pair=p=>'('+p.map(sign).join(', ')+')';
  function grid(ctx,x0,y0,span,step=1){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 400','aria-hidden':'true'});
    const xy=([u,v])=>[47+266*(u-x0)/span,313-266*(v-y0)/span];
    const label=(x,y,s)=>{const l=svg(g,'text',{x,y});l.textContent=sign(s);return l};
    label(180,23,'y');label(335,xy([0,0])[1]+5,'x');
    for(let j=0;j<=span;j++){
      const u=x0+j,v=y0+j,[x,y]=xy([u,v]);
      svg(g,'line',{x1:x,x2:x,y1:47,y2:313,stroke:u?'#c5d4dc':ink,'stroke-width':u?1:2});
      svg(g,'line',{y1:y,y2:y,x1:47,x2:313,stroke:v?'#c5d4dc':ink,'stroke-width':v?1:2});
      if(u%step===0)label(x,338,u);
      if(v%step===0)label(23,y+5,v);
    }
    const title=label(176,381,'');
    function mark(r=5,fill='#ffe0bc'){
      const p=svg(g,'circle',{r,fill,stroke:ink,'stroke-width':1.8});
      return pt=>{const [cx,cy]=xy(pt);setAttributes(p,{cx,cy})};
    }
    function line(stroke,w=3,dash='none'){
      const l=svg(g,'line',{stroke,'stroke-width':w,'stroke-dasharray':dash});
      return (a,b)=>{
        const [x1,y1]=xy(a),[x2,y2]=xy(b);
        setAttributes(l,{x1,y1,x2,y2});
      };
    }
    const control=(s,handler)=>{
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',handler);return b;
    };
    function report(words,math,caption,changed,announce){
      title.textContent=caption;
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(changed);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    return {g,xy,mark,line,control,report};
  }
  function compare(ctx){
    const {mark,line,control,report}=grid(ctx,-2,-1,10);
    const ground=line('white',4),original=line(ink,2.5,'6 4'),parallel=line(teal),normal=line(rust);
    mark(6)([2,5]);
    const rows=[
      ['y = x/3 + 1',[[-2,1/3],[8,11/3]],[[-2,11/3],[8,7]],[[2/3,9],[4,-1]],'y − 5 = (x − 2)/3','y − 5 = −3(x − 2)','Slopes 1/3 and −3'],
      ['y = −2x + 1',[[-2,5],[1,-1]],[[0,9],[5,-1]],[[-2,3],[8,8]],'y − 5 = −2(x − 2)','y − 5 = (x − 2)/2','Slopes −2 and 1/2'],
      ['x = 0',[[0,-1],[0,9]],[[2,-1],[2,9]],[[-2,5],[8,5]],'x = 2','y = 5','Vertical, then horizontal'],
      ['y = 1',[[-2,1],[8,1]],[[-2,5],[8,5]],[[2,-1],[2,9]],'y = 5','x = 2','Horizontal, then vertical']
    ];
    const buttons=rows.map(([s],i)=>control(s,()=>show(i)));
    function show(i,announce=true){
      const [s,a,b,c,p,q,caption]=rows[i];
      ground(...a);original(...a);parallel(...b);normal(...c);
      buttons.forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
      report('Original '+s+'. Through P(2, 5) in parallel and perpendicular order.',p+' and '+q,caption,i!==0,announce);
    }
    show(0,false);return ()=>show(0);
  }
  function test(ctx){
    const {g,xy,mark,line,control,report}=grid(ctx,-1,-1,9);
    const shape=svg(g,'polygon',{fill:'#e1f2ef',stroke:ink,'stroke-width':2});
    const ac=line(teal),bd=line(rust,3,'6 3');
    const corners=Array.from('ABCD',()=>mark(4));
    const m=mark(8),n=mark(4,ink);
    const names=['Original','Lower C','Shift C and D right'];
    const buttons=names.map((s,i)=>control(s,()=>show(i)));
    function show(i,announce=true){
      const pts=[[1,1],[7,3],[i===2?7:6,i===1?5:6],[i===2?1:0,4]];
      shape.setAttribute('points',pts.map(xy).join(' '));
      ac(pts[0],pts[2]);bd(pts[1],pts[3]);corners.forEach((f,j)=>f(pts[j]));
      const mid=j=>pts[j].map((u,k)=>(u+pts[j+2][k])/2);
      m(mid(0));n(mid(1));
      const sq=j=>pts[j].reduce((sum,v,k)=>sum+(v-pts[j+2][k])**2,0);
      const words=['Rectangle.','Different midpoints. No parallelogram.','Parallelogram with unequal diagonals.'][i];
      buttons.forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)));
      const lengths='AC² = '+sq(0)+', BD² = '+sq(1);
      report(words+' C'+pair(pts[2])+', D'+pair(pts[3])+'.',
        'Midpoints '+pair(mid(0))+' and '+pair(mid(1))+'. '+lengths,lengths,i!==0,announce);
    }
    show(0,false);return ()=>show(0);
  }
  function ratio(ctx){
    const {mark,line,control,report}=grid(ctx,-2,-1,10);
    const a=[-2,1],b=[8,6];
    line(ink)(a,b);
    const part=line(teal,6);
    for(let j=0;j<=5;j++)mark(4,'white')([-2+2*j,1+j]);
    const start=mark(6,ink),stop=mark(7);
    let reverse=false,count=2;
    const buttons=['Start at A','Start at B','1 to 4','2 to 3','3 to 2','4 to 1'].map((s,j)=>
      control(s,()=>show(j<2?j===1:reverse,j<2?count:j-1)));
    function show(rev,k,announce=true){
      reverse=rev;count=k;
      const u=rev?b:a,v=rev?a:b;
      const p=u.map((x,j)=>x+k*(v[j]-x)/5);
      part(u,p);start(u);stop(p);
      buttons.forEach((el,j)=>el.setAttribute('aria-pressed',String(j===(rev?1:0)||j===k+1)));
      report('From '+(rev?'B':'A')+' travel '+k+'/5 of the route.','P = '+pair(p),
        (rev?'BP to PA':'AP to PB')+' is '+k+' to '+(5-k),rev||k!==2,announce);
    }
    show(false,2,false);return ()=>show(false,2);
  }
  function locus(ctx){
    const {g,xy,mark,line,control,report}=grid(ctx,-6,-5,14,2);
    const graph=svg(g,'path',{fill:'none',stroke:teal,'stroke-width':3});
    const directrix=line(rust,2.5,'6 3'),arm=line(ink),normal=line(ink,3,'4 3');
    const focus=mark(5,ink),foot=mark(4,'white'),moving=mark(6);
    const values=[-4,-2,0,2,4];
    let mode=0,index=4;
    const buttons=['Opens up','Opens down','Opens left',...values.map(v=>'Offset '+sign(v))].map((s,j)=>
      control(s,()=>show(j<3?j:mode,j<3?index:j-3)));
    function show(i,j,announce=true){
      mode=i;index=j;
      const horizontal=i===2,d=[-1,7,2][i],f=horizontal?[-2,1]:[2,3];
      const at=t=>horizontal?[-t*t/8,1+t]:[2+t,i?5-t*t/8:1+t*t/8];
      const p=at(values[j]),q=horizontal?[d,p[1]]:[p[0],d];
      const limits=horizontal?[-6,Math.sqrt(48)]:[-8,6];
      graph.setAttribute('d',Array.from({length:361},(_,k)=>(k?'L':'M')+xy(at(limits[0]+k*(limits[1]-limits[0])/360))).join(' '));
      if(horizontal)directrix([d,-5],[d,9]);else directrix([-6,d],[8,d]);
      arm(f,p);normal(p,q);focus(f);foot(q);moving(p);
      buttons.forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i||k===j+3)));
      const math='PF = PT = '+Math.abs((horizontal?p[0]:p[1])-d);
      report('F'+pair(f)+'. Directrix '+(horizontal?'x':'y')+' = '+sign(d)+'. P'+pair(p)+'.',math,math,i!==0||j!==4,announce);
    }
    show(0,4,false);return ()=>show(0,4);
  }
  return {
    compare:{title:'Change the path',instruction:'Choose the dashed line. At P look for one solid line with the same direction and one at right angles.',setup:compare},
    test:{title:'Challenge the rectangle',instruction:'The solid diagonal AC has a large midpoint dot. The small dot marks the midpoint of dashed BD. Test whether they coincide and compare squared lengths.',setup:test},
    ratio:{title:'Reverse the trip',instruction:'The dark dot is the start. Choose a ratio of distance traveled to distance left. The larger pale dot marks P.',setup:ratio},
    locus:{title:'Keep two lengths equal',instruction:'Pick the opening direction. Move the pale point P by choosing its offset from the axis, measured horizontally for up or down and vertically for left. Compare its distances to the dark focus and to the dashed line.',setup:locus}
  };
}
