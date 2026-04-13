const test = require('node:test');
const assert = require('node:assert/strict');

const {
  normalizeCatalogEntry,
  normalizeCatalog,
  buildPriceIndex,
  countSandboxBeads,
  computeSandboxPriceSummary,
  buildSandboxPriceDisplay,
  setSandboxPriceCatalog,
  roundMoney
} = require('../scripts/sandbox-price-metrics.js');

test('normalizeCatalogEntry keeps valid backend price entry', () => {
  const entry = normalizeCatalogEntry({
    code: 'white-crystal-a',
    name: '白水晶A',
    unitPriceYuan: '0.2'
  });

  assert.deepEqual(entry, {
    code: 'white-crystal-a',
    name: '白水晶A',
    aliases: [],
    unitPriceYuan: 0.2
  });
});

test('normalizeCatalogEntry rejects invalid backend price entry', () => {
  assert.equal(normalizeCatalogEntry({ code: '', name: '', unitPriceYuan: 1 }), null);
  assert.equal(normalizeCatalogEntry({ code: 'a', name: 'A', unitPriceYuan: -1 }), null);
});

test('countSandboxBeads counts each bead type correctly', () => {
  const counts = countSandboxBeads([
    { code: 'white-crystal-a' },
    { code: 'white-crystal-a' },
    { code: 'white-agate' }
  ]);

  assert.deepEqual(counts.countsByKey, {
    'white-crystal-a': 2,
    'white-agate': 1
  });
  assert.equal(counts.beadCount, 3);
});

test('computeSandboxPriceSummary sums total price with precision under 0.01', () => {
  const index = buildPriceIndex(normalizeCatalog([
    { code: 'white-crystal-a', name: '白水晶A', unitPriceYuan: 0.2 },
    { code: 'white-crystal-aa', name: '白水晶AA', unitPriceYuan: 5 },
    { code: 'white-agate', name: '白阿塞', unitPriceYuan: 4 }
  ]));

  const summary = computeSandboxPriceSummary([
    { code: 'white-crystal-a' },
    { code: 'white-crystal-aa' },
    { code: 'white-crystal-aa' },
    { code: 'white-agate' }
  ], index);

  assert.equal(Math.abs(summary.totalPriceYuan - 14.2) < 0.01, true);
  assert.equal(summary.hasError, false);
});

test('computeSandboxPriceSummary marks missing prices as error', () => {
  const index = buildPriceIndex(normalizeCatalog([
    { code: 'white-crystal-a', name: '白水晶A', unitPriceYuan: 0.2 }
  ]));

  const summary = computeSandboxPriceSummary([
    { code: 'white-crystal-a' },
    { code: 'white-agate' }
  ], index);

  assert.equal(summary.hasError, true);
  assert.deepEqual(summary.missingPriceKeys, ['white-agate']);
});

test('buildSandboxPriceDisplay returns placeholder when price data is missing', () => {
  const display = buildSandboxPriceDisplay({
    countsByKey: {},
    missingPriceKeys: ['white-agate'],
    totalPriceYuan: 0,
    hasError: true
  });

  assert.deepEqual(display, {
    text: '¥ --',
    tone: 'placeholder'
  });
});

test('buildSandboxPriceDisplay marks premium total tone at boundary value', () => {
  const display = buildSandboxPriceDisplay({
    countsByKey: { 'white-crystal-aa': 4 },
    missingPriceKeys: [],
    totalPriceYuan: 20,
    hasError: false
  });

  assert.equal(display.text, '¥ 20');
  assert.equal(display.tone, 'premium');
});

test('setSandboxPriceCatalog normalizes backend catalog for runtime refresh', () => {
  const catalog = setSandboxPriceCatalog([
    { code: 'white-crystal-a', name: '白水晶A', unitPriceYuan: 0.2 },
    { code: 'white-agate', name: '白阿塞', unitPriceYuan: 4 }
  ]);

  assert.equal(catalog.length, 2);
  assert.equal(catalog[1].unitPriceYuan, 4);
});

test('roundMoney keeps floating point precision error below 0.01', () => {
  const result = roundMoney(0.1 + 0.2);
  assert.equal(Math.abs(result - 0.3) < 0.01, true);
});
