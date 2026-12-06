const practices = [
  ['banking', 'Banking, Finance & Recovery', ['Recovery and execution', 'Security documents', 'Title search reports', 'Legal advisory']],
  ['property', 'Property & Land', ['Title verification', 'Land search reports', 'Encumbrance checks', 'Conveyancing']],
  ['litigation', 'Litigation', ['Civil matters', 'Commercial matters', 'Criminal matters', 'Writ petitions']],
  ['government', 'Government & PSU', ['Land acquisition advisory', 'Panel litigation', 'Tender and contract vetting', 'Service and labour matters']],
  ['corporate', 'Corporate & MSME', ['Commercial contracts', 'Employment advisory', 'Legal risk assessment', 'Ongoing legal advisory']],
  ['real-estate', 'Real Estate & RERA', ['Title due diligence', 'Development agreements', 'Project documentation', 'RERA representation']],
  ['family', 'Family Law', ['Divorce matters', 'Maintenance and alimony', 'Child custody', 'Guardianship']],
  ['arbitration', 'Arbitration & ADR', ['Arbitration and mediation', 'Arbitration clauses', 'Proceedings and hearings', 'Settlement and enforcement']],
];

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const rail = $('#practice-rail');
const cards = practices.map(([slug, name, services]) => {
  const card = document.createElement('article');
  card.className = 'practice-card';
  card.innerHTML = `<img src="media/practice-${slug}.jpg" loading="lazy" alt=""><ul class="services" id="services-${slug}" aria-hidden="true">${services.map(item => `<li>${item}</li>`).join('')}</ul><button type="button" aria-expanded="false" aria-controls="services-${slug}"><span>${name}</span><span aria-hidden="true">↗</span></button>`;
  const button = card.querySelector('button');
  const toggle = open => {
    card.toggleAttribute('open', open);
    button.setAttribute('aria-expanded', open);
    card.querySelector('ul').setAttribute('aria-hidden', !open);
    button.lastElementChild.textContent = open ? '×' : '↗';
  };
  button.addEventListener('click', () => toggle(!card.hasAttribute('open')));
  rail.append(card);
  return { card, button, toggle };
});

const notice = $('#notice');
const menu = $('#menu');
const html = document.documentElement;
let scroller;
let initialized = false;

function lock(on) {
  html.classList.toggle('locked', on);
  if (on) scroller?.stop();
  else scroller?.start();
}

function playHero() {
  const hero = $('#home');
  if (reduced.matches) return;
  hero.classList.add('has-entrance');
}

