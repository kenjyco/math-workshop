const EPSILON = 1e-8;
const RELATIONS = [
  ['parallelogram', 'quadrilateral'], ['rectangle', 'parallelogram'],
  ['rhombus', 'parallelogram'], ['square', 'rectangle'], ['square', 'rhombus']
];
const specimens = {
  Q: [[0,0],[6,0],[4,3],[0,2]],
  P: [[0,0],[5,0],[7,3],[2,3]],
  R: [[0,0],[5,0],[5,2],[0,2]],
  H: [[0,0],[3,1],[4,4],[1,3]],
  S: [[1,0],[3,1],[2,3],[0,2]]
};
const ink = '#243850', teal = '#145f70', gold = '#a14e20';
function classify({ label, vertices }) {
  // Normalize the drawing without changing lengths relative to one another
  // or changing any angles. Unit edge vectors make angle tests scale-free.
  const minX = Math.min(...vertices.map(([x]) => x));
  const minY = Math.min(...vertices.map(([, y]) => y));
  const width = Math.max(...vertices.map(([x]) => x)) - minX;
  const height = Math.max(...vertices.map(([, y]) => y)) - minY;
  const scale = Math.max(width, height);
  const points = vertices.map(([x, y]) => [(x - minX) / scale, (y - minY) / scale]);

  const edges = points.map(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % 4];
    const dx = nx - x;
    const dy = ny - y;
    const length = Math.hypot(dx, dy);
    return { x: dx / length, y: dy / length, length };
  });

  const parallel = (a, b) => Math.abs(a.x * b.y - a.y * b.x) <= EPSILON;
  const equal = (a, b) =>
    Math.abs(a.length - b.length) <= EPSILON * Math.max(a.length, b.length);
  const oppositePairs = [
    parallel(edges[0], edges[2]),
    parallel(edges[1], edges[3]),
  ];
  const rightAngles = edges.map((edge, i) => {
    const previous = edges[(i + 3) % 4];
    return Math.abs(edge.x * previous.x + edge.y * previous.y) <= EPSILON;
  });

  const lengthGroups = [];
  edges.forEach((edge, i) => {
    const group = lengthGroups.find(indices => indices.every(j => equal(edge, edges[j])));
    if (group) group.push(i);
    else lengthGroups.push([i]);
  });

  const marks = Array(4).fill(0);
  lengthGroups.filter(group => group.length > 1).forEach((group, i) => {
    group.forEach(edgeIndex => { marks[edgeIndex] = i + 1; });
  });

  const parallelogram = oppositePairs.every(Boolean);
  const rectangle = parallelogram && rightAngles.every(Boolean);
  const rhombus = parallelogram && lengthGroups.length === 1;
  const square = rectangle && rhombus;

  return {
    label: String(label),
    points,
    width: width / scale,
    height: height / scale,
    rightAngles,
    marks,
    parallelCount: oppositePairs.filter(Boolean).length,
    rightCount: rightAngles.filter(Boolean).length,
    classes: { quadrilateral: true, parallelogram, rectangle, rhombus, square },
  };
}

