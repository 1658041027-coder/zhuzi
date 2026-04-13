const test = require('node:test');
const assert = require('node:assert/strict');

const {
  CACHE_KEY,
  CACHE_TTL_MS,
  TRANSPARENT_PIXEL,
  normalizeBeadConfigItem,
  readCachedBeadConfigs,
  writeCachedBeadConfigs,
  resolveCssColorValue,
  resolveBeadImagePixelSize,
  resolveEndpoint,
  createSlotMarkup,
  loadBeadConfigData,
  resolveLang
} = require('../scripts/bead-config-runtime.js');

/**
 * 功能：创建内存版 localStorage 替身，便于测试缓存读写逻辑。
 * 参数：initial object，可选初始键值表。
 * 返回：object，兼容 Storage 的最小实现。
 */
function createStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, String(value));
    },
    removeItem(key) {
      data.delete(key);
    }
  };
}

test('normalizeBeadConfigItem keeps valid payload and rounds size to one decimal', () => {
  const result = normalizeBeadConfigItem({
    id: 1,
    type: '水晶',
    name: '白水晶',
    color: '#ffffff',
    size: '6.04',
    imageUrl: 'https://cdn.example.com/a.png',
    i18n: { zh: '水晶', en: 'Crystal' }
  });

  assert.deepEqual(result, {
    id: 1,
    type: '水晶',
    name: '白水晶',
    color: '#ffffff',
    size: 6,
    imageUrl: 'https://cdn.example.com/a.png',
    updatedAt: '',
    i18n: {
      zh: '水晶',
      en: 'Crystal'
    }
  });
});

test('normalizeBeadConfigItem rejects incomplete config rows', () => {
  assert.equal(normalizeBeadConfigItem({ id: 0 }), null);
  assert.equal(normalizeBeadConfigItem({ id: 1, type: '水晶', name: '白水晶', color: '', size: 6, imageUrl: 'https://a.com' }), null);
  assert.equal(normalizeBeadConfigItem({ id: 1, type: '水晶', name: '', color: '#fff', size: 6, imageUrl: 'https://a.com' }), null);
  assert.equal(normalizeBeadConfigItem({ id: 1, type: '水晶', name: '白水晶', color: '#fff', size: 0, imageUrl: 'https://a.com' }), null);
});

test('writeCachedBeadConfigs and readCachedBeadConfigs persist valid cache within 24h', () => {
  const storage = createStorage();
  writeCachedBeadConfigs(storage, {
    items: [
      { id: 1, type: '水晶', name: '白水晶', color: '#fff', size: 6, imageUrl: 'https://cdn.example.com/a.png' }
    ]
  }, 1000);

  const cached = readCachedBeadConfigs(storage, 1000 + CACHE_TTL_MS - 1);
  assert.equal(cached.items.length, 1);
  assert.equal(cached.items[0].type, '水晶');
});

test('readCachedBeadConfigs expires cache after 24h', () => {
  const storage = createStorage({
    [CACHE_KEY]: JSON.stringify({
      cachedAt: 1000,
      items: [
        { id: 1, type: '水晶', name: '白水晶', color: '#fff', size: 6, imageUrl: 'https://cdn.example.com/a.png' }
      ]
    })
  });

  assert.equal(readCachedBeadConfigs(storage, 1000 + CACHE_TTL_MS + 1), null);
});

test('resolveCssColorValue supports direct CSS values and localized color aliases', () => {
  assert.equal(resolveCssColorValue('#abcdef'), '#abcdef');
  assert.equal(resolveCssColorValue('rgb(1, 2, 3)'), 'rgb(1, 2, 3)');
  assert.equal(resolveCssColorValue('白色系'), '#F7F7F2');
  assert.equal(resolveCssColorValue('green'), '#7D8C6B');
});

test('resolveBeadImagePixelSize keeps bigger mm values visually larger', () => {
  assert.ok(resolveBeadImagePixelSize(12, 'tab') > resolveBeadImagePixelSize(6, 'tab'));
  assert.ok(resolveBeadImagePixelSize(12, 'sidebar') > resolveBeadImagePixelSize(6, 'sidebar'));
});

test('createSlotMarkup emits lazy image placeholder and size text', () => {
  const markup = createSlotMarkup({
    id: 1,
    type: '水晶',
    name: '白水晶',
    color: '#fff',
    size: 6,
    imageUrl: 'https://cdn.example.com/a.png',
    i18n: { zh: '水晶', en: 'Crystal' }
  }, 'zh', 'tab');

  assert.match(markup, /data-src="https:\/\/cdn\.example\.com\/a\.png"/);
  assert.match(markup, new RegExp(TRANSPARENT_PIXEL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(markup, /6\.0mm/);
});

test('loadBeadConfigData returns remote data and writes cache on success', async () => {
  const storage = createStorage();
  let requestCount = 0;

  const result = await loadBeadConfigData({
    storage,
    fetchImpl: async () => {
      requestCount += 1;
      return {
        ok: true,
        async json() {
          return {
            items: [
              { id: 1, type: '水晶', name: '白水晶', color: '#fff', size: 6, imageUrl: 'https://cdn.example.com/a.png' }
            ]
          };
        }
      };
    }
  });

  assert.equal(requestCount, 1);
  assert.equal(result.source, 'remote');
  assert.notEqual(storage.getItem(CACHE_KEY), null);
});

test('loadBeadConfigData retries three times then falls back to cache', async () => {
  const storage = createStorage({
    [CACHE_KEY]: JSON.stringify({
      cachedAt: Date.now(),
      items: [
        { id: 2, type: '沉香', name: '沉香珠', color: '#8B5E3C', size: 8, imageUrl: 'https://cdn.example.com/b.png' }
      ]
    })
  });
  let requestCount = 0;

  const result = await loadBeadConfigData({
    storage,
    retries: 2,
    fetchImpl: async () => {
      requestCount += 1;
      throw new Error('network down');
    }
  });

  assert.equal(requestCount, 3);
  assert.equal(result.source, 'cache');
  assert.equal(result.items[0].type, '沉香');
});

test('resolveLang defaults to zh and supports english preference', () => {
  assert.equal(resolveLang(createStorage()), 'zh');
  assert.equal(resolveLang(createStorage({ 'zhuzi-h5-lang': 'en-US' })), 'en');
});

test('resolveEndpoint falls back to backend port for split local dev', () => {
  assert.equal(resolveEndpoint(), 'http://127.0.0.1:8081/api/beads/config');
  assert.equal(resolveEndpoint('http://localhost:9000/api/beads/config'), 'http://localhost:9000/api/beads/config');
});
