// Бесконечная диагональная «стопка»: плавная автопрокрутка + свайп, без стрелок.
const SPEED = 0.16; // слайдов в секунду

export function initProjectDeck(): void {
  const deck = document.querySelector<HTMLElement>('[data-project-deck]');
  if (!deck) return;
  const slides = Array.from(deck.querySelectorAll<HTMLElement>('[data-slide]'));
  const total = slides.length;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let position = 0;
  let target = 0;
  let last = performance.now();
  let startX = 0;
  let startTarget = 0;
  let dragging = false;
  let moved = false;
  let hover = false;
  let visible = false;

  function draw(): void {
    const width = slides[0].offsetWidth;
    const height = slides[0].offsetHeight;
    slides.forEach((slide, i) => {
      // d: 0 — передний план, больше — дальше вглубь
      const d = ((((i - position + 2) % total) + total) % total) - 2;
      const x = (d - 1.6) * width * 0.36;
      const y = -(d - 1.6) * height * 0.3;
      slide.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${1 - d * 0.055}) skewY(11deg)`;
      slide.style.zIndex = String(100 - Math.round(d * 10));
      // плавное исчезновение на краях, чтобы перенос в конец не был виден
      slide.style.opacity = String(Math.max(0, Math.min(1, d + 2, total - 2 - d)) * (d > 0 ? 1 - d * 0.07 : 1));
    });
  }

  function frame(now: number): void {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const paused = hover || dragging || calm.matches || document.querySelector('dialog[open]') !== null;
    if (visible) {
      if (!paused) target += dt * SPEED;
      position += (target - position) * Math.min(1, dt * 9);
      draw();
    }
    requestAnimationFrame(frame);
  }

  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(deck);
  deck.addEventListener('pointerover', (e) => {
    hover = e.pointerType === 'mouse' && (e.target as Element).closest('[data-slide]') !== null;
  });
  deck.addEventListener('pointerleave', () => (hover = false));
  deck.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    startTarget = target;
  });
  deck.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) < 8) return;
    if (!moved) deck.setPointerCapture(e.pointerId);
    moved = true;
    deck.classList.add('is-dragging');
    target = startTarget - dx / (slides[0].offsetWidth * 0.4);
  });
  const end = () => {
    dragging = false;
    deck.classList.remove('is-dragging');
  };
  deck.addEventListener('pointerup', end);
  deck.addEventListener('pointercancel', end);
  deck.addEventListener('click', (e) => {
    if (moved && e.detail !== 0) e.stopPropagation();
  }, true);
  deck.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') target -= 1;
    if (e.key === 'ArrowRight') target += 1;
  });
  draw();
  requestAnimationFrame(frame);
}
