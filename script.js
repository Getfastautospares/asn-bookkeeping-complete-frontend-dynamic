// Mobile nav toggle
const toggle = document.getElementById('navToggle');
const menu = document.getElementById('navMenu');
if (toggle && menu) {
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
}

// Footer year
const y = document.getElementById('year');
if (y) y.textContent = new Date().getFullYear();

// Highlight active nav as you scroll
const sections = [...document.querySelectorAll('main section[id]')];
const links = [...document.querySelectorAll('.nav-link')];

function setActive(id) {
  links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
}

if (sections.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  }, { rootMargin: "-45% 0px -50% 0px", threshold: 0.01 });

  sections.forEach(s => io.observe(s));
}

// Homepage form: validate + POST JSON to backend then redirect
const homepageForm = document.getElementById('demoForm');
if (homepageForm) {
  homepageForm.addEventListener('submit', async (e) => {
    const required = [...homepageForm.querySelectorAll('[required]')];
    const missing = required.find(el => !el.value.trim());
    if (missing) {
      e.preventDefault();
      missing.focus();
      alert('Please fill all required fields.');
      return;
    }
    e.preventDefault();
    try{
      const action = homepageForm.getAttribute('action') || '/api/enquiry';
      await fetch(action, {
        method: (homepageForm.method || 'POST').toUpperCase(),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(homepageForm)))
      });
      window.location.href = 'thank-you.html';
    }catch(err){
      alert('Submission failed. Try again or call us.');
    }
  });
}