function createLandingDust(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return { setActive() {} };

  const width = canvas.width;
  const height = canvas.height;
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 96;
  const brush = sprite.getContext('2d');
  const haze = brush.createRadialGradient(48, 48, 2, 48, 48, 48);
  haze.addColorStop(0, 'rgba(190, 193, 191, .85)');
  haze.addColorStop(.45, 'rgba(183, 188, 186, .4)');
  haze.addColorStop(1, 'rgba(183, 188, 186, 0)');
  brush.fillStyle = haze;
  brush.fillRect(0, 0, 96, 96);

  const clouds = Array.from({ length: 16 }, (_, i) => ({ side: i % 2 ? -1 : 1, phase: ((i * 7) % 17) / 17, radius: 27 + (i * 11) % 26, speed: 5.4 + i % 4 }));
  const motes = Array.from({ length: 22 }, (_, i) => ({ side: i % 2 ? -1 : 1, phase: ((i * 11) % 23) / 23, radius: .45 + (i % 4) * .24, speed: 3.4 + i % 5 }));
  let active = false;
  let frame = 0;
  let first = 0;
  let lastPaint = 0;

  function draw(now) {
    if (!active) return;
    frame = requestAnimationFrame(draw);
    if (now - lastPaint < 31) return;
    lastPaint = now;
    if (!first) first = now;
    const time = (now - first) / 1000;
    const fadeIn = Math.min(1, time / .9);
    context.clearRect(0, 0, width, height);
    for (const [i, cloud] of clouds.entries()) {
      const life = (cloud.phase + time / cloud.speed) % 1;
      const radius = cloud.radius * (.68 + life * .9);
      const x = width * .53 + cloud.side * (28 + i * 6 + life * 91);
      const y = height * .89 - life * (14 + i % 5 * 8);
      context.globalAlpha = Math.sin(Math.PI * life) * .16 * fadeIn;
      context.drawImage(sprite, x - radius, y - radius * .48, radius * 2, radius * .96);
    }
    context.fillStyle = '#d6d9d7';
    for (const [i, mote] of motes.entries()) {
      const life = (mote.phase + time / mote.speed) % 1;
      context.globalAlpha = Math.sin(Math.PI * life) * .28 * fadeIn;
      context.beginPath();
      context.arc(width * .53 + mote.side * (38 + i * 4 + life * 102), height * .90 - life * (16 + i % 6 * 10), mote.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  return { setActive(next) {
    if (active === next) return;
    active = next;
    canvas.classList.toggle('active', active);
    if (active) { first = lastPaint = 0; frame = requestAnimationFrame(draw); }
    else { cancelAnimationFrame(frame); context.clearRect(0, 0, width, height); }
  } };
}

function setupFilmPlayback() {
  const hero = $('#home');
  const video = $('#justice-video');
  const control = $('.film-control');
  const dust = createLandingDust($('.hero-dust'));
  let visible = false;
  let manuallyStarted = false;
  const syncDust = () => {
    const landed = video.ended || control.dataset.completed === 'true' || (video.currentTime >= 1.85 && !video.paused);
    dust.setActive(visible && !document.hidden && !video.error && control.dataset.paused !== 'true' && landed);
  };
  const updateControl = () => { control.textContent = control.dataset.completed === 'true' ? 'Replay film' : video.paused ? 'Play film' : 'Pause film'; syncDust(); };
  const revealFrame = () => { video.classList.add('playing'); updateControl(); };
  const complete = () => { control.dataset.completed = 'true'; updateControl(); };
  const onError = () => { video.classList.remove('playing'); control.hidden = true; syncDust(); };
  function sync() {
    syncDust();
    if (!visible || document.hidden || control.dataset.completed === 'true' || control.dataset.paused === 'true' || video.error || (navigator.connection?.saveData && !manuallyStarted)) { video.pause(); return; }
    if (!video.src) {
      video.preload = 'auto';
      video.src = '/media/justice-hero.mp4';
    }
    video.play().catch(updateControl);
  }
  const click = () => {
    manuallyStarted = true;
    if (control.dataset.completed === 'true') {
      delete control.dataset.completed;
      control.dataset.paused = 'false';
      if (video.readyState >= 1) video.currentTime = 0;
    } else control.dataset.paused = String(!video.paused);
    sync();
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .12;
    if (visible && !video.error) control.hidden = false;
    sync();
  }, { threshold: .12 });
  observer.observe(hero);
  control.addEventListener('click', click);
  video.addEventListener('playing', revealFrame);
  video.addEventListener('pause', updateControl);
  video.addEventListener('ended', complete);
  video.addEventListener('timeupdate', syncDust);
  video.addEventListener('error', onError);
  document.addEventListener('visibilitychange', sync);
  return () => {
    observer.disconnect();
    control.hidden = true;
    control.removeEventListener('click', click);
    video.removeEventListener('playing', revealFrame);
    video.removeEventListener('pause', updateControl);
    video.removeEventListener('ended', complete);
    video.removeEventListener('timeupdate', syncDust);
    video.removeEventListener('error', onError);
    document.removeEventListener('visibilitychange', sync);
    video.pause();
    video.classList.remove('playing');
    if (video.getAttribute('src')) { video.removeAttribute('src'); video.load(); }
    visible = false;
    updateControl();
  };
}

function setupHeroScroll(conditions, pinStart) {
  const hero = $('#home');
  const phone = conditions.phone;
  const camera = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
    id: 'hero-camera', trigger: hero, start: pinStart,
    end: () => `+=${phone ? 570 : 820}`,
    pin: conditions.roomy, scrub: .3,
  } });
  camera
    .to(hero, {
      '--frame-top': '0%', '--frame-left': '0%', '--frame-right': '0%', '--frame-bottom': '0%',
      '--camera-scale': .96, duration: .56, ease: 'power1.inOut',
    }, 0)
    .to('.hero-copy', { y: phone ? -42 : -66, autoAlpha: 0, duration: .31, ease: 'power1.in' }, .15)
    .to(hero, {
      '--frame-bottom': phone ? '12%' : '16%', '--camera-scale': 1,
      duration: .43, ease: 'power2.inOut',
    }, .57)
    .to('.hero-scroll-track > span', { scaleX: 1, duration: 1 }, 0);
}

