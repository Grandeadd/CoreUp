// Бесконечные горы: плывут сами, их можно тянуть мышью или пальцем; курсор слегка наклоняет вид.
const SPEED = 30; // пикселей в секунду

export function initMountains(): void {
  const hero = document.getElementById('hero');
  const track = hero?.querySelector<HTMLElement>('[data-mountains]');
  const tile = track?.firstElementChild as HTMLElement | null;
  if (!hero || !track || !tile) return;

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let offset = 0;
  let velocity = 0; // инерция после броска
  let lift = 0;
  let liftTarget = 0;
  let pointerX: number | null = null;
  let pointerTime = 0;
  let last = performance.now();
  let visible = true;

  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(hero);

  hero.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || (e.target as Element).closest('a, button')) return;
    pointerX = e.clientX;
    pointerTime = e.timeStamp;
    velocity = 0;
    hero.setPointerCapture(e.pointerId);
    hero.classList.add('is-dragging');
  });
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !calm.matches) liftTarget = e.clientY / window.innerHeight - 0.5;
    if (pointerX === null) return;
    const dx = e.clientX - pointerX;
    offset -= dx;
    velocity = (-dx / Math.max(8, e.timeStamp - pointerTime)) * 1000;
    pointerX = e.clientX;
    pointerTime = e.timeStamp;
  });
  const end = () => {
    pointerX = null;
    hero.classList.remove('is-dragging');
  };
  hero.addEventListener('pointerup', end);
  hero.addEventListener('pointercancel', end);

  function frame(now: number): void {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (visible) {
      if (pointerX === null) {
        offset += ((calm.matches ? 0 : SPEED) + velocity) * dt;
        velocity *= Math.exp(-2.5 * dt);
      }
      const period = tile!.offsetWidth - 1;
      offset = ((offset % period) + period) % period;
      lift += (liftTarget - lift) * Math.min(1, dt * 4);
      track!.style.transform = `translate3d(${-offset}px, ${lift * -24}px, 0) scaleY(1.06)`;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
