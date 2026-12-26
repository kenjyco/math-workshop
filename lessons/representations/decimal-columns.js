// One dot represents one unit of its column. Exchanging changes the count, not the value.
export function specifications({element, button, svg}) {
  function regroup(ctx) {
    const frame = element(ctx.scene, 'div', 'representation-diagram');
    const art = svg(frame, 'svg', {viewBox:'0 0 300 250','aria-hidden':'true'});
    const ink = '#223950', teal = '#08656b', rust = '#944714';
    function label(x,y,value) {
      const node = svg(art, 'text', {x,y});
      node.textContent = value;
      return node;
    }
    label(150, 20, 'Liters per dot');
    const units = ['10','1','0.1','0.01'];
    const columns = units.map((unit,i) => {
      const x = 42 + i*72;
      const box = svg(art,'rect',{x:x-34,y:30,width:68,height:196,rx:3,stroke:ink});
      label(x,52,unit);
      const dots = Array.from({length:15},(_,j) => svg(art,'circle',{
        cx:x-20+20*(j%3),cy:148-20*Math.floor(j/3),r:7,stroke:ink
      }));
      const count = label(x,181,'');
      label(x,211,['− 0','− 7','− 6','− 8'][i]);
      return {dots,count,box};
    });
    const equal = label(150,245,'');
    const steps = [[4,0,0,5],[3,10,0,5],[3,9,10,5],[3,9,9,15]];
    let step = 0;
    const back = button(ctx.actions,'step','Undo a trade');
    const next = button(ctx.actions,'step','');
    function show(n,speak=true,reset=false) {
      const old = step;
      step = n;
      const counts = steps[n];
      const animate = !reset && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      columns.forEach(({dots,count,box},i) => {
        box.setAttribute('fill', i === n ? '#fff1d9' : 'white');
        count.textContent = counts[i];
        dots.forEach((dot,j) => {
          const visible = j < counts[i];
          dot.getAnimations().forEach(a => a.cancel());
          dot.setAttribute('visibility', visible ? 'visible' : 'hidden');
          const incoming = i === n && n > 0 && j >= counts[i]-10;
          dot.setAttribute('fill', incoming ? rust : teal);
          if (animate && visible && j >= steps[old][i]) {
            const donor = columns[old].dots[Math.min(steps[old][old]-1,counts[old])];
            const dx = donor.cx.baseVal.value - dot.cx.baseVal.value;
            const dy = donor.cy.baseVal.value - dot.cy.baseVal.value;
            dot.animate([{transform:'translate('+dx+'px,'+dy+'px)',opacity:.4},
                         {transform:'translate(0,0)',opacity:1}],{duration:420,easing:'ease-out'});
          }
        });
      });
      equal.textContent = 'Total = 40.05 L';
      back.disabled = n === 0;
      next.disabled = n === 3;
      next.textContent = ['Trade a ten','Trade a one','Trade a tenth','Ready to subtract'][n];
      ctx.current.textContent = [
        'Five hundredths cannot supply eight. Find the nearest column with a dot to trade.',
        'One ten becomes ten ones. Now one of the ones can be traded.',
        'One of the ten ones becomes ten tenths. Nine ones remain.',
        'One tenth becomes ten hundredths. Count the five original dots too. All four columns now have enough.'
      ][n];
      ctx.equation.textContent = counts.map((c,i) => c + ' × ' + units[i]).join(' + ') + ' = 40.05 L';
      ctx.setResetAvailable(n > 0);
      if (speak) ctx.status.textContent = ctx.current.textContent + ' ' + ctx.equation.textContent;
    }
    back.addEventListener('click', () => show(step-1));
    next.addEventListener('click', () => show(step+1));
    show(0,false);
    return () => show(0,true,true);
  }
  return {regroup:{title:'Trade through two zeros',instruction:'Read each dot in its column unit. Compare the dot count with the amount to subtract below it.',setup:regroup}};
}