const shapes = Object.fromEntries(Object.entries(specimens).map(([label,vertices])=>[label,classify({label,vertices})]));
const names = {Q:'Q · irregular quadrilateral',P:'P · slanted parallelogram',R:'R · wide rectangle',H:'H · slanted rhombus',S:'S · tilted square'};
const evidence = {
  Q:'Q has just one right angle and lacks both pairs of parallel opposite sides.',
  P:'P has two parallel pairs. Neighboring lengths differ and its corners miss the right-angle test.',
  R:'R has four right angles. A long side and its short neighbor fail the four-equal-sides test.',
  H:'H has four equal sides. Its corners miss the right-angle test.',
  S:'S has four right angles and four equal sides. Both branches lead back to the same parallelogram and quadrilateral.'
};
export function specifications(ui) {
  const {svg,element,button}=ui;
  function drawing(parent,width,height) {
    const frame=element(parent,'div','representation-diagram');
    return svg(frame,'svg',{viewBox:`0 0 ${width} ${height}`,'aria-hidden':'true'});
  }
  function path(g,d,color=ink,width=1.6,fill='none') {
    return svg(g,'path',{d,fill,stroke:color,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round'});
  }
  function text(g,x,y,value,size=14) {
    const t=svg(g,'text',{x,y});
    t.style.fontSize=size+'px';t.textContent=value;
    return t;
  }
  function group(parent,title) {
    const g=element(parent,'div','representation-actions');
    g.setAttribute('role','group');g.setAttribute('aria-label',title);
    element(g,'strong','',title).style.flexBasis='100%';
    return g;
  }
  function choice(g,name,run) {
    const b=button(g,'step',name);b.addEventListener('click',run);return b;
  }
  function shape(parent,key,scale,cx,cy,markA=false) {
    const source=specimens[key], record=shapes[key];
    const mx=source.reduce((sum,p)=>sum+p[0],0)/4,my=source.reduce((sum,p)=>sum+p[1],0)/4;
    const pts=source.map(([x,y])=>[(x-mx)*scale+cx,(my-y)*scale+cy]);
    path(parent,'M'+pts.join(' L')+' Z',ink,2,'#e1f0ea');
    for(let i=0;i<4;i++) {
      const [x,y]=pts[i],[nx,ny]=pts[(i+1)%4],[px,py]=pts[(i+3)%4];
      const len=Math.hypot(nx-x,ny-y),prevLen=Math.hypot(px-x,py-y);
      const u=(nx-x)/len,v=(ny-y)/len,r=(px-x)/prevLen,s=(py-y)/prevLen;
      const leg=Math.min(5.6,len*.19,prevLen*.19);
      if(record.rightAngles[i])path(parent,`M${x+leg*u} ${y+leg*v}l${leg*r} ${leg*s}l${-leg*u} ${-leg*v}`,teal,1.15);
      const count=record.marks[i];
      for(let j=0;j<count;j++) {
        const d=len/2+(j-(count-1)/2)*3.4,tx=x+d*u,ty=y+d*v;
        path(parent,`M${tx-3*v} ${ty+3*u}l${6*v} ${-6*u}`,gold,1.4);
      }
    }
    if(markA) {
      const [x,y]=pts[0];
      svg(parent,'circle',{cx:x,cy:y,r:2.5,fill:ink});
      text(parent,x-5,y+13,'A',11);
    }
  }
  function report(ctx,description,equation,changed,speak) {
    ctx.current.textContent=description;ctx.equation.textContent=equation;
    if(speak)ctx.status.textContent=description+' '+equation;
    ctx.setResetAvailable(changed);
  }
  function rotation(ctx) {
    const choices=group(ctx.scene,'Choose a rectangle');
    const art=drawing(ctx.scene,160,160);
    const center=svg(art,'g',{transform:'translate(80 80)'}),object=svg(center,'g',{});
    let key='S',turns=0;
    const buttons=['S','R'].map(k=>choice(choices,names[k],()=>{if(k!==key)select(k);}));
    choice(ctx.actions,'Turn left a quarter turn',()=>rotate(1));
    choice(ctx.actions,'Turn back a quarter turn',()=>rotate(-1));
    function refresh(speak) {
      const count=((turns%4)+4)%4;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(['S','R'][i]===key)));
      const message=key==='S'?'S keeps four equal sides and four right angles. It remains a square, a rectangle and a rhombus.':'R keeps four right angles. Its two different side lengths rule out square and rhombus.';
      report(ctx,message,`Figure ${key} · ${count} left quarter ${count===1?'turn':'turns'} from its initial orientation`,key!=='S'||count!==0,speak);
    }
    function select(k,speak=true) {
      object.getAnimations().forEach(a=>a.cancel());
      key=k;turns=0;object.replaceChildren();object.style.transform='rotate(0deg)';
      shape(object,key,16,0,0,true);refresh(speak);
    }
    function rotate(direction) {
      // Sample the current orientation before a new input interrupts a turn.
      const before=getComputedStyle(object).transform;
      object.getAnimations().forEach(a=>a.cancel());
      turns+=direction;
      const after=`rotate(${-90*turns}deg)`;
      object.style.transform=after;
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const m=before==='none'?new DOMMatrix():new DOMMatrix(before);
        const angle=Math.atan2(m.b,m.a)*180/Math.PI,goal=-90*turns;
        const nearest=angle+360*Math.round((goal-angle)/360);
        object.animate([{transform:`rotate(${nearest}deg)`},{transform:after}],{duration:360,easing:'ease-in-out'});
      }
      refresh(true);
    }
    select('S',false);
    return ()=>select('S');
  }
  function hierarchy(ctx) {
    const choices=group(ctx.scene,'Choose a figure to trace');
    const art=drawing(ctx.scene,360,327);
    const layout={quadrilateral:[180,24],parallelogram:[180,74],rectangle:[92,132],rhombus:[268,132],square:[180,198]};
    const arrows=RELATIONS.map(([child,parent])=>{
      const [x,y]=layout[child], [cx,cy]=layout[parent];
      const xx=cx+(parent==='parallelogram'?(child==='rectangle'?-24:24):0),yy=cy+16;
      const dy=yy-(y-16),dx=xx-x,dist=Math.hypot(dx,dy),u=dx/dist,v=dy/dist;
      const d=`M${x} ${y-16} L${xx} ${yy}`;
      const tip=`M${xx-7*u+3*v} ${yy-7*v-3*u} L${xx} ${yy} ${xx-7*u-3*v} ${yy-7*v+3*u}`;
      path(art,d,'#86999a',1.2);path(art,tip,'#86999a',1.2);
      const trace=path(art,d,teal,3.3);trace.setAttribute('pathLength','1');
      trace.style.strokeDasharray='1 1';
      return {child,parent,trace,tip:path(art,tip,teal,2.8)};
    });
    const nodes=Object.entries(layout).map(([key,[x,y]])=>{
      const box=svg(art,'rect',{x:x-62,y:y-16,width:124,height:32,rx:5});
      const title=text(art,x,y+5,key[0].toUpperCase()+key.slice(1));
      return {key,box,title};
    });
    const cards=Object.keys(specimens).map((key,i)=>{
      const x=36+i*72;
      const box=svg(art,'rect',{x:x-33,y:232,width:66,height:87,rx:5});
      shape(art,key,7.6,x,268);text(art,x,305,key,13);
      const control=choice(choices,names[key],()=>show(key));
      return {key,box,control};
    });
    function show(key,speak=true,immediate=false) {
      const membership=shapes[key].classes;
      for(const node of nodes) {
        const selected=membership[node.key];
        node.box.setAttribute('stroke',selected?teal:'#87999a');
        node.box.setAttribute('fill',selected?'#d5eee6':'#fff');
        node.box.setAttribute('stroke-width',selected?3:1);
        node.title.style.fontWeight=selected?'750':'450';
      }
      for(const edge of arrows) {
        const visible=membership[edge.child]&&membership[edge.parent];
        const target=visible?'0':'1',before=getComputedStyle(edge.trace).strokeDashoffset;
        edge.trace.getAnimations().forEach(a=>a.cancel());
        edge.trace.style.strokeDashoffset=target;
        edge.tip.style.visibility=visible?'visible':'hidden';
        if(!immediate && !matchMedia('(prefers-reduced-motion: reduce)').matches && visible)
          edge.trace.animate([{strokeDashoffset:before},{strokeDashoffset:target}],{duration:300,easing:'ease-out'});
      }
      cards.forEach(card=>{
        card.box.setAttribute('stroke',card.key===key?teal:'#9babab');
        card.box.setAttribute('stroke-width',card.key===key?3:1);
        card.box.setAttribute('fill',card.key===key?'#eff8f3':'#fff');
        card.control.setAttribute('aria-pressed',String(key===card.key));
      });
      const earned=Object.keys(membership).filter(category=>membership[category]).reverse();
      report(ctx,evidence[key],`${key} earns: ${earned.join(', ')}.`,key!=='Q',speak);
    }
    show('Q',false,true);
    return ()=>show('Q',true,true);
  }
  return {
    'turn-a-rectangle':{title:'Turn a rectangle and keep its marks',instruction:'Choose a figure and follow corner A through a quarter turn. Which corner and side tests still work?',setup:rotation},
    'trace-family-paths':{title:'Trace every family a figure belongs to',instruction:'Choose a figure. Compare its corner and side marks with every highlighted family. Can you find a figure with two paths upward?',setup:hierarchy}
  };
}