function setupExhibits(conditions, pinStart) {
  if (!conditions.roomy) return () => {};

  const section = $('#partners');
  const exhibits = $$('.exhibit');
  const buttons = $$('.exhibit-controls button');
  const progressLine = $('.exhibit-track span');
  const entrances = [
    { mask: 'polygon(0 58%,100% 58%,100% 77%,0 77%)', x: 0, y: 46, turn: -9 },
    { mask: 'polygon(46% 0,56% 0,56% 100%,46% 100%)', x: -38, y: 8, turn: 12 },
    { mask: 'polygon(0 65%,100% 12%,100% 40%,0 92%)', x: 33, y: 27, turn: -13 },
  ];
  const openFrame = 'polygon(0 0,100% 0,100% 100%,0 100%)';
  section.classList.add('cinema');

  const sequence = gsap.timeline({ defaults: { ease: 'none' } });
  exhibits.forEach((exhibit, index) => {
    const portrait = exhibit.querySelector('.exhibit-portrait');
    const visual = exhibit.querySelector('.exhibit-visual');
    const sheet = exhibit.querySelector('.exhibit-sheet');
    const name = sheet.querySelectorAll('h3 span');
    const quote = sheet.querySelector('blockquote');
    const caption = [sheet.querySelector('.exhibit-id'), sheet.querySelector('p')];
    const { mask, x, y, turn } = entrances[index];
    sequence.set(exhibit, { autoAlpha: 1, zIndex: index + 1 }, index)
      .set(visual, { clipPath: mask }, index)
      .set(portrait, { x, y, rotationY: turn, scale: 1.13, opacity: .35 }, index)
      .set(sheet, { clipPath: conditions.phone ? 'inset(0% 0% 100% 0%)' : 'inset(0% 100% 0% 0%)' }, index)
      .set(name, { yPercent: 45, opacity: 0 }, index)
      .set(caption, { y: 8, opacity: 0 }, index)
      .set(quote, { clipPath: 'inset(0% 100% 0% 0%)', y: 6 }, index)
      .to(visual, { clipPath: openFrame, duration: .44, ease: 'power3.out' }, index)
      .to(portrait, { x: 0, y: 0, rotationY: 0, scale: 1, opacity: 1, ease: 'power3.out', duration: .55 }, index + .035)
      .to(sheet, { clipPath: 'inset(0% 0% 0% 0%)', duration: .43, ease: 'power2.inOut' }, index + .10)
      .to(name, { yPercent: 0, opacity: 1, duration: .27, stagger: .045, ease: 'power2.out' }, index + .27)
      .to(caption, { y: 0, opacity: 1, duration: .20 }, index + .36)
      .to(quote, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: .20, ease: 'power2.out' }, index + .47);
    if (index < exhibits.length - 1) {
      sequence.to(sheet, { clipPath: 'inset(100% 0% 0% 0%)', duration: .19, ease: 'power2.in' }, index + .81)
        .to(portrait, { scale: 1.08, y: -12, duration: .23 }, index + .79)
        .to(visual, { clipPath: 'polygon(0 0,100% 0,100% 0,0 0)', duration: .22, ease: 'power2.inOut' }, index + .80)
        .set(exhibit, { autoAlpha: 0 }, index + 1.02);
    }
  });
  sequence.to(progressLine, { scaleX: 1, duration: 2.96 }, 0);

  let selected = -1;
  const markActive = index => {
    if (index === selected) return;
    selected = index;
    exhibits.forEach((exhibit, i) => {
      exhibit.classList.toggle('active', i === index);
      exhibit.setAttribute('aria-hidden', i !== index);
      buttons[i].setAttribute('aria-pressed', i === index);
    });
  };
  markActive(0);
  const trigger = ScrollTrigger.create({
    id: 'partner-exhibits', trigger: section, start: pinStart,
    end: () => `+=${conditions.phone ? 1230 : 1560}`,
    pin: true, scrub: .22, animation: sequence,
    onUpdate: ({ progress }) => markActive(Math.min(2, Math.floor(progress * sequence.duration()))),
    onRefresh: ({ progress }) => markActive(Math.min(2, Math.floor(progress * sequence.duration()))),
  });
  const select = buttons.map((button, i) => {
    const click = () => visitPin(trigger, (i + .70) / sequence.duration(), .02);
    button.addEventListener('click', click);
    return () => button.removeEventListener('click', click);
  });
  return () => {
    select.forEach(clean => clean());
    section.classList.remove('cinema');
    exhibits.forEach(exhibit => exhibit.removeAttribute('aria-hidden'));
    buttons.forEach(button => button.removeAttribute('aria-pressed'));
  };
}

