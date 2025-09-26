// ===== Mobile nav toggle
const toggle = document.getElementById('navToggle');
const menu = document.getElementById('navMenu');
if (toggle && menu){
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
}

// ===== Footer year
const y = document.getElementById('year');
if (y) y.textContent = new Date().getFullYear();

// ===== Tabs (Enquiry / Book)
const tabEnquiry = document.getElementById('tab-enquiry');
const tabBook = document.getElementById('tab-book');
const panelEnquiry = document.getElementById('panel-enquiry');
const panelBook = document.getElementById('panel-book');

function activate(tab){
  const isEnquiry = tab === 'enquiry';
  tabEnquiry?.classList.toggle('active', isEnquiry);
  tabBook?.classList.toggle('active', !isEnquiry);
  tabEnquiry?.setAttribute('aria-selected', String(isEnquiry));
  tabBook?.setAttribute('aria-selected', String(!isEnquiry));
  panelEnquiry?.classList.toggle('hidden', !isEnquiry);
  panelBook?.classList.toggle('hidden', isEnquiry);
}
tabEnquiry?.addEventListener('click', () => activate('enquiry'));
tabBook?.addEventListener('click', () => activate('book'));

// ===== UTM & GCLID capture → localStorage → hidden fields
(function captureAttribution(){
  const p = new URLSearchParams(window.location.search);
  const keys = ['gclid','utm_source','utm_campaign','utm_medium','utm_term','utm_content'];
  keys.forEach(k => { const v = p.get(k); if (v) localStorage.setItem(k, v); });
  const get = k => localStorage.getItem(k) || '';
  const fill = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
  // Enquiry form
  fill('gclid', get('gclid'));  fill('utm_source', get('utm_source'));
  fill('utm_campaign', get('utm_campaign'));  fill('utm_medium', get('utm_medium'));
  fill('utm_term', get('utm_term'));  fill('utm_content', get('utm_content'));
  // Book form (if it uses *2 fields)
  fill('gclid2', get('gclid'));  fill('utm_source2', get('utm_source'));
  fill('utm_campaign2', get('utm_campaign'));
})();

// ===== Form wiring (validation + submit/redirect)
function wireForm(id){
  const form = document.getElementById(id);
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    // Required fields
    const required = [...form.querySelectorAll('[required]')];
    const firstEmpty = required.find(el => !el.value.trim());
    if (firstEmpty){
      e.preventDefault(); firstEmpty.focus();
      alert('Please fill all required fields.');
      return;
    }

    // Loading state
    const btn = form.querySelector('button[type="submit"]');
    if (btn) { btn.dataset.old = btn.textContent; btn.textContent = 'Submitting…'; btn.disabled = true; }

    // If a real endpoint is set → POST JSON then redirect
    const action = form.getAttribute('action');
    if (action && action !== '#'){
      e.preventDefault();
      try {
        await fetch(action, {
          method: (form.method || 'POST').toUpperCase(),
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.fromEntries(new FormData(form)))
        });
        window.location.href = 'thank-you.html';
      } catch (err) {
        alert('Submission failed. Try again or call us.');
        if (btn) { btn.textContent = btn.dataset.old || 'Submit'; btn.disabled = false; }
      }
    } else {
      // Demo: just go to thank-you
      e.preventDefault();
      window.location.href = 'thank-you.html';
    }
  });
}
wireForm('enquiryForm');
wireForm('bookForm');

// ===== Auto-resize textarea in enquiry form
(function(){
  const areas = document.querySelectorAll('#enquiryForm textarea');
  if(!areas.length) return;
  function fit(t){ t.style.height='auto'; t.style.height = (t.scrollHeight)+'px'; }
  areas.forEach(a => { a.addEventListener('input', ()=>fit(a)); fit(a); });
})();

// ===== Scroll reveal for [data-reveal]
(function(){
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting){
        e.target.classList.add('reveal-in');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.2 });
  els.forEach(el => io.observe(el));
})();

// ===== Stagger for [data-stagger] containers
(function(){
  const boxes = document.querySelectorAll('[data-stagger]');
  if(!boxes.length) return;
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.classList.add('staggered');
        io.unobserve(e.target);
      }
    });
  }, {rootMargin:"0px 0px -10% 0px", threshold:.2});
  boxes.forEach(b => io.observe(b));
})();
// ===== Count-up metrics in the aside
(function(){
  const counters = document.querySelectorAll('.demo-aside .count');
  if(!counters.length) return;

  const fmtCompact = n => {
    if(n >= 1e9) return (n/1e9).toFixed(1).replace(/\.0$/,'') + 'B';
    if(n >= 1e6) return (n/1e6).toFixed(0) + 'M';
    if(n >= 1e3) return (n/1e3).toFixed(0) + 'K';
    return Math.round(n).toString();
  };
  const easeOut = t => 1 - Math.pow(1-t, 3);

  function animate(el){
    const target = parseFloat(el.dataset.count || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const compact = el.hasAttribute('data-compact');
    const start = performance.now(), dur = 1400;

    function tick(now){
      const p = Math.min(1, (now - start)/dur);
      const val = target * easeOut(p);
      let out = compact ? fmtCompact(val) : val.toFixed(decimals).replace(/\.0+$/,'');
      el.textContent = out + suffix;
      if(p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ animate(e.target); io.unobserve(e.target); }
    });
  }, { threshold: .5 });

  counters.forEach(c => io.observe(c));
})();

// ===== Left mini slider (auto) =====
(function(){
  const box = document.getElementById('leftSlider');
  if(!box) return;
  const slides = [...box.querySelectorAll('.mini-card')];
  const dotsWrap = box.querySelector('.mini-dots');
  const bar = box.querySelector('.mini-progress span');
  let i = slides.findIndex(s => s.classList.contains('active'));
  if(i < 0) i = 0; slides[i].classList.add('active');

  slides.forEach((_, idx)=>{
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Show highlight ${idx+1}`);
    b.addEventListener('click', ()=> show(idx, true));
    dotsWrap.appendChild(b);
  });
  function setDots(n){ [...dotsWrap.children].forEach((d,k)=> d.classList.toggle('active', k===n)); }
  setDots(i);

  let timer = null, prog = null, dur = 4200;
  function start(){
    stop();
    // progress animation
    let t0 = performance.now();
    function tick(now){
      const p = Math.min(1, (now - t0)/dur);
      bar.style.width = (p*100) + '%';
      if(p < 1){ prog = requestAnimationFrame(tick); } else { show(i+1); }
    }
    bar.style.width = '0%';
    prog = requestAnimationFrame(tick);
  }
  function stop(){
    if(timer){ clearInterval(timer); timer=null; }
    if(prog){ cancelAnimationFrame(prog); prog=null; }
  }
  function show(n, manual=false){
    slides[i].classList.remove('active');
    i = (n + slides.length) % slides.length;
    slides[i].classList.add('active');
    setDots(i);
    start();
  }

  // autoplay
  start();
  box.addEventListener('mouseenter', stop);
  box.addEventListener('mouseleave', start);
})();
