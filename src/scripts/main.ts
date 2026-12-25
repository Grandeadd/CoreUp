const header = document.querySelector<HTMLElement>('[data-site-header]');
const menu = document.querySelector<HTMLElement>('[data-mobile-menu]');
const menuOpen = document.querySelector<HTMLButtonElement>('[data-menu-open]');
const menuClose = document.querySelector<HTMLButtonElement>('[data-menu-close]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let lastFocused: HTMLElement | null = null;
let menuCloseTimer = 0;
const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
const trackedSections = navLinks
  .map((link) => link.getAttribute('href')?.replace('#', ''))
  .filter((id): id is string => Boolean(id))
  .map((id) => document.getElementById(id))
  .filter((section): section is HTMLElement => Boolean(section));

function updateHeader(): void {
  header?.classList.toggle('is-scrolled', window.scrollY > 12);
}

function updateActiveSection(): void {
  if (trackedSections.length === 0) return;
  const marker = window.innerHeight * 0.38;
  let activeId: string | null = null;
  for (const section of trackedSections) {
    const rect = section.getBoundingClientRect();
    if (rect.top <= marker && rect.bottom > marker) {
      activeId = section.id;
      break;
    }
  }
  for (const link of navLinks) {
    if (activeId && link.getAttribute('href') === `#${activeId}`) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}

const revealItems = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));

function revealVisibleNow(): void {
  if (reducedMotion.matches) return;
  const viewportLimit = window.innerHeight * 0.93;
  for (const item of revealItems) {
    if (item.classList.contains('is-visible')) continue;
    const rect = item.getBoundingClientRect();
    if (rect.top < viewportLimit && rect.bottom > 0) item.classList.add('is-visible');
  }
}

window.addEventListener(
  'scroll',
  () => {
    updateHeader();
    updateActiveSection();
    revealVisibleNow();
  },
  { passive: true },
);
updateHeader();
updateActiveSection();
revealVisibleNow();
window.addEventListener('resize', updateActiveSection, { passive: true });

/* ------------------------------------------------------------------
   Mobile menu: native button, focus trap, Escape, inert background.
   ------------------------------------------------------------------ */
function setMenuOpen(open: boolean): void {
  if (!menu || !menuOpen) return;
  window.clearTimeout(menuCloseTimer);

  if (open) {
    lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    menu.hidden = false;
    menuOpen.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
    document.querySelectorAll<HTMLElement>('main, .site-footer').forEach((element) => {
      element.inert = true;
    });
    window.requestAnimationFrame(() => {
      menu.classList.add('is-open');
      menuClose?.focus({ preventScroll: true });
    });
    return;
  }

  menu.classList.remove('is-open');
  menuOpen.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
  document.querySelectorAll<HTMLElement>('main, .site-footer').forEach((element) => {
    element.inert = false;
  });

  const finish = (): void => {
    menu.hidden = true;
    if (lastFocused?.isConnected) lastFocused.focus({ preventScroll: true });
    lastFocused = null;
  };
  if (reducedMotion.matches) finish();
  else menuCloseTimer = window.setTimeout(finish, 280);
}

menuOpen?.addEventListener('click', () => setMenuOpen(true));
menuClose?.addEventListener('click', () => setMenuOpen(false));

menu?.querySelectorAll<HTMLAnchorElement>('[data-menu-link]').forEach((link) => {
  link.addEventListener('click', () => {
    if (menu && menuOpen) {
      menu.hidden = true;
      menu.classList.remove('is-open');
      menuOpen.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
      document.querySelectorAll<HTMLElement>('main, .site-footer').forEach((element) => {
        element.inert = false;
      });
      lastFocused = null;
    }
  });
});

menu?.addEventListener('keydown', (event) => {
  if (!menu || menu.hidden) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    setMenuOpen(false);
    return;
  }
  if (event.key !== 'Tab') return;

  const items = Array.from(
    menu.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
  ).filter((element) => element.getClientRects().length > 0);
  if (items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 1040 && menu && !menu.hidden) setMenuOpen(false);
});

/* ------------------------------------------------------------------
   Scroll reveals: once per element, CSS-only fallback without JS.
   ------------------------------------------------------------------ */
if (reducedMotion.matches || !('IntersectionObserver' in window)) {
  revealItems.forEach((item) => item.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -7% 0px', threshold: 0.08 },
  );
  revealItems.forEach((item) => revealObserver.observe(item));
}

window.addEventListener('resize', revealVisibleNow, { passive: true });
