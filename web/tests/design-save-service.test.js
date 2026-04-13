const test = require('node:test');
const assert = require('node:assert/strict');

const {
  createDesignRecord,
  upsertCachedRecord,
  getLatestCachedRecord,
  persistDesignRecord
} = require('../scripts/design-save-service.js');

/**
 * 功能：创建一个最小可用的内存版 Storage，用于单元测试。
 * 参数：无。
 * 返回：object，具备 getItem/setItem 的存储对象。
 */
function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    }
  };
}

test('createDesignRecord serializes bead summary for sandbox design', () => {
  const record = createDesignRecord({
    route: '/sandbox',
    beads: [
      {
        code: 'white-crystal-a',
        name: '白水晶A',
        type: 'round-bead',
        color: 'white',
        sizeMm: 6,
        position: { x: 10, y: 12 },
        positionRatio: { x: 0.2, y: 0.3 },
        slotIndex: 0,
        material: 'crystal',
        imageSrc: 'https://example.com/a.png',
        custom: { text: '', pattern: '' },
        attributes: { diameterMm: 6, priceYuan: 0.2, sourceRoute: '/sandbox', arrangementMode: 'slot-grid', inPlate: true }
      },
      {
        code: 'white-agate',
        name: '白阿塞',
        type: 'round-bead',
        color: 'white',
        sizeMm: 6,
        position: { x: 20, y: 22 },
        positionRatio: { x: 0.4, y: 0.5 },
        slotIndex: 1,
        material: 'stone',
        imageSrc: 'https://example.com/b.png',
        custom: { text: '', pattern: '' },
        attributes: { diameterMm: 6, priceYuan: 4, sourceRoute: '/sandbox', arrangementMode: 'slot-grid', inPlate: true }
      }
    ],
    updatedAt: '2026-04-09T10:00:00.000Z'
  });

  assert.equal(record.route, '/sandbox');
  assert.equal(record.beadCount, 2);
  assert.deepEqual(record.beadNames, ['白水晶A', '白阿塞']);
  assert.equal(record.beadNameSummary, '白水晶A、白阿塞');
  assert.equal(record.coverImage, 'https://example.com/a.png');
});

test('upsertCachedRecord keeps latest record by route', () => {
  const storage = createMemoryStorage();
  const workshopRecord = createDesignRecord({
    id: 'workshop-1',
    route: '/',
    beads: [{ name: '白水晶A' }],
    updatedAt: '2026-04-09T09:00:00.000Z'
  });
  const sandboxRecord = createDesignRecord({
    id: 'sandbox-1',
    route: '/sandbox',
    beads: [{ name: '白阿塞' }],
    updatedAt: '2026-04-09T10:00:00.000Z'
  });

  upsertCachedRecord(storage, workshopRecord);
  upsertCachedRecord(storage, sandboxRecord);

  assert.equal(getLatestCachedRecord(storage, '/').id, 'workshop-1');
  assert.equal(getLatestCachedRecord(storage, '/sandbox').id, 'sandbox-1');
});

test('persistDesignRecord retries on transient failure and finally succeeds', async () => {
  let attempt = 0;
  const fetchImpl = async () => {
    attempt += 1;
    if (attempt < 3) {
      throw new Error('network down');
    }

    return {
      ok: true,
      async json() {
        return {
          ok: true,
          design: {
            id: 'sandbox-1'
          }
        };
      }
    };
  };

  const result = await persistDesignRecord({
    record: createDesignRecord({
      id: 'sandbox-1',
      route: '/sandbox',
      beads: [{ name: '白水晶A' }]
    }),
    fetchImpl,
    retries: 2,
    retryDelayMs: 1,
    timeoutMs: 100
  });

  assert.equal(attempt, 3);
  assert.equal(result.design.id, 'sandbox-1');
});
