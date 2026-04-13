const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
const http = require('node:http');
const { chromium } = require('playwright');

function getMimeType(filePath) {
  if (filePath.endsWith('.html')) return 'text/html; charset=utf-8';
  if (filePath.endsWith('.js')) return 'application/javascript; charset=utf-8';
  if (filePath.endsWith('.css')) return 'text/css; charset=utf-8';
  if (filePath.endsWith('.json')) return 'application/json; charset=utf-8';
  return 'text/plain; charset=utf-8';
}

function createStaticServer(rootDir) {
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      let requestPath = decodeURIComponent(url.pathname);
      if (requestPath === '/' || requestPath === '') {
        requestPath = '/index.html';
      }

      const normalizedPath = path.normalize(requestPath.replace(/^\/+/, ''));
      const absolutePath = path.join(rootDir, normalizedPath);
      const fileContent = await fs.readFile(absolutePath);
      res.writeHead(200, { 'Content-Type': getMimeType(absolutePath) });
      res.end(fileContent);
    } catch (error) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
    }
  });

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

test('sandbox price display counts beads, refreshes on delete/clear, and reacts to catalog updates', async () => {
  const rootDir = path.resolve(__dirname, '..');
  const { server, origin } = await createStaticServer(rootDir);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

  try {
    await page.goto(`${origin}/#/sandbox`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelectorAll('[data-sandbox-slot-index]').length === 90);
    await page.waitForFunction(() => window.__sandboxPriceState && window.__sandboxPriceState.index.size >= 3);

    const initial = await page.evaluate(() => ({
      text: document.getElementById('sandbox-price-display').textContent,
      counts: window.__sandboxPriceState.lastSummary?.countsByKey || {}
    }));
    assert.equal(initial.text, '¥ 0');
    assert.deepEqual(initial.counts, {});

    const cards = page.locator('.sandbox-bead-item');
    await cards.nth(0).click();
    await cards.nth(1).click();
    await cards.nth(1).click();
    await cards.nth(2).click();
    await page.waitForFunction(() => window.__sandboxState.beads.length === 4);
    await page.waitForFunction(() => window.__sandboxPriceState.lastSummary && window.__sandboxPriceState.lastSummary.totalPriceYuan === 14.2);

    const afterAdd = await page.evaluate(() => ({
      text: document.getElementById('sandbox-price-display').textContent,
      tone: document.getElementById('sandbox-price-display').dataset.sandboxPriceTone,
      counts: window.__sandboxPriceState.lastSummary.countsByKey
    }));
    assert.equal(afterAdd.text, '¥ 14.2');
    assert.equal(afterAdd.tone, 'default');
    assert.deepEqual(afterAdd.counts, {
      'white-crystal-a': 1,
      'white-crystal-aa': 2,
      'white-agate': 1
    });

    await page.locator('#sandbox-btn-undo').click();
    await page.waitForFunction(() => window.__sandboxState.beads.length === 3);
    const afterDeleteLast = await page.evaluate(() => ({
      text: document.getElementById('sandbox-price-display').textContent,
      counts: window.__sandboxPriceState.lastSummary.countsByKey
    }));
    assert.equal(afterDeleteLast.text, '¥ 10.2');
    assert.deepEqual(afterDeleteLast.counts, {
      'white-crystal-a': 1,
      'white-crystal-aa': 2
    });

    await page.locator('#btn-clear-beads').click();
    await page.waitForFunction(() => window.__sandboxState.beads.length === 0);
    const afterClear = await page.evaluate(() => ({
      text: document.getElementById('sandbox-price-display').textContent,
      counts: window.__sandboxPriceState.lastSummary.countsByKey
    }));
    assert.equal(afterClear.text, '¥ 0');
    assert.deepEqual(afterClear.counts, {});

    await cards.nth(0).click();
    await page.waitForFunction(() => window.__sandboxState.beads.length === 1);
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('sandbox:price-catalog-updated', {
        detail: {
          catalog: [
            { code: 'white-crystal-a', name: '白水晶A', unitPriceYuan: 3.5 },
            { code: 'white-crystal-aa', name: '白水晶AA', unitPriceYuan: 6 },
            { code: 'white-agate', name: '白阿塞', unitPriceYuan: 4.5 }
          ]
        }
      }));
    });
    await page.waitForFunction(() => window.__sandboxPriceState.lastSummary && window.__sandboxPriceState.lastSummary.totalPriceYuan === 3.5);
    const afterCatalogUpdate = await page.evaluate(() => ({
      text: document.getElementById('sandbox-price-display').textContent,
      total: window.__sandboxPriceState.lastSummary.totalPriceYuan
    }));
    assert.equal(afterCatalogUpdate.text, '¥ 3.5');
    assert.equal(afterCatalogUpdate.total, 3.5);

    await page.evaluate(() => {
      window.__sandboxState.beads[0].code = 'missing-price';
      window.__sandboxState.beads[0].name = '未知珠子';
      window.dispatchEvent(new CustomEvent('sandbox:price-catalog-updated', {
        detail: {
          catalog: [
            { code: 'white-crystal-a', name: '白水晶A', unitPriceYuan: 3.5 }
          ]
        }
      }));
    });
    await page.waitForFunction(() => document.getElementById('sandbox-price-display').textContent === '¥ --');
    const afterInvalid = await page.evaluate(() => ({
      text: document.getElementById('sandbox-price-display').textContent,
      tone: document.getElementById('sandbox-price-display').dataset.sandboxPriceTone
    }));
    assert.equal(afterInvalid.text, '¥ --');
    assert.equal(afterInvalid.tone, 'placeholder');
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
});
