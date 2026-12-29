import './env.mjs'; // sets the browser location before Playwright loads
import { serve } from './server.mjs';

/** Opens the stage in a headless browser. Frames can be taken in any order. */
export async function openCapture(project) {
  const { chromium } = await import('playwright');
  const server = await serve(project);
  const browser = await chromium.launch();
  async function openPage() {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${server.url}/src/browser/stage.html`, { timeout: 120000 }); // the first start can be slow
    await page.waitForSelector('html[data-ready=true]', { timeout: 90000 })
      .catch(() => { throw new Error(`Stage did not load. ${errors.join('; ')}`); });
    const devtools = await page.context().newCDPSession(page);
    return async (t) => {
      await page.evaluate((time) => window.stage.renderAt(time), t);
      if (errors.length) throw new Error(errors.join('; '));
      // Lossless like page.screenshot(), but with light compression: over three times faster.
      const { data } = await devtools.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
      return Buffer.from(data, 'base64');
    };
  }
  return { openPage, close: async () => { await browser.close(); server.close(); } };
}
