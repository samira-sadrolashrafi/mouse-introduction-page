/* موش — تم «توالیِ ژن»: ستون DNA، پیشرفت اسکرول، ظهور بخش‌ها، اسپویل */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const main = $('#main'), spine = $('#spine'), bar = $('#progressBar'), toTop = $('#toTop');
  const ids = ['hero', 'info', 'story', 'awards', 'opinion', 'spoiler', 'links', 'trailer'];
  const secs = ids.map(id => document.getElementById(id));
  const navLinks = $$('.nav__links a');
  let H = 0, prog = null, nodes = [], activeId = 'hero';

  /* ---- ساخت ستون DNA در حاشیهٔ صفحه ---- */
  function buildSpine() {
    const h = main.offsetHeight;
    if (!h) return;
    H = h;
    spine.setAttribute('viewBox', '0 0 44 ' + h);
    spine.setAttribute('height', h);
    let a = '', b = '', rungs = '', dots = '';
    for (let y = 0; y <= h; y += 14) {
      const x1 = 22 + Math.sin(y / 46) * 13, x2 = 22 + Math.sin(y / 46 + Math.PI) * 13;
      a += (y ? 'L' : 'M') + x1.toFixed(1) + ' ' + y;
      b += (y ? 'L' : 'M') + x2.toFixed(1) + ' ' + y;
    }
    for (let y = 23; y < h; y += 46) {
      const x1 = 22 + Math.sin(y / 46) * 13, x2 = 22 + Math.sin(y / 46 + Math.PI) * 13;
      rungs += '<line x1="' + x1.toFixed(1) + '" y1="' + y + '" x2="' + x2.toFixed(1) + '" y2="' + y + '" style="stroke:var(--line)" stroke-width="1.4"/>';
    }
    secs.forEach((s, i) => {
      if (s) dots += '<circle data-n="' + i + '" cx="22" cy="' + (s.offsetTop + 36) + '" r="5" style="fill:var(--bg2);stroke:var(--acc1)" stroke-width="1.6"/>';
    });
    spine.innerHTML =
      '<defs><linearGradient id="spg" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" style="stop-color:var(--acc1)"/>' +
      '<stop offset=".5" style="stop-color:var(--dom)"/>' +
      '<stop offset="1" style="stop-color:var(--acc2)"/></linearGradient></defs>' +
      '<path d="' + a + '" fill="none" style="stroke:var(--acc1)" stroke-width="1.4" opacity=".35"/>' +
      '<path d="' + b + '" fill="none" style="stroke:var(--dom)" stroke-width="1.4" opacity=".35"/>' + rungs +
      '<line id="spProg" x1="22" y1="0" x2="22" y2="' + h + '" stroke="url(#spg)" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + h + '" stroke-dashoffset="' + h + '"/>' + dots;
    prog = spine.querySelector('#spProg');
    nodes = $$('#spine circle[data-n]');
    markActive(activeId);
    onScroll();
  }

  /* ---- بخش فعال: ناوبری + گره‌های DNA ---- */
  function markActive(id) {
    activeId = id;
    navLinks.forEach(a => {
      const on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('act', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    secs.forEach(s => { if (s) s.classList.toggle('here', s.id === id); });
    const idx = ids.indexOf(id);
    nodes.forEach((n, i) => {
      n.style.fill = i === idx ? 'var(--dom)' : 'var(--bg2)';
      n.setAttribute('r', i === idx ? '6.5' : '5');
    });
  }

  /* ---- اسکرول: نوار پیشرفت + پرشدن DNA + پارالاکس ملایم ---- */
  let ticking = false;
  function onScroll() {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    bar.style.transform = 'scaleX(' + p + ')';
    if (prog) prog.setAttribute('stroke-dashoffset', String(H * (1 - p)));
    toTop.classList.toggle('is-visible', scrollY > 320);
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } });

  /* ---- ظهور بخش‌ها + تشخیص بخش فعال ---- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
    }), { threshold: .15 });
    $$('.rv').forEach(el => io.observe(el));
    const aio = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) markActive(e.target.id);
    }), { rootMargin: '-40% 0px -55% 0px' });
    secs.forEach(s => { if (s) aio.observe(s); });
  } else {
    $$('.rv').forEach(el => el.classList.add('on'));
  }
  navLinks.forEach(a => a.addEventListener('click', () => markActive(a.getAttribute('href').slice(1))));

  /* ---- اسپویل: باز/بسته شدن و به‌روزرسانی ارتفاع DNA ---- */
  const sp = $('#spoiler'), spClose = $('#spClose');
  sp.addEventListener('toggle', () => setTimeout(buildSpine, 80));
  spClose.addEventListener('click', () => {
    sp.open = false;
    sp.querySelector('summary').focus();
  });

  /* ---- تریلر: iframe فقط وقتی ساخته می‌شود که کادر واقعاً در دید است ----
     ساخت iframe هنگام بارگذاری صفحه (خارج از دید، پشت opacity/transform)
     باعث می‌شد پلیر آپارات در Chrome/Edge اندازه‌اش را اشتباه حساب کند. */
  const vbox = $('#videoBox');
  function mountTrailer() {
    if (!vbox || vbox.querySelector('iframe')) return;
    const f = document.createElement('iframe');
    f.src = vbox.dataset.src;
    f.title = vbox.dataset.title || 'تریلر';
    f.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture; encrypted-media');
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('scrolling', 'no');
    // تلنگر ایمنی: یک رویداد resize داخل پلیر ایجاد می‌کند تا اندازه را دوباره حساب کند
    f.addEventListener('load', () => {
      requestAnimationFrame(() => {
        f.style.width = 'calc(100% - 2px)';
        requestAnimationFrame(() => { f.style.width = ''; });
      });
    }, { once: true });
    vbox.appendChild(f);
  }
  if (vbox) {
    if ('IntersectionObserver' in window) {
      const vio = new IntersectionObserver((es, o) => {
        if (es.some(e => e.isIntersecting)) {
          o.disconnect();
          requestAnimationFrame(mountTrailer);
        }
      }, { threshold: .3 });
      vio.observe(vbox);
    } else {
      addEventListener('load', mountTrailer);
    }
  }

  /* ---- نویز فیلم: بیت‌مپ ثابت (یک‌بار ساخته می‌شود) به‌جای فیلتر زندهٔ SVG ---- */
  (function makeGrain() {
    const el = $('.grain');
    if (!el) return;
    try {
      const size = 128;
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(size, size);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = Math.floor(120 + Math.random() * 135);
        d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      el.style.backgroundImage = 'url(' + c.toDataURL('image/png') + ')';
      el.style.backgroundSize = size + 'px ' + size + 'px';
    } catch (err) { /* نویز تزئینی است؛ شکست آن مهم نیست */ }
  })();

  /* ---- متفرقه ---- */
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));
  if ('ResizeObserver' in window) {
    let t = 0;
    new ResizeObserver(() => { clearTimeout(t); t = setTimeout(buildSpine, 150); }).observe(main);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildSpine);
  addEventListener('load', buildSpine);

  buildSpine();
  onScroll();
  markActive('hero');
})();