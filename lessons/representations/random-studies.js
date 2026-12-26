export function specifications({element,button,svg,setAttributes}){
  const ink='#223950',rust='#944714';
  // Resetting a stream replays a run. Larger repetition counts retain its prefix.
  function generate(kind,size,n,seed){
    const uniform=()=>{
      seed=48271*seed%2147483647;
      return (seed-1)/2147483646;
    };
    return Array.from({length:n},()=>{
      if(kind==='assign'){
        const cards=[1,2,3,4,5,6,7,8];
        let sum=0;
        for(let j=0;j<4;j++)sum+=cards.splice(Math.floor(uniform()*cards.length),1)[0];
        return (sum-(36-sum))/4;
      }
      let hits=0;
      for(let j=0;j<size;j++)if(uniform()<(kind==='survey' ? .6 : .5))hits++;
      return kind==='survey'?(100*hits/size-60):hits;
    });
  }
  function study(ctx,kind){
    const survey=kind==='survey',assign=kind==='assign';
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 377','aria-hidden':'true'});
    const text=(x,y,s)=>{const a=svg(g,'text',{x,y});a.textContent=String(s).replaceAll('-','−');return a};
    const line=(x1,y1,x2,y2,stroke,w=1)=>svg(g,'line',{x1,y1,x2,y2,stroke,'stroke-width':w});
    const left=46,span=282,bins=survey?16:assign?17:11,top=survey ? .6 : assign ? .2 : .3;
    const step=span/bins;
    const x=i=>left+step*i;
    const y=f=>235-186*f/top;
    text(181,24,'Percent of simulated trials');
    for(let k=0;k<=(assign?4:3);k++){
      const p=k*(assign?5:survey?20:10);
      line(left,y(p/100),328,y(p/100),k?'#bcccd6':ink,k?1:2);
      text(20,y(p/100)+5,p);
    }
    const bars=Array.from({length:bins},(_,i)=>svg(g,'rect',{
      x:x(i+(survey?0:.12)),width:step*(survey?1:.76),'stroke-width':1.3,stroke:ink
    }));
    if(survey)for(let i=0;i<=16;i+=4)text(x(i),261,i*5-40);
    else for(let i=0;i<bins;i+=assign?4:2)text(x(i+.5),261,assign?i/2-4:i);
    text(176,290,survey?'Survey error (percentage points)':assign?'New minus old (books)':'Blues in ten spins');
    const guides=survey?[-1,1].map(()=>{
      const l=line(0,49,0,235,rust,2.5);l.setAttribute('stroke-dasharray','5 3');return l;
    }):[];
    const total=text(176,327,''),stat=text(176,357,'');
    const choices=survey?['25 draws','100 draws','400 draws']:assign?['Gap 3','Gap 4']:['8 blues','9 blues'];
    const runs=[100,500,2000];
    let size=1,run=2,seed=0;
    const buttons=[...choices,...runs.map(n=>n+' trials'),'Run A','Run B'].map((s,i)=>{
      const b=button(ctx.actions,'step',s);
      b.style.minWidth='min(100%, 7.5em)';
      const j=i-choices.length;
      b.addEventListener('click',()=>show(j<0?i:size,j>=0&&j<3?j:run,j>=3?j-3:seed));
      return b;
    });
    function show(a,b,c,announce=true){
      size=a;run=b;seed=c;
      const base=choices.length;
      buttons.forEach((el,j)=>el.setAttribute('aria-pressed',String(j===a||j===base+b||j===base+3+c)));
      const n=runs[b],m=survey?[25,100,400][a]:assign?8:10;
      const sample=generate(kind,m,n,c?8221:2047);
      const counts=Array(bins).fill(0);
      for(const v of sample)counts[survey?Math.floor((v+40)/5):assign?2*v+8:v]++;
      const threshold=3+a;
      const tail=v=>Math.abs(v-(assign?0:5))>=threshold;
      bars.forEach((bar,j)=>{
        const selected=!survey&&tail(assign?j/2-4:j);
        const height=186*counts[j]/n/top;
        setAttributes(bar,{y:235-height,height,fill:selected?'#ffe0bc':'#d3ede9',stroke:selected?rust:ink,'stroke-width':selected?2.4:1.3});
      });
      if(survey){
        const errors=sample.map(Math.abs).sort((u,v)=>u-v);
        const q=errors[Math.ceil(.95*n)-1];
        const included=errors.filter(v=>v<=q).length;
        guides.forEach((g,i)=>{
          const u=x(8+(i?1:-1)*q/5);setAttributes(g,{x1:u,x2:u});
        });
        total.textContent=included+' of '+n+' inside or on lines';
        stat.textContent='Margin ±'+q+' points';
      }else{
        const hits=sample.filter(tail).length;
        total.textContent=hits+' of '+n+' in both tails combined';
        stat.textContent='Simulated share '+(100*hits/n).toFixed(2)+'%';
      }
      const words=(c?'Run B. ':'Run A. ')+choices[a]+'. '+total.textContent+'.';
      ctx.current.textContent=words;ctx.equation.textContent=stat.textContent;
      ctx.setResetAvailable(a!==1||b!==2||c!==0);
      if(announce)ctx.status.textContent=words+' '+stat.textContent;
    }
    show(1,2,0,false);return ()=>show(1,2,0);
  }
  return {
    spins:{title:'Count both tails',instruction:'Choose an observed blue count. The heavy outlines mark results at least as far from five on either side. Compare two repeatable runs and change the number of ten-spin trials.',setup:ctx=>study(ctx,'spins')},
    survey:{title:'Change the sample size',instruction:'Choose draws per survey and how many surveys to simulate at 60% yes. Each bin spans five points and includes its left edge. Dashed lines enclose at least 95% using the ungrouped errors.',setup:ctx=>study(ctx,'survey')},
    assign:{title:'Shuffle the groups',instruction:'Choose the size of a difference in means. The heavy outlines mark differences at least that far from zero. Compare two repeatable runs of random assignments.',setup:ctx=>study(ctx,'assign')}
  };
}
