// One interval in the drawing is half a unit. Only the point captures a drag.
export function specifications(ui) {
  const {button, element, svg, clamp} = ui;
  const ink = '#223950', teal = '#08656b', rust = '#944714';
  const sign = n => String(n).replace('-', '−');
  const pair = (x,y) => '(' + sign(x) + ', ' + sign(y) + ')';
  function setup(ctx, mode) {
    const map = mode === 'map', distance = mode === 'distance';
    const limit = distance ? 6 : 4;
    const start = map ? [2.5,1.5] : [distance ? -4.5 : -2.5,0];
    let [x,y] = start;
    const frame = element(ctx.scene,'div','representation-diagram');
    const art = svg(frame,'svg',{viewBox:map ? '-16 0 360 370' : '0 0 336 148',
      role:'group','aria-label':map ? 'Half-kilometer grid' : 'Number line in halves'});
    art.style.cssText = 'user-select:none;-webkit-user-select:none';
    const grid = svg(art,'g',{'aria-hidden':'true'});
    const px = value => 168 + value*144/limit;
    const py = value => (map ? 174 : 77) - value*36;
    function line(x1,y1,x2,y2,stroke=ink,width=2) {
      return svg(grid,'line',{x1,y1,x2,y2,stroke,'stroke-width':width});
    }
    function label(x,y,value,anchor='middle') {
      const t = svg(grid,'text',{x,y});
      t.style.cssText = 'text-anchor:'+anchor+';font-size:15px';
      t.textContent = value;
      return t;
    }
    if (map) {
      for(let i=-8;i<=8;i++) {
        const color = i%2 ? '#c3d2d4' : '#839fa4';
        line(px(i/2),30,px(i/2),318,color,1);
        line(24,py(i/2),312,py(i/2),color,1);
        if (i%2===0) {
          label(px(i/2),338,sign(i/2));
          label(10,py(i/2)+5,sign(i/2),'end');
        }
      }
      line(168,30,168,318);
      line(24,174,312,174);
      label(168,18,'y · North (km)');
      label(168,360,'x · East (km)');
    } else {
      line(24,77,312,77);
      for(let i=-2*limit;i<=2*limit;i++) {
        const tick = i%2 ? 6 : 10;
        line(px(i/2),77-tick,px(i/2),77+tick);
        if (i%2===0) label(px(i/2),107,sign(i/2));
      }
      label(168,137,distance?'Each step = 0.5':'Each step = 0.5 m');
    }
    const horizontal = line(168,py(0),168,py(0),teal,4);
    const vertical = line(168,py(0),168,py(0),rust,3);
    const guide = line(168,py(0),168,py(0),ink,2);
    guide.setAttribute('stroke-dasharray','4 3');
    const readout = map ? null : label(168,23,'');
    const point = svg(art,'g',{tabindex:0,role:map?'button':'slider'});
    if (!map) ui.setAttributes(point,{'aria-valuemin':-limit,'aria-valuemax':limit});
    const hit = svg(point,'circle',{cx:0,cy:0,r:20,fill:'transparent'});
    svg(point,'circle',{cx:0,cy:0,r:8,fill:rust,stroke:'white','stroke-width':2});
    frame.style.containerType = 'inline-size';
    const radius = 'max(8px, calc(24px * ('+(map?360:336)+'px / 100cqw)))';
    if (CSS.supports('r',radius)) hit.style.r=radius;
    else new ResizeObserver(()=>{
      const scale=art.getScreenCTM()?.a;
      if (scale>0)hit.setAttribute('r',Math.max(8,24/scale));
    }).observe(art);
    function paint(a,b) {
      const u=px(a), v=py(b);
      point.setAttribute('transform','translate('+u+' '+v+')');
      if(map) {
        ui.setAttributes(horizontal,{x2:u});
        ui.setAttributes(vertical,{x1:u,x2:u,y2:v});
        ui.setAttributes(guide,{x2:u,y1:v,y2:v});
      } else {
        ui.setAttributes(horizontal,{y1:47,y2:47,x2:u});
        ui.setAttributes(vertical,{x1:u,x2:u,y1:47,y2:77});
        ui.setAttributes(guide,{x1:168,x2:168,y1:47,y2:77});
        readout.textContent = sign(a) + ' is ' + Math.abs(a) + ' from zero';
      }
    }
    function control(name, handler) {
      const b=button(ctx.actions,'step',name);
      b.addEventListener('click',handler);
      return b;
    }
    const moves=[['Left','ArrowLeft',-.5,0],['Right','ArrowRight',.5,0]];
    if(map)moves.push(['Down','ArrowDown',0,-.5],['Up','ArrowUp',0,.5]);
    const actions=moves.map(([name,,dx,dy])=>control(name+' ½',()=>commit(x+dx,y+dy)));
    const acrossY=control(map?'Reflect across y-axis':'Find the opposite',()=>commit(-x,y));
    const acrossX=map && control('Reflect across x-axis',()=>commit(x,-y));
    function commit(a,b,speak=true) {
      if(Math.abs(a)>limit || Math.abs(b)>limit)return;
      ui.interrupt(frame);
      x=a || 0;
      y=b || 0;
      paint(x,y);
      moves.forEach(([,,dx,dy],i)=>actions[i].disabled=Math.abs(x+dx)>limit||Math.abs(y+dy)>limit);
      acrossY.disabled=x===0;
      if(map)acrossX.disabled=y===0;
      const quadrant=x>0?(y>0?'I':'IV'):(y>0?'II':'III');
      let description,equation;
      if(map){
        description=x&&y?'Quadrant '+quadrant+'. The horizontal guide shows x. The vertical guide shows y.':
          x||y?'On the '+(x?'x':'y')+'-axis. Reflection across this axis leaves the point fixed.':
          'At the origin on both axes. Both reflections leave it fixed.';
        equation='P = '+pair(x,y);
        point.setAttribute('aria-label','Point P at '+pair(x,y)+'. Arrow keys move half a kilometer. Enter reflects across the y-axis.');
      }else{
        description=x===0?'Zero is its own opposite. The distance is zero.':
          'The point is '+Math.abs(x)+(distance?' unit':' meter')+(Math.abs(x)===1?'':'s')+(x<0?' left':' right')+' of zero. Its opposite is '+sign(-x)+'.';
        equation=distance?'|'+sign(x)+'| = '+Math.abs(x):'Position '+sign(x)+' m. Distance '+Math.abs(x)+' m.';
        point.setAttribute('aria-label','Position on the number line');
        point.setAttribute('aria-valuenow',String(x));
      }
      ctx.current.textContent=description;
      ctx.equation.textContent=equation;
      if(speak)ctx.status.textContent=description+' '+equation;
      ctx.setResetAvailable(x!==start[0]||y!==start[1]);
    }
    const local=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(art.getScreenCTM().inverse());
    const snap=n=>clamp(Math.round(n*2)/2,-limit,limit);
    const target=(p,offset={x:0,y:0})=>[snap((p.x-offset.x-168)*limit/144),map?snap((174-p.y+offset.y)/36):0];
    ui.grip(point,e=>{
      const p=local(e);
      return {x:p.x-px(x),y:p.y-py(y)};
    },[art],{
      preview(offset,e,moved) {
        if(!moved)return;
        const [a,b]=target(local(e),offset);
        paint(a,b);
        ctx.describePreview((map?pair(a,b):sign(a))+' · release to place the point.');
      },
      clear(){paint(x,y);ctx.describePreview('');},
      finish(offset,e,moved){commit(...target(local(e),moved?offset:undefined));}
    });
    point.addEventListener('keydown',e=>{
      const move=moves.find(([,key])=>key===e.key);
      if(move){e.preventDefault();commit(x+move[2],y+move[3]);}
      else if(map && ['Enter',' '].includes(e.key)){e.preventDefault();commit(-x,y);}
      else if(!map && ['Home','End','ArrowUp','ArrowDown'].includes(e.key)){
        e.preventDefault();
        commit({Home:-limit,End:limit,ArrowUp:x+.5,ArrowDown:x-.5}[e.key],0);
      }
    });
    art.addEventListener('click',e=>{
      if(point.contains(e.target))return;
      const p=local(e);
      if(p.x>=21&&p.x<=315&&(map?p.y>=27&&p.y<=321:Math.abs(p.y-77)<=22))commit(...target(p));
    });
    commit(...start,false);
    return ()=>commit(...start);
  }
  return {
    'number-line':{title:'Reflect a position',instruction:'Move the point by dragging, tapping the line or using the arrows. Find its opposite twice. What happens at zero?',setup:ctx=>setup(ctx,'line')},
    distance:{title:'Compare distances from zero',instruction:'Place the point at −4.5 and then at −1.5. Compare the marked lengths. Drag, tap or use the arrows.',setup:ctx=>setup(ctx,'distance')},
    map:{title:'Move and reflect a lookout',instruction:'Tap the grid, drag the point or use the arrows. Each small step is half a kilometer. Before choosing a reflection, predict which coordinate will change sign. What if the point is on the mirror line?',setup:ctx=>setup(ctx,'map')}
  };
}
