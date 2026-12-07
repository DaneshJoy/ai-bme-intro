(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const canvas = $('lossChart');
  const ctx = canvas.getContext('2d');
  const convergenceCanvas = $('convergenceChart');
  const convergenceCtx = convergenceCanvas.getContext('2d');
  const state = { alpha: .10, start: -4, steps: 20, speed: 2, fn: 'quadratic', path: [], cursor: 0, timer: null, diverged: false };
  const EN = document.documentElement.lang === 'en';
  const fmtN = n => new Intl.NumberFormat(EN ? 'en-US' : 'fa-IR').format(n);
  const T = EN ? {
    play: 'Run experiment', pause: 'Pause',
    empty: 'No steps have been run yet.',
    records: n => `${fmtN(n)} records`,
    initial: 'Initial value', afterSteps: n => `After ${fmtN(n)} steps`,
    ready: 'Ready to run', diverged: 'Divergence / instability', finished: 'Computed path finished', converging: 'Converging',
    hintDefault: '<span class="hint-icon">✦</span><p>To start, change the learning rate or run the experiment. You can also click on the chart to move the starting point.</p>',
    hintDiverged: '<span class="hint-icon">⚠</span><p>Parameter values have grown very large. Reduce the learning rate; large steps can cause divergence.</p>',
    hintDone: '<span class="hint-icon">✓</span><p>The computed path is complete. Change the learning rate or starting point and compare the result.</p>',
    stepLabel: s => `Step ${fmtN(s)}`
  } : {
    play: 'اجرای آزمایش', pause: 'توقف',
    empty: 'هنوز گامی اجرا نشده است.',
    records: n => `${fmtN(n)} رکورد`,
    initial: 'مقدار اولیه', afterSteps: n => `پس از ${fmtN(n)} گام`,
    ready: 'آماده‌ی اجرا', diverged: 'واگرایی / ناپایداری', finished: 'پایان مسیر محاسبه‌شده', converging: 'در حال همگرایی',
    hintDefault: '<span class="hint-icon">✦</span><p>برای شروع، نرخ یادگیری را تغییر بده یا آزمایش را اجرا کن. می‌توانی روی نمودار نیز کلیک کنی تا نقطه‌ی شروع جابه‌جا شود.</p>',
    hintDiverged: '<span class="hint-icon">⚠</span><p>مقادیر پارامتر بسیار بزرگ شده‌اند. نرخ یادگیری را کاهش بده؛ گام‌های بزرگ می‌توانند باعث واگرایی شوند.</p>',
    hintDone: '<span class="hint-icon">✓</span><p>مسیر محاسبه‌شده به پایان رسید. نرخ یادگیری یا نقطه‌ی شروع را تغییر بده و نتیجه را مقایسه کن.</p>',
    stepLabel: s => `گام ${fmtN(s)}`
  };
  const functions = {
    quadratic: { name: 'تابع درجه‌دو', equation: '(θ − 2)²', note: 'یک کاسه‌ی سهمی‌شکل با کمینه‌ی مشخص در θ = 2', noteEn: 'A parabolic bowl with a single minimum at θ = 2', loss: x => (x-2)**2, grad: x => 2*(x-2), domain: [-4.7,4.7], range: [0,46], min: 2 },
    doublewell: { name: 'تابع چاه‌دوقلو', equation: '(θ² − 1)²', note: 'دو کمینه‌ی سراسری هم‌ارزش در θ = −۱ و θ = +۱؛ بیشینه‌ی محلی در صفر', noteEn: 'Two equal global minima at θ = −1 and θ = +1; a local maximum at zero', loss: x => (x*x-1)**2, grad: x => 4*x*(x*x-1), domain: [-2.1,2.1], range: [0,13], min: null },
    tiltedwell: { name: 'تابع دارای کمینه‌ی محلی و سراسری', equation: '(θ² − 1)² + 0.35θ', note: 'دو دره با عمق متفاوت: کمینه‌ی چپ سراسری (θ≈−۱٫۰۴) و کمینه‌ی راست محلی (θ≈۰٫۹۵). نقطه‌ی شروع تعیین می‌کند الگوریتم به کدام دره برسد.', noteEn: 'Two valleys of different depth: the global minimum on the left (θ≈−1.04) and a local minimum on the right (θ≈0.95). The starting point decides which valley the algorithm reaches.', loss: x => (x*x-1)**2 + .35*x, grad: x => 4*x*(x*x-1) + .35, domain: [-2.1,2.1], range: [-0.55,13], min: null, minima: [{x:-1.04117,label:'کمینه‌ی سراسری',color:'#16a085'},{x:.95299,label:'کمینه‌ی محلی',color:'#d97736'}] },
    quartic: { name: 'تابع تخت', equation: '0.1(θ − 1)⁴', note: 'نزدیک کمینه شیب بسیار کوچک می‌شود و حرکت الگوریتم کندتر خواهد شد', noteEn: 'Near the minimum the slope becomes very small and the algorithm moves more slowly', loss: x => .1*(x-1)**4, grad: x => .4*(x-1)**3, domain: [-3.2,4.2], range: [0,11], min: 1 }
  };
  const fmt = (n, d=4) => Number.isFinite(n) ? n.toFixed(d).replace('-', '−') : '—';
  const f = () => functions[state.fn];
  const stop = () => { if(state.timer){clearInterval(state.timer);state.timer=null;} $('playBtn').innerHTML='<span>▶</span> '+T.play; };
  function updateReadouts(){
    $('alphaValue').textContent=state.alpha.toFixed(2); $('startValue').textContent=fmt(state.start,2); $('stepsValue').textContent=fmtN(state.steps); $('speedValue').textContent=fmtN(state.speed)+'×';
    $('equation').textContent=f().equation; $('functionNote').textContent=EN?f().noteEn:f().note;
  }
  function makePath(){
    const path=[{step:0,x:state.start,loss:f().loss(state.start),grad:f().grad(state.start),delta:0}];
    let x=state.start; state.diverged=false;
    for(let i=1;i<=state.steps;i++){
      const g=f().grad(x), next=x-state.alpha*g;
      if(!Number.isFinite(next)||Math.abs(next)>1e5||!Number.isFinite(f().loss(next))){state.diverged=true;break;}
      path.push({step:i,x:next,loss:f().loss(next),grad:f().grad(next),delta:next-x}); x=next;
      if(Math.abs(g)<1e-10) break;
    }
    return path;
  }
  function resetPath(){stop();state.path=makePath();state.cursor=0;render();}
  function current(){return state.path[Math.min(state.cursor,state.path.length-1)]||{x:state.start,loss:f().loss(state.start),grad:f().grad(state.start),step:0};}
  function updateMetrics(){
    const p=current(); $('metricTheta').textContent=fmt(p.x); $('metricLoss').textContent=fmt(p.loss); $('metricGrad').textContent=fmt(p.grad); $('metricStep').textContent=fmtN(state.cursor);
    $('metricThetaSub').textContent=state.cursor===0?T.initial:T.afterSteps(state.cursor);
    let status=T.ready;
    if(state.diverged && state.cursor===state.path.length-1) status=T.diverged;
    else if(state.cursor===state.path.length-1 && state.cursor>0) status=T.finished;
    else if(state.cursor>0) status=T.converging;
    $('metricStatus').textContent=status;
    $('hintBox').innerHTML = state.diverged && state.cursor===state.path.length-1 ? T.hintDiverged : (state.cursor===state.path.length-1 && state.cursor>0 ? T.hintDone : T.hintDefault);
  }
  function renderTable(){
    const rows=state.path.slice(0,state.cursor+1); $('rowCount').textContent=T.records(rows.length);
    if(!rows.length){$('historyBody').innerHTML='<tr class="empty-row"><td colspan="5">'+T.empty+'</td></tr>';return;}
    $('historyBody').innerHTML=rows.slice().reverse().map(p=>`<tr><td>${p.step}</td><td>${fmt(p.x)}</td><td>${fmt(p.grad)}</td><td>${fmt(p.loss)}</td><td>${p.step===0?'—':fmt(p.delta)}</td></tr>`).join('');
  }
  function drawChart(){
    const rect=canvas.getBoundingClientRect(); if(!rect.width||!rect.height)return;
    const dpr=Math.min(window.devicePixelRatio||1,2); canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
    const W=rect.width,H=rect.height,pad={l:48,r:18,t:18,b:34},cw=W-pad.l-pad.r,ch=H-pad.t-pad.b;
    const [xmin,xmax]=f().domain,[ymin,ymax]=f().range;
    const X=x=>pad.l+(x-xmin)/(xmax-xmin)*cw, Y=y=>pad.t+ch-(y-ymin)/(ymax-ymin)*ch;
    const dark=document.documentElement.classList.contains('dark'), grid=dark?'#2d3b51':'#edf0f6', axis=dark?'#9aa8bd':'#8792a6', text=dark?'#aab6c9':'#8c96a9';
    ctx.clearRect(0,0,W,H);ctx.font='10px Arial';
    for(let i=0;i<=5;i++){let y=ymin+(ymax-ymin)*i/5,py=Y(y);ctx.strokeStyle=grid;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad.l,py);ctx.lineTo(W-pad.r,py);ctx.stroke();ctx.fillStyle=text;ctx.textAlign='right';ctx.fillText(y.toFixed(ymax>20?0:1),pad.l-9,py+3);}
    for(let i=0;i<=6;i++){let x=xmin+(xmax-xmin)*i/6,px=X(x);ctx.strokeStyle=grid;ctx.beginPath();ctx.moveTo(px,pad.t);ctx.lineTo(px,H-pad.b);ctx.stroke();ctx.fillStyle=text;ctx.textAlign='center';ctx.fillText(x.toFixed(1),px,H-12);}
    ctx.strokeStyle=axis;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(pad.l,pad.t);ctx.lineTo(pad.l,H-pad.b);ctx.lineTo(W-pad.r,H-pad.b);ctx.stroke();
    ctx.strokeStyle='#7567e8';ctx.lineWidth=2.7;ctx.lineJoin='round';ctx.beginPath();
    for(let i=0;i<=500;i++){let x=xmin+(xmax-xmin)*i/500,y=f().loss(x);if(i===0)ctx.moveTo(X(x),Y(y));else ctx.lineTo(X(x),Y(y));}ctx.stroke();
    // Mark the local and global minima for the asymmetric double-well function.
    if(f().minima){f().minima.forEach(m=>{const mx=X(m.x),my=Y(f().loss(m.x));ctx.beginPath();ctx.arc(mx,my,5.5,0,Math.PI*2);ctx.fillStyle=m.color;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=dark?'#172235':'#ffffff';ctx.stroke();ctx.fillStyle=m.color;ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText(m.label,mx,my-12);});}
    // Draw the descent trajectory on the curve.
    const shown=state.path.slice(0,state.cursor+1);
    if(shown.length>1){ctx.strokeStyle='#ee9b48';ctx.lineWidth=1.7;ctx.setLineDash([4,4]);ctx.beginPath();shown.forEach((p,i)=>{if(i===0)ctx.moveTo(X(p.x),Y(p.loss));else ctx.lineTo(X(p.x),Y(p.loss));});ctx.stroke();ctx.setLineDash([]);}
    shown.forEach((p,i)=>{ctx.beginPath();ctx.arc(X(p.x),Y(p.loss),i===shown.length-1?5.5:3.2,0,Math.PI*2);ctx.fillStyle=i===shown.length-1?'#ee9b48':'#fff';ctx.fill();ctx.strokeStyle='#ee9b48';ctx.lineWidth=1.7;ctx.stroke();});
    const p=current();ctx.strokeStyle='#ee9b48';ctx.lineWidth=1;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(X(p.x),Y(p.loss));ctx.lineTo(X(p.x),H-pad.b);ctx.stroke();ctx.setLineDash([]);
    // Small label for the current iterate.
    ctx.fillStyle=dark?'#f7d3a6':'#9b5b1c';ctx.font='10px Arial';ctx.textAlign='left';ctx.fillText('θ'+(state.cursor===0?'₀':'ₜ'),Math.min(W-pad.r-25,X(p.x)+8),Math.max(14,Y(p.loss)-10));
    canvas._scale={X,Y,xmin,xmax};
  }
  function drawConvergenceChart(){
    const rect=convergenceCanvas.getBoundingClientRect(); if(!rect.width||!rect.height)return;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    convergenceCanvas.width=Math.round(rect.width*dpr); convergenceCanvas.height=Math.round(rect.height*dpr);
    convergenceCtx.setTransform(dpr,0,0,dpr,0,0);
    const c=convergenceCtx,W=rect.width,H=rect.height,pad={l:54,r:18,t:15,b:31},cw=W-pad.l-pad.r,ch=H-pad.t-pad.b;
    const dark=document.documentElement.classList.contains('dark'),grid=dark?'#2d3b51':'#edf0f6',axis=dark?'#9aa8bd':'#8792a6',text=dark?'#aab6c9':'#8c96a9';
    const shown=state.path.slice(0,state.cursor+1);
    const values=shown.map(p=>p.loss).filter(Number.isFinite);
    let ymin=values.length?Math.min(...values):0, ymax=values.length?Math.max(...values):1;
    if(Math.abs(ymax-ymin)<1e-12){const extra=Math.max(1,Math.abs(ymax)*.12);ymin-=extra;ymax+=extra;}
    else {const extra=(ymax-ymin)*.12;ymin-=extra;ymax+=extra;}
    const xmax=Math.max(1,state.path.length-1);
    const X=x=>pad.l+(x/xmax)*cw, Y=y=>pad.t+ch-(y-ymin)/(ymax-ymin)*ch;
    c.clearRect(0,0,W,H);c.font='10px Arial';
    for(let i=0;i<=4;i++){
      const v=ymin+(ymax-ymin)*i/4,py=Y(v);
      c.strokeStyle=grid;c.lineWidth=1;c.beginPath();c.moveTo(pad.l,py);c.lineTo(W-pad.r,py);c.stroke();
      c.fillStyle=text;c.textAlign='right';c.fillText(Number(v.toPrecision(3)).toString(),pad.l-9,py+3);
    }
    const tickCount=Math.min(5,xmax);
    for(let i=0;i<=tickCount;i++){
      const v=Math.round(xmax*i/tickCount),px=X(v);
      c.strokeStyle=grid;c.beginPath();c.moveTo(px,pad.t);c.lineTo(px,H-pad.b);c.stroke();
      c.fillStyle=text;c.textAlign='center';c.fillText(String(v),px,H-10);
    }
    c.strokeStyle=axis;c.lineWidth=1.2;c.beginPath();c.moveTo(pad.l,pad.t);c.lineTo(pad.l,H-pad.b);c.lineTo(W-pad.r,H-pad.b);c.stroke();
    if(shown.length){
      c.strokeStyle='#18a77b';c.lineWidth=2.5;c.lineJoin='round';c.lineCap='round';c.beginPath();
      shown.forEach((p,i)=>{if(i===0)c.moveTo(X(p.step),Y(p.loss));else c.lineTo(X(p.step),Y(p.loss));});c.stroke();
      shown.forEach((p,i)=>{c.beginPath();c.arc(X(p.step),Y(p.loss),i===shown.length-1?5:3,0,Math.PI*2);c.fillStyle=i===shown.length-1?'#18a77b':(dark?'#d8fff1':'#ffffff');c.fill();c.strokeStyle='#18a77b';c.lineWidth=1.7;c.stroke();});
      const p=shown[shown.length-1];c.fillStyle=dark?'#a8f0d7':'#087b5a';c.font='bold 10px Arial';c.textAlign='left';
      const labelX=Math.min(W-pad.r-42,X(p.step)+8),labelY=Math.max(12,Y(p.loss)-10);
      c.fillText(T.stepLabel(p.step),labelX,labelY);
    }
  }
  function render(){updateReadouts();updateMetrics();renderTable();drawChart();drawConvergenceChart();}
  function advance(){if(state.cursor<state.path.length-1){state.cursor++;render();}else stop();}
  function play(){if(state.cursor>=state.path.length-1){state.cursor=0;render();}if(state.path.length<=1)return;stop();$('playBtn').innerHTML='<span>Ⅱ</span> '+T.pause;state.timer=setInterval(()=>{if(state.cursor>=state.path.length-1){stop();return;}advance();},Math.max(180,900/state.speed));}
  $('alpha').addEventListener('input',e=>{state.alpha=+e.target.value;resetPath();});
  $('start').addEventListener('input',e=>{state.start=+e.target.value;resetPath();});
  $('steps').addEventListener('input',e=>{state.steps=+e.target.value;resetPath();});
  $('speed').addEventListener('input',e=>{state.speed=+e.target.value;updateReadouts();if(state.timer)play();});
  $('functionSelect').addEventListener('change',e=>{state.fn=e.target.value;resetPath();});
  $('playBtn').addEventListener('click',()=>state.timer?stop():play());
  $('stepBtn').addEventListener('click',()=>{stop();if(state.cursor>=state.path.length-1)state.cursor=0;advance();});
  $('clearBtn').addEventListener('click',()=>{stop();state.cursor=0;render();});
  $('resetAll').addEventListener('click',()=>{stop();state.alpha=.10;state.start=-4;state.steps=20;state.speed=2;state.fn='quadratic';$('alpha').value=.10;$('start').value=-4;$('steps').value=20;$('speed').value=2;$('functionSelect').value='quadratic';resetPath();});
  document.addEventListener('labthemechange',()=>{drawChart();drawConvergenceChart();});
  canvas.addEventListener('click',e=>{const r=canvas.getBoundingClientRect(),s=canvas._scale;if(!s)return;const x=s.xmin+(e.clientX-r.left-48)/(r.width-48-18)*(s.xmax-s.xmin);state.start=Math.max(-4,Math.min(4,Math.round(x*10)/10));$('start').value=state.start;resetPath();});
  canvas.addEventListener('mousemove',e=>{const tip=$('chartTooltip'),r=canvas.getBoundingClientRect(),s=canvas._scale;if(!s)return;const x=s.xmin+(e.clientX-r.left-48)/(r.width-48-18)*(s.xmax-s.xmin);tip.style.display='block';tip.style.left=(e.clientX-r.left)+'px';tip.style.top=(e.clientY-r.top)+'px';tip.textContent='θ = '+fmt(x,2)+'  |  J(θ) = '+fmt(f().loss(x),3);});
  canvas.addEventListener('mouseleave',()=>$('chartTooltip').style.display='none');
  window.addEventListener('resize',()=>{drawChart();drawConvergenceChart();});
  resetPath();
})();
