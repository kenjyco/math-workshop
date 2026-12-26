export function specifications({element,button,svg,setAttributes}){
  const ink='#223950',rust='#944714',sand='#ffe0bc',pale='#d7f0ec';
  function setup(ctx,dome){
    const g=svg(element(ctx.scene,'div','representation-diagram'),'svg',{viewBox:'0 0 352 458','aria-hidden':'true'});
    function text(x,y,s=''){
      const t=svg(g,'text',{x,y});t.textContent=s;return t;
    }
    const outline={stroke:ink,'stroke-width':1.8};
    const profile=d=>svg(g,'path',{...outline,d,fill:pale});
    const cut=()=>svg(g,'path',{stroke:rust,'stroke-width':5,fill:'none'});
    const disk=(cx,fill=sand)=>svg(g,'circle',{...outline,cx,cy:284,fill});
    const unit=dome?'m':'cm',k=dome?15:14,h=dome?6:5;
    text(176,24,'Vertical sections');
    profile(dome?'M26 148 Q86 -32 146 148 Z':'M16 148 A70 70 0 0 1 156 148 Z');
    profile(dome?'M206 148 V58 L326 148 Z':'M196 148 V78 L266 148 L336 78 V148 Z');
    const left=cut(),right=cut();
    const level=text(176,180);
    text(176,204,'Horizontal cuts from above');
    const circle=disk(86),outer=dome?null:disk(266),hole=dome?null:disk(266,'white');
    const rect=dome?svg(g,'rect',{...outline,fill:sand,y:284-15*Math.PI,height:30*Math.PI}):null;
    const point=svg(g,'circle',{cx:86,cy:284,r:3,fill:ink});
    const ends=(dome?[86,206]:[86,196,336]).map(cx=>svg(g,'circle',{cx,cy:dome?58:78,r:3,fill:rust}));
    const edge=svg(g,'path',{...outline,fill:'none'});
    const rad=text(86,388),dim=text(266,388),area=text(176,433);
    const choices=Array.from({length:h+1},(_,z)=>{
      const b=button(ctx.actions,'step',z+' '+unit);
      b.addEventListener('click',()=>show(z));return b;
    });
    function show(z,announce=true){
      const y=148-z*k,a=dome?16*(1-z/h):25-z*z,r=Math.sqrt(a),w=8*(1-z/h);
      const length=(n,symbol=false)=>{
        const value=+n.toFixed(2),exact=Math.abs(value-n)<1e-9;
        return (symbol?(exact?' = ':' ≈ '):(exact?' ':' about '))+value;
      };
      const line=(x,u)=>'M'+x+' '+y+' H'+u;
      left.setAttribute('d',line(86-k*r,86+k*r));
      right.setAttribute('d',dome?line(206,206+k*w):line(196,266-k*z)+' '+line(266+k*z,336));
      level.textContent='Height '+z+' '+unit;
      circle.setAttribute('r',r*k);
      point.setAttribute('visibility',z===h?'visible':'hidden');
      for(const dot of ends)dot.setAttribute('visibility',z===h?'visible':'hidden');
      edge.setAttribute('d',dome&&z===h?'M206 '+(284-15*Math.PI)+' v'+30*Math.PI:'');
      if(dome)setAttributes(rect,{x:206,width:k*w});
      else{outer.setAttribute('r',70);hole.setAttribute('r',k*z)}
      rad.textContent=z===h?'Point':'r'+length(r,true)+' '+unit;
      dim.textContent=dome?(z===h?'Line segment':'w'+length(w,true)+' m'):(z===h?'Rim only':z?'Hole r = '+z+' cm':'Full disk');
      const coeff=dome&&z%3!==0?(48-8*z)+'π/3':Math.round(a)+'π';
      const both=(z===h?'0':coeff)+' '+unit+'²';
      area.textContent='Each area = '+both;
      choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===z)));
      ctx.current.textContent=level.textContent+'. '+(z===h?'A point and '+(dome?'a line segment.':'a rim.'):'Disk radius'+length(r)+' '+unit+'. '+(dome?'Rectangle width'+length(w)+' m, depth 2π m.':'Outer radius 5 cm, inner radius '+z+' cm.'));
      ctx.equation.textContent=area.textContent+'.';
      ctx.setResetAvailable(z!==3);
      if(announce)ctx.status.textContent=ctx.current.textContent+' '+ctx.equation.textContent;
    }
    show(3,false);return ()=>show(3);
  }
  return {
    ball:{title:'From disk to rim',instruction:'Choose a height above the bottom. Compare the hemisphere on the left with the cylinder minus cone on the right. Watch the hole grow.',setup:ctx=>setup(ctx,false)},
    dome:{title:'Two ways to shrink',instruction:'Choose a height. Compare the radius in the dome on the left with the width in the wedge on the right. The rectangle keeps its depth.',setup:ctx=>setup(ctx,true)}
  };
}