function initMotion() {
  if (initialized || !window.gsap || !window.ScrollTrigger) return;
  initialized = true;
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add({ animated: '(prefers-reduced-motion: no-preference)', phone: '(max-width: 760px)', roomy: '(min-height: 650px)', pointer: '(hover: hover) and (pointer: fine)' }, ({ conditions }) => {
    if (!conditions.animated) return;
    if (window.Lenis && conditions.pointer) {
      scroller = new Lenis({ duration: 1.08 });
      scroller.on('scroll', ScrollTrigger.update);
    }
    const tick = time => scroller?.raf(time * 1000);
    gsap.ticker.add(tick);
    const head = () => $('#site-head').offsetHeight;
    const pinStart = () => `top ${head()}px`;
    setupHeroScroll(conditions, pinStart);
    const controls = [setupFilmPlayback()];
    const practice = $('.practice');

    let selected = -1;
    if (conditions.roomy) {
      practice.classList.add('motion');
      const meter = $('.progress span');
      const setRail = gsap.quickSetter(rail, 'x', 'px');
      const paint = cards.map(({ card }) => Object.fromEntries(['y', 'rotation', 'scale', 'opacity', 'zIndex'].map(key => [key, gsap.quickSetter(card, key, ['y'].includes(key) ? 'px' : '')])));
      const mobile = conditions.phone;
      const last = cards.length - 1;
      const windowWidth = () => $('.practice-window').clientWidth;
      let railDistance = 0;
      function measureRail() {
        const firstCard = cards[0].card;
        const lastCard = cards[last].card;
        railDistance = Math.max(0, lastCard.offsetLeft - firstCard.offsetLeft + lastCard.offsetWidth - windowWidth());
      }
      function draw(progress) {
        const at = progress * last;
        const current = Math.round(at);
        if (current !== selected) {
          cards.forEach(({ card, button, toggle }, i) => {
            card.classList.toggle('active', i === current);
            button.tabIndex = i === current ? 0 : -1;
            if (i !== current) toggle(false);
          });
          selected = current;
        }
        if (!mobile) setRail(-progress * railDistance);
        cards.forEach(({ card }, i) => {
          const distance = i - at;
          const depth = Math.abs(distance);
          const motion = paint[i];
          motion.scale(Math.max(.76, 1 - depth * .11));
          motion.rotation(mobile ? Math.max(-8, Math.min(8, distance * 8)) : Math.max(-10, Math.min(10, distance * 8)));
          motion.y(mobile ? (distance < 0 ? Math.max(-card.offsetHeight, distance * card.offsetHeight) : Math.min(32, distance * 23)) : depth * 12);
          motion.opacity(mobile ? (distance >= 0 || i === current ? 1 : 0) : Math.max(.54, 1 - depth * .19));
          motion.zIndex(mobile ? (i === current ? 20 : 10 - Math.round(depth * 2)) : cards.length - Math.round(depth * 2));
        });
        meter.style.transform = `scaleX(${(at + 1) / cards.length})`;
      }
      if (!mobile) measureRail();
      draw(0);
      const practicePin = ScrollTrigger.create({ id: 'practice-cards', trigger: practice, start: pinStart, end: () => `+=${last * (mobile ? 280 : 355)}`, pin: true, onUpdate: ({ progress }) => draw(progress), onRefresh: ({ progress }) => { if (!mobile) measureRail(); draw(progress); } });
      for (const [button, delta] of [[$('#card-prev'), -1], [$('#card-next'), 1]]) {
        const move = () => visitPin(practicePin, Math.max(0, Math.min(last, selected + delta)) / last, .002);
        button.addEventListener('click', move);
        controls.push(() => button.removeEventListener('click', move));
      }
    }

    if (conditions.roomy) controls.push(setupFirm(conditions.phone, pinStart));
    controls.push(setupMission(conditions));
    controls.push(setupExhibits(conditions, pinStart));
    setupBlogMotion();
    for (const target of $$('.footer-lead, .footer-directory, .footer-base')) {
      gsap.from(target, { y: 22, clipPath: 'inset(0 0 18%)', opacity: .4, duration: .62, scrollTrigger: { trigger: target, start: 'top 94%' } });
    }
    if (conditions.pointer) setupPointer(controls);
    return () => {
      controls.forEach(clean => clean());
      gsap.ticker.remove(tick);
      scroller?.destroy();
      scroller = undefined;
      practice.classList.remove('motion');
      rail.style.removeProperty('transform');
      cards.forEach(({ card, button }) => {
        ['opacity', 'transform', 'z-index'].forEach(prop => card.style.removeProperty(prop));
        button.removeAttribute('tabindex');
      });
    };
  });
}

