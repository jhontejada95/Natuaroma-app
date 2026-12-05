const root = document.documentElement;
const veil = document.querySelector<HTMLElement>('[data-preloader]');

if (veil && !root.classList.contains('preload-done')) {
  const percent = veil.querySelector<HTMLElement>('[data-preloader-percent]');
  const rule = veil.querySelector<HTMLElement>('[data-preloader-rule]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const constrained = connection?.saveData || ['slow-2g', '2g', '3g'].includes(connection?.effectiveType || '');
  const cap = constrained ? 1600 : innerWidth < 700 ? 2600 : 3600;
  const minimum = reduced ? 0 : innerWidth < 700 ? 650 : 850;
  const start = performance.now();
  let progress = 0;
  let finished = false;

  const show = (value: number) => {
    progress = Math.max(progress, Math.min(100, Math.round(value)));
    if (percent) percent.textContent = `${progress}%`;
    if (rule) rule.style.transform = `scaleX(${progress / 100})`;
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    show(100);
    veil.setAttribute('aria-label', root.lang === 'es' ? 'NUBARIA lista' : 'NUBARIA ready');
    window.setTimeout(() => root.classList.add('preload-done'), reduced ? 0 : 180);
  };
  const image = (src: string) => new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
    if (img.complete) resolve();
  });
  const font = (name: string) => document.fonts.load(name).then(() => undefined, () => undefined);
  const film = document.querySelector<HTMLVideoElement>('[data-institutional-video]');
  const video = () => new Promise<void>((resolve) => {
    if (!film || constrained || reduced) { resolve(); return; }
    if (film.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) { resolve(); return; }
    film.preload = 'auto';
    film.addEventListener('loadeddata', () => resolve(), { once: true });
    film.addEventListener('error', () => resolve(), { once: true });
    film.load();
  });
  const jobs = [
    image('/media/video/loop-05-valle-pasto-poster.jpg'),
    image('/media/video/loop-03-rocas-helecho-corteza-poster.jpg'),
    font('300 48px "Crimson Pro Variable"'),
    font('350 16px "Commissioner Variable"'),
  ];
  const frame = () => {
    if (finished) return;
    const elapsed = performance.now() - start;
    show(Math.min(92, elapsed / cap * 92));
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  Promise.allSettled(jobs).then(() => {
    show(75);
    if (constrained || reduced) finish();
    else Promise.race([video(), new Promise<void>((resolve) => setTimeout(resolve, Math.max(0, cap - (performance.now() - start))))]).then(() => {
      setTimeout(finish, Math.max(0, minimum - (performance.now() - start)));
    });
  });
  window.setTimeout(finish, cap);
}
