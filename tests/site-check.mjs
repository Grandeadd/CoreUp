import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 4332);
const BASE = `http://127.0.0.1:${PORT}`;
const CHROME =
  process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = path.join(ROOT, 'test-results');
const SHOTS = path.join(OUT, 'final');
const AXE = await readFile(path.join(ROOT, 'node_modules/axe-core/axe.min.js'), 'utf8');
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const results = [];
const consoleErrors = [];
let browser;
let server;

function check(name, condition, detail = '') {
  const result = { name, ok: Boolean(condition), detail: String(detail).slice(0, 500) };
  results.push(result);
  console.log(`${result.ok ? '  PASS' : '  FAIL'}  ${name}${result.ok ? '' : ` — ${result.detail}`}`);
  return result.ok;
}

async function waitForServer() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const response = await fetch(BASE);
      if (response.ok) return;
    } catch {
      // Preview is still starting.
    }
    await delay(250);
  }
  throw new Error('Preview server did not start');
}

function track(page, label) {
  page.on('pageerror', (error) => consoleErrors.push(`${label}: pageerror ${error.message}`));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    consoleErrors.push(`${label}: console ${message.text()}`);
  });
}

async function newPage(context, label) {
  const page = await context.newPage();
  track(page, label);
  return page;
}

async function skipScene(context) {
  await context.route(/\/_astro\/core-scene\.[^/]+\.js$/, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: 'export async function initCoreScene() { return false; }',
    }),
  );
}

async function scrollThrough(page, step = 540) {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const viewport = page.viewportSize()?.height ?? 900;
  for (let y = 0; y <= total; y += Math.max(320, Math.min(step, viewport - 80))) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    await delay(110);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await delay(450);
}

async function revealAll(page) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const pending = page.locator('[data-reveal]:not(.is-visible)').first();
    if ((await page.locator('[data-reveal]:not(.is-visible)').count()) === 0) return true;
    await pending.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await delay(240);
  }
  return (await page.locator('[data-reveal]:not(.is-visible)').count()) === 0;
}

async function noHorizontalOverflow(page, name) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  return check(
    `${name}: нет горизонтальной прокрутки`,
    metrics.scrollWidth <= metrics.clientWidth + 1,
    JSON.stringify(metrics),
  );
}

async function runAxe(page, name) {
  await page.addScriptTag({ content: AXE });
  const report = await page.evaluate(async () => {
    const result = await window.axe.run(document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'],
      },
    });
    return {
      violations: result.violations.map((item) => ({
        id: item.id,
        impact: item.impact,
        targets: item.nodes.slice(0, 4).map((node) => node.target.join(' ')),
      })),
      passes: result.passes.length,
    };
  });
  check(
    `${name}: axe-core без нарушений`,
    report.violations.length === 0,
    JSON.stringify(report.violations),
  );
  return report;
}

