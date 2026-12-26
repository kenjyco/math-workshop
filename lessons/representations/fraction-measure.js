// Both rulers use the same twenty-fourths. A scoop changes size, the stock does not.
export function specifications({element, button, svg}) {
  function scoops(ctx) {
    const frame = element(ctx.scene, 'div', 'representation-diagram');
    const art = svg(frame, 'svg', {viewBox: '0 0 300 214', 'aria-hidden': 'true'});
    const ink = '#223950', teal = '#08656b', rust = '#944714';
    function label(x, y, text) {
      const node = svg(art, 'text', {x, y});
      node.textContent = text;
      return node;
    }
    function cell(i, y) {
      return svg(art, 'rect', {x:18 + 11*i, y, width:11, height:34, stroke:ink, fill:'white'});
    }
    label(150, 19, '5/6 L of juice');
    const stock = Array.from({length:24}, (_,i) => cell(i, 34));
    const brackets = [0,1].map(() => svg(art, 'path', {fill:'none',stroke:teal,'stroke-width':3}));
    const names = [0,1].map(() => label(0, 106, ''));
    const remainder = svg(art, 'path', {fill:'none',stroke:rust,'stroke-width':3,'stroke-dasharray':'4 2'});
    const bottom = Array.from({length:12}, (_,i) => cell(i, 144));
    const last = label(150, 134, '');
    const amount = label(222, 166, '');
    label(150, 204, 'Each small cell holds 1/24 L');
    const sizes = [[9,'3/8'], [10,'5/12'], [12,'1/2']];
    const choices = sizes.map(([units, name]) => {
      const b = button(ctx.actions, 'step', name + ' L scoop');
      b.addEventListener('click', () => show(units));
      return b;
    });
    const brace = (start,end) => 'M' + (18 + 11*start) + ' 71 v10 H' + (18 + 11*end) + ' v-10';
    function show(units, speak = true) {
      const complete = Math.floor(20/units), used = complete*units, left = 20-used;
      const fraction = sizes.find(([n]) => n === units)[1];
      choices.forEach((b,i) => b.setAttribute('aria-pressed', String(sizes[i][0] === units)));
      stock.forEach((box,i) => box.setAttribute('fill', i >= 20 ? 'white' : i < used ? '#b3e0df' : '#ffcf9d'));
      brackets.forEach((path,i) => {
        const visible = i < complete;
        path.setAttribute('visibility', visible ? 'visible' : 'hidden');
        path.setAttribute('d', visible ? brace(i*units,(i+1)*units) : '');
        names[i].setAttribute('x', 18+(i+.5)*units*11);
        names[i].textContent = visible ? 'Full' : '';
      });
      remainder.setAttribute('d', left ? brace(used,20) : '');
      bottom.forEach((box,i) => {
        box.setAttribute('visibility', i < units ? 'visible' : 'hidden');
        box.setAttribute('fill', i < left ? '#ffcf9d' : 'white');
      });
      last.textContent = left ? 'Leftover in the next scoop' : 'No juice left for another scoop';
      amount.textContent = left + ' of ' + units + ' cells';
      const part = left === 8 ? '2/3' : '2/9';
      ctx.current.textContent = fraction + ' L fills ' + units + ' cells. ' + complete +
        (complete === 1 ? ' full scoop. ' : ' full scoops. ') +
        (left ? left + '/24 L remains. That fills ' + left + '/' + units + ' of a scoop.' : 'Both fit exactly.');
      ctx.equation.textContent = '20 ÷ ' + units + ' = ' + complete + (left ? ' ' + part : '') + ' scoops';
      ctx.setResetAvailable(units !== 9);
      if (speak) ctx.status.textContent = ctx.current.textContent + ' ' + ctx.equation.textContent;
    }
    show(9, false);
    return () => show(9);
  }
  return {scoops: {
    title:'Choose a scoop size',
    instruction:'The top strip is one liter. Count full brackets, then compare any dashed remainder with the scoop below.',
    setup:scoops
  }};
}
