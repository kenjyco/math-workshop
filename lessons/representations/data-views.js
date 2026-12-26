export function specifications({element,button,svg,setAttributes}) {
  const ink='#223950',teal='#08656b',rust='#944714',sand='#ffe0bc',pale='#d3ede9',grid='#bcccd6';
  const minus=v=>String(v).replaceAll('-','−');
  function view(ctx,h){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 '+h,'aria-hidden':'true'});
    const text=(x,y,s='')=>{const a=svg(g,'text',{x,y});a.textContent=minus(s);return a};
    const line=(x1,y1,x2,y2,stroke=ink,w=2,dash='none')=>svg(g,'line',{x1,y1,x2,y2,stroke,'stroke-width':w,'stroke-dasharray':dash});
    const box=(fill,stroke=ink)=>svg(g,'rect',{fill,stroke,'stroke-width':1.6});
    const dot=(fill=sand,r=5)=>svg(g,'circle',{fill,r,stroke:ink,'stroke-width':1.6});
    const path=(stroke=teal,fill='none',w=3)=>svg(g,'path',{stroke,fill,'stroke-width':w});
    function controls(names,show,minWidth){
      const buttons=names.map((s,i)=>{
        const b=button(ctx.actions,'step',s);
        if(minWidth)b.style.minWidth=minWidth;
        b.addEventListener('click',()=>show(i));return b;
      });
      return (...indices)=>buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(indices.includes(j))));
    }
    function report(words,math,changed,announce){
      ctx.current.textContent=words;ctx.equation.textContent=math;
      ctx.setResetAvailable(changed);
      if(announce)ctx.status.textContent=words+' '+math;
    }
    return {g,text,line,box,dot,path,controls,report};
  }
  function waits(ctx){
    const {text,line,box,dot,controls,report}=view(ctx,414);
    const x=u=>42+14.4*u;
    text(176,23,'Dots and box · minutes');
    const whisker=line(0,66,0,66);
    const middle=box(pale);
    const marks=[0,1,2].map(()=>line(0,50,0,82));
    const dots=Array.from({length:8},(_,j)=>dot(j===7?ink:sand));
    line(x(0),140,x(20),140);
    for(let j=0;j<=20;j+=2){line(x(j),140,x(j),146);text(x(j),168,j)}
    text(176,204,'Count per four minutes');
    for(let n=0;n<=8;n+=2){
      line(x(0),335-14*n,x(20),335-14*n,n?grid:ink,1.5);text(19,341-14*n,n);
    }
    for(let j=0;j<=20;j+=4)text(x(j),362,j);
    const bars=Array.from({length:5},()=>box(sand)),caption=text(176,397);
    const select=controls(['A','B','B with 7','B with 11'],show);
    function show(j,announce=true){
      select(j);
      const v=j===0?[2,3,3,4,4,5,5,6]:[3,4,4,5,5,6,6,[6,19,7,11][j]];
      const mean=v.reduce((a,b)=>a+b)/8;
      const sd=Math.sqrt(v.reduce((s,u)=>s+(u-mean)**2,0)/8);
      setAttributes(whisker,{x1:x(v[0]),x2:x(v[7])});
      setAttributes(middle,{x:x(v[1]),y:50,width:x(v[5])-x(v[1]),height:32});
      marks.forEach((l,k)=>setAttributes(l,{x1:x(v[[0,3,7][k]]),x2:x(v[[0,3,7][k]])}));
      dots.forEach((p,k)=>setAttributes(p,{cx:x(v[k]),cy:v.indexOf(v[k])===k?124:106}));
      const counts=bars.map((b,k)=>{
        const count=v.filter(u=>Math.floor(u/4)===k).length;
        setAttributes(b,{x:x(k*4),y:335-14*count,width:57.6,height:14*count});
        return count;
      });
      caption.textContent='Mean '+mean+' min · median '+v[3]+' min';
      report('Last wait '+v[7]+' min. Bin counts '+counts.join(', ')+'.',
        'Mean '+mean+', standard deviation ≈ '+sd.toFixed(2)+', median '+v[3]+', IQR 2 minutes.',j!==1,announce);
    }
    show(1,false);return ()=>show(1);
  }
  function normal(ctx){
    const {text,line,path,controls,report}=view(ctx,338);
    const x=u=>29+18.25*(u-92);
    const y=u=>215-163*Math.exp(-((u-100)**2)/8);
    const points=(a,b)=>Array.from({length:(b-a)*40+1},(_,i)=>[x(a+i/40),y(a+i/40)]);
    const fill=path('none',sand);
    line(29,215,321,215);
    for(let j=92;j<=108;j+=2){
      line(x(j),215,x(j),221);if(j%4===0)text(x(j),246,j);
    }
    text(176,276,'Mass (g)');
    path().setAttribute('d','M'+points(92,108).join(' L'));
    const guide=line(0,42,0,215,rust,2,'5 3'),label=text(176,25),caption=text(176,314);
    let index=5,right=true;
    const masses=[96,97,98,100,102,103,104];
    const select=controls([...masses.map(u=>u+' g'),'Below','Above'],i=>show(i<7?i:index,i<7?right:i===8),'min(100%, 6.2em)');
    function show(i,upper,announce=true){
      index=i;right=upper;
      select(i,upper?8:7);
      const cutoff=masses[i],z=(cutoff-100)/2;
      const a=upper?cutoff:92,b=upper?108:cutoff;
      fill.setAttribute('d','M'+x(a)+' 215 L'+points(a,b).join(' L')+' L'+x(b)+' 215 Z');
      setAttributes(guide,{x1:x(cutoff),x2:x(cutoff)});
      label.setAttribute('x',x(cutoff));label.textContent=cutoff+' g';
      const left=[.022750132,.066807,.158655,.5,.841345,.933193,.977249868][i];
      const value=((upper?1-left:left)*100).toFixed(2)+'%';
      caption.textContent='z = '+minus(z)+' · area ≈ '+value;
      report('Mean 100 g and standard deviation 2 g. Cutoff at z = '+minus(z)+'.',
        'About '+value+(upper?' above ':' below ')+cutoff+' g.',i!==5||!upper,announce);
    }
    show(5,true,false);return ()=>show(5,true);
  }
  function groups(ctx){
    const {g,text,box,controls,report}=view(ctx,372);
    const people=[];
    for(const [j,[start,n,c]] of [[0,40,18],[40,20,12]].entries()){
      const top=j?228:47;
      text(176,top-21,j?'Afternoon · 20':'Morning · 40');
      for(let k=0;k<n;k++){
        const x=34+(k%10)*29,y=top+Math.floor(k/10)*29;
        const tile=box('white');
        setAttributes(tile,{x,y,width:24,height:24,rx:2});
        const mark=svg(g,k<c?'circle':'path',k<c?{cx:x+12,cy:y+12,r:5}:{d:'M'+(x+6)+' '+(y+12)+' h12'});
        people.push({tile,mark,morning:start===0,clay:k<c});
      }
    }
    text(176,311,'Dot = clay · dash = weaving');
    const label=text(176,347);
    const names=['Morning and clay','All clay','Clay in morning','Clay in afternoon','Morning among clay'];
    const select=controls(names,show);
    function show(j,announce=true){
      select(j);let count=0,total=0;
      for(const {tile,mark,morning:m,clay:c} of people){
        const inGroup=[true,true,m,!m,c][j],hit=inGroup&&(j===4?m:j===0?m&&c:c);
        total+=Number(inGroup);count+=Number(hit);
        setAttributes(tile,{stroke:inGroup?ink:grid,fill:hit?teal:'white','stroke-width':inGroup?2:1});
        setAttributes(mark,{fill:hit?'white':ink,stroke:hit?'white':inGroup?ink:'#8394a2','stroke-width':2});
      }
      label.textContent=count+' of '+total+' = '+100*count/total+'%';
      report(names[j]+'. '+total+' people in the comparison group.',label.textContent,j!==0,announce);
    }
    show(0,false);return ()=>show(0);
  }
  function fits(ctx,bent){
    const {text,line,dot,path,controls,report}=view(ctx,514);
    const x=u=>45+69*u,unit=bent?'m':'L';
    const y=v=>200-(bent?15:10)*v;
    const residual=v=>357-(bent?16:22)*v;
    const data=bent?[1.1,6.9,9,7.1,.9]:[6,6,8,12,13];
    text(176,22,bent?'Height (m)':'Sales (L)');
    for(let j=0;j<=4;j++){
      const u=x(j),v=bent?2.5*j:4*j;
      line(45,y(v),321,y(v),j?grid:ink,1.5);
      text(20,y(v)+5,v);
      line(u,y(bent?10:16),u,200,j?grid:ink,1.5);
      line(u,278,u,436,j?grid:ink,1.5);
      text(u,225,j);text(u,458,j);
    }
    text(176,260,'Observed − predicted ('+unit+')');
    text(176,487,bent?'Both horizontal axes · position (m)':'Both horizontal axes · sunshine (hours)');
    for(const n of (bent?[-4,-2,0,2,4]:[-3,-2,-1,0,1,2,3])){
      line(45,residual(n),321,residual(n),n?grid:ink,n?1:2);
      text(20,residual(n)+5,n);
    }
    const model=path();
    const stems=data.map((v,j)=>line(x(j),y(v),x(j),y(v),rust,4));
    const marks=data.map((v,j)=>{
      setAttributes(dot(),{cx:x(j),cy:y(v)});
      return dot(pale);
    });
    const formulas=bent?['5','7 − (x − 2)²','9 − 2(x − 2)²']:['7 + x','5 + 2x','3 + 3x'];
    const select=controls(formulas.map(s=>'ŷ = '+s),show);
    function show(j,announce=true){
      select(j);
      const fit=u=>bent?5+2*j-j*(u-2)**2:9+(j+1)*(u-2);
      model.setAttribute('d','M'+Array.from({length:161},(_,k)=>[x(k/40),y(fit(k/40))]).join(' L'));
      const errors=data.map((v,k)=>{
        const e=Math.round((v-fit(k))*10)/10;
        stems[k].setAttribute('y2',y(fit(k)));
        setAttributes(marks[k],{cx:x(k),cy:residual(e)});
        return e;
      });
      const total=Math.round(100*errors.reduce((s,e)=>s+e*e,0))/100;
      report('Residuals in '+unit+' are '+errors.map(minus).join(', ')+'.',
        'Sum of squared errors = '+total+' '+unit+'².',j!==(bent?2:1),announce);
    }
    show(bent?2:1,false);return ()=>show(bent?2:1);
  }
  return {
    waits:{title:'Change one wait',instruction:'Compare A with B. Then replace the dark final dot in B by a shorter wait. Watch the right whisker, bins and summaries. B restores the recorded 19 minutes.',setup:waits},
    normal:{title:'Move the cutoff',instruction:'Choose a mass and a side. The shaded area is the estimated share on that side, including the tiny tail beyond the window.',setup:normal},
    groups:{title:'Choose the denominator',instruction:'Each tile stands for a visitor. Count only the dark outlines in the chosen group. Filled tiles are the visitors in that group who match the question.',setup:groups},
    errors:{title:'Change the slope',instruction:'Each line passes through the same mean point. Compare the vertical gaps above with their signed values below. A point above the line has a positive residual.',setup:ctx=>fits(ctx,false)},
    arch:{title:'Bend the model',instruction:'Choose a rule. Compare the five heights with the prediction and read the signed gaps below. Check the ends and the peak together.',setup:ctx=>fits(ctx,true)}
  };
}