function sha(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

async function main() {
  await mkdir(SHOTS, { recursive: true });
  server = spawn(
    process.execPath,
    ['node_modules/astro/bin/astro.mjs', 'preview', '--ignore-lock', '--host', '127.0.0.1', '--port', String(PORT)],
    { cwd: ROOT, stdio: 'ignore' },
  );
  await waitForServer();

  browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });

  /* ------------------------------------------------------------------
     RU desktop: content, 3D, lazy previews, fonts, images, metadata.
     ------------------------------------------------------------------ */
  console.log('\nRU desktop');
  const ruContext = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await newPage(ruContext, 'RU desktop');
  const mainHosts = new Set();
  page.on('request', (request) => {
    try {
      const url = new URL(request.url());
      if (url.protocol.startsWith('http')) mainHosts.add(url.host);
    } catch {
      // Ignore special URLs.
    }
  });
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForFunction(
    () => ['live', 'fallback'].includes(document.querySelector('[data-core-stage]')?.dataset.coreStatus ?? ''),
    undefined,
    { timeout: 15000 },
  );
  await delay(900);

  check('RU: lang="ru"', (await page.getAttribute('html', 'lang')) === 'ru');
  check('RU: заголовок страницы', (await page.title()).includes('CoreUp'));
  check('RU: hero H1 содержит CoreUp', (await page.locator('h1').innerText()).replace(/\s+/g, '').toUpperCase().includes('COREUP'));
  check('RU: Core Stack WebGL запущен', (await page.locator('[data-core-stage]').getAttribute('data-core-status')) === 'live');
  check('RU: canvas имеет ненулевой размер', await page.locator('[data-core-canvas]').evaluate((el) => el.width > 0 && el.height > 0));
  check('RU: шрифты загружены', await page.evaluate(() => document.fonts.check('600 24px Unbounded') && document.fonts.check('400 16px Onest')));
  check('RU: H1 виден', await page.locator('#hero-title').isVisible());
  check('RU: нет курсива в интерфейсе', (await page.locator('body *').evaluateAll((els) => els.filter((el) => el.childElementCount === 0 && getComputedStyle(el).fontStyle === 'italic' && el.textContent?.trim()).length)) === 0);
  check('RU: основные разделы на месте', (await page.locator('#about, #services, #work, #contact').count()) === 4);

  const beforePreview = await page.evaluate(() =>
    performance.getEntriesByType('resource').filter((entry) => entry.name.includes('/previews/')).length,
  );
  check('RU: тяжёлые превью не загружаются до клика', beforePreview === 0, String(beforePreview));

  const heroBefore = await page.locator('[data-core-stage]').screenshot();
  const stageBox = await page.locator('[data-core-stage]').boundingBox();
  if (stageBox) {
    await page.mouse.move(stageBox.x + stageBox.width * 0.25, stageBox.y + stageBox.height * 0.3);
    await delay(650);
    const heroLeft = await page.locator('[data-core-stage]').screenshot();
    await page.mouse.move(stageBox.x + stageBox.width * 0.78, stageBox.y + stageBox.height * 0.74);
    await delay(800);
    const heroRight = await page.locator('[data-core-stage]').screenshot();
    check('RU: Core Stack реагирует на указатель', sha(heroBefore) !== sha(heroLeft) && sha(heroLeft) !== sha(heroRight));
    await page.mouse.move(20, 20);
  } else {
    check('RU: Core Stack реагирует на указатель', false, 'stage has no box');
  }

  await scrollThrough(page);
  await revealAll(page);
  check('RU: reveal-элементы стали видимыми', (await page.locator('[data-reveal]:not(.is-visible)').count()) === 0);
  check('RU: все изображения загружены', await page.locator('img').evaluateAll((imgs) => imgs.every((img) => img.complete && img.naturalWidth > 0)));
  check('RU: у всех изображений есть alt', await page.locator('img').evaluateAll((imgs) => imgs.every((img) => Boolean(img.getAttribute('alt')?.trim()))));
  check('RU: внешние запросы основного документа только локальные', [...mainHosts].every((host) => host === `127.0.0.1:${PORT}`), [...mainHosts].join(', '));
  check('RU: JSON-LD читается', await page.locator('script[type="application/ld+json"]').evaluate((script) => {
    try { return Boolean(JSON.parse(script.textContent)['@context']); } catch { return false; }
  }));
  check('RU: canonical и alternate заданы', (await page.locator('link[rel="canonical"]').count()) === 1 && (await page.locator('link[rel="alternate"][hreflang]').count()) >= 3);
  await noHorizontalOverflow(page, 'RU 1440');

  const servicesTop = await page.locator('#services').evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  await page.evaluate((top) => window.scrollTo({ top: top + 80, behavior: 'instant' }), servicesTop);
  // Headless Chrome can coalesce programmatic instant jumps without a scroll event.
  // Dispatch one explicitly so we exercise the same handler as real scrolling.
  await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
  await delay(250);
  check('RU: активный пункт навигации обновляется', (await page.locator('[data-nav-link][href="#services"]').getAttribute('aria-current')) === 'true');

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await delay(500);
  await page.screenshot({ path: path.join(SHOTS, 'ru-desktop-hero.png') });
  await page.locator('#contact').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(700);
  await page.screenshot({ path: path.join(SHOTS, 'ru-desktop-contact.png') });

  /* ------------------------------------------------------------------
     Form: validation, message, clipboard, all three channels.
     ------------------------------------------------------------------ */
  console.log('\nФорма');
  await page.evaluate(() => {
    window.__opened = '';
    window.open = (url) => {
      window.__opened = String(url);
      return null;
    };
  });
  await page.locator('[data-channel="telegram"]').click();
  await delay(120);
  check('Форма: пустые обязательные поля блокируют отправку', (await page.locator('.form-error').filter({ hasText: /.+/ }).count()) === 3);
  check('Форма: фокус на первом невалидном поле', (await page.evaluate(() => document.activeElement?.id)) === 'cf-name');
  check('Форма: мессенджер не открыт при ошибке', (await page.evaluate(() => window.__opened)) === '');

  await page.locator('[data-service="development"]').click();
  await delay(750);
  check('Форма: услуга подставляется по клику из раздела услуг', (await page.locator('#cf-direction').inputValue()) === 'development');

  await page.locator('#cf-name').fill('Александр');
  await page.locator('#cf-task').fill('Нужен сайт-портфолио для студии.');
  await page.locator('#cf-result').fill('Современный адаптивный сайт.');
  await page.locator('#cf-link').fill('https://example.com');
  await delay(150);
  const previewText = await page.locator('[data-form-preview]').innerText();
  check('Форма: предпросмотр собирает структурированное сообщение', previewText.includes('Имя: Александр') && previewText.includes('Направление: Разработка') && previewText.includes('Задача: Нужен сайт-портфолио для студии.') && previewText.includes('Ссылка: https://example.com'));
  check('Форма: в предпросмотре нет пустых строк-полей', !previewText.includes('Желаемый результат: \n') && !previewText.includes('Ссылка: \n'));

  async function readClipboard() {
    return (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n');
  }

  await page.locator('[data-channel="whatsapp"]').click();
  await page.waitForFunction(() => Boolean(document.querySelector('[data-form-status]')?.textContent?.trim()));
  await delay(180);
  const waUrl = await page.evaluate(() => window.__opened);
  const waMessage = new URL(waUrl).searchParams.get('text');
  check('WhatsApp: ссылка ведёт на wa.me с номером Dave', waUrl.startsWith('https://wa.me/79034090459?text='), waUrl.slice(0, 80));
  check('WhatsApp: текст совпадает с предпросмотром', waMessage === previewText.replace(/\r\n/g, '\n'));
  check('WhatsApp: текст записан в буфер обмена', (await readClipboard()) === previewText.replace(/\r\n/g, '\n'));

  await page.locator('[data-channel="telegram"]').click();
  await delay(220);
  const tgUrl = await page.evaluate(() => window.__opened);
  check('Telegram: ссылка ведёт на t.me/iaaakov', tgUrl.startsWith('https://t.me/iaaakov?text='), tgUrl.slice(0, 80));
  check('Telegram: текст предзаполнен в URL', new URL(tgUrl).searchParams.get('text') === previewText.replace(/\r\n/g, '\n'));
  check('Telegram: статус объясняет возможную вставку', (await page.locator('[data-form-status]').innerText()).includes('вставьте текст из буфера'));

  await page.locator('[data-channel="vk"]').click();
  await delay(220);
  const vkUrl = await page.evaluate(() => window.__opened);
  check('VK: открывается vk.ru/iakkkov', vkUrl === 'https://vk.ru/iakkkov', vkUrl);
  check('VK: текст остаётся в буфере для ручной вставки', (await readClipboard()) === previewText.replace(/\r\n/g, '\n'));
  check('VK: статус просит вставить сообщение', (await page.locator('[data-form-status]').innerText()).includes('вставьте сообщение'));

  const openedBeforeInvalid = await page.evaluate(() => window.__opened);
  await page.locator('#cf-link').fill('not-a-url');
  await page.locator('[data-channel="telegram"]').click();
  await delay(120);
  check('Форма: некорректная ссылка показывает ошибку', (await page.locator('#cf-link').getAttribute('aria-invalid')) === 'true' && (await page.locator('#cf-link-error').innerText()).length > 10);
  check('Форма: при ошибке ссылки переход не происходит', (await page.evaluate(() => window.__opened)) === openedBeforeInvalid);

  /* ------------------------------------------------------------------
     Project viewer: lazy iframe, sandbox, close and focus return.
     ------------------------------------------------------------------ */
  console.log('\nПортфолио');
  // The WebGL scene was verified above. Give the remaining test pages the same
  // graceful CSS fallback so they stay fast under software rendering.
  await skipScene(ruContext);
  const viewer = await newPage(ruContext, 'RU viewer');
  const viewerErrorsStart = consoleErrors.length;
  await viewer.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await delay(600);
  check('Портфолио: 4 проекта', (await viewer.locator('[data-project]').count()) === 4);
  check('Портфолио: до клика нет /previews/ в ресурсах', (await viewer.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.name.includes('/previews/')).length)) === 0);
  const projectExpectations = [
    ['holyprint', 'Печатаем'],
    ['love-nails', 'Любовь'],
    ['uyutlav', 'Комфортная'],
    ['your-site', 'Барбершоп'],
  ];
  for (const [slug, needle] of projectExpectations) {
    const trigger = viewer.locator(`[data-project="${slug}"]`);
    await trigger.scrollIntoViewIfNeeded();
    await delay(450);
    await trigger.click();
    await viewer.waitForTimeout(250);
    const dialog = viewer.locator('[data-project-viewer]');
    check(`Просмотр ${slug}: диалог открыт`, await dialog.evaluate((el) => el.open));
    check(`Просмотр ${slug}: заголовок и ссылка обновлены`, (await viewer.locator('[data-viewer-title]').innerText()).length > 0 && (await viewer.locator('[data-viewer-external]').getAttribute('href')) === `/previews/${slug}/`);
    const sandbox = await viewer.locator('[data-viewer-frame]').getAttribute('sandbox');
    check(`Просмотр ${slug}: sandbox изолирован`, Boolean(sandbox?.includes('allow-scripts')) && !sandbox?.includes('allow-same-origin') && !sandbox?.includes('allow-top-navigation'));
    const frame = viewer.frameLocator('[data-viewer-frame]');
    let loaded = false;
    let text = '';
    for (let attempt = 0; attempt < 60; attempt += 1) {
      text = await frame.locator('body').innerText().catch(() => '');
      if (text.includes(needle)) {
        loaded = true;
        break;
      }
      await delay(250);
    }
    check(`Просмотр ${slug}: iframe загрузил содержимое`, loaded, text.slice(0, 120));
    let ready = false;
    for (let attempt = 0; attempt < 40; attempt += 1) {
      ready = Boolean((await viewer.locator('[data-viewer-stage]').getAttribute('class'))?.includes('is-ready'));
      if (ready) break;
      await delay(150);
    }
    check(`Просмотр ${slug}: индикатор загрузки снят`, ready);
    if (slug === 'holyprint') {
      await viewer.waitForTimeout(700);
      await viewer.screenshot({ path: path.join(SHOTS, 'ru-viewer-holyprint.png') });
    }
    await viewer.locator('[data-viewer-close]').click();
    await viewer.waitForTimeout(300);
    check(`Просмотр ${slug}: закрытие очищает iframe`, !(await dialog.evaluate((el) => el.open)) && (await viewer.locator('[data-viewer-frame]').getAttribute('src')) === 'about:blank');
    check(`Просмотр ${slug}: фокус вернулся на карточку`, (await viewer.evaluate(() => document.activeElement?.getAttribute('data-project'))) === slug);
  }
  check('Просмотр: iframe не добавил ошибок консоли', consoleErrors.length === viewerErrorsStart, consoleErrors.slice(viewerErrorsStart, viewerErrorsStart + 3).join(' | '));

  /* ------------------------------------------------------------------
     Mobile menu and viewport.
     ------------------------------------------------------------------ */
  console.log('\nRU mobile');
  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await skipScene(mobileContext);
  const mobile = await newPage(mobileContext, 'RU mobile');
  await mobile.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await delay(1500);
  await noHorizontalOverflow(mobile, 'RU 390');
  await mobile.screenshot({ path: path.join(SHOTS, 'ru-mobile-hero.png') });
  await mobile.locator('[data-menu-open]').click();
  await delay(420);
  check('Мобильное меню: открылось', (await mobile.locator('[data-menu-open]').getAttribute('aria-expanded')) === 'true' && (await mobile.locator('[data-mobile-menu]').isVisible()));
  check('Мобильное меню: фокус на кнопке закрытия', await mobile.locator('[data-menu-close]').evaluate((el) => document.activeElement === el));
  check('Мобильное меню: фон переведён в inert', (await mobile.locator('main').getAttribute('inert')) !== null);
  await mobile.keyboard.press('Shift+Tab');
  check('Мобильное меню: Shift+Tab остаётся внутри', await mobile.locator('[data-mobile-menu]').evaluate((el) => el.contains(document.activeElement)));
  await mobile.keyboard.press('Escape');
  await delay(400);
  check('Мобильное меню: Escape закрывает и возвращает фокус', !(await mobile.locator('[data-mobile-menu]').isVisible()) && (await mobile.locator('[data-menu-open]').getAttribute('aria-expanded')) === 'false' && (await mobile.evaluate(() => document.activeElement?.hasAttribute('data-menu-open'))));
  await mobile.locator('[data-menu-open]').click();
  await delay(300);
  await mobile.locator('.mobile-nav a[href="#services"]').click();
  const menuClosed = !(await mobile.locator('[data-mobile-menu]').isVisible());
  let scrolledToSection = false;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if ((await mobile.evaluate(() => window.scrollY)) > 1000) {
      scrolledToSection = true;
      break;
    }
    await delay(150);
  }
  check('Мобильное меню: переход к разделу закрывает меню', menuClosed && scrolledToSection);
  await mobile.setViewportSize({ width: 320, height: 740 });
  await delay(250);
  await noHorizontalOverflow(mobile, 'RU 320');
  await mobile.screenshot({ path: path.join(SHOTS, 'ru-mobile-320.png') });

  /* ------------------------------------------------------------------
     English page and language switch.
     ------------------------------------------------------------------ */
  console.log('\nEnglish');
  const en = await newPage(ruContext, 'EN');
  await en.setViewportSize({ width: 1440, height: 1000 });
  await en.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
  await delay(1500);
  check('EN: lang="en"', (await en.getAttribute('html', 'lang')) === 'en');
  check('EN: заголовок переведён', (await en.title()).includes('Web development'));
  check('EN: заголовки и навигация переведены', (await en.locator('#about-title').innerText()).includes('CoreUp is') && (await en.locator('.site-nav a').first().innerText()) === 'About');
  await en.screenshot({ path: path.join(SHOTS, 'en-desktop-hero.png') });
  await noHorizontalOverflow(en, 'EN 1440');
  await en.locator('.site-header__actions .lang-link').click();
  await en.waitForLoadState('networkidle');
  check('Переключатель языка ведёт на русскую версию', new URL(en.url()).pathname === '/');
  await en.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
  await delay(700);
  await scrollThrough(en);
  await en.locator('#contact').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await delay(500);
  await en.locator('#cf-name').fill('Alex');
  await en.locator('#cf-direction').selectOption('development');
  await en.locator('#cf-task').fill('I need a landing page for a studio.');
  await delay(150);
  const enPreview = await en.locator('[data-form-preview]').innerText();
  check('EN: сообщение формы на английском', enPreview.startsWith("Hi Dave! I'm writing from the CoreUp website.") && enPreview.includes('Service: Development'));
  await en.setViewportSize({ width: 390, height: 844 });
  await delay(250);
  await noHorizontalOverflow(en, 'EN 390');

  /* ------------------------------------------------------------------
     Reduced motion and no-JS fallback.
     ------------------------------------------------------------------ */
  console.log('\nFallback');
  const reducedContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const reduced = await newPage(reducedContext, 'Reduced motion');
  await reduced.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await delay(800);
  check('Reduced motion: остаётся статичный Core Stack', (await reduced.locator('[data-core-stage]').getAttribute('data-core-status')) === 'fallback');
  check('Reduced motion: подсказка скрыта', !(await reduced.locator('.core-hint').isVisible()));
  check('Reduced motion: reveal-элементы видимы', await reduced.locator('[data-reveal]').evaluateAll((els) => els.every((el) => getComputedStyle(el).opacity === '1')));
  check('Reduced motion: scroll-behavior auto', (await reduced.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)) === 'auto');

  const noJsContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, javaScriptEnabled: false });
  const noJs = await noJsContext.newPage();
  await noJs.goto(`${BASE}/`, { waitUntil: 'load' });
  check('Без JS: контент и H1 видимы', await noJs.locator('#hero-title').isVisible() && await noJs.locator('#work-title').isVisible());
  check('Без JS: CSS-fallback 3D виден', await noJs.locator('.core-fallback').isVisible());
  check('Без JS: ссылки на превью работают как обычные ссылки', (await noJs.locator('[data-project="holyprint"]').getAttribute('href')) === '/previews/holyprint/');

  /* ------------------------------------------------------------------
     Accessibility scan for RU/EN, desktop/mobile.
     ------------------------------------------------------------------ */
  console.log('\nAxe');
  for (const [locale, pathName] of [['RU', '/'], ['EN', '/en/']]) {
    for (const [kind, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]]) {
      const context = await browser.newContext({ viewport: { width, height } });
      await skipScene(context);
      const scan = await newPage(context, `axe ${locale} ${kind}`);
      await scan.goto(`${BASE}${pathName}`, { waitUntil: 'networkidle' });
      await delay(1200);
      await scrollThrough(scan);
      await runAxe(scan, `${locale} ${kind}`);
      await context.close();
    }
  }

  check('За весь прогон нет ошибок консоли и pageerror', consoleErrors.length === 0, consoleErrors.slice(0, 6).join(' | '));

  await ruContext.close();
  await mobileContext.close();
  await reducedContext.close();
  await noJsContext.close();
}

let fatal = null;
try {
  await main();
} catch (error) {
  fatal = error;
  console.error('\nFATAL:', error?.stack || error);
} finally {
  if (browser) await browser.close().catch(() => {});
  if (server) {
    server.kill();
    await delay(250);
    if (process.platform === 'win32' && server.exitCode === null) {
      spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
    }
  }
  const passed = results.filter((item) => item.ok).length;
  const failed = results.filter((item) => !item.ok);
  const summary = {
    completedAt: new Date().toISOString(),
    passed,
    failed: failed.length,
    fatal: fatal ? String(fatal.stack || fatal) : null,
    checks: results,
  };
  await writeFile(path.join(OUT, 'site-check.json'), JSON.stringify(summary, null, 2), 'utf8');
  console.log(`\nИтог: ${passed} passed, ${failed.length} failed${fatal ? ', fatal' : ''}`);
  if (failed.length > 0 || fatal) process.exitCode = 1;
}
