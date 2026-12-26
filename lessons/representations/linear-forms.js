export function specifications({element,button,svg}) {
  const ink='#223950', rust='#944714', teal='#08656b';
  const signed=n=>String(n).replace('-','−');
  function page(ctx,height) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 340 '+height,'aria-hidden':'true'});
    function text(x,y,s) {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    function press(s,fn) {
      const b=button(ctx.actions,'step',s);
      b.addEventListener('click',fn);
      return b;
    }
    function report(words,math,changed,announce) {
      ctx.current.textContent=words;
      ctx.equation.textContent=math;
      ctx.setResetAvailable(changed);
      if (announce) ctx.status.textContent=words+' '+math;
    }
    return {g,text,press,report};
  }
  function collect(ctx) {
    const {g,text,press,report}=page(ctx,240);
    const original=text(170,25,'');
    const slots=[45,129,216,297].map((x,i)=>{
      svg(g,'rect',{x:x-38,y:62,width:76,height:43,fill:i%2?'#ffe0bc':'#d3ede9',stroke:ink});
      return text(x,89,'');
    });
    slots.forEach((t,i)=>svg(g,'line',{x1:t.getAttribute('x'),y1:106,x2:i%2?254:85,y2:i%2?148:136,
      stroke:i%2?rust:teal,'stroke-dasharray':i%2?'5 3':'none','stroke-width':2}));
    const terms=text(85,169,''), constants=text(254,169,''), total=text(170,215,'');
    let subtract=true,factored=false;
    const operation=press('',()=>show(!subtract,factored));
    const form=press('',()=>show(subtract,!factored));
    function show(minus,factor,announce=true) {
      subtract=minus;
      factored=factor;
      original.textContent='(¾x + 5) '+(minus?'−':'+')+' (½x − 2)';
      const parts=['¾x','+ 5',minus?'− ½x':'+ ½x',minus?'+ 2':'− 2'];
      parts.forEach((s,i)=>slots[i].textContent=s);
      terms.textContent=minus?'¾x − ½x = ¼x':'¾x + ½x = 1.25x';
      constants.textContent=minus?'5 + 2 = 7':'5 − 2 = 3';
      total.textContent=factor?(minus?'¼(x + 28)':'¼(5x + 12)'):(minus?'¼x + 7':'1.25x + 3');
      operation.textContent=minus?'Add the group':'Subtract the group';
      form.textContent=factor?'Distribute ¼':'Factor out ¼';
      report((minus?'Both signs in the second group reverse.':'Both signs in the second group stay the same.')+
        (factor?' Four times each collected term goes inside the parentheses.':' Solid lines collect x terms. Dashes collect constants.'),
        original.textContent+' = '+total.textContent, !minus||factor,announce);
    }
    show(true,false,false);
    return ()=>show(true,false);
  }
  function undo(ctx) {
    const {g,text,press,report}=page(ctx,243);
    const title=text(170,25,'');
    // Both rows stay at 14 diagram units per dollar. Each partition spans $2.50.
    const rows=[56,133].map((y,index)=>{
      const group=svg(g,'g',{});
      svg(group,'rect',{x:37,y,width:210,height:36,fill:index?'#dce9fa':'#d3ede9',stroke:ink});
      const cuts=Array.from({length:5},(_,i)=>svg(group,'line',{
        x1:72+35*i,y1:y,x2:72+35*i,y2:y+36,stroke:ink,'stroke-width':2,'stroke-dasharray':'36 36'
      }));
      const fee=svg(group,'rect',{x:247,y,width:56,height:36,fill:'#ffe0bc',stroke:ink});
      const value=text(142,y+56,'');
      const feeLabel=text(275,y+56,'$4');
      return {cuts,fee,value,feeLabel};
    });
    const caption=text(170,225,'');
    let step=0;
    const back=press('Back',()=>show(step-1,true,true));
    const next=press('',()=>show(step+1,true,true));
    function show(n,announce=true,animate=false) {
      const previous=step;
      step=n;
      const equations=['2.5x + 4 = 19','2.5x = 15','x = 6'];
      title.textContent=equations[n];
      for (const [i,{cuts,fee,value,feeLabel}] of rows.entries()) {
        const anim=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
        for (const a of fee.getAnimations()) a.cancel();
        fee.setAttribute('visibility',n?'hidden':'visible');
        feeLabel.setAttribute('visibility',n?'hidden':'visible');
        if (anim && (!n||!previous)) {
          const frames=[{opacity:1,visibility:'visible',transform:'translateX(0px)'},
                        {opacity:0,visibility:'visible',transform:'translateX(29px)'}];
          fee.animate(n?frames:frames.reverse(),{duration:410});
        }
        for (const [j,cut] of cuts.entries()) {
          for (const a of cut.getAnimations()) a.cancel();
          cut.setAttribute('stroke-dashoffset',n===2?0:36);
          if (anim&&Math.max(n,previous)===2) {
            const frames=[{strokeDashoffset:'36px'},{strokeDashoffset:'0px'}];
            cut.animate(n===2?frames:frames.reverse(),{duration:280,delay:(n===2?j:4-j)*55,fill:'backwards'});
          }
        }
        value.textContent=n===2?(i?'6 hours':'x hours'):(i?n?'$15':'$19 − $4':'2.5x dollars');
      }
      caption.textContent=['Equal bills in dollars','Equal hourly charges','Each $2.50 pays for 1 hour'][n];
      back.disabled=n===0;
      next.disabled=n===2;
      next.textContent=['Subtract $4','Divide by 2.5','Solved'][n];
      report(['The top shows the charges. The bottom splits the total at the same fee.',
        'Both remaining strips are worth $15. Count how many hourly charges fit.',
        'Six equal $2.50 shares fit in $15. The same six hours account for the top strip.'][n],
        equations[n],n!==0,announce);
    }
    show(0,false);
    return ()=>show(0);
  }
  function order(ctx) {
    const {g,text,press,report}=page(ctx,305);
    const X=x=>170+27*x;
    const rows=[89,234].map(y=>{
      const heading=text(170,y-61,'');
      svg(g,'line',{x1:20,x2:320,y1:y,y2:y,stroke:ink,'stroke-width':2});
      for(let i=-5;i<=5;i++){
        svg(g,'line',{x1:X(i),x2:X(i),y1:y-7,y2:y+7,stroke:ink});
        text(X(i),y+30,signed(i));
      }
      const ray=svg(g,'path',{stroke:teal,'stroke-width':4,fill:'none'});
      const end=svg(g,'circle',{cy:y,r:8,fill:'white',stroke:teal,'stroke-width':3});
      const tip=svg(g,'path',{fill:rust});
      return {heading,ray,end,tip,y};
    });
    let t=3,above=true;
    const less=press('One hour earlier',()=>show(t-1,above));
    const more=press('One hour later',()=>show(t+1,above));
    const flip=press('',()=>show(t,!above));
    function show(h,greater,announce=true) {
      t=h;
      above=greater;
      const sym=greater?' > ':' < ', opposite=greater?' < ':' > ';
      for(const [i,{heading,ray,end,tip,y}] of rows.entries()){
        const d=(greater?1:-1)*(i?-1:1), x=X(i?4:-4), far=170+148*d;
        const pos=X(i?t:-t);
        heading.textContent=i?'t'+opposite+'4':'−t'+sym+'−4';
        end.setAttribute('cx',x);
        ray.setAttribute('d','M '+x+' '+y+' H '+far+' m '+(-11*d)+' -7 l '+(11*d)+' 7 l '+(-11*d)+' 7');
        tip.setAttribute('d','M '+(pos-8)+' '+(y-33)+' h 16 l -8 16 Z');
      }
      less.disabled=t===0;
      more.disabled=t===5;
      flip.textContent=greater?'Require less than 8 L':'Require more than 8 L';
      const v=18-2.5*t, ok=greater?v>8:v<8;
      report('At '+t+' h, '+v+' L remain. '+(ok?'Both pointers are inside the rays.':
         t===4?'Both pointers mark excluded endpoints.':'Neither pointer lies on its ray.')+
         ' Only nonnegative times are tested.',
         '18 − 2.5t'+sym+'8. At t = '+t+', '+v+sym+'8 is '+(ok?'true.':'false.'),t!==3||!above,announce);
    }
    show(3,true,false);
    return ()=>show(3,true);
  }
  return {
    collect:{title:'Follow both signs',instruction:'Switch the operation between the groups. Trace each term, then factor the result and distribute to check.',setup:collect},
    undo:{title:'Undo the rental charges',instruction:'Remove the fee from both equal amounts. Then divide each remaining charge into hourly shares.',setup:undo},
    order:{title:'Compare t with its opposite',instruction:'Change the trial time. The top pointer marks −t and the lower one marks t. Test the boundary and reverse the requirement.',setup:order}
  };
}
