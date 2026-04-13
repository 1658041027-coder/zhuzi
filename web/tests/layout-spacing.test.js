const { test } = require('node:test');
const assert = require('node:assert');
const { chromium } = require('playwright');

test('Workshop layout: main and panel header spacing', async (t) => {
  const browser = await chromium.launch();
  
  const checkSpacing = async (width, height, minExpectedGap) => {
    const page = await browser.newPage();
    await page.setViewportSize({ width, height });
    // Load the main index to apply full CSS properly
    await page.goto('http://127.0.0.1:8123/', { waitUntil: 'networkidle' });
    
    await page.waitForTimeout(1000);

    const tbRect = await page.evaluate(() => document.querySelector('.workshop-toolbar').getBoundingClientRect());
    const inputRect = await page.evaluate(() => document.querySelector('.workshop-panel-header input').getBoundingClientRect());
    
    const gap = inputRect.top - tbRect.bottom;
    console.log('Viewport ' + width + 'x' + height + ': gap is ' + gap + 'px (Expected >= ' + minExpectedGap + 'px)');
    
    assert.ok(gap >= minExpectedGap, 'Gap ' + gap + 'px should be >= ' + minExpectedGap + 'px on ' + width + 'x' + height);
    await page.close();
  };

  await checkSpacing(390, 1024, 16);
  await checkSpacing(390, 901, 16);
  await checkSpacing(390, 844, 16);

  await browser.close();
});