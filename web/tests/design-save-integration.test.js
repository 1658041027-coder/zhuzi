const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
const os = require('node:os');
const { chromium } = require('playwright');

const { createAppServer } = require('../server.js');

/**
 * 功能：启动集成测试所需的本地应用服务。
 * 参数：dataFile string，测试专用数据库文件。
 * 返回：Promise<object>，包含 server 和 origin。
 */
function startTestServer(dataFile) {
  const rootDir = path.resolve(__dirname, '..');
  const server = createAppServer({ rootDir, dataFile });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({
        server,
        origin: `http://127.0.0.1:${address.port}`
      });
    });
  });
}

test('design save flow persists record, shows toast, restores after reload, and renders designs list', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'zen-design-save-'));
  const dataFile = path.join(tempDir, 'design-records.json');
  await fs.writeFile(dataFile, JSON.stringify({ designs: [] }, null, 2), 'utf8');

  const { server, origin } = await startTestServer(dataFile);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

  try {
    await page.goto(`${origin}/#/sandbox`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelectorAll('[data-sandbox-slot-index]').length === 90);

    const cards = page.locator('.sandbox-bead-item');
    await cards.nth(0).click();
    await cards.nth(1).click();
    await page.waitForFunction(() => window.__sandboxState && window.__sandboxState.beads.length === 2);

    await page.locator('#sandbox-btn-save-design').click();
    await page.waitForSelector('#design-save-toast');

    const toastText = await page.locator('#design-save-toast').innerText();
    assert.match(toastText, /保存成功/);
    assert.match(toastText, /数量：2 颗/);
    assert.match(toastText, /白水晶A/);

    const cachedRecord = await page.evaluate(() => {
      const raw = window.localStorage.getItem('zen-design-save-cache-v1');
      return raw ? JSON.parse(raw).records[0] : null;
    });
    assert.equal(cachedRecord.beadCount, 2);
    assert.equal(cachedRecord.route, '/sandbox');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.body.getAttribute('data-route') === '/sandbox');
    await page.waitForFunction(() => window.__sandboxState && window.__sandboxState.beads.length === 2);

    const restored = await page.evaluate(() => ({
      count: window.__sandboxState.beads.length,
      names: window.__sandboxState.beads.map((item) => item.name)
    }));
    assert.equal(restored.count, 2);
    assert.deepEqual(restored.names, ['白水晶A', '白水晶AA']);

    await page.goto(`${origin}/#/designs`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelectorAll('[data-design-record-id]').length >= 1);

    const designCard = await page.evaluate(() => {
      const card = document.querySelector('[data-design-record-id]');
      return {
        title: card?.querySelector('h3')?.textContent || '',
        meta: card?.querySelectorAll('p')[0]?.textContent || ''
      };
    });
    assert.match(designCard.title, /沙盒设计/);
    assert.match(designCard.meta, /共 2 颗/);
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});
