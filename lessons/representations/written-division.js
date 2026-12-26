// A written digit stays in its own column throughout the calculation.
export function specifications({element, svg, button}) {
  function cases(ctx) {
    const ink = '#223950';
    const frame = element(ctx.scene, 'div', 'representation-diagram');
    frame.style.maxWidth = '21rem';
    const art = svg(frame, 'svg', {viewBox:'0 0 280 298', 'aria-hidden':'true'});
    let step = 0, exact = false;
    function action(text, run) {
      const b = button(ctx.actions, 'step', text);
      b.addEventListener('click', run);
      return b;
    }
    const options = [84735,84663].map((v,i) => action(v.toLocaleString('en-US') + ' cards', () => {
      if (exact === Boolean(i)) return;
      exact = Boolean(i);
      draw(0, true, true);
    }));
    const back = action('Undo one place', () => draw(step-1));
    const next = action('', () => draw(step+1));
    const x = col => 116 + 30*col;
    const band = svg(art,'rect',{width:28,height:288,y:4,rx:4,fill:'#fae1b5'});
    function row(parent, digits, end, y) {
      const nodes = Array.from(digits, (digit,i) => {
        const t = svg(parent, 'text', {x:x(end-digits.length+i+1),y});
        t.style.fontSize = '21px';
        t.textContent = digit;
        return t;
      });
      return text => nodes.forEach((t,i) => t.textContent = text[i] || '');
    }
    const bar = (g,from,to,y) => svg(g,'line',{x1:x(from)-14,x2:x(to)+14,y1:y,y2:y,stroke:ink,'stroke-width':2});
    bar(art,0,4,38);
    svg(art,'path',{d:'M100 37 Q113 53 100 66',stroke:ink,'stroke-width':2,fill:'none'});
    row(art,'207',-1,62);
    const dividend = row(art,'84735',4,62);
    const groups = [2,3,4].map((end,i) => {
      const g = svg(art, 'g', {});
      row(g,'409'[i],end,27);
      row(g,['828','0','1863'][i],end,91 + i*74);
      bar(g,[0,1,1][i],end,99 + i*74);
      return {g, update:row(g,['193','1935','72'][i],Math.min(4,end+1),127 + i*74)};
    });
    function draw(n, speak = true, immediate = false) {
      const old = step;
      step = n;
      const number = exact ? '84663' : '84735';
      dividend(number);
      const difference = exact ? 18 : 19, tens = exact ? 186 : 193;
      const ones = exact ? 1863 : 1935, left = ones-1863;
      const rows = [String(tens),String(ones),left ? '72' : ' 0'];
      const column = Math.max(2,step+1);
      band.setAttribute('x',x(column)-14);
      band.setAttribute('height',[63,132,206,286][step]);
      groups.forEach(({g,update},i) => {
        g.getAnimations().forEach(a => a.cancel());
        update(rows[i]);
        g.setAttribute('visibility', i < step ? 'visible' : 'hidden');
        if (!immediate && step > old && i === old && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          g.animate([{opacity:.3,transform:'translateY(-5px)'},{opacity:1,transform:'translateY(0px)'}],{duration:330});
        }
      });
      options.forEach((b,i) => b.setAttribute('aria-pressed', String(exact === Boolean(i))));
      back.disabled = !step;
      next.disabled = step === 3;
      next.textContent = ['Divide the hundreds','Record zero tens','Divide the ones','All places filled'][step];
      ctx.current.textContent = [
        'Use the first three digits. The highlighted digit is in the hundreds place.',
        'Four hundreds of cases use 828 hundreds of cards. Bring down the ' + number[3] + ' tens.',
        tens + ' tens cannot fill ten cases. Write 0 in the tens place, then bring down the ' + number[4] + ' ones.',
        'Nine more cases use 1,863 cards. ' + (left ? 'The last 72 cannot fill another case.' : 'Every card is packed.')
      ][step];
      ctx.equation.textContent = [
        number + ' ÷ 207',
        number.slice(0,3) + ' − 828 = ' + difference + ' hundreds',
        tens + ' − 0 = ' + tens + ' tens',
        number + ' = 207 × 409 + ' + left
      ][step];
      ctx.setResetAvailable(step !== 0 || exact);
      if (speak) ctx.status.textContent = ctx.current.textContent + ' ' + ctx.equation.textContent;
    }
    draw(0,false,true);
    return () => { exact = false; draw(0,true,true); };
  }
  return {'case-count':{title:'Keep each quotient place',instruction:'Choose a shipment. Predict each digit before recording it. The shading follows the quotient column.',setup:cases}};
}
