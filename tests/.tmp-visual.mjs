import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('test-results/inspect');
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

async function capture(label, viewport, isMobile = false, language = 'ru') {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, isMobile, hasTouch: isMobile });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`http://127.0.0.1:4332/${language === 'en' ? 'en/' : ''}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1800);
  await page.screenshot({ path: path.join(OUT, `${label}-hero.png`) });
  await page.locator('#work').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1100);
  await page.locator('#work').screenshot({ path: path.join(OUT, `${label}-work.png`) });
  if (!isMobile) {
    await page.locator('.project-card[data-slot="0"]').hover();
    await page.waitForTimeout(500);
    await page.locator('#work').screenshot({ path: path.join(OUT, `${label}-work-hover.png`) });
  }
  const info = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    heroTitle: document.querySelector('h1')?.textContent,
    heroRect: document.querySelector('h1')?.getBoundingClientRect().toJSON(),
    heroHeight: document.querySelector('#hero')?.getBoundingClientRect().height,
    h1Font: getComputedStyle(document.querySelector('h1')).fontFamily,
    h1Size: getComputedStyle(document.querySelector('h1')).fontSize,
    workSlots: [...document.querySelectorAll('.project-card')].map((c) => ({ slot: c.dataset.slot, title: c.dataset.projectTitle, rect: c.getBoundingClientRect().toJSON() })),
  }));
  console.log(label, JSON.stringify(info, null, 2), 'errors', errors);
  if (!isMobile) {
    await page.locator('.project-card[data-slot="0"]').click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, `${label}-viewer.png`) });
    const viewerInfo = await page.evaluate(() => {
      const dialog = document.querySelector('[data-project-viewer]');
      const frame = dialog?.querySelector('iframe');
      return {
        open: dialog?.open,
        frameRect: frame?.getBoundingClientRect().toJSON(),
        scrollHeight: frame?.contentDocument?.documentElement?.scrollHeight,
        clientHeight: frame?.contentDocument?.documentElement?.clientHeight,
      };
    }).catch((e) => ({ error: String(e) }));
    console.log(label, 'viewer', viewerInfo);
  }
  await context.close();
}

await capture('desktop', { width: 1440, height: 1000 });
await capture('mobile', { width: 390, height: 844 }, true);
await browser.close();
