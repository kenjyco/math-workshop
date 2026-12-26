export function specifications({element,button,svg,setAttributes}) {
  function compare(ctx) {
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 350 314','aria-hidden':'true'});
    const ink='#223950',teal='#08656b';
    function label(x,y,s='') {
      const t=svg(g,'text',{x,y});
      t.textContent=s;
      return t;
    }
    const title=label(175,24);
    const rows=[0,1].map(i=>{
      const y=77+i*119;
      const heading=label(175,y-14);
      const cells=Array.from({length:12},()=>svg(g,'rect',{y,height:43,stroke:ink,'stroke-width':1.5}));
      const marks=cells.map(()=>svg(g,'circle',{cy:y+21.5,r:4.5,fill:teal}));
      return {heading,cells,marks,result:label(175,y+70)};
    });
    const unit=label(175,301);
    const names=['Counts','By travel','By bottle'];
    const choices=names.map((name,i)=>{
      const b=button(ctx.actions,'step',name);
      b.addEventListener('click',()=>show(i));
      return b;
    });
    function show(i,announce=true) {
      const groups=i===2?[['With bottle',6,12],['Without bottle',2,8]]:[['Walk',6,8],['Bus',6,12]];
      const topic=i===2?'walked':'brought a bottle';
      title.textContent=i===2?'Dots mark walkers':'Dots mark bottle carriers';
      const descriptions=groups.map(([name,count,total],j)=>{
        const {heading,cells,marks,result}=rows[j];
        heading.textContent=name+' · '+total+' students';
        const width=300/(i?total:12);
        cells.forEach((cell,k)=>{
          const x=25+k*width;
          setAttributes(cell,{x,width,fill:k<count?'#d3ede9':'white',visibility:k<total?'visible':'hidden'});
          setAttributes(marks[k],{cx:x+width/2,visibility:k<count?'visible':'hidden'});
        });
        const value=count+' of '+total+(i?' = '+100*count/total+'%':'');
        result.textContent=value;
        return name+' group. '+count+' of '+total+' '+topic+'.';
      });
      unit.textContent=i?'Each full strip is 100%':'Each cell is one student';
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      report(descriptions.join(' '),i,announce);
    }
    function report(words,i,announce) {
      ctx.current.textContent=words;
      ctx.equation.textContent=['Equal counts · different group sizes','Walk 75% · Bus 50%','With bottle 50% · Without 25%'][i];
      ctx.setResetAvailable(i!==0);
      if(announce)ctx.status.textContent=words+' '+ctx.equation.textContent;
    }
    show(0,false);
    return ()=>show(0);
  }
  return {compare:{title:'Which group is the whole?',instruction:'Compare counts first. Then make each travel group a whole strip. Switch to bottle groups and check who the dots represent.',setup:compare}};
}
