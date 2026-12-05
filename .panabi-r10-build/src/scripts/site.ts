import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function init() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const motionAllowed = !reduced && !connection?.saveData && !['slow-2g', '2g', '3g'].includes(connection?.effectiveType || '');
  const ambientLoops = [...document.querySelectorAll<HTMLElement>('[data-ambient-loop]')];
  if (motionAllowed) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const frame = entry.target as HTMLElement;
        const video = frame.querySelector<HTMLVideoElement>('video');
        if (!video) continue;
        if (!entry.isIntersecting || document.hidden) { video.pause(); continue; }
        if (!video.firstElementChild) {
          const source = document.createElement('source');
          // Los recortes 960×420 perdían detalle al cubrir pantallas de alta densidad.
          // El archivo 1600×700 sigue bajo 4 MB por loop y evita ese reescalado.
          source.src = video.canPlayType('video/mp4') ? video.dataset.mp4 || '' : video.dataset.webm || '';
          source.type = source.src.endsWith('.webm') ? 'video/webm' : 'video/mp4';
          video.append(source);
          video.load();
        }
        video.play().then(() => frame.classList.add('is-playing')).catch(() => {});
      }
    }, { threshold: .15 });
    ambientLoops.forEach(frame => observer.observe(frame));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) ambientLoops.forEach(frame => frame.querySelector('video')?.pause());
      else ambientLoops.forEach(frame => {
        const video = frame.querySelector<HTMLVideoElement>('video');
        if (video?.firstElementChild && frame.getBoundingClientRect().bottom > 0 && frame.getBoundingClientRect().top < innerHeight) video.play().catch(() => {});
      });
    });
  }
  const experienceButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-experience]')];
  const plates = [...document.querySelectorAll<HTMLElement>('[data-plate]')];
  function selectExperience(index: number) {
    experienceButtons.forEach((button, i) => { button.classList.toggle('selected', i === index); button.setAttribute('aria-selected', String(i === index)); });
    plates.forEach((plate, i) => plate.classList.toggle('active', i === index));
    const el = document.querySelector<HTMLElement>('#experience-description');
    if (el) el.textContent = experienceButtons[index]?.dataset.text || el.textContent;
  }
  experienceButtons.forEach((button, index) => { button.addEventListener('mouseenter', () => selectExperience(index)); button.addEventListener('focus', () => selectExperience(index)); button.addEventListener('click', () => selectExperience(index)); });
  document.querySelectorAll<HTMLElement>('.compare-frame').forEach(compare => {
    const range = compare.querySelector<HTMLInputElement>('input');
    const update = () => {
      const value = Number(range?.value || 50);
      compare.style.setProperty('--split', `${value}%`);
      compare.style.setProperty('--disclaimer-opacity', String(Math.min(1, Math.max(0, (value - 50) / 20))));
    };
    range?.addEventListener('input', update);
    update();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-role]').forEach((button) => button.addEventListener('click', () => { document.querySelectorAll('[data-role]').forEach((el) => { el.classList.toggle('selected', el === button); el.setAttribute('aria-pressed', String(el === button)); }); }));
  document.querySelector<HTMLFormElement>('#dossier-form')?.addEventListener('submit', (event) => { event.preventDefault(); const result = document.querySelector<HTMLElement>('#form-result'); if (result) result.hidden = false; });
  const institutional = document.querySelector<HTMLVideoElement>('[data-institutional-video]');
  if (institutional) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && motionAllowed && !document.hidden) {
          if (institutional.preload !== 'auto') institutional.preload = 'auto';
          if (institutional.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) institutional.play().catch(() => {});
        } else institutional.pause();
      }
    }, { rootMargin: '360px 0px', threshold: 0 });
    institutional.addEventListener('canplay', () => {
      const box = institutional.getBoundingClientRect();
      if (motionAllowed && !document.hidden && box.bottom > 0 && box.top < innerHeight) institutional.play().catch(() => {});
    });
    institutional.addEventListener('playing', () => institutional.parentElement?.classList.add('is-playing'));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) institutional.pause();
      else if (institutional.getBoundingClientRect().bottom > 0 && institutional.getBoundingClientRect().top < innerHeight && motionAllowed) institutional.play().catch(() => {});
    });
    observer.observe(institutional);
  }

  const biolights = document.querySelector<HTMLElement>('.biolights');
  if (biolights) {
    // Distribución fija, sin aleatoriedad en cada visita ni trabajo continuo en JS.
    const compact = innerWidth < 700;
    const count = compact ? 24 : 38;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('i');
      const x = 3 + ((i * 73 + 17) % 94);
      const y = 4 + ((i * 41 + 9) % 90);
      dot.style.left = `${x}%`;
      dot.style.top = `${y}%`;
      dot.style.setProperty('--delay', `${(i * 0.43) % 5}s`);
      dot.style.setProperty('--size', `${1.5 + i % 3}px`);
      biolights.append(dot);
    }
    const lightObserver = new IntersectionObserver(entries => biolights.classList.toggle('is-visible', entries[0]?.isIntersecting && !document.hidden), { threshold: .05 });
    lightObserver.observe(biolights);
    document.addEventListener('visibilitychange', () => biolights.classList.toggle('is-visible', !document.hidden && biolights.getBoundingClientRect().bottom > 0 && biolights.getBoundingClientRect().top < innerHeight));
  }

  gsap.registerPlugin(ScrollTrigger);
  let lenis: Lenis | undefined;
  if (!reduced) {
    document.documentElement.classList.add('js');
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis?.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    const heroScroll = { trigger: '#opening', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.opening-mist--far', { xPercent: 12, yPercent: -8, ease: 'none', scrollTrigger: heroScroll });
    gsap.to('.opening-mist--near', { xPercent: -15, yPercent: 12, ease: 'none', scrollTrigger: heroScroll });
    gsap.to('.welcome-cloud--back', { xPercent: -23, yPercent: -8, opacity: .1, ease: 'none', scrollTrigger: { trigger: '#welcome', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to('.welcome-cloud--front', { xPercent: 26, yPercent: -15, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#welcome', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to('.chapter-gate .wave-field', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '.chapter-gate', start: 'top bottom', end: 'bottom top', scrub: true } });
    const phrases = [...document.querySelectorAll<HTMLElement>('[data-hero-phrase]')];
    const element = document.querySelector<HTMLElement>('.element-cycle');
    const elementLabel = element?.querySelector('span');
    const elementMark = element?.querySelector<SVGPathElement>('.element-mark');
    const morph = document.querySelector<SVGPathElement>('.hero-morph-path');
    const shapes = [
      'M10 166 C45 155 71 126 99 108 C123 81 144 58 161 83 C182 106 199 102 218 119 C240 139 265 145 292 157',
      'M10 150 C40 128 66 161 92 143 C120 119 145 157 174 140 C202 122 227 154 253 134 C268 122 281 130 292 128',
      'M10 151 C42 150 69 107 98 112 C129 121 150 89 176 89 C202 89 221 64 252 75 C270 81 281 70 292 65',
      'M10 162 C42 157 68 125 97 117 C124 107 145 118 175 99 C201 80 222 75 251 88 C270 93 280 82 292 77',
    ];
    const marks = [
      'M18 57 Q40 31 62 57 M24 62 Q40 48 56 62',
      'M14 45 Q30 30 45 45 T72 42 M15 56 Q31 41 46 56 T72 53',
      'M15 54 C34 27 46 50 68 23 M18 65 C36 45 53 68 70 46',
      'M40 16 C53 35 59 46 40 65 C22 52 29 38 40 16',
      'M40 13 C51 33 62 38 70 53 C50 54 49 63 40 70 C31 61 29 54 10 53 C18 38 29 33 40 13',
    ];
    const labels = document.documentElement.lang === 'es' ? ['Tierra','Agua','Aire','Fuego','Éter','Tierra'] : ['Earth','Water','Air','Fire','Ether','Earth'];
    let previous = -1;
    ScrollTrigger.create({ trigger: '#opening', start: 'top top', end: 'bottom bottom', onUpdate: self => {
      const index = Math.min(phrases.length - 1, Math.floor(self.progress * phrases.length));
      phrases.forEach((phrase,i) => phrase.classList.toggle('active', i === index));
      const cycle = Math.min(5, Math.floor(self.progress * 6));
      if (cycle !== previous) {
        previous = cycle;
        if (elementLabel) elementLabel.textContent = labels[cycle];
        if (elementMark) gsap.to(elementMark, { attr: { d: marks[cycle % 5] }, duration: .65, ease: 'power2.inOut' });
        if (morph) gsap.to(morph, { attr: { d: shapes[Math.min(3,index)] }, duration: .8, ease: 'power2.inOut' });
      }
      if (element) element.style.opacity = String(Math.min(1, self.progress * 8));
    }});
    const trace = document.querySelector<SVGPathElement>('.descent-trace');
    if (trace) {
      const distance = trace.getTotalLength();
      gsap.fromTo(trace, { strokeDasharray: distance, strokeDashoffset: distance }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.map-stage', start: 'top 72%', end: 'bottom 55%', scrub: true,
        } });
    }
    gsap.to('.light-heading .line:nth-child(2) > span', { xPercent: 8, ease: 'none', scrollTrigger: { trigger: '#light', start: 'top top', end: 'bottom bottom', scrub: true } });
    gsap.to('.lineage-drawing .drawn-nature:first-child', { yPercent: -9, scale: 1.06, ease: 'none', scrollTrigger: { trigger: '#lineage', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.utils.toArray<SVGPathElement>('.draw-path').forEach((path) => { const length = path.getTotalLength(); gsap.fromTo(path, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: path.closest('section'), start: 'top 75%', end: 'bottom 75%', scrub: true } }); });
    gsap.utils.toArray<HTMLElement>('.map-step').forEach((step) => ScrollTrigger.create({ trigger: step, start: 'top 70%', end: 'bottom 30%', toggleClass: 'active' }));
    gsap.utils.toArray<HTMLElement>('[data-lineage]').forEach((step) => ScrollTrigger.create({ trigger: step, start: 'top 58%', end: 'bottom 42%', onEnter: () => selectLineage(step.dataset.lineage || ''), onEnterBack: () => selectLineage(step.dataset.lineage || '') }));
    gsap.utils.toArray<SVGPathElement>('.ecosystem-path').forEach((path) => { const length = path.getTotalLength(); gsap.fromTo(path, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.ecosystem-ring', start: 'top 80%', end: 'bottom 55%', scrub: true } }); });
    gsap.fromTo('.ring-node', { opacity: .5, y: 14 }, { opacity: 1, y: 0, ease: 'power2.out', duration: .7, stagger: .12, scrollTrigger: { trigger: '.ecosystem-ring', start: 'top 70%', once: true } });
    gsap.to('.vision-image img', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '#vision', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to('.contact-morph__mountain', { opacity: 0, scale: .7, rotation: -8, ease: 'none', scrollTrigger: { trigger: '.contact-aside', start: 'top 80%', end: 'top 30%', scrub: true } });
    gsap.to('.contact-morph__whatsapp', { opacity: 1, scale: 1, ease: 'none', scrollTrigger: { trigger: '.contact-aside', start: 'top 80%', end: 'top 30%', scrub: true } });
  } else { document.querySelectorAll('.map-step').forEach((step) => step.classList.add('active')); document.querySelector<HTMLElement>('.contact-morph__mountain')?.style.setProperty('display','none'); document.querySelector<HTMLElement>('.contact-morph__whatsapp')?.style.setProperty('opacity','1'); }

  function selectLineage(id: string) { document.querySelectorAll<HTMLElement>('[data-lineage-photo]').forEach(photo => photo.classList.toggle('active', photo.dataset.lineagePhoto === id)); }

  if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll<HTMLButtonElement>('.experience-list button, .role-choices button').forEach((button) => {
      button.addEventListener('pointermove', (event) => { const box = button.getBoundingClientRect(); button.style.setProperty('--pointer-x', `${event.clientX - box.left}px`); button.style.setProperty('--pointer-y', `${event.clientY - box.top}px`); });
      button.addEventListener('pointerleave', () => { button.style.removeProperty('--pointer-x'); button.style.removeProperty('--pointer-y'); });
    });
  }

  const light = document.querySelector<HTMLElement>('.light-fixed');
  const moments = [...document.querySelectorAll<HTMLButtonElement>('[data-light]')];
  const markers = [...document.querySelectorAll<HTMLElement>('[data-light-index]')];
  const names = moments.map((button) => button.querySelector('b')?.textContent || '');
  const texts = markers.map((marker) => marker.getAttribute('data-text') || '');
  const skies = ['#d9d6cc','#ece6d6','#f4f1e6','#e3c99c','#5d6b71','#121915'];
  const fars = ['#b7b9ad','#b9bfa8','#c3c5ae','#b39a70','#45524f','#1c241f'];
  const mids = ['#7d8a78','#5f7458','#78916e','#7a7056','#354944','#182a20'];
  const nears = ['#4b6148','#4b6148','#4b6148','#55473a','#29332c','#0d120f'];
  const looks = [[.78,.92,0],[.9,1,0],[1,1.02,0],[1.06,.96,.15],[.68,.72,.2],[.42,.42,.08]];
  const mix = (a: number,b: number,t: number) => a+(b-a)*t;
  const color = (a: string,b: string,t: number) => { const parse=(v:string)=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)); const x=parse(a),y=parse(b); return `rgb(${x.map((v,i)=>Math.round(mix(v,y[i],t))).join(',')})`; };
  function paintLight(position: number) {
    if (!light) return;
    const p = Math.max(0,Math.min(5,position)), a=Math.min(4,Math.floor(p)), b=a+1, t=p-a;
    light.style.setProperty('--light-bg',color(skies[a],skies[b],t));
    light.style.setProperty('--light-sky',color(skies[a],skies[b],t));
    light.style.setProperty('--light-far',color(fars[a],fars[b],t));
    light.style.setProperty('--light-mid',color(mids[a],mids[b],t));
    light.style.setProperty('--light-near',color(nears[a],nears[b],t));
    light.style.setProperty('--light-ink',color('#242d27','#eae5d9',Math.max(0,Math.min(1,(p-3.35)*1.2))));
    light.style.setProperty('--rail-bg',color('#f2eee0','#182822',Math.max(0,Math.min(1,(p-3.3)*1.1))));
    light.style.setProperty('--light-filter',`saturate(${mix(looks[a][0],looks[b][0],t)}) brightness(${mix(looks[a][1],looks[b][1],t)}) sepia(${mix(looks[a][2],looks[b][2],t)})`);
    const shade=Math.max(0,Math.min(.8,(p-3)*.42));
    light.style.setProperty('--light-shade',`linear-gradient(90deg,rgba(21,38,31,${shade}) 0%,rgba(26,45,36,${shade*.72}) 45%,rgba(21,38,31,${shade*.2}) 100%)`);
    light.style.setProperty('--bio-opacity', String(Math.max(0, Math.min(.88, (p - 3.45) * .62))));
    setLight(Math.round(p),false);
  }
  function setLight(i: number, paint = true) {
    if (!light) return;
    light.dataset.lightScene = String(i);
    if (paint) paintLight(i);
    moments.forEach((button, j) => button.classList.toggle('active', i === j));
    const t = document.querySelector('#light-time'), n = document.querySelector('#light-name'), x = document.querySelector('#light-text');
    if (t) t.textContent = moments[i]?.querySelector('span')?.textContent || ''; if (n) n.textContent = names[i]; if (x) x.textContent = texts[i];
  }
  moments.forEach((button, i) => button.addEventListener('click', () => { setLight(i); markers[i]?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' }); }));
  if (!reduced) ScrollTrigger.create({ trigger: '#light', start: 'top top', end: 'bottom bottom', onUpdate: self => paintLight(self.progress * 5) });
  setLight(0);
  ScrollTrigger.refresh();
}
