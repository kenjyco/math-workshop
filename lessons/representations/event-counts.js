export function specifications({element,button,svg,setAttributes}){
  const ink='#223950',rust='#944714',teal='#08656b';
  function text(g,x,y,s=''){const n=svg(g,'text',{x,y});n.textContent=s;return n}
  function choices(ctx,names,update){
    const controls=names.map((s,i)=>{
      const c=button(ctx.actions,'step',s);c.addEventListener('click',()=>update(i));return c;
    });
    return i=>controls.forEach((c,j)=>c.setAttribute('aria-pressed',String(i===j)));
  }
  function report(ctx,w,e,changed,announce){
    ctx.current.textContent=w;ctx.equation.textContent=e;ctx.setResetAvailable(changed);
    if(announce)ctx.status.textContent=w+' '+e;
  }
  function overlap(ctx){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 384','aria-hidden':'true'});
    text(g,176,24,'B = blue, N = not blue');
    const tiles=Array.from({length:12},(_,i)=>{
      const x=26+i%4*78,y=47+66*Math.floor(i/4);
      const face=svg(g,'rect',{x,y,width:64,height:51,fill:i<5?'#d7f0ec':'white'});
      const stripe=svg(g,'path',{d:[7,13,51,57].map(u=>'M'+(x+u)+' '+(y+4)+' v43').join(' '),stroke:rust,'stroke-width':3});
      text(g,x+32,y+32,i<5?'B':'N');return [face,stripe];
    });
    const first=text(g,176,269),next=text(g,176,310),joint=text(g,176,354);
    let count=3,order=0;
    const counts=choices(ctx,[0,1,2,3,4].map(n=>n+' both'),n=>show(n,order));
    const orders=choices(ctx,['Blue first','Stripes first'],i=>show(count,i));
    function show(n,i,announce=true){
      order=i;count=n;counts(n);orders(i);
      tiles.forEach(([face,stripe],j)=>{
        const blue=j<5,striped=j<n||j>=5&&j<9-n;
        const selected=i?striped:blue;
        setAttributes(face,{stroke:selected?ink:'#8699a8','stroke-width':selected?4:1.5});
        stripe.setAttribute('visibility',striped?'visible':'hidden');
      });
      const size=i?4:5;
      first.textContent=(i?'Striped':'Blue')+' group · '+size+' of 12';
      next.textContent=(i?'Blue':'Striped')+' inside · '+n+' of '+size;
      joint.textContent=size+'/12 × '+n+'/'+size+' = '+n+'/12';
      report(ctx,first.textContent+'. '+next.textContent+'.',joint.textContent,n!==3||i!==0,announce);
    }
    show(3,0,false);return ()=>show(3,0);
  }
  function teams(ctx){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 440','aria-hidden':'true'});
    const heading=text(g,176,25);
    const tiles=Array.from({length:20},(_,i)=>{
      const x=14+i%4*82,y=45+48*Math.floor(i/4);
      const face=svg(g,'rect',{x,y,width:77,height:40,rx:3});
      return [face,text(g,x+38.5,y+26)];
    });
    const chance=text(g,176,316),orders=text(g,176,359),expanded=text(g,176,405);
    let size=3,mode=0;
    const counts=choices(ctx,['Pick 1','Pick 2','Pick 3','Pick 4'],n=>show(n+1,mode));
    const events=choices(ctx,['Both A and B','At least one'],i=>show(size,i));
    function show(n,i,announce=true){
      size=n;mode=i;counts(n-1);events(i);
      const teams=[];
      function choose(prefix,pool){
        if(prefix.length===n){teams.push(prefix);return}
        for(let j=0;j<pool.length;j++)choose(prefix+pool[j],pool.slice(j+1));
      }
      choose('','ABCDEF');
      let yes=0,factor=1;
      for(let k=2;k<=n;k++)factor*=k;
      tiles.forEach(([face,tag],j)=>{
        const team=teams[j];
        for(const el of [face,tag])el.setAttribute('visibility',team?'visible':'hidden');
        if(!team)return;
        tag.textContent=team;
        const hit=i?/[AB]/.test(team):team.includes('AB');
        if(hit)yes++;
        setAttributes(face,{stroke:hit?teal:ink,'stroke-width':hit?4:1,fill:hit?'#d7f0ec':'white'});
      });
      heading.textContent=i?'A or B or both':'A and B together';
      chance.textContent='Teams · '+yes+' / '+teams.length;
      orders.textContent=n+'! = '+factor+(factor===1?' order':' orders')+' per team';
      expanded.textContent='Ordered · '+yes*factor+' / '+teams.length*factor;
      report(ctx,'Choose '+n+'. '+heading.textContent+'. '+chance.textContent+'. '+orders.textContent+'.',expanded.textContent,n!==3||i!==0,announce);
    }
    show(3,0,false);return ()=>show(3,0);
  }
  return {
    overlap:{title:'Change the overlap',instruction:'Keep five blue samples and four striped samples. Choose how many have both properties. The thick borders show the group used first.',setup:overlap},
    teams:{title:'From teams to role lists',instruction:'A through F are the six volunteers. Choose a team size and an event. Thick borders mark the teams that qualify. Compare the fractions.',setup:teams}
  };
}
