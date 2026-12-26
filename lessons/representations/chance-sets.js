export function specifications({element,button,svg,setAttributes}){
  const ink='#223950',teal='#08656b',rust='#944714',light='#c2d0da';
  function scene(ctx,h){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 '+h,'aria-hidden':'true'});
    const text=(x,y,s='')=>{const t=svg(g,'text',{x,y});t.textContent=s;return t};
    function options(labels,show){
      const buttons=labels.map((s,j)=>{
        const b=button(ctx.actions,'step',s);
        b.addEventListener('click',()=>show(j));return b;
      });
      return (...indices)=>buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(indices.includes(j))));
    }
    function report(s,t,changed,announce){
      ctx.setResetAvailable(changed);
      ctx.current.textContent=s;ctx.equation.textContent=t;
      if(announce)ctx.status.textContent=s+' '+t;
    }
    return {g,text,options,report};
  }
  function tickets(ctx,clue){
    const {g,text,options,report}=scene(ctx,331);
    text(176,24,'A = even · B = multiple of 3');
    const tiles=Array.from({length:12},(_,i)=>{
      const x=56+i%4*80,y=78+Math.floor(i/4)*76;
      const card=svg(g,'rect',{x:x-32,y:y-31,width:64,height:62,rx:6});
      text(x,y+5,i+1);
      const cross=svg(g,'path',{d:'M'+(x-20)+' '+(y+19)+' l40 -38',stroke:rust,'stroke-width':3});
      const top=svg(g,'line',{x1:x-20,x2:x+20,y1:y-22,y2:y-22,stroke:ink,'stroke-width':3});
      const base=svg(g,'line',{x1:x-20,x2:x+20,y1:y+22,y2:y+22,stroke:rust,'stroke-width':3,'stroke-dasharray':'6 3'});
      return {card,cross,top,base};
    });
    const caption=text(176,303);
    const names=clue?['No clue','Given B','Given 1 to 5','Given A']:['A','B','Both','Either','Outside A','Neither'];
    const select=options(names,show);
    function show(j,announce=true){
      select(j);
      const hits=[];let total=0;
      tiles.forEach(({card,cross,top,base},i)=>{
        const n=i+1,a=n%2===0,b=n%3===0;
        const active=!clue||[true,b,n<=5,a][j];
        const hit=active&&(clue?(j===3?b:a):[a,b,a&&b,a||b,!a,!a&&!b][j]);
        if(hit)hits.push(n);if(active)total++;
        setAttributes(card,{stroke:hit?teal:active?ink:light,fill:hit?'#b9e6e0':'white','stroke-width':hit?4:1.5});
        for(const [el,on] of [[cross,!active],[top,a],[base,b]])el.setAttribute('visibility',on?'visible':'hidden');
      });
      caption.textContent=hits.length+' favorable out of '+total;
      const words=clue?['Even','Even given B','Even given 1 to 5','Multiple of 3 given A'][j]:['A','B','A and B','A or B','Outside A','Neither A nor B'][j];
      report(words+'. Favorable tickets '+hits.join(', ')+'.','Probability '+hits.length+'/'+total+'.',j!==(clue?0:3),announce);
    }
    show(clue?0:3,false);return ()=>show(clue?0:3);
  }
  function records(ctx){
    const {g,text,options,report}=scene(ctx,358);
    text(96,24,'Back');text(263,24,'No return');
    const tiles=[];
    for(const [k,[x0,y0,n]] of [[39,48,24],[205,48,8],[39,171,16],[205,171,32]].entries()){
      for(let i=0;i<n;i++){
        const x=x0+i%6*20,y=y0+Math.floor(i/6)*19;
        tiles.push([k,svg(g,'rect',{x,y,width:15,height:15})]);
      }
    }
    text(176,148,'Loan above · no loan below');
    svg(g,'line',{x1:176,x2:176,y1:38,y2:120,stroke:ink});
    svg(g,'line',{x1:176,x2:176,y1:161,y2:291,stroke:ink});
    const label=text(176,328);
    const names=['Back overall','Back given loan','Loan given return','Back given no loan','Loan and return'];
    const select=options(names,show);
    function show(j,announce=true){
      select(j);
      let count=0,total=0;
      for(const [k,r] of tiles){
        const loan=k<2,back=k%2===0;
        const included=[true,loan,back,!loan,true][j];
        const hit=included&&[back,back,loan,back,loan&&back][j];
        if(included)total++;if(hit)count++;
        setAttributes(r,{stroke:included?ink:light,fill:hit?teal:'white','stroke-width':included?2:1});
      }
      label.textContent=count+' of '+total+' records';
      report(names[j]+'. '+label.textContent+'.','Probability '+count+'/'+total+' = '+(count===16?'1/3':100*count/total+'%')+'.',j!==1,announce);
    }
    show(1,false);return ()=>show(1);
  }
  const key='The upper bar marks A and the dashed lower bar marks B. Filled tickets count toward the event.';
  return {
    events:{title:'Choose an event',instruction:key+' Compare both with either.',setup:ctx=>tickets(ctx,false)},
    clue:{title:'Use the clue',instruction:key+' Crossed tickets are ruled out. Given A, look for B. Otherwise look for A.',setup:ctx=>tickets(ctx,true)},
    records:{title:'Reverse a question',instruction:'One square represents one visit record. The dark outlines give the comparison group. Filled squares count toward the event.',setup:records}
  };
}
