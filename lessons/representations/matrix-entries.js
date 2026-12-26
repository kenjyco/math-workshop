export function specifications({element,button,svg,setAttributes}){
  const ink='#223950',teal='#08656b',rust='#944714';
  function setup(ctx,orders){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 400','aria-hidden':'true'});
    function text(x,y,s=''){const n=svg(g,'text',{x,y});n.textContent=s;return n}
    const a=[[2,1,3],[1,4,0]],b=[[1,1,0],[2,0,1]],d=[[3,1],[2,2],[1,4]];
    const p=[[1,1],[0,1]],q=[[2,0],[0,1]],s=[[0,1],[1,0]];
    const sets=orders?[[a,d],[b,d],[a.map((r,i)=>r.map((n,j)=>n+b[i][j])),d]]:[[p,q],[q,p],[p,s],[s,p]];
    const names=orders?['A','B','A + B']:['PQ','QP','PS','SP'];
    function matrix(cx,cy,r,c){
      const x=cx-20*c,y=cy-18*r;
      svg(g,'path',{d:'M'+x+' '+(y-3)+' h-6 v'+(36*r+6)+' h6 M'+(x+40*c)+' '+(y-3)+' h6 v'+(36*r+6)+' h-6',fill:'none',stroke:ink,'stroke-width':2});
      const cells=Array.from({length:r},(_,i)=>Array.from({length:c},(_,j)=>{
        const box=svg(g,'rect',{x:x+40*j+1,y:y+36*i+1,width:38,height:34,rx:3});
        return [box,text(x+40*j+20,y+36*i+24)];
      }));
      return (values,selRow,selCol,color,fill)=>cells.forEach((row,i)=>row.forEach(([box,n],j)=>{
        const yes=(i===selRow||selRow<0)&&(j===selCol||selCol<0);
        setAttributes(box,{fill:yes?fill:'none',stroke:yes?color:'none','stroke-width':2});
        n.textContent=String(values[i][j]);
      }));
    }
    const left=text(83,23),right=text(269,23);
    const first=matrix(83,104,2,orders?3:2),second=matrix(269,104,orders?3:2,2);
    text(176,110,'×');
    const work=text(176,201),title=text(176,246),product=matrix(176,311,2,2),caption=text(176,388);
    let mode=0,row=0,col=1;
    function group(labels,fn){
      return labels.map((s,j)=>{
        const c=button(ctx.actions,'step',s);
        c.addEventListener('click',()=>fn(j));return c;
      });
    }
    const modes=group(names,i=>show(i,row,col));
    const rows=group(orders?['North','South']:['Row 1','Row 2'],i=>show(mode,i,col));
    const cols=group(orders?['Sheets','Fasteners']:['Column 1','Column 2'],i=>show(mode,row,i));
    function show(h,i,j,announce=true){
      mode=h;row=i;col=j;
      const [l,r]=sets[h];
      const output=l.map(a=>[0,1].map(k=>a.reduce((sum,v,n)=>sum+v*r[n][k],0)));
      const name=names[h];
      const target=orders?(h===2?'(A + B)':name)+'D':name;
      left.textContent=orders?'Orders '+name:name[0];
      right.textContent=orders?'Materials D':name[1];
      first(l,i,-1,rust,'#ffe0bc');second(r,-1,j,teal,'#d7f0ec');product(output,i,j,ink,'#ffe0bc');
      const entry='Row '+(i+1)+', column '+(j+1);
      title.textContent=target;
      caption.textContent=orders?(i?'South':'North')+' · '+(j?'fasteners':'sheets'):entry;
      work.textContent=l[i].map((n,k)=>n+' × '+r[k][j]).join(' + ')+' = '+output[i][j];
      for(const [buttons,selected] of [[modes,h],[rows,i],[cols,j]])buttons.forEach((c,k)=>c.setAttribute('aria-pressed',String(k===selected)));
      ctx.current.textContent=target+'. '+entry+'. '+(orders?caption.textContent+'.':name[1]+' acts first on a column.');
      ctx.equation.textContent=work.textContent;
      ctx.setResetAvailable(h!==0||i!==0||j!==1);
      if(announce)ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(0,0,1,false);return ()=>show(0,0,1);
  }
  return {
    orders:{title:'Trace a supply count',instruction:'Choose an order, a workshop and a material. Pair the boxed row with the boxed column in kit order. Watch which total gets a border.',setup:ctx=>setup(ctx,true)},
    order:{title:'Change the order of the factors',instruction:'P adds the second entry to the first, Q doubles the first and S swaps the entries. Select a product and trace any entry. Compare the same position with the factors reversed.',setup:ctx=>setup(ctx,false)}
  };
}
