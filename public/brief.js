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

function primeHeroFilm() {
  const video = $('#justice-video');
  if (reduced.matches || navigator.connection?.saveData || video.getAttribute('src')) return;
  video.preload = 'auto';
  video.src = '/media/justice-hero-fast.mp4';
}

function setupJusticeTravel(phone, setActive) {
  const figure = $('.justice-figure');
  const moveX = gsap.quickTo(figure, 'x', { duration: .3, ease: 'power2.out' });
  const moveY = gsap.quickTo(figure, 'y', { duration: .3, ease: 'power2.out' });
  const practicePin = ScrollTrigger.getById('practice-cards');
  const setTilt = gsap.quickSetter(figure, 'rotation', 'deg');
  const setOpacity = gsap.quickSetter(figure, 'opacity');
  const waypoints = [
    ['#practice', .48], ['#about', .24], ['#mission', .43],
    ['#partners', .54], ['#partner-shreyash', .38], ['#partner-adesh', .64],
    ['#blogs', .31], ['#contact', .71],
  ].map(([selector, height]) => ({ height, marker: ScrollTrigger.create({
    trigger: selector, start: 'clamp(top 55%)', refreshPriority: -1,
  }) }));
  const sections = $$('#main > section, #main > .pin-spacer > section, #contact').filter(section => section.id !== 'home');
  const copy = sections.map(section => ({ section, elements: [...section.querySelectorAll('h2,h3,p,li,blockquote,a,button,summary')] }));
  const textRange = document.createRange();
  let path = [];
  let bounds;
  let wasActive = false;
  let heldInPractice = false;

  function placeFigure(y, drift) {
    const { width, height, right, top, bottom } = bounds;
    const preferredX = right - width - (phone ? 5 : 13) + (phone ? 3 : 7) * drift;
    const desiredY = gsap.utils.clamp(top, bottom, y);
    const nearby = [];
    for (const { section, elements } of copy) {
      const sectionRect = section.getBoundingClientRect();
      if (sectionRect.bottom < top || sectionRect.top > innerHeight) continue;
      for (const element of elements) {
        const rect = element.getBoundingClientRect();
        if (rect.right < preferredX - width * .5 || rect.bottom < top || rect.top > innerHeight) continue;
        if (element.matches('a,button,summary')) nearby.push(rect);
        else {
          textRange.selectNodeContents(element);
          nearby.push(...textRange.getClientRects());
        }
      }
    }

    let placement = { x: preferredX, y: desiredY, score: Infinity, crowded: false };
    for (const xShift of [0, -.46]) {
      const x = preferredX + width * xShift;
      for (const yShift of [0, -.55, .55, -1.1, 1.1, -1.65, 1.65]) {
        const choice = gsap.utils.clamp(top, bottom, desiredY + height * yShift);
        const overlap = nearby.reduce((total, rect) => total +
          Math.max(0, Math.min(rect.right, x + width * .82) - Math.max(rect.left, x + width * .18)) *
          Math.max(0, Math.min(rect.bottom, choice + height * .9) - Math.max(rect.top, choice + height * .13)), 0);
        const score = overlap + Math.abs(choice - desiredY) * .6 + Math.abs(xShift) * 28;
        if (score < placement.score) placement = { x, y: choice, score, crowded: overlap > 0 };
      }
    }
    return placement;
  }

  const drawPath = ({ start, scroll }) => {
    if (!bounds || path.length < 2) return;
    const position = scroll();
    const active = position >= start;
    setActive(active);
    figure.style.visibility = active ? 'visible' : 'hidden';
    if (!active) {
      wasActive = false;
      heldInPractice = false;
      setOpacity(0);
      return;
    }
    if (practicePin && position >= practicePin.start && position <= practicePin.end) {
      if (!heldInPractice) {
        moveX(bounds.right - bounds.width - (phone ? 12 : 32));
        moveY(bounds.top);
        setTilt(0);
        heldInPractice = true;
        wasActive = true;
      }
      setOpacity(.98);
      return;
    }
    heldInPractice = false;
    let index = path.findIndex(({ at }) => at > position) - 1;
    if (index < 0) index = position < path[0].at ? 0 : path.length - 2;
    const from = path[index];
    const to = path[index + 1];
    const progress = gsap.utils.clamp(0, 1, (position - from.at) / Math.max(1, to.at - from.at));
    const grace = Math.sin(progress * Math.PI);
    const drift = Math.sin((position - start) / 160) * grace;
    const y = gsap.utils.interpolate(bounds.top, bounds.bottom, gsap.utils.interpolate(from.height, to.height, progress));
    const placement = placeFigure(y + (phone ? 13 : 23) * drift, drift);
    if (wasActive) {
      moveX(placement.x);
      moveY(placement.y);
    } else {
      gsap.set(figure, { x: placement.x, y: placement.y });
      wasActive = true;
    }
    setTilt(2.4 * drift);
    setOpacity(gsap.utils.clamp(0, 1, (position - start) / 135) * (placement.crowded ? .78 : .98));
  };
  const tracker = ScrollTrigger.create({
    id: 'justice-travel', trigger: '#practice', refreshPriority: -2,
    start: () => {
      const carry = ScrollTrigger.getById('hero-carry');
      return gsap.utils.interpolate(carry.start, carry.end, .43);
    },
    end: 'max',
    onUpdate: drawPath,
  });
  function measurePath() {
    const top = $('#site-head').offsetHeight + 10;
    const height = figure.offsetHeight;
    bounds = { top, height, width: figure.offsetWidth, right: document.documentElement.clientWidth, bottom: Math.max(top, innerHeight - height - 10) };
    heldInPractice = false;
    path = [{ at: tracker.start, height: .72 }, ...waypoints.map(({ height, marker }) => ({ at: marker.start, height })), { at: tracker.end, height: .84 }]
      .filter(({ at }, index, points) => index === points.length - 1 || at < points[index + 1].at);
    drawPath(tracker);
  }
  measurePath();
  ScrollTrigger.addEventListener('refresh', measurePath);
  return () => ScrollTrigger.removeEventListener('refresh', measurePath);
}

