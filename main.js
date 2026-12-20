(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Reveal content ---------- */
  const clusters = [
    { name: 'Skills', color: '#FF7A1A', items: [
      ['Graphic design', 'Built to stop the scroll, not get scrolled past'],
      ['Ad creatives', 'One idea, one offer, one very clickable button'],
      ['Social media management', 'Calendars, captions, posting. On time, every time'],
      ['Video & motion', 'Reels that loop on purpose'],
      ['Marketing analytics', 'Reads the numbers so you don’t have to'],
      ['Systems & spreadsheets', 'Trackers that basically track themselves'],
    ]},
    { name: 'Work', color: '#6E95FF', items: [
      ['Max x Pokémon', 'Collab graphics with a cast you already know'],
      ['Max x Pokémon videos', 'Animated launch clips'],
      ['Valentine’s B1G1', 'Five ads, one shared look'],
      ['Office chair series', 'Type-led ads with attitude'],
      ['Max comic ad', 'Pop-art, speech bubbles included'],
      ['Cyberpulse cover', 'Photo manipulation, neon on'],
    ]},
    { name: 'Experience', color: '#FFC24A', items: [
      ['Freelance designer', 'US & EU clients, Feb 2026 to now'],
      ['Marketing Assistant', 'Gentleprince / Verimax, 2024-2025'],
      ['Digital Marketing Associate', 'Global Electric Transportation, 2023-2024'],
      ['Influencer Team Leader', 'Loctek, team of 5, ~120 creators a month'],
      ['BSBA Marketing', 'Far Eastern University'],
    ]},
    { name: 'Tools', color: '#F2EEE6', items: [
      ['Photoshop'], ['Illustrator'], ['InDesign'], ['Premiere Pro'], ['After Effects'],
      ['Figma'], ['Canva'], ['Meta Ads'], ['Google Sheets'],
    ]},
  ];

  const section = document.querySelector('.reveal');
  const stage = section.querySelector('.reveal__stage');
  const holder = section.querySelector('.reveal__clusters');
  const svg = section.querySelector('.reveal__lines');
  const tabsBox = section.querySelector('.reveal__tabs');
  const NS = 'http://www.w3.org/2000/svg';

  // Spread nodes on an ellipse around the portrait; each cluster rotated a bit so dots don't stack.
  function place(i, j, n) {
    const narrow = window.innerWidth < 640;
    const rx = narrow ? 30 : 33;
    const ry = narrow ? 30 : 31;
    const a = -Math.PI / 2 + (j / n) * Math.PI * 2 + i * 0.42;
    const x = Math.min(84, Math.max(16, 50 + rx * Math.cos(a)));
    const y = Math.min(80, Math.max(20, 50 + ry * Math.sin(a)));
    return [x, y];
  }

  const built = clusters.map((c, i) => {
    const ul = document.createElement('ul');
    ul.className = 'cluster';
    ul.setAttribute('aria-label', c.name);
    const title = document.createElement('li');
    title.className = 'cluster__name';
    title.textContent = c.name;
    ul.appendChild(title);

    const nodes = [], lines = [];
    c.items.forEach(([head, sub], j) => {
      const [x, y] = place(i, j, c.items.length);
      const li = document.createElement('li');
      li.className = 'node';
      li.style.setProperty('--c', c.color);
      li.style.left = x + '%';
      li.style.top = y + '%';
      li.innerHTML = `<span class="node__dot" aria-hidden="true"></span><span class="node__label"><b>${head}</b>${sub ? `<span>${sub}</span>` : ''}</span>`;
      ul.appendChild(li);
      nodes.push(li);

      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', 50); line.setAttribute('y1', 50);
      line.setAttribute('x2', 50); line.setAttribute('y2', 50);
      line.setAttribute('stroke', c.color);
      line.setAttribute('stroke-opacity', .55);
      line.dataset.x = x; line.dataset.y = y;
      svg.appendChild(line);
      lines.push(line);
    });
    holder.appendChild(ul);

    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'tab';
    tab.textContent = c.name;
    tabsBox.appendChild(tab);

    return { nodes, lines, tab, labels: nodes.map(n => n.querySelector('.node__label')) };
  });

  /* ---------- Static fallback ---------- */
  function goStatic() { section.classList.add('is-static'); }

  if (reduceMotion || !window.gsap || !window.ScrollTrigger) {
    goStatic();
  } else {
    buildTimeline();
  }

  function buildTimeline() {
    gsap.registerPlugin(ScrollTrigger);
    const portrait = section.querySelector('.reveal__portrait');
    const intro = section.querySelector('.reveal__intro');
    const outro = section.querySelector('.reveal__outro');
    const capsule = section.querySelector('.reveal__capsule rect');

    function sizeCapsule() {
      const w = stage.clientWidth, h = stage.clientHeight;
      // Keep the capsule (and the line sitting on its top edge) clear of the sticky nav and the tab bar.
      const top = Math.max((h - h * 0.74) / 2 - h * 0.02, 130);
      const cw = Math.min(w * 0.9, 1280), ch = Math.min(h * 0.74, h - top - 100);
      capsule.setAttribute('x', (w - cw) / 2);
      capsule.setAttribute('y', top);
      capsule.setAttribute('width', cw);
      capsule.setAttribute('height', ch);
      capsule.setAttribute('rx', ch / 2);
      outro.style.top = top + 'px';
    }
    sizeCapsule();
    gsap.set([portrait, outro], { x: 0, y: 0, xPercent: -50, yPercent: -50 });

    const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
    tl.to(stage, { backgroundColor: '#0D1020', color: '#F2EEE6', duration: 1, ease: 'none' })
      .fromTo(portrait, { scale: .7, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .8 }, '<.3')
      .to(tabsBox, { autoAlpha: 1, duration: .4 }, '<.4')
      .to(intro, { autoAlpha: 0, y: -20, duration: .4 });

    const starts = [];
    built.forEach((b, i) => {
      starts.push(tl.duration());
      tl.addLabel('c' + i);
      tl.to(b.lines, { attr: { x2: (k, el) => el.dataset.x, y2: (k, el) => el.dataset.y }, duration: .6, stagger: .08 })
        .fromTo(b.nodes, { autoAlpha: 0, scale: .6 }, { autoAlpha: 1, scale: 1, duration: .5, stagger: .08 }, '<.25')
        .to({}, { duration: .9 });
      if (i < built.length - 1) {
        tl.to(b.labels, { autoAlpha: 0, duration: .4 })
          .to(b.lines, { attr: { 'stroke-opacity': .18 }, duration: .4 }, '<');
      }
    });
    const endOfClusters = tl.duration();
    tl.to(capsule, { strokeDashoffset: 0, duration: 1.2, ease: 'power1.inOut' })
      .fromTo(outro, { autoAlpha: 0, scale: .9 }, { autoAlpha: 1, scale: 1, duration: .5 }, '-=.4')
      .to({}, { duration: .6 });
    const total = tl.duration();

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => '+=' + window.innerHeight * 5,
      pin: stage,
      scrub: 0.6,
      animation: tl,
      onUpdate: self => {
        const t = self.progress * total;
        built.forEach((b, i) => {
          const s = starts[i];
          const e = i < built.length - 1 ? starts[i + 1] : endOfClusters;
          const p = Math.min(1, Math.max(0, (t - s) / (e - s)));
          b.tab.style.setProperty('--p', p);
          if (t >= s && (t < e || i === built.length - 1)) b.tab.setAttribute('aria-current', 'step');
          else b.tab.removeAttribute('aria-current');
        });
      },
    });

    built.forEach((b, i) => {
      b.tab.addEventListener('click', () => {
        const y = st.start + (st.end - st.start) * ((starts[i] + 1.2) / total);
        window.scrollTo({ top: y, behavior: 'smooth' });
      });
    });

    window.addEventListener('resize', sizeCapsule);
  }

  /* ---------- Selected work ---------- */
  const W = 'assets/work/';
  const projects = [
    { wide: true, tag: 'Social graphics', title: 'Max x Pokémon collab',
      text: 'Launch graphics for MAX’s Pokémon stapler line. Pixel-art nostalgia, product front and center, and a cast that needs no introduction.',
      items: [['pk_pikachu', 'Pikachu stapler graphic'], ['pk_jiggly', 'Jigglypuff stapler graphic'], ['pk_eevee', 'Eevee stapler graphic'], ['pk_aura', 'Lucario aura stapler graphic']] },
    { tag: 'Ad series', title: 'Office chair series',
      text: 'Three chairs, one type-led system. Huge letters, bold color, zero clutter. Swap the chair, keep the look.',
      items: [['chair_soga', 'SOGA chair ad'], ['chair_fujiwara', 'Fujiwara chair ad'], ['chair_santos', 'Santos chair ad']] },
    { tag: 'Campaign', title: 'Valentine’s Buy 1 Get 1',
      text: 'A Valentine’s sale for Gentleprince built on one shared look, plus the product pubmats that ran alongside it.',
      items: [['gp_b1g1_backpack', 'Buy 1 Get 1 backpack ad'], ['gp_b1g1_laptop', 'Buy 1 Get 1 laptop bag ad'], ['gp_backpack', 'Backpack product pubmat'], ['gp_safe', 'Safe product pubmat'], ['gp_chemistry', 'Chemistry product pubmat']] },
    { wide: true, tag: 'Motion', title: 'Max x Pokémon videos',
      text: 'Short launch clips for the same collab. “Gotta staple ’em all” was right there, so I took it. Press play, or watch them on Behance.',
      link: ['https://www.behance.net/gallery/225317223/Pokemon-x-Max-videos', 'Watch on Behance'],
      // Behance's own player (Adobe). Clip 1 on Behance is left out: it has a stock-site watermark.
      videos: ['T36aVc3CGIQ', '-SABEuaF8AS', 'IQshRxS543G', 'CztGziu5ATa'],
      items: [['motion4', 'Gotta staple ’em all clip still'], ['motion2', 'Pikachu stapler set on red, clip still'], ['motion3', 'Pixel town transition, clip still']] },
    { wide: true, tag: 'Print ad', title: 'Max comic ad',
      text: 'A pop-art comic page for the MAX HD-50R stapler. The reports exploded. The stapler saved the day.',
      items: [['max_comic', 'Comic-style ad for the MAX HD-50R stapler']] },
    { tag: 'Photo manipulation', title: 'Cyberpulse cover',
      text: 'A magazine cover with the neon turned all the way up. Compositing, lighting and type in one frame.',
      items: [['cyberpulse', 'Cyberpulse magazine cover']] },
  ];

  const pieces = p => p.videos
    ? `${p.videos.length} clips`
    : `${p.items.length} ${p.items.length === 1 ? 'piece' : 'pieces'}`;
  const PLAYER = id => `https://www-ccv.adobe.io/v1/player/ccv/${id}/embed?api_key=behance1&bgcolor=%230D1020`;
  const ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const grid = document.querySelector('.work__grid');
  projects.forEach((p, i) => {
    const li = document.createElement('li');
    if (p.wide) li.className = 'is-wide';
    const shown = p.items.slice(0, 3);
    li.innerHTML = `
      <button class="card" type="button" aria-haspopup="dialog">
        <span class="card__media"><span class="card__stack">${shown.map(([f, alt]) =>
          `<img src="${W}${f}-sm.webp" alt="" loading="lazy" decoding="async">`).join('')}</span></span>
        <span class="card__body">
          <span class="card__title">${p.title}</span>
          <span class="card__text">${p.text.split('. ')[0].replace(/\.$/, '')}.</span>
          <span class="card__foot">
            <span class="card__meta">${p.tag} &middot; ${pieces(p)}</span>
            <span class="card__cta">${p.videos ? 'Play the clips' : 'Open project'}${ARROW}</span>
          </span>
        </span>
      </button>`;
    li.querySelector('.card').addEventListener('click', e => openProject(i, e.currentTarget));
    grid.appendChild(li);
  });

  const lb = document.querySelector('.lightbox');
  const lbImg = lb.querySelector('.lightbox__img');
  const lbThumbs = lb.querySelector('.lightbox__thumbs');
  const lbVideo = lb.querySelector('.lightbox__video');
  let cur = 0, idx = 0, opener = null;

  function show(n) {
    const p = projects[cur];
    const total = p.videos ? p.videos.length : p.items.length;
    idx = (n + total) % total;
    if (p.videos) {
      lbVideo.src = PLAYER(p.videos[idx]);
      lbVideo.title = `${p.title}, clip ${idx + 1} of ${total}`;
    } else {
      const [f, alt] = p.items[idx];
      lbImg.src = W + f + '.webp';
      lbImg.alt = alt;
    }
    lb.querySelector('.lightbox__count').textContent = `${p.videos ? 'Clip ' : ''}${idx + 1} of ${total}`;
    [...lbThumbs.children].forEach((b, k) => b.setAttribute('aria-current', k === idx ? 'true' : 'false'));
  }
  function openProject(i, from) {
    cur = i; opener = from;
    const p = projects[i];
    lb.querySelector('.lightbox__tag').textContent = `${p.tag} · ${pieces(p)}`;
    lb.querySelector('.lightbox__title').textContent = p.title;
    lb.querySelector('.lightbox__text').textContent = p.text;
    const lbLink = lb.querySelector('.lightbox__link');
    lbLink.hidden = !p.link;
    if (p.link) {
      lbLink.href = p.link[0];
      lbLink.querySelector('span').textContent = p.link[1];
    }
    lb.classList.toggle('is-video', !!p.videos);
    lbImg.hidden = !!p.videos;
    lbVideo.hidden = !p.videos;
    const many = (p.videos || p.items).length > 1;
    lb.querySelectorAll('.lightbox__nav').forEach(b => { b.hidden = !many; });
    lbThumbs.innerHTML = '';
    if (p.videos) p.videos.forEach((id, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'is-num';
      b.textContent = k + 1;
      b.setAttribute('aria-label', `Play clip ${k + 1}`);
      b.addEventListener('click', () => show(k));
      lbThumbs.appendChild(b);
    });
    else if (many) p.items.forEach(([f, alt], k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Show image ${k + 1}: ${alt}`);
      b.innerHTML = `<img src="${W}${f}-sm.webp" alt="">`;
      b.addEventListener('click', () => show(k));
      lbThumbs.appendChild(b);
    });
    show(0);
    lb.showModal();
  }
  lb.querySelector('.lightbox__close').addEventListener('click', () => lb.close());
  lb.querySelector('.lightbox__nav--prev').addEventListener('click', () => show(idx - 1));
  lb.querySelector('.lightbox__nav--next').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(idx + 1);
    if (e.key === 'ArrowLeft') show(idx - 1);
  });
  lb.addEventListener('close', () => {
    // Stop any playing clip when the window closes.
    if (!lbVideo.hidden) lbVideo.src = 'about:blank';
    if (opener) opener.focus();
  });

  /* ---------- Copy email ---------- */
  document.querySelectorAll('.copy').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        say('Copied. Now paste it somewhere nice.');
      } catch {
        say('Couldn’t copy. It’s ' + btn.dataset.copy);
      }
    });
  });

  /* ---------- Book a call (Calendly) ---------- */
  // The button is a normal link to Calendly; here it opens the same calendar in a pop-up instead.
  const bookBtn = document.querySelector('.book');
  const booking = document.querySelector('.booking');
  if (booking.showModal) {
    const frame = booking.querySelector('.booking__frame');
    const ref = new URLSearchParams(location.search).get('ref');
    const track = name => {
      if (window.gtag) gtag('event', name, ref ? { ref } : {});
      if (window.clarity) clarity('event', name);
    };
    const withSource = extra => {
      const u = new URL(bookBtn.href);
      u.searchParams.set('utm_source', 'portfolio');
      if (ref) u.searchParams.set('utm_campaign', ref);
      Object.entries(extra).forEach(([k, v]) => u.searchParams.set(k, v));
      return u.href;
    };
    booking.querySelector('.booking__out').href = withSource({});

    bookBtn.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      // Loaded once, so closing by accident doesn't lose a half-filled form.
      if (!frame.src) frame.src = withSource({ embed_domain: location.hostname, embed_type: 'Inline' });
      booking.showModal();
      track('book_call_opened');
    });
    booking.querySelector('.booking__close').addEventListener('click', () => booking.close());
    booking.addEventListener('click', e => { if (e.target === booking) booking.close(); });
    window.addEventListener('message', e => {
      if (e.origin !== 'https://calendly.com' || !e.data) return;
      const { event, payload } = e.data;
      // Calendly reports a tiny height while its own loader shows, then the real one once the calendar is drawn.
      if (event === 'calendly.page_height' && parseInt(payload.height, 10) > 200) booking.classList.add('is-loaded');
      if (event === 'calendly.event_scheduled') track('book_call_scheduled');
    });
  }

  /* ---------- Hero parallax ---------- */
  const panel = document.querySelector('.hero__panel');
  if (panel && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    const tiles = [...panel.querySelectorAll('[data-depth]')];
    panel.addEventListener('pointermove', e => {
      const r = panel.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - .5;
      const dy = (e.clientY - r.top) / r.height - .5;
      tiles.forEach(t => {
        const d = +t.dataset.depth;
        t.style.transform = `translate(${dx * d}px, ${dy * d}px)`;
      });
    });
    panel.addEventListener('pointerleave', () => tiles.forEach(t => { t.style.transform = ''; }));
  }

  /* ---------- Witty bits ---------- */
  const flash = document.querySelector('.flash');
  const toast = document.querySelector('.toast');
  let toastTimer;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2600);
  }
  const snapLines = [
    'Saved to your camera roll. Kidding. But you get it.',
    'See? Screenshot-worthy.',
    'Okay, that’s three. Just email me.',
  ];
  let snaps = 0;
  document.querySelector('.snap').addEventListener('click', () => {
    flash.classList.remove('is-on'); void flash.offsetWidth; flash.classList.add('is-on');
    say(snapLines[Math.min(snaps++, snapLines.length - 1)]);
  });

  /* ---------- Motion layer (skipped for reduced motion or if GSAP failed) ---------- */
  const root = document.documentElement;
  if (reduceMotion || !window.gsap || !window.ScrollTrigger) {
    root.classList.remove('motion');
  } else {
    const ease = 'power3.out';
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    // 1. Headline: split into words, slide each up out of its own clipped line.
    const title = document.querySelector('.hero__title');
    const snapBtn = title.querySelector('.snap');
    [...title.childNodes].forEach(node => {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span'); w.className = 'w';
          const inner = document.createElement('span'); inner.textContent = part;
          w.appendChild(inner); frag.appendChild(w);
        });
        node.replaceWith(frag);
      } else if (node === snapBtn) {
        const w = document.createElement('span'); w.className = 'w';
        node.replaceWith(w);
        const inner = document.createElement('span'); inner.appendChild(snapBtn);
        w.appendChild(inner);
      }
    });
    const words = title.querySelectorAll('.w > span');
    gsap.set([title, '.hero__lede', '.hero__actions', '.status'], { visibility: 'visible' });
    gsap.timeline({ delay: .15, onComplete: () => root.classList.add('motion-ready') })
      .from(words, { yPercent: 110, duration: .8, ease, stagger: .06 })
      .add(() => snapBtn.classList.add('is-in'), '-=.2')
      .from(['.hero__lede', '.hero__actions', '.status'], { y: 18, autoAlpha: 0, duration: .6, ease, stagger: .1 }, '-=.45')
      .from('.hero__panel', { y: 30, autoAlpha: 0, duration: .9, ease }, .2);

    // 2. Count-up numbers, once, when the row scrolls into view.
    document.querySelectorAll('.numbers__line b').forEach(dd => {
      if (dd.children.length) return;
      const m = dd.textContent.match(/^(\D*)(\d+)(\D*)$/);
      if (!m) return;
      const [, pre, num, post] = m;
      const obj = { v: 0 };
      dd.textContent = pre + '0' + post;
      gsap.to(obj, {
        v: +num, duration: 1.6, ease: 'power2.out',
        scrollTrigger: { trigger: dd, start: 'top 88%', once: true },
        onUpdate: () => { dd.textContent = pre + Math.round(obj.v) + post; },
      });
    });

    // 3. Brand marquee: duplicate the list once so the loop is seamless.
    const marquee = document.querySelector('.marquee');
    const list = marquee.querySelector('.brands__list');
    const track = document.createElement('div'); track.className = 'brands__track';
    list.replaceWith(track); track.appendChild(list);
    const clone = list.cloneNode(true); clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
    marquee.classList.add('is-on');

    // 4. Work cards and process steps rise in, in small staggered groups.
    const risers = gsap.utils.toArray('.work__grid > li');
    gsap.set(risers, { y: 60, autoAlpha: 0 });
    ScrollTrigger.batch(risers, {
      start: 'top 90%', once: true,
      onEnter: batch => gsap.to(batch, { y: 0, autoAlpha: 1, duration: .8, ease, stagger: .12, overwrite: true }),
    });

    // 5. "View" cursor that follows the pointer over the project images only.
    if (finePointer) {
      const cursor = document.querySelector('.cursor');
      const cx = gsap.quickTo(cursor, 'x', { duration: .35, ease: 'power3' });
      const cy = gsap.quickTo(cursor, 'y', { duration: .35, ease: 'power3' });
      window.addEventListener('pointermove', e => { cx(e.clientX); cy(e.clientY); }, { passive: true });
      root.classList.add('has-cursor');
      // Stop the running show/hide first; otherwise a quick pass lets "show" finish last and the cursor sticks.
      let cursorTween;
      const setCursor = vars => { if (cursorTween) cursorTween.kill(); cursorTween = gsap.to(cursor, vars); };
      const hideCursor = () => setCursor({ scale: 0, autoAlpha: 0, duration: .2, ease: 'power2.in' });
      document.querySelectorAll('.card__media').forEach(media => {
        media.addEventListener('pointerenter', () => setCursor({ scale: 1, autoAlpha: 1, duration: .3, ease: 'back.out(2)' }));
        media.addEventListener('pointerleave', hideCursor);
        media.addEventListener('click', hideCursor);
      });

      // 6. Magnetic buttons: lean toward the pointer, spring back on leave.
      document.querySelectorAll('.nav .btn, .hero__actions .btn, .contact__actions .btn').forEach(btn => {
        btn.style.transition = 'background-color .2s ease, color .2s ease, border-color .2s ease';
        const mx = gsap.quickTo(btn, 'x', { duration: .4, ease: 'power3' });
        const my = gsap.quickTo(btn, 'y', { duration: .4, ease: 'power3' });
        btn.addEventListener('pointermove', e => {
          const r = btn.getBoundingClientRect();
          mx((e.clientX - (r.left + r.width / 2)) * .3);
          my((e.clientY - (r.top + r.height / 2)) * .4);
        });
        btn.addEventListener('pointerleave', () => gsap.to(btn, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1, .4)' }));
      });
    }

    // 7. Process line draws across the four steps as you scroll; each dot lights up when reached.
    const fill = document.querySelector('.process__fill');
    const dots = document.querySelectorAll('.process__line i');
    const steps = document.querySelectorAll('.process__steps > li');
    gsap.to(fill, {
      scaleX: 1, ease: 'none',
      scrollTrigger: {
        trigger: '.process__steps', start: 'top 80%', end: 'bottom 55%', scrub: .5,
        onUpdate: self => dots.forEach((d, i) => {
          const on = self.progress >= i / 4 + .02;
          d.classList.toggle('is-on', on);
          steps[i].classList.toggle('is-on', on);
        }),
      },
    });

    ScrollTrigger.refresh();
  }

  const realTitle = document.title;
  document.addEventListener('visibilitychange', () => {
    document.title = document.hidden ? 'Psst. Your next designer is in the other tab.' : realTitle;
  });
})();
