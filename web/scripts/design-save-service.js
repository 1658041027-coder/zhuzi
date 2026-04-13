(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
    return;
  }

  root.DesignSaveService = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const CACHE_STORAGE_KEY = 'zen-design-save-cache-v1';
  const PENDING_STORAGE_KEY = 'zen-design-save-pending-v1';
  const ROUTE_LABELS = {
    '/': '工坊设计',
    '/sandbox': '沙盒设计'
  };

  /**
   * 功能：安全解析 JSON 字符串，避免缓存损坏导致运行时报错。
   * 参数：text string，需要解析的 JSON 文本；fallback any，解析失败时的回退值。
   * 返回：any，解析结果或回退值。
   */
  function safeJsonParse(text, fallback) {
    if (typeof text !== 'string' || !text.trim()) {
      return fallback;
    }

    try {
      return JSON.parse(text);
    } catch (error) {
      return fallback;
    }
  }

  /**
   * 功能：生成稳定且足够唯一的设计记录 ID。
   * 参数：prefix string，记录前缀。
   * 返回：string，新的记录 ID。
   */
  function createRecordId(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  /**
   * 功能：将时间戳格式化为便于展示的中文时间。
   * 参数：timestamp string|number|Date，目标时间。
   * 返回：string，格式化后的时间字符串。
   */
  function formatDesignTimestamp(timestamp) {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) {
      return '--';
    }

    const pad = (value) => String(value).padStart(2, '0');
    return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  /**
   * 功能：对珠子名称列表去重并按原顺序输出。
   * 参数：beads Array，珠子数组。
   * 返回：Array，去重后的名称列表。
   */
  function collectBeadNames(beads) {
    const names = [];
    const seen = new Set();

    (Array.isArray(beads) ? beads : []).forEach((bead) => {
      const name = typeof bead?.name === 'string' ? bead.name.trim() : '';
      if (!name || seen.has(name)) {
        return;
      }
      seen.add(name);
      names.push(name);
    });

    return names;
  }

  /**
   * 功能：将珠子名称列表压缩为简短展示文案。
   * 参数：names Array，名称列表；limit number，最多显示条目数。
   * 返回：string，压缩后的名称文案。
   */
  function buildBeadNameSummary(names, limit) {
    const safeNames = Array.isArray(names) ? names.filter(Boolean) : [];
    const max = Number.isFinite(limit) ? Math.max(1, limit) : 4;
    if (safeNames.length <= max) {
      return safeNames.join('、');
    }

    const displayed = safeNames.slice(0, max).join('、');
    return `${displayed} 等${safeNames.length}种`;
  }

  /**
   * 功能：根据路由和珠子摘要自动生成设计名称。
   * 参数：route string，设计来源路由；names Array，珠子名称列表；updatedAt string，更新时间。
   * 返回：string，设计名称。
   */
  function buildDesignName(route, names, updatedAt) {
    const routeLabel = ROUTE_LABELS[route] || '珠子设计';
    if (Array.isArray(names) && names.length > 0) {
      return `${routeLabel} - ${buildBeadNameSummary(names, 2)}`;
    }

    return `${routeLabel} - ${formatDesignTimestamp(updatedAt)}`;
  }

  /**
   * 功能：规范化单颗珠子的保存结构，保证字段完整稳定。
   * 参数：bead object，原始珠子数据；index number，珠子索引。
   * 返回：object，规范化后的珠子对象。
   */
  function normalizeSavedBead(bead, index) {
    const rotationDeg = Number.isFinite(bead?.rotationDeg) ? bead.rotationDeg : 0;
    const sizeMm = Number.isFinite(bead?.sizeMm) ? bead.sizeMm : null;
    const priceYuan = Number.isFinite(bead?.priceYuan) ? bead.priceYuan : null;

    return {
      id: bead?.id ?? index + 1,
      code: bead?.code || '',
      name: bead?.name || `珠子${index + 1}`,
      type: bead?.type || 'round-bead',
      color: bead?.color || 'unknown',
      sizeMm,
      position: {
        x: Number.isFinite(bead?.position?.x) ? bead.position.x : 0,
        y: Number.isFinite(bead?.position?.y) ? bead.position.y : 0
      },
      positionRatio: {
        x: Number.isFinite(bead?.positionRatio?.x) ? bead.positionRatio.x : 0,
        y: Number.isFinite(bead?.positionRatio?.y) ? bead.positionRatio.y : 0
      },
      slotIndex: Number.isInteger(bead?.slotIndex) ? bead.slotIndex : null,
      rotationDeg,
      material: bead?.material || 'unknown',
      imageSrc: bead?.imageSrc || '',
      custom: {
        text: bead?.custom?.text || '',
        pattern: bead?.custom?.pattern || ''
      },
      attributes: {
        diameterMm: sizeMm,
        priceYuan,
        sourceRoute: bead?.attributes?.sourceRoute || '',
        arrangementMode: bead?.attributes?.arrangementMode || '',
        inPlate: bead?.attributes?.inPlate === true
      }
    };
  }

  /**
   * 功能：按更新时间倒序排序设计记录。
   * 参数：records Array，设计记录列表。
   * 返回：Array，新的排序后数组。
   */
  function sortDesignRecords(records) {
    return (Array.isArray(records) ? records : [])
      .slice()
      .sort((left, right) => {
        const leftTime = new Date(left?.updatedAt || 0).getTime();
        const rightTime = new Date(right?.updatedAt || 0).getTime();
        return rightTime - leftTime;
      });
  }

  /**
   * 功能：基于当前珠子数组创建完整设计记录。
   * 参数：input object，包含 route、designName、beads 等保存上下文。
   * 返回：object，完整设计记录。
   */
  function createDesignRecord(input) {
    const route = input?.route === '/sandbox' ? '/sandbox' : '/';
    const updatedAt = input?.updatedAt || new Date().toISOString();
    const normalizedBeads = (Array.isArray(input?.beads) ? input.beads : []).map(normalizeSavedBead);
    const beadNames = collectBeadNames(normalizedBeads);

    return {
      id: input?.id || createRecordId(route === '/sandbox' ? 'sandbox' : 'workshop'),
      userId: Number.isInteger(input?.userId) ? input.userId : 0,
      route,
      routeLabel: ROUTE_LABELS[route] || '珠子设计',
      designName: (typeof input?.designName === 'string' && input.designName.trim()) || buildDesignName(route, beadNames, updatedAt),
      beadCount: normalizedBeads.length,
      beadNames,
      beadNameSummary: buildBeadNameSummary(beadNames, 4),
      coverImage: (typeof input?.coverImage === 'string' && input.coverImage) || normalizedBeads[0]?.imageSrc || '',
      containerIndex: typeof input?.containerIndex === 'number' ? input.containerIndex : 0,
      isPublic: input?.isPublic === true,
      purchaseCount: Number.isInteger(input?.purchaseCount) ? input.purchaseCount : 0,
      updatedAt,
      beads: normalizedBeads
    };
  }

  /**
   * 功能：读取本地缓存中的设计记录状态。
   * 参数：storage Storage，对应的浏览器存储对象。
   * 返回：object，规范化后的缓存状态。
   */
  function readCacheState(storage) {
    const rawState = safeJsonParse(storage?.getItem?.(CACHE_STORAGE_KEY), {});
    const records = sortDesignRecords(rawState?.records || []);
    const latestByRoute = typeof rawState?.latestByRoute === 'object' && rawState.latestByRoute
      ? rawState.latestByRoute
      : {};

    return { records, latestByRoute };
  }

  /**
   * 功能：写回设计记录缓存，并限制缓存数量避免无限增长。
   * 参数：storage Storage，对应的浏览器存储对象；state object，待写入状态。
   * 返回：object，最终写入的状态。
   */
  function writeCacheState(storage, state) {
    const nextState = {
      records: sortDesignRecords(state?.records || []).slice(0, 30),
      latestByRoute: state?.latestByRoute || {}
    };

    storage?.setItem?.(CACHE_STORAGE_KEY, JSON.stringify(nextState));
    return nextState;
  }

  /**
   * 功能：将单条设计记录写入本地缓存并刷新最近记录映射。
   * 参数：storage Storage，对应的浏览器存储对象；record object，设计记录。
   * 返回：object，更新后的缓存状态。
   */
  function upsertCachedRecord(storage, record) {
    const cacheState = readCacheState(storage);
    const records = cacheState.records.filter((item) => item.id !== record.id);
    records.unshift(record);
    cacheState.latestByRoute[record.route] = record.id;
    return writeCacheState(storage, {
      records,
      latestByRoute: cacheState.latestByRoute
    });
  }

  /**
   * 功能：获取缓存中的设计记录列表。
   * 参数：storage Storage，对应的浏览器存储对象。
   * 返回：Array，缓存设计记录。
   */
  function getCachedRecords(storage) {
    return readCacheState(storage).records;
  }

  /**
   * 功能：获取指定路由的最近一条缓存设计记录。
   * 参数：storage Storage，对应的浏览器存储对象；route string，可选目标路由。
   * 返回：object|null，最近记录或 null。
   */
  function getLatestCachedRecord(storage, route) {
    const cacheState = readCacheState(storage);
    if (route && cacheState.latestByRoute[route]) {
      return cacheState.records.find((item) => item.id === cacheState.latestByRoute[route]) || null;
    }

    return cacheState.records[0] || null;
  }

  /**
   * 功能：从缓存中删除指定设计记录。
   * 参数：storage Storage，对应的浏览器存储对象；recordId string，记录 ID。
   * 返回：object，更新后的缓存状态。
   */
  function removeCachedRecord(storage, recordId) {
    const cacheState = readCacheState(storage);
    const records = cacheState.records.filter((item) => item.id !== recordId);
    const latestByRoute = { ...cacheState.latestByRoute };

    Object.keys(latestByRoute).forEach((route) => {
      if (latestByRoute[route] === recordId) {
        latestByRoute[route] = records.find((item) => item.route === route)?.id || '';
      }
    });

    return writeCacheState(storage, {
      records,
      latestByRoute
    });
  }

  /**
   * 功能：读取待重试的离线保存队列。
   * 参数：storage Storage，对应的浏览器存储对象。
   * 返回：Array，待处理记录数组。
   */
  function getPendingQueue(storage) {
    return safeJsonParse(storage?.getItem?.(PENDING_STORAGE_KEY), []);
  }

  /**
   * 功能：写回待重试的离线保存队列。
   * 参数：storage Storage，对应的浏览器存储对象；records Array，待写入队列。
   * 返回：Array，最终写入的队列。
   */
  function setPendingQueue(storage, records) {
    const safeRecords = Array.isArray(records) ? records.slice(0, 10) : [];
    storage?.setItem?.(PENDING_STORAGE_KEY, JSON.stringify(safeRecords));
    return safeRecords;
  }

  /**
   * 功能：向离线队列追加一条待重试设计记录。
   * 参数：storage Storage，对应的浏览器存储对象；record object，待排队记录。
   * 返回：Array，更新后的队列。
   */
  function enqueuePendingRecord(storage, record) {
    const queue = getPendingQueue(storage).filter((item) => item?.id !== record.id);
    queue.unshift(record);
    return setPendingQueue(storage, queue);
  }

  /**
   * 功能：等待指定毫秒数后继续执行，用于重试退避。
   * 参数：durationMs number，等待时长。
   * 返回：Promise<void>，延时完成后 resolve。
   */
  function delay(durationMs) {
    return new Promise((resolve) => {
      setTimeout(resolve, durationMs);
    });
  }

  /**
   * 功能：对单次网络请求附加超时控制。
   * 参数：requestFactory Function，发起请求的工厂函数；timeoutMs number，超时时长。
   * 返回：Promise<Response>，请求响应结果。
   */
  async function withTimeout(requestFactory, timeoutMs) {
    const safeTimeoutMs = Math.max(50, timeoutMs || 3000);
    const timeoutError = new Error('请求超时，请检查网络后重试');

    if (typeof AbortController !== 'function') {
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(timeoutError), safeTimeoutMs);
      });
      return Promise.race([requestFactory(), timeoutPromise]);
    }

    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), safeTimeoutMs);

    try {
      return await requestFactory(controller.signal);
    } catch (error) {
      if (error?.name === 'AbortError') {
        throw timeoutError;
      }
      throw error;
    } finally {
      clearTimeout(timerId);
    }
  }

  // 帮助函数：获取正确的 API 基础路径（兼容分离部署）
  function getApiBaseUrl() {
    const host = window.location.hostname;
    const port = window.location.port;
    if (port === '8123' || port === '5500') {
      return `http://${host}:8081`;
    }
    return '';
  }

  /**
   * 功能：通过带重试的 API 请求将设计记录持久化到后端。
   * 参数：options object，包含 endpoint、record、fetchImpl、timeoutMs、retries、retryDelayMs。
   * 返回：Promise<object>，服务端返回的保存结果。
   */
  async function persistDesignRecord(options) {
    const endpoint = options?.endpoint || `${getApiBaseUrl()}/api/designs/save`;
    const record = options?.record;
    const fetchImpl = options?.fetchImpl;
    const retries = Math.max(0, options?.retries ?? 2);
    const retryDelayMs = Math.max(40, options?.retryDelayMs ?? 80);
    const timeoutMs = Math.max(80, options?.timeoutMs ?? 3000);

    if (!record) {
      throw new Error('缺少可保存的设计记录');
    }
    if (typeof fetchImpl !== 'function') {
      throw new Error('当前环境不支持保存请求');
    }

    let latestError = null;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        const response = await withTimeout((signal) => fetchImpl(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(record),
          signal
        }), timeoutMs);

        if (!response?.ok) {
          throw new Error(`保存失败(${response?.status || 500})`);
        }

        const payload = await response.json();
        return payload;
      } catch (error) {
        latestError = error;
        if (attempt >= retries) {
          break;
        }
        await delay(retryDelayMs * (attempt + 1));
      }
    }

    throw latestError || new Error('保存失败，请稍后重试');
  }

  /**
   * 功能：从后端读取全部设计记录并按更新时间倒序返回。
   * 参数：options object，包含 endpoint、fetchImpl、timeoutMs。
   * 返回：Promise<Array>，设计记录数组。
   */
  async function fetchDesignRecords(options) {
    const endpoint = options?.endpoint || `${getApiBaseUrl()}/api/designs`;
    const fetchImpl = options?.fetchImpl;
    const timeoutMs = Math.max(80, options?.timeoutMs ?? 3000);
    if (typeof fetchImpl !== 'function') {
      return [];
    }

    const response = await withTimeout((signal) => fetchImpl(endpoint, { signal }), timeoutMs);
    if (!response?.ok) {
      throw new Error('读取设计记录失败');
    }

    const payload = await response.json();
    return sortDesignRecords(Array.isArray(payload?.designs) ? payload.designs : []);
  }

  /**
   * 功能：从后端读取指定路由的最近一条设计记录。
   * 参数：options object，包含 route、endpoint、fetchImpl、timeoutMs。
   * 返回：Promise<object|null>，最近设计记录或 null。
   */
  async function fetchLatestDesign(options) {
    const route = options?.route;
    const endpoint = route ? `${getApiBaseUrl()}/api/designs/latest?route=${encodeURIComponent(route)}` : `${getApiBaseUrl()}/api/designs/latest`;
    const fetchImpl = options?.fetchImpl;
    const timeoutMs = Math.max(80, options?.timeoutMs ?? 3000);
    if (typeof fetchImpl !== 'function') {
      return null;
    }

    const response = await withTimeout((signal) => fetchImpl(endpoint, { signal }), timeoutMs);
    if (!response?.ok) {
      throw new Error('读取最新设计失败');
    }

    const payload = await response.json();
    return payload?.design || null;
  }

  /**
   * 功能：从后端删除指定设计记录。
   * 参数：options object，包含 recordId、endpoint、fetchImpl、timeoutMs。
   * 返回：Promise<object>，删除结果。
   */
  async function deleteDesignRecord(options) {
    const recordId = options?.recordId;
    const endpoint = options?.endpoint || `${getApiBaseUrl()}/api/designs/${encodeURIComponent(recordId)}`;
    const fetchImpl = options?.fetchImpl;
    const timeoutMs = Math.max(80, options?.timeoutMs ?? 3000);
    if (!recordId) {
      throw new Error('缺少待删除记录');
    }
    if (typeof fetchImpl !== 'function') {
      throw new Error('当前环境不支持删除请求');
    }

    const response = await withTimeout((signal) => fetchImpl(endpoint, {
      method: 'DELETE',
      signal
    }), timeoutMs);

    if (!response?.ok) {
      throw new Error('删除设计失败');
    }

    return response.json();
  }

  return {
    CACHE_STORAGE_KEY,
    PENDING_STORAGE_KEY,
    ROUTE_LABELS,
    createDesignRecord,
    formatDesignTimestamp,
    buildDesignName,
    buildBeadNameSummary,
    sortDesignRecords,
    readCacheState,
    writeCacheState,
    upsertCachedRecord,
    getCachedRecords,
    getLatestCachedRecord,
    removeCachedRecord,
    getPendingQueue,
    setPendingQueue,
    enqueuePendingRecord,
    persistDesignRecord,
    fetchDesignRecords,
    fetchLatestDesign,
    deleteDesignRecord
  };
});