function setupFigureContrast() {
  const sample = document.createElement('canvas');
  sample.width = sample.height = 24;
  const context = sample.getContext('2d', { willReadFrequently: true });
  const cache = new WeakMap();
  const luminance = (red, green, blue) => red * .2126 + green * .7152 + blue * .0722;

  function sampleImage(image, x, y) {
    if (!context || !image?.complete || !image.naturalWidth || image.naturalWidth < 100) return;
    if (new URL(image.currentSrc, location.href).origin !== location.origin) return;
    let pixels = cache.get(image);
    if (!pixels) {
      context.clearRect(0, 0, 24, 24);
      context.drawImage(image, 0, 0, 24, 24);
      pixels = context.getImageData(0, 0, 24, 24).data;
      cache.set(image, pixels);
    }
    const rect = image.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const style = getComputedStyle(image);
    const scale = Math.max(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    const [horizontal = .5, vertical = .5] = style.objectPosition.split(' ').map(value => value.endsWith('%') ? parseFloat(value) / 100 : .5);
    const pixelX = Math.floor(gsap.utils.clamp(0, 23, (x - rect.left + (width - rect.width) * horizontal) / width * 24));
    const pixelY = Math.floor(gsap.utils.clamp(0, 23, (y - rect.top + (height - rect.height) * vertical) / height * 24));
    const index = (pixelY * 24 + pixelX) * 4;
    if (pixels[index + 3] < 200) return;
    const brightness = Number(style.filter.match(/brightness\(([\d.]+)\)/)?.[1] ?? 1);
    return luminance(pixels[index], pixels[index + 1], pixels[index + 2]) * brightness;
  }

  return (x, y) => {
    const under = document.elementFromPoint(x, y);
    const image = under?.closest('.partner-image')?.querySelector('.partner-backdrop img')
      ?? (under instanceof HTMLImageElement ? under : null);
    const value = sampleImage(image, x, y);
    if (value !== undefined) return value;
    for (let element = under; element; element = element.parentElement) {
      const channels = getComputedStyle(element).backgroundColor.match(/[\d.]+/g)?.map(Number);
      if (channels?.length >= 3 && (channels[3] ?? 1) > .6) return luminance(...channels);
    }
    return 16;
  };
}

function setupFilmPlayback(phone) {
  const landing = $('#justice-video');
  const settling = $('#justice-settling');
  const canvas = $('.justice-figure');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const backdropLuminance = setupFigureContrast();
  const bronzePalette = Array.from({ length: 256 }, (_, luminance) => {
    const shadow = [60, 30, 13];
    const middle = [153, 92, 36];
    const highlight = [238, 183, 98];
    const shade = gsap.utils.clamp(0, 2, (luminance - 13) / 81);
    const from = shade < 1 ? shadow : middle;
    const to = shade < 1 ? middle : highlight;
    return from.map((channel, index) => gsap.utils.interpolate(channel, to[index], shade < 1 ? shade : shade - 1));
  });
  let visible = false;
  let landed = false;
  let traveling = false;
  let frameTime = -1;
  let drawing = false;
  let bronzeFigure = false;
  let nextToneCheck = 0;

  function draw() {
    if (!context || settling.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || frameTime === settling.currentTime) return;
    frameTime = settling.currentTime;
    const now = performance.now();
    if (now >= nextToneCheck) {
      const rect = canvas.getBoundingClientRect();
      const x = rect.left + rect.width * .54;
      const background = [.34, .54, .76].map(part => backdropLuminance(x, rect.top + rect.height * part)).sort((a, b) => a - b)[1];
      const overPartners = document.elementFromPoint(x, rect.top + rect.height * .54)?.closest('#partners');
      bronzeFigure = Boolean(overPartners) || background > (bronzeFigure ? 114 : 136);
      canvas.dataset.tone = bronzeFigure ? 'bronze' : 'stone';
      nextToneCheck = now + 105;
    }
    const height = settling.videoHeight;
    const width = height * canvas.width / canvas.height;
    context.drawImage(settling, (settling.videoWidth - width) / 2, 0, width, height, 0, 0, canvas.width, canvas.height);
    const frame = context.getImageData(0, 0, canvas.width, canvas.height);
    for (let pixel = 0; pixel < frame.data.length; pixel += 4) {
      const luminance = frame.data[pixel];
      frame.data[pixel + 3] = (luminance - 12) * 5.4;
      if (bronzeFigure) {
        const [red, green, blue] = bronzePalette[luminance];
        frame.data[pixel] = red;
        frame.data[pixel + 1] = green;
        frame.data[pixel + 2] = blue;
      } else {
        frame.data[pixel] = frame.data[pixel + 1] = frame.data[pixel + 2] = 171 + luminance * .42;
      }
    }
    context.putImageData(frame, 0, 0);
  }

  function sync() {
    const enabled = !document.hidden && !navigator.connection?.saveData;
    const inHero = enabled && visible && ScrollTrigger.getById('hero-carry')?.progress !== 1;
    const projecting = enabled && traveling;
    if (drawing !== projecting) {
      drawing = projecting;
      if (drawing) gsap.ticker.add(draw);
      else gsap.ticker.remove(draw);
    }
    if (inHero && !landed) {
      primeHeroFilm();
      if (landing.paused && landing.hasAttribute('src')) landing.play().catch(() => {});
    } else landing.pause();

    if (projecting || (inHero && landed)) {
      loadSettling();
      if (settling.paused) settling.play().catch(() => {});
    } else settling.pause();
  }

  function loadSettling() {
    if (settling.hasAttribute('src')) return;
    settling.preload = 'auto';
    settling.src = '/media/justice-settling.mp4';
  }

  function prepareSettling() {
    if (landing.currentTime >= .7) loadSettling();
  }

  function finishLanding() {
    landed = true;
    if (!settling.paused) showSettling();
    sync();
  }

  const showLanding = () => landing.classList.add('playing');
  const showSettling = () => { if (landed) settling.classList.add('playing'); };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe($('.hero-media'));
  landing.addEventListener('playing', showLanding);
  landing.addEventListener('timeupdate', prepareSettling);
  landing.addEventListener('ended', finishLanding);
  settling.addEventListener('playing', showSettling);
  document.addEventListener('visibilitychange', sync);
  $('.hero-media').addEventListener('carrychange', sync);
  const stopTravel = !navigator.connection?.saveData && setupJusticeTravel(phone, active => {
    if (traveling === active) return;
    traveling = active;
    frameTime = -1;
    sync();
  });
  return () => {
    if (stopTravel) stopTravel();
    gsap.ticker.remove(draw);
    observer.disconnect();
    landing.removeEventListener('playing', showLanding);
    landing.removeEventListener('timeupdate', prepareSettling);
    landing.removeEventListener('ended', finishLanding);
    settling.removeEventListener('playing', showSettling);
    document.removeEventListener('visibilitychange', sync);
    $('.hero-media').removeEventListener('carrychange', sync);
    for (const video of [landing, settling]) {
      video.pause();
      video.classList.remove('playing');
      if (video.hasAttribute('src')) {
        video.removeAttribute('src');
        video.load();
      }
    }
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
    .to('.hero-copy', { y: phone ? -18 : -26, autoAlpha: 0, duration: .39, ease: 'power1.inOut' }, .24)
    .to(hero, {
      '--frame-bottom': phone ? '12%' : '16%', '--camera-scale': 1,
      duration: .43, ease: 'power2.inOut',
    }, .57)
    .to('.hero-scroll', { opacity: 0, duration: .24 }, .68)
    .to('.hero-scroll-track > span', { scaleX: 1, duration: 1 }, 0);

  const carry = $('.hero-media');
  const syncCarry = () => carry.dispatchEvent(new Event('carrychange'));
  gsap.timeline({ scrollTrigger: {
    id: 'hero-carry', trigger: '#practice', start: 'top bottom', end: 'top 48%', scrub: .28,
    onLeave: syncCarry, onEnterBack: syncCarry,
  } })
    .to(carry, { xPercent: phone ? 23 : 32, scale: phone ? .62 : .58, ease: 'power1.inOut', duration: 1 }, 0)
    .to(carry, { yPercent: phone ? 44 : 42, ease: 'none', duration: .34 }, 0)
    .to(carry, { yPercent: phone ? 58 : 55, ease: 'power1.out', duration: .66 }, .34)
    .to('.hero-shot', { autoAlpha: 0, ease: 'power2.inOut', duration: .6 }, .4);
}

function setupPartnerSpreads(phone) {
  $$('.partner-spread').forEach((spread, index) => {
    const backdrop = spread.querySelector('.partner-backdrop');
    const portrait = spread.querySelector('.partner-portrait');
    const copy = spread.querySelectorAll('.partner-copy > *');
    const direction = index === 1 ? -1 : 1;
    gsap.timeline({
      scrollTrigger: { trigger: spread, start: 'top 91%', end: phone ? 'top 27%' : 'top 19%', scrub: .42 },
    })
      .from(backdrop, { xPercent: direction * 3, yPercent: -4, scale: 1.13, duration: 1, ease: 'power1.out' }, 0)
      .from(portrait, { xPercent: -direction * 3, y: phone ? 23 : 41, scale: 1.045, opacity: .65, duration: .8, ease: 'power2.out' }, .08)
      .from(copy, { y: 23, opacity: .35, stagger: .11, duration: .54, ease: 'power2.out' }, .22)
      .fromTo(copy[2], { '--rule-progress': 0 }, { '--rule-progress': 1, duration: .48, ease: 'power2.out' }, .45);
  });
}

function initMotion() {
  if (initialized || !window.gsap || !window.ScrollTrigger) return;
  initialized = true;
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add({ animated: '(prefers-reduced-motion: no-preference)', phone: '(max-width: 760px)', roomy: '(min-height: 650px)', pointer: '(hover: hover) and (pointer: fine)' }, ({ conditions }) => {
    if (!conditions.animated) {
      const video = $('#justice-video');
      if (video.getAttribute('src')) { video.removeAttribute('src'); video.load(); }
      return;
    }
    if (window.Lenis && conditions.pointer) {
      scroller = new Lenis({ duration: 1.08 });
      scroller.on('scroll', ScrollTrigger.update);
    }
    const tick = time => scroller?.raf(time * 1000);
    gsap.ticker.add(tick);
    const head = () => $('#site-head').offsetHeight;
    const pinStart = () => `top ${head()}px`;
    setupHeroScroll(conditions, pinStart);
    const controls = [];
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
    controls.push(setupFilmPlayback(conditions.phone));
    controls.push(setupMission(conditions));
    setupPartnerSpreads(conditions.phone);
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
  function ready() {
    lock(false);
    initMotion();
    if (!location.hash || location.hash === '#home') playHero();
  }
  if (reduced.matches || (location.hash && location.hash !== '#home') || scrollY > 2) {
    ready();
    return;
  }

  primeHeroFilm();
  const opening = $('#opening');
  const logo = $('.opening-logo');
  const brand = $('.brand img');
  lock(true);
  opening.classList.add('play');
  brand.style.opacity = '0';

  const from = logo.getBoundingClientRect();
  const to = brand.getBoundingClientRect();
  const x = to.left + to.width / 2 - from.left - from.width / 2;
  const y = to.top + to.height / 2 - from.top - from.height / 2;
  const travel = logo.animate([
    { opacity: 0, transform: 'none', offset: 0 },
    { opacity: 1, transform: 'none', offset: .19, easing: 'cubic-bezier(.69,.03,.2,1)' },
    { opacity: 1, transform: 'translate(' + x + 'px,' + y + 'px) scale(' + to.width / from.width + ')', offset: 1 },
  ], { delay: 630, duration: 830, fill: 'both' });

  travel.finished.then(() => {
    brand.style.opacity = '';
    opening.classList.remove('play');
    travel.cancel();
    ready();
  });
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
const disclaimerConsentKey = 'lexora-brief-consent-v2';
$('#accept').addEventListener('click', () => {
  try { localStorage.setItem(disclaimerConsentKey, 'accepted'); } catch { /* Consent remains valid for this page. */ }
  begin();
});

let accepted = false;
try { accepted = localStorage.getItem(disclaimerConsentKey) === 'accepted'; } catch { /* Storage is optional. */ }
if (accepted) begin();
else { lock(true); notice.showModal(); }
