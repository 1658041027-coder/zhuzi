const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
const os = require('node:os');
const { chromium } = require('playwright');
const { createAppServer } = require('../server.js');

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

test('navigation from inspiration to sandbox/workshop preserves state and route', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'zen-nav-test-'));
  const dataFile = path.join(tempDir, 'design-records.json');
  
  // 预置两个公开的设计方案：一个沙盒，一个工坊
  const sandboxRecord = {
    id: 'test-sandbox-id',
    route: '/sandbox',
    routeLabel: '沙盒设计',
    designName: '测试沙盒方案',
    beadCount: 2,
    beads: [
        { id: 'b1', name: '珠子1', x: 100, y: 100 },
        { id: 'b2', name: '珠子2', x: 200, y: 200 }
    ],
    isPublic: true,
    updatedAt: new Date().toISOString()
  };
  
  const workshopRecord = {
    id: 'test-workshop-id',
    route: '/',
    routeLabel: '工坊设计',
    designName: '测试工坊方案',
    beadCount: 1,
    beads: [
        { id: 'w1', name: '工坊珠子', x: 150, y: 150 }
    ],
    isPublic: true,
    updatedAt: new Date().toISOString()
  };

  await fs.writeFile(dataFile, JSON.stringify({ designs: [sandboxRecord, workshopRecord] }, null, 2), 'utf8');

  const { server, origin } = await startTestServer(dataFile);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

  try {
    // 0. 设置 API 基础路径
    await page.addInitScript((origin) => {
      window.__ZHUZI_API_BASE__ = origin;
    }, origin);

    // 1. 进入灵感页面
    await page.goto(`${origin}/#/inspiration`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-design-record-id="test-sandbox-id"]');
    
    // 2. 点击沙盒设计卡片
    const sandboxCard = page.locator('div[data-design-record-id="test-sandbox-id"]');
    await sandboxCard.click();
    
    // 3. 验证是否跳转到沙盒路由，且数据已加载
    await page.waitForFunction(() => window.location.hash === '#/sandbox');
    await page.waitForFunction(() => document.body.getAttribute('data-route') === '/sandbox');
    await page.waitForFunction(() => window.__sandboxState && window.__sandboxState.beads.length === 2);
    
    const sandboxNames = await page.evaluate(() => window.__sandboxState.beads.map(b => b.name));
    assert.deepEqual(sandboxNames, ['珠子1', '珠子2']);

    // 4. 返回灵感页面
    await page.goto(`${origin}/#/inspiration`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('div[data-design-record-id="test-workshop-id"]');

    // 5. 点击工坊设计卡片
    const workshopCard = page.locator('div[data-design-record-id="test-workshop-id"]');
    await workshopCard.click();

    // 6. 验证是否跳转到工坊路由，且数据已加载
    await page.waitForFunction(() => window.location.hash === '#/');
    await page.waitForFunction(() => document.body.getAttribute('data-route') === '/');
    // 注意：工坊页面的珠子在 activeBeads 中
    await page.waitForFunction(() => window.__activeBeads && window.__activeBeads.length === 1);
    
    const workshopAlts = await page.evaluate(() => window.__activeBeads.map(b => b.element.alt));
    assert.deepEqual(workshopAlts, ['工坊珠子']);

  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});