// Scroll reveal (run once, global)
(function () {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;

  const io2 = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('reveal-in');
        io2.unobserve(e.target);
      }
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.2 });

  els.forEach(el => io2.observe(el));
})();
// Dark mode toggle with persistence
(function(){
  const root = document.documentElement;
  const saved = localStorage.getItem('theme');
  if (saved === 'dark') root.classList.add('dark');
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  const syncIcon = () => btn.textContent = root.classList.contains('dark') ? '☀️' : '🌙';
  syncIcon();
  btn.addEventListener('click', () => {
    const isDark = root.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    syncIcon();
  });
})();
// Back-to-top show/hide + smooth scroll
(function(){
  const btn = document.getElementById('backToTop');
  if(!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 600);
  });
  btn.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));
})();
// KPI counters animation
(function(){
  const counters = document.querySelectorAll('.kpi-num');
  if(!counters.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if(!e.isIntersecting) return;
      const el = e.target;
      const txt = el.textContent.trim();                      // e.g., "100K+"
      const num = parseFloat(txt.replace(/[^\d.]/g,'')) || 0; // 100
      const suffix = txt.replace(/[\d.\s]/g,'');              // "K+"
      let start = null, dur = 1200;
      function step(ts){
        if(!start) start = ts;
        const p = Math.min(1, (ts - start)/dur);
        const val = Math.round(num * p);
        el.textContent = val + suffix;
        if(p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      io.unobserve(el);
    });
  }, {threshold:0.6});
  counters.forEach(c => io.observe(c));
})();
// FAQs: allow only one open
(function(){
  const items = document.querySelectorAll('#faqs details.acc');
  if(!items.length) return;
  items.forEach(d => d.addEventListener('toggle', () => {
    if(d.open) items.forEach(o => { if(o!==d) o.open = false; });
  }));
})();
// Feature details modal (Why Choose Us)
(function(){
  const modal = document.getElementById('featureModal');
  if (!modal) return;
  const titleEl = document.getElementById('modalTitle');
  const bodyEl  = document.getElementById('modalBody');

  const getTemplate = (key) => {
    // map data-detail value -> template id
    const map = {
      value: 'tpl-value',
      automation: 'tpl-automation',
      outsourcing: 'tpl-outsourcing',
      dedicated: 'tpl-dedicated',
      realtime: 'tpl-realtime',
      cost: 'tpl-cost'
    };
    return document.getElementById(map[key]);
  };

  document.addEventListener('click', (e)=>{
    const btn = e.target.closest('.feature-more');
    if(!btn) return;
    const key = btn.dataset.detail;
    const card = btn.closest('.feature');
    const heading = card?.querySelector('h3')?.textContent?.trim() || 'Details';
    const tpl = getTemplate(key);

    titleEl.textContent = heading;
    bodyEl.innerHTML = tpl ? tpl.innerHTML : '<p>Details coming soon.</p>';
    modal.showModal();
  });

  // close actions
  modal.addEventListener('click', (e) => {
    // click on backdrop closes
    const r = modal.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if(!inside) modal.close();
  });
  modal.querySelector('[data-close]')?.addEventListener('click', ()=> modal.close());
})();
// Make the whole card open the modal (optional)
document.querySelectorAll('#why .feature').forEach(card => {
  card.style.cursor = 'pointer';
  card.addEventListener('click', (e) => {
    // If the click was on the "Learn more" button, that handler already runs
    if (e.target.closest('.feature-more')) return;
    card.querySelector('.feature-more')?.click();
  });
});
// Make the whole card open the modal (optional)
document.querySelectorAll('#why .feature').forEach(card => {
  card.style.cursor = 'pointer';
  card.addEventListener('click', (e) => {
    if (e.target.closest('.feature-more')) return;
    card.querySelector('.feature-more')?.click();
  });
});
// ===== ASN Chat Widget (AI helper + live agent handoff)
(function(){
  const fab = document.getElementById('chatFab');
  const pnl = document.getElementById('chatPanel');
  const closeBtn = document.getElementById('chatClose');
  const agentBtn = document.getElementById('chatAgent');
  const msgs = document.getElementById('chatMsgs');
  const form = document.getElementById('chatForm');
  const input = document.getElementById('chatText');

  if(!fab || !pnl) return;

  // Restore history
  const key = 'asnChatHistory';
  const saved = JSON.parse(localStorage.getItem(key) || '[]');
  saved.forEach(m => addMsg(m.text, m.who));
  if(!saved.length) greet();

  fab.addEventListener('click', () => toggle(true));
  closeBtn?.addEventListener('click', () => toggle(false));

  function toggle(open){
    pnl.hidden = !open;
    fab.style.display = open ? 'none' : 'grid';
    if(open) setTimeout(()=> input?.focus(), 10);
  }

  function addMsg(text, who='ai'){
    const div = document.createElement('div');
    div.className = `msg ${who}`;
    div.textContent = text;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    const arr = [...document.querySelectorAll('#chatMsgs .msg')].map(el => ({text:el.textContent, who: el.classList.contains('me')?'me':'ai'}));
    localStorage.setItem(key, JSON.stringify(arr));
  }

  function greet(){
    addMsg("Hi! I’m your ASN assistant 👋");
    addMsg("Ask me about services, pricing, process, or click Agent to talk to a human.");
  }

  // Chips (quick suggestions)
  document.querySelectorAll('.chip').forEach(ch => {
    ch.addEventListener('click', () => {
      input.value = ch.dataset.q || ch.textContent;
      form.requestSubmit();
    });
  });

  // Simple AI stub (replace with your backend later)
  function aiReply(q){
    const s = q.toLowerCase();
    if(s.includes('service')) return "We handle monthly bookkeeping, clean-up/catch-up, AP/AR, payroll, management reporting, and sales tax. Tell me what you need?";
    if(s.includes('price') || s.includes('cost')) return "Pricing is based on monthly transactions and complexity (Starter → Scale). You can also use our ROI estimator and book a demo to get an exact quote.";
    if(s.includes('how') && (s.includes('work') || s.includes('process'))) return "Our 4 steps: Discovery → Clean-up/Setup → Monthly Close → Reporting & Reviews. We’ll map your tools and start with a quick clean-up if needed.";
    if(s.includes('demo')) return "Great! Tap “Book Free Demo” at the top, or share your email/phone and I’ll pass it to the team.";
    return "Got it! I’ll pass this to the team if needed. Want to chat with a live agent now?";
  }

  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const text = (input.value || '').trim();
    if(!text) return;
    addMsg(text, 'me');
    input.value = '';
    setTimeout(()=> addMsg(aiReply(text), 'ai'), 450);
  });

  // Live agent handoff — Crisp/Tawk if present, else WhatsApp fallback
  agentBtn?.addEventListener('click', ()=>{
    // Crisp
    if(window.$crisp && window.CRISP_WEBSITE_ID){
      try{ window.$crisp.push(["do","chat:open"]); }catch{}
      toggle(false); return;
    }
    // Tawk.to
    if(window.Tawk_API && window.Tawk_API.maximize){
      window.Tawk_API.maximize(); toggle(false); return;
    }
    // Fallback: WhatsApp or contact
    window.open("https://wa.me/18005551234?text=Hi%20ASN%20Bookkeeping%2C%20I%20need%20help.","_blank");
  });
})();
panel.dataset.customerName
panel.dataset.customerPhone
// ===== Append stored UTM/GCLID to demo.html links (passthrough) =====
(function decorateDemoLinks(){
  const keys = ['gclid','utm_source','utm_campaign','utm_medium','utm_term','utm_content'];
  const vals = keys.map(k => [k, localStorage.getItem(k)]).filter(([k,v]) => v && v !== 'undefined');
  if (!vals.length) return;
  const q = vals.map(([k,v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
  document.querySelectorAll('a[href*="demo.html"]').forEach(a => {
    try{
      const url = new URL(a.href, window.location.origin);
      // don't overwrite if already has those params
      vals.forEach(([k,v]) => { if(!url.searchParams.get(k)) url.searchParams.set(k, v); });
      a.href = url.pathname + (url.search ? url.search : '') + (url.hash || '');
    }catch{}
  });
})();
// ===== Challenges slider (arrows + dots, responsive 3/2/1) =====
(function(){
  const wrap  = document.getElementById('cSlider');
  if(!wrap) return;
  const track = wrap.querySelector('.c-track');
  const prev  = wrap.querySelector('.c-nav.prev');
  const next  = wrap.querySelector('.c-nav.next');
  const cards = [...track.querySelectorAll('.challenge-card')];
  const dotsWrap = document.getElementById('cDots');

  const perView = () => window.innerWidth <= 640 ? 1 : (window.innerWidth <= 1080 ? 2 : 3);
  const pages = () => Math.max(1, Math.ceil(cards.length / perView()));
  let page = 0;

  function goTo(p){
    page = Math.max(0, Math.min(p, pages()-1));
    const idx = page * perView();
    const x = cards[idx]?.offsetLeft || 0;
    track.scrollTo({ left: x, behavior: 'smooth' });
    setDots(page);
    prev.disabled = page === 0;
    next.disabled = page === pages()-1;
  }

  function buildDots(){
    if(!dotsWrap) return;
    dotsWrap.innerHTML = '';
    for(let i=0; i<pages(); i++){
      const b = document.createElement('button');
      b.setAttribute('aria-label', `Show slide ${i+1}`);
      b.addEventListener('click', ()=> goTo(i));
      dotsWrap.appendChild(b);
    }
  }
  function setDots(n){
    if(!dotsWrap) return;
    [...dotsWrap.children].forEach((d,i)=> d.classList.toggle('active', i===n));
  }

  // wire
  prev.addEventListener('click', ()=> goTo(page-1));
  next.addEventListener('click', ()=> goTo(page+1));
  window.addEventListener('resize', ()=>{ buildDots(); goTo(page); });

  // init
  buildDots(); goTo(0);
})();
