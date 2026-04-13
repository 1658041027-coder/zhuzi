const test = require('node:test');
const assert = require('node:assert/strict');

const {
  createWorkshopMetricConfig,
  normalizeWorkshopBeadMeta,
  computeWorkshopMetricTotals,
  resolveWorkshopMetricRule,
  buildWorkshopMetricDisplay,
  roundTo
} = require('../scripts/workshop-display-metrics.js');

test('normalizeWorkshopBeadMeta returns normalized numeric values', () => {
  const result = normalizeWorkshopBeadMeta({ diameterMm: '6.00', priceYuan: '0.20' });
  assert.deepEqual(result, { diameterMm: 6, priceYuan: 0.2 });
});

test('normalizeWorkshopBeadMeta rejects invalid and negative input', () => {
  assert.equal(normalizeWorkshopBeadMeta({ diameterMm: 'abc', priceYuan: 1 }), null);
  assert.equal(normalizeWorkshopBeadMeta({ diameterMm: 6, priceYuan: -1 }), null);
});

test('computeWorkshopMetricTotals sums normal bead data with precision under 0.01', () => {
  const totals = computeWorkshopMetricTotals([
    { diameterMm: 6, priceYuan: 0.1 },
    { diameterMm: 6, priceYuan: 0.2 },
    { diameterMm: 8, priceYuan: 4.35 }
  ]);

  assert.equal(Math.abs(totals.priceYuan - 4.65) < 0.01, true);
  assert.equal(Math.abs(totals.diameterMm - 20) < 0.01, true);
  assert.equal(Math.abs(totals.handCircumferenceCm - 2) < 0.01, true);
  assert.equal(totals.hasInvalidData, false);
});

test('computeWorkshopMetricTotals marks invalid input and preserves valid sums', () => {
  const totals = computeWorkshopMetricTotals([
    { diameterMm: 6, priceYuan: 1.25 },
    { diameterMm: 'bad', priceYuan: 3 }
  ]);

  assert.equal(totals.validCount, 1);
  assert.equal(totals.invalidCount, 1);
  assert.equal(totals.hasInvalidData, true);
  assert.equal(totals.priceYuan, 1.25);
  assert.equal(totals.diameterMm, 6);
});

test('resolveWorkshopMetricRule supports combined diameter and price intervals', () => {
  const config = createWorkshopMetricConfig();
  const metrics = {
    diameterMm: 52,
    handCircumferenceCm: 5.2,
    priceYuan: 21,
    hasInvalidData: false
  };

  const rule = resolveWorkshopMetricRule(metrics, config);
  assert.equal(rule.id, 'diameter-and-price-emphasis');
});

test('buildWorkshopMetricDisplay returns placeholders for invalid data', () => {
  const display = buildWorkshopMetricDisplay(
    {
      diameterMm: 0,
      handCircumferenceCm: 0,
      priceYuan: 0,
      hasInvalidData: true
    },
    createWorkshopMetricConfig()
  );

  assert.equal(display.priceText, '¥ --');
  assert.equal(display.handText, '--cm');
  assert.equal(display.priceTone, 'placeholder');
  assert.equal(display.handTone, 'placeholder');
});

test('buildWorkshopMetricDisplay formats normal and boundary values', () => {
  const display = buildWorkshopMetricDisplay(
    {
      diameterMm: 36,
      handCircumferenceCm: 3.6,
      priceYuan: 10,
      hasInvalidData: false
    },
    createWorkshopMetricConfig()
  );

  assert.equal(display.priceText, '¥ 10');
  assert.equal(display.handText, '3.6cm');
  assert.equal(display.priceTone, 'premium');
  assert.equal(display.handTone, 'comfort');
});

test('roundTo keeps precision error below 0.01 for floating point sums', () => {
  const result = roundTo(0.1 + 0.2, 2);
  assert.equal(Math.abs(result - 0.3) < 0.01, true);
});