function setupBlogMotion() {
  const feature = $('.blog-feature');
  gsap.timeline({ scrollTrigger: { trigger: feature, start: 'top 93%', end: 'top 36%', scrub: .28 } })
    .fromTo('.blog-feature-media', { clipPath: 'inset(39% 0% 41% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .75, ease: 'power2.out' }, 0)
    .fromTo('.blog-feature-media img', { scale: 1.25, yPercent: 8 }, { scale: 1.07, yPercent: -2, duration: 1, ease: 'none' }, 0)
    .from('.blog-feature-copy > *', { y: 21, opacity: .35, stagger: .065, duration: .36, ease: 'power2.out' }, .23);

  $$('.blog-grid article').forEach((article, index) => {
    const timeline = gsap.timeline({ scrollTrigger: { trigger: article, start: 'top 94%' } });
    const shutter = index % 2 === 0 ? 'inset(0% 42% 0% 0%)' : 'inset(0% 0% 0% 42%)';
    timeline.fromTo(article.querySelector('.blog-thumb'), { clipPath: shutter }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .7, ease: 'power3.out' })
      .from(article.querySelector('img'), { scale: 1.17, xPercent: index % 2 ? 6 : -6, duration: .82, ease: 'power2.out' }, 0)
      .from(article.querySelector('details'), { y: 12, opacity: .45, duration: .4 }, .16);
  });
}

function setupMission(conditions) {
  const mission = $('#mission');
  if (conditions.roomy) mission.classList.add('mission-cinema');
  gsap.timeline({ scrollTrigger: { trigger: mission, start: 'top 91%', end: 'top 23%', scrub: .28 } })
    .from('.mission-aperture', { clipPath: 'inset(13% 0% 55% 0%)', ease: 'power2.out' }, 0)
    .from('.mission-image', { scale: 1.20, yPercent: 8, ease: 'power2.out' }, 0)
    .from('.mission .section-head', { y: 22, opacity: .4, duration: .35 }, .1);

  for (const panel of $$('.mission-panel, .mission-coda')) {
    const timeline = gsap.timeline({ scrollTrigger: { trigger: panel, start: 'top 89%', toggleActions: 'play none none reverse' } });
    timeline.from(panel, { y: 32, opacity: .32, clipPath: 'inset(0 0 16%)', duration: .6, ease: 'power3.out' });
    const rows = panel.querySelectorAll('li');
    if (rows.length) timeline.from(rows, { y: 11, opacity: .55, stagger: .07, duration: .32, ease: 'power2.out' }, .15);
  }
  return () => mission.classList.remove('mission-cinema');
}

function setupFirm(phone, pinStart) {
  const firm = $('#about');
  firm.classList.add('firm-cinema');

  const sequence = gsap.timeline({ scrollTrigger: {
    id: 'firm-cinema', trigger: firm, start: pinStart,
    end: () => `+=${phone ? 520 : 740}`,
    pin: true, scrub: .3,
  } });
  sequence
    .fromTo('.firm-scene', { autoAlpha: .55 }, { autoAlpha: 1, duration: .28 }, 0)
    .to(firm, {
      '--firm-top': '0%', '--firm-right': '0%', '--firm-bottom': '0%', '--firm-left': '0%',
      '--firm-zoom': 1.14, '--firm-shade': .69, '--firm-camera-y': '-4%',
      duration: .65, ease: 'power2.inOut',
    }, 0)
    .from('.about-lead .label', { y: 9, autoAlpha: 0, duration: .21 }, .08)
    .from('.about-lead h2 > span > span', { yPercent: 110, duration: .33, stagger: .065, ease: 'power3.out' }, .12)
    .from('.about-lead p', { y: 12, autoAlpha: 0, duration: .28 }, .27)
    .from('.firm-dossier', { y: phone ? 38 : 55, clipPath: 'inset(0% 0% 100% 0%)', duration: .47, ease: 'power2.out' }, .29)
    .from('.firm-dossier .principles span', {
      y: 8, autoAlpha: 0, duration: .22, stagger: .065, ease: 'power2.out',
    }, .44)
    .to(firm, { '--firm-zoom': 1.18, '--firm-camera-y': '-5.5%', duration: .35, ease: 'none' }, .65);

  return () => firm.classList.remove('firm-cinema');
}

function visitPin(trigger, fraction, edge) {
  const y = trigger.start + (trigger.end - trigger.start) * gsap.utils.clamp(edge, 1 - edge, fraction);
  if (scroller) scroller.scrollTo(y, { duration: .65 });
  else window.scrollTo({ top: y, behavior: 'smooth' });
}

function setupPointer(cleanups) {
  const cursor = $('.view-cursor');
  cards.forEach(({ card, toggle }) => {
    let timer;
    const move = event => {
      if (event.target.closest('button') || card.hasAttribute('open')) { cursor.style.display = ''; return; }
      cursor.style.display = 'grid';
      cursor.style.transform = `translate(${event.clientX + 12}px,${event.clientY + 12}px)`;
    };
    const enter = () => { timer = setTimeout(() => { toggle(true); cursor.style.display = ''; }, 390); };
    const leave = () => { clearTimeout(timer); cursor.style.display = ''; if (!card.contains(document.activeElement)) toggle(false); };
    card.addEventListener('pointerenter', enter);
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerleave', leave);
    cleanups.push(() => { leave(); card.removeEventListener('pointerenter', enter); card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', leave); });
  });
  $$('.magnetic').forEach(button => {
    const x = gsap.quickTo(button, 'x', { duration: .34 });
    const y = gsap.quickTo(button, 'y', { duration: .34 });
    const move = ({ clientX, clientY }) => { const r = button.getBoundingClientRect(); x((clientX - r.left - r.width / 2) * .13); y((clientY - r.top - r.height / 2) * .22); };
    const leave = () => { x(0); y(0); };
    button.addEventListener('pointermove', move);
    button.addEventListener('pointerleave', leave);
    cleanups.push(() => { button.removeEventListener('pointermove', move); button.removeEventListener('pointerleave', leave); button.style.removeProperty('transform'); });
  });
}

function begin() {
  if (notice.open) notice.close();
  function ready() { lock(false); initMotion(); if (!location.hash || location.hash === '#home') playHero(); }
  if (reduced.matches || (location.hash && location.hash !== '#home') || scrollY > 2) { ready(); return; }
  const opening = $('#opening');
  const logo = $('.opening-logo');
  const brand = $('.brand');
  const target = brand.getBoundingClientRect();
  const width = Math.min(innerWidth * .7, 540);
  opening.style.setProperty('--logo-x', `${target.x + target.width / 2 - innerWidth / 2}px`);
  opening.style.setProperty('--logo-y', `${target.y + target.height / 2 - innerHeight / 2}px`);
  opening.style.setProperty('--logo-s', target.width / width);
  lock(true);
  brand.style.visibility = 'hidden';
  opening.classList.add('play');
  function showBrand() { brand.style.visibility = ''; }
  logo.addEventListener('animationend', showBrand, { once: true });
  let finished = false;
  function end(event) {
    if (finished || (event && event.target !== opening)) return;
    finished = true;
    opening.classList.remove('play');
    opening.removeEventListener('animationend', end);
    showBrand();
    ready();
  }
  opening.addEventListener('animationend', end);
  setTimeout(end, 1850);
}

$('#menu-open').addEventListener('click', () => { lock(true); menu.showModal(); });
function closeMenu(destination) {
  if (menu.classList.contains('closing')) return;
  let finished = false;
  const done = event => {
    if (finished || (event && event.target !== menu)) return;
    finished = true;
    menu.removeEventListener('animationend', done);
    menu.classList.remove('closing');
    menu.close();
    lock(false);
    if (destination) location.hash = destination;
  };
  menu.classList.add('closing');
  menu.addEventListener('animationend', done);
  setTimeout(done, 340);
}
$('#menu-close').addEventListener('click', () => closeMenu());
menu.addEventListener('cancel', event => { event.preventDefault(); closeMenu(); });
$$('.menu nav a').forEach(link => link.addEventListener('click', event => { event.preventDefault(); closeMenu(link.hash); }));
notice.addEventListener('cancel', event => event.preventDefault());
$('#decline').addEventListener('click', () => { $('#declined').hidden = false; });
$('#accept').addEventListener('click', () => {
  try { localStorage.setItem('lexora-brief-consent', 'accepted'); } catch { /* Consent remains valid for this page. */ }
  begin();
});

let accepted = false;
try { accepted = localStorage.getItem('lexora-brief-consent') === 'accepted'; } catch { /* Storage is optional. */ }
if (accepted) begin();
else { lock(true); notice.showModal(); }
