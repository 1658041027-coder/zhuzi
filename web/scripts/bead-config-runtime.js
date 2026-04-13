(function(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.BeadConfigRuntime = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function(root) {
  const CACHE_KEY = 'zen-bead-config-cache-v1';
  const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
  const API_PATH = '/api/beads/config';
  const DEFAULT_API_BASE = 'http://127.0.0.1:8081';
  const TRANSPARENT_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=';
  const ERROR_IMAGE = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2NCIgaGVpZ2h0PSI2NCIgdmlld0JveD0iMCAwIDY0IDY0Ij48cmVjdCB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHJ4PSIxNiIgZmlsbD0iI2YzZWVlNyIvPjxwYXRoIGQ9Ik0yMCA0NGwyLTJhNiA2IDAgMCAxIDguNDg1IDBsMS41MTUgMS41MTVhNiA2IDAgMCAwIDguNDg1IDBMNDQgNDBhNiA2IDAgMCAxIDguNDg1IDBsMy41MTUgMy41MTUiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2IzOGI4YiIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48Y2lyY2xlIGN4PSIyNSIgY3k9IjI0IiByPSI0IiBmaWxsPSIjYjM4YjhiIi8+PHBhdGggZD0iTTIwIDIwIDQ0IDQ0IiBzdHJva2U9IiNkODU1NTUiIHN0cm9rZS13aWR0aD0iNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+';
  const DEFAULT_MESSAGES = {
    zh: {
      networkError: '网络异常，请稍后重试',
      retry: '刷新重试',
      cached: '已展示最近一次缓存配置',
      sizeUnit: 'mm'
    },
    en: {
      networkError: 'Network error, please try again later',
      retry: 'Retry',
      cached: 'Showing the latest cached config',
      sizeUnit: 'mm'
    }
  };
  const CSS_COLOR_MAP = {
    white: '#F7F7F2',
    black: '#222222',
    gray: '#B8B8B2',
    grey: '#B8B8B2',
    green: '#7D8C6B',
    purple: '#8B7BAF',
    brown: '#8B5E3C',
    orange: '#EF7A1A',
    gold: '#E6B85C',
    beige: '#C9B58F',
    '白色系': '#F7F7F2',
    '绿色系': '#7D8C6B',
    '紫色系': '#8B7BAF',
    '沉香': '#8B5E3C',
    '菩提': '#C9B58F',
    '水晶': '#F2F4F8',
    '文玩': '#7D8C6B',
    '配饰': '#E6B85C'
  };

  /**
   * 功能：返回当前 H5 使用语言，默认中文。
   * 参数：storage Storage，可选本地存储实例。
   * 返回：string，`zh` 或 `en`。
   */
  function resolveLang(storage) {
    const preferred = storage?.getItem?.('zhuzi-h5-lang') || root?.document?.documentElement?.lang || 'zh-CN';
    return String(preferred).toLowerCase().startsWith('en') ? 'en' : 'zh';
  }

  /**
   * 功能：将任意文本规范化为去首尾空格的字符串。
   * 参数：value any，原始值。
   * 返回：string，规范化后的文本。
   */
  function normalizeText(value) {
    return String(value ?? '').trim();
  }

  /**
   * 功能：解析珠子配置接口地址，兼容同源部署和本地分端口联调。
   * 参数：endpoint string，可选自定义接口地址。
   * 返回：string，最终请求地址。
   */
  function resolveEndpoint(endpoint) {
    const explicit = normalizeText(endpoint);
    if (explicit) {
      return explicit;
    }

    const origin = normalizeText(root?.location?.origin);
    if (origin && /:8081$/i.test(origin)) {
      return API_PATH;
    }

    const apiBase = normalizeText(root?.__ZHUZI_API_BASE__) || DEFAULT_API_BASE;
    return `${apiBase.replace(/\/$/, '')}${API_PATH}`;
  }

  /**
   * 功能：将尺寸值标准化为一位小数的正数。
   * 参数：value any，原始尺寸值。
   * 返回：number|null，合法尺寸数值或 null。
   */
  function normalizeSize(value) {
    const size = Number(value);
    if (!Number.isFinite(size) || size <= 0) {
      return null;
    }
    return Math.round((size + Number.EPSILON) * 10) / 10;
  }

  /**
   * 功能：规范化单条珠子配置，过滤结构不完整的数据。
   * 参数：item object，接口原始配置项。
   * 返回：object|null，规范化后的配置项或 null。
   */
  function normalizeBeadConfigItem(item) {
    if (!item || typeof item !== 'object') {
      return null;
    }

    const id = Number(item.id);
    const type = normalizeText(item.type);
    const name = normalizeText(item.name);
    const color = normalizeText(item.color);
    const size = normalizeSize(item.size);
    const price = Number(item.price) || 0;
    const sequence = Number(item.sequence) || 0;
    
    // 如果是相对路径（如 /uploads/...），拼接上后端服务地址
    const imageUrl = (root.AuthCore && typeof root.AuthCore.resolveAssetUrl === 'function')
        ? root.AuthCore.resolveAssetUrl(item.imageUrl)
        : normalizeText(item.imageUrl);

    if (!Number.isInteger(id) || id <= 0 || !type || !name || !color || size === null || !imageUrl) {
      return null;
    }

    return {
      id,
      type,
      name,
      color,
      size,
      price,
      sequence,
      imageUrl,
      updatedAt: normalizeText(item.updatedAt),
      i18n: {
        zh: normalizeText(item.i18n?.zh) || type,
        en: normalizeText(item.i18n?.en) || type
      }
    };
  }

  /**
   * 功能：合并服务端下发消息包与默认中英文文案。
   * 参数：messages object，服务端消息对象。
   * 返回：object，完整的消息包。
   */
  function normalizeMessages(messages) {
    const normalized = {
      zh: { ...DEFAULT_MESSAGES.zh, ...(messages?.zh || {}) },
      en: { ...DEFAULT_MESSAGES.en, ...(messages?.en || {}) }
    };
    return normalized;
  }

  /**
   * 功能：将接口响应规范化为可缓存、可渲染的数据结构。
   * 参数：payload object，接口原始响应。
   * 返回：object，规范化后的列表与消息字典。
   */
  function normalizePayload(payload) {
    const items = Array.isArray(payload?.items)
      ? payload.items.map(normalizeBeadConfigItem).filter(Boolean).sort((a, b) => a.sequence - b.sequence || a.id - b.id)
      : [];
    return {
      items,
      messages: normalizeMessages(payload?.messages)
    };
  }

  /**
   * 功能：读取本地缓存中的珠子配置，并校验 24 小时有效期。
   * 参数：storage Storage，本地存储实例；now number，可选当前时间戳。
   * 返回：object|null，命中的缓存数据或 null。
   */
  function readCachedBeadConfigs(storage, now = Date.now()) {
    if (!storage?.getItem) {
      return null;
    }

    try {
      const raw = storage.getItem(CACHE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw);
      const cachedAt = Number(parsed?.cachedAt);
      if (!Number.isFinite(cachedAt) || now - cachedAt > CACHE_TTL_MS) {
        return null;
      }
      const normalized = normalizePayload(parsed);
      if (normalized.items.length === 0) {
        return null;
      }
      return {
        ...normalized,
        cachedAt
      };
    } catch (error) {
      return null;
    }
  }

  /**
   * 功能：将最新珠子配置写入本地缓存，供网络失败时降级使用。
   * 参数：storage Storage，本地存储实例；payload object，规范化后的配置数据；now number，可选时间戳。
   * 返回：void，仅写入缓存。
   */
  function writeCachedBeadConfigs(storage, payload, now = Date.now()) {
    if (!storage?.setItem) {
      return;
    }

    const normalized = normalizePayload(payload);
    if (normalized.items.length === 0) {
      return;
    }

    storage.setItem(CACHE_KEY, JSON.stringify({
      cachedAt: now,
      items: normalized.items,
      messages: normalized.messages
    }));
  }

  /**
   * 功能：使用超时控制拉取珠子配置接口。
   * 参数：options object，包含 fetchImpl、endpoint、timeoutMs。
   * 返回：Promise<object>，接口返回的 JSON 数据。
   */
  async function fetchBeadConfigJson(options = {}) {
    const fetchImpl = options.fetchImpl || root?.fetch;
    if (typeof fetchImpl !== 'function') {
      throw new Error('fetch is not available');
    }

    const timeoutMs = Math.max(200, Number(options.timeoutMs) || 5000);
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timerId = controller
      ? setTimeout(() => {
          console.warn('[BeadConfig] Request timeout, aborting...');
          controller.abort();
        }, timeoutMs)
      : 0;

    try {
      const response = await fetchImpl(options.endpoint || resolveEndpoint(), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller?.signal
      });
      if (!response.ok) {
        throw new Error(`HTTP_${response.status}`);
      }
      return await response.json();
    } finally {
      if (timerId) {
        clearTimeout(timerId);
      }
    }
  }

  /**
   * 功能：按最多 3 次重试策略加载珠子配置，并在失败时降级到缓存。
   * 参数：options object，包含 fetchImpl、storage、endpoint、retries、timeoutMs、force。
   * 返回：Promise<object>，最终可用的配置数据与来源信息。
   */
  async function loadBeadConfigData(options = {}) {
    const retries = Math.max(0, Number(options.retries) || 2);
    const storage = options.storage;
    let lastError = null;

    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        const payload = normalizePayload(await fetchBeadConfigJson({
          ...options,
          endpoint: resolveEndpoint(options.endpoint)
        }));
        if (payload.items.length === 0) {
          throw new Error('EMPTY_CONFIG');
        }
        writeCachedBeadConfigs(storage, payload);
        return {
          ...payload,
          source: 'remote'
        };
      } catch (error) {
        lastError = error;
      }
    }

    const cached = readCachedBeadConfigs(storage);
    if (cached) {
      return {
        items: cached.items,
        messages: cached.messages,
        source: 'cache',
        error: lastError
      };
    }

    throw lastError || new Error('LOAD_BEAD_CONFIG_FAILED');
  }

  /**
   * 功能：将后台色值或色系文本转换为可直接写入 CSS 变量的颜色值。
   * 参数：value string，后端色值。
   * 返回：string，合法的 CSS 颜色值。
   */
  function resolveCssColorValue(value) {
    const normalized = normalizeText(value);
    if (!normalized) {
      return '#D9D5CC';
    }
    if (/^(#([0-9a-f]{3}|[0-9a-f]{6})|rgb\(|rgba\(|hsl\(|hsla\()/i.test(normalized)) {
      return normalized;
    }
    return CSS_COLOR_MAP[normalized] || CSS_COLOR_MAP[normalized.toLowerCase()] || '#D9D5CC';
  }

  /**
   * 功能：根据当前语言解析珠子类型显示文案。
   * 参数：item object，规范化后的配置项；lang string，目标语言。
   * 返回：string，当前语言的显示名称。
   */
  function resolveDisplayName(item, lang) {
    if (lang === 'en') {
      return normalizeText(item?.i18n?.en) || normalizeText(item?.type);
    }
    return normalizeText(item?.i18n?.zh) || normalizeText(item?.type);
  }

  /**
   * 功能：根据珠子尺寸计算前端展示图片像素大小，让不同尺寸在 UI 上保持可见差异。
   * 参数：size number，珠子尺寸；slotKind string，`tab` 或 `sidebar`。
   * 返回：number，图片渲染像素值。
   */
  function resolveBeadImagePixelSize(size, slotKind) {
    const normalized = normalizeSize(size);
    const minPx = slotKind === 'sidebar' ? 16 : 14;
    const maxPx = slotKind === 'sidebar' ? 26 : 22;
    if (normalized === null) {
      return minPx;
    }
    const clamped = Math.min(20, Math.max(4, normalized));
    const ratio = (clamped - 4) / 16;
    return Math.round(minPx + (maxPx - minPx) * ratio);
  }

  /**
   * 功能：生成顶部分类按钮或侧边栏槽位的内部 HTML。
   * 参数：item object，珠子配置；lang string，当前语言；slotKind string，`tab` 或 `sidebar`。
   * 返回：string，对应槽位的 HTML 字符串。
   */
  function createSlotMarkup(item, lang, slotKind) {
    const displayName = escapeHtml(resolveDisplayName(item, lang));
    const sizeLabel = `${item.size.toFixed(1)}${escapeHtml(normalizeMessages().zh.sizeUnit)}`;
    const imageSize = resolveBeadImagePixelSize(item.size, slotKind);
    if (slotKind === 'sidebar') {
      return [
        `<span class="bead-config-slot bead-config-slot-sidebar" style="--bead-slot-image-size:${imageSize}px">`,
        `<img class="bead-config-slot__image" loading="lazy" src="${TRANSPARENT_PIXEL}" data-src="${escapeHtml(item.imageUrl)}" alt="${displayName}" />`,
        '<span class="bead-config-slot__copy">',
        `<span class="bead-config-slot__name">${displayName}</span>`,
        `<span class="bead-config-slot__size">${sizeLabel}</span>`,
        '</span>',
        '</span>'
      ].join('');
    }

    return [
      `<span class="bead-config-slot bead-config-slot-tab" style="--bead-slot-image-size:${imageSize}px">`,
      `<img class="bead-config-slot__image" loading="lazy" src="${TRANSPARENT_PIXEL}" data-src="${escapeHtml(item.imageUrl)}" alt="${displayName}" />`,
      `<span class="bead-config-slot__name">${displayName}</span>`,
      `<span class="bead-config-slot__size">${sizeLabel}</span>`,
      '</span>'
    ].join('');
  }

  /**
   * 功能：对动态文本执行 HTML 转义，避免渲染时插入额外标签。
   * 参数：value any，待转义文本。
   * 返回：string，安全文本。
   */
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 功能：将延迟加载图片切换为真实图片地址，并在失败时回退错误图。
   * 参数：img HTMLImageElement，目标图片节点。
   * 返回：void，仅更新图片加载行为。
   */
  function activateLazyImage(img) {
    if (!img || img.dataset.loaded === 'true') {
      return;
    }
    img.dataset.loaded = 'true';
    img.onerror = () => {
      img.onerror = null;
      img.src = ERROR_IMAGE;
    };
    img.src = img.dataset.src || img.src || TRANSPARENT_PIXEL;
  }

  /**
   * 功能：为当前容器内的懒加载图片建立观察器或立即加载。
   * 参数：rootElement HTMLElement，珠子配置容器。
   * 返回：void，仅启动图片懒加载。
   */
  function hydrateLazyImages(rootElement) {
    const images = Array.from(rootElement?.querySelectorAll?.('img[data-src]') || []);
    if (images.length === 0) {
      return;
    }

    if (typeof root?.IntersectionObserver !== 'function') {
      images.forEach(activateLazyImage);
      return;
    }

    const observer = new root.IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.intersectionRatio > 0) {
          activateLazyImage(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '80px'
    });

    images.forEach((img) => observer.observe(img));
  }

  /**
   * 功能：获取或创建工坊页珠子配置状态提示条。
   * 参数：documentRef Document，目标文档对象。
   * 返回：HTMLElement|null，状态提示容器。
   */
  function getStatusBanner(documentRef) {
    // 根据用户要求，删除提示条逻辑，不再生成和显示错误状态栏
    return null;
  }

  /**
   * 功能：清空工坊页珠子配置提示条。
   * 参数：documentRef Document，目标文档对象。
   * 返回：void，仅隐藏提示条。
   */
  function clearWorkshopBeadConfigStatus(documentRef) {
    const banner = getStatusBanner(documentRef);
    if (!banner) {
      return;
    }
    banner.classList.add('hidden');
    banner.innerHTML = '';
  }

  /**
   * 功能：在工坊页展示网络异常或缓存降级提示，并提供刷新按钮。
   * 参数：documentRef Document，目标文档对象；message string，主提示；actionLabel string，按钮文案；cached boolean，是否为缓存降级提示。
   * 返回：void，仅更新状态条内容。
   */
  function showWorkshopBeadConfigStatus(documentRef, message, actionLabel, cached = false) {
    const banner = getStatusBanner(documentRef);
    if (!banner) {
      return;
    }
    banner.classList.remove('hidden');
    banner.innerHTML = [
      `<span>${escapeHtml(message)}</span>`,
      cached ? '<span class="workshop-bead-config-status__tag">cache</span>' : '',
      `<button id="workshop-bead-config-retry" type="button" class="workshop-bead-config-status__btn">${escapeHtml(actionLabel)}</button>`
    ].join('');
  }

  /**
   * 功能：把珠子配置渲染到工坊页的 5 个按钮和 1 个侧边栏元素。
   * 参数：documentRef Document，目标文档；payload object，已规范化配置；options object，包含 lang。
   * 返回：void，仅刷新目标节点内容和样式变量。
   */
  function renderWorkshopBeadConfigs(documentRef, payload, options = {}) {
    const lang = options.lang || 'zh';
    (payload?.items || []).forEach((item) => {
      const target = documentRef?.querySelector?.(`[data-bead-config-slot="${item.id}"]`);
      if (!target) {
        return;
      }

      const slotKind = item.id === 6 ? 'sidebar' : 'tab';
      target.dataset.beadConfigLoaded = 'true';
      target.dataset.beadType = item.type;
      target.dataset.beadColor = item.color;
      target.dataset.beadSizeMm = item.size.toFixed(1);
      target.dataset.beadImageUrl = item.imageUrl;
      target.style.setProperty('--bead-slot-accent', resolveCssColorValue(item.color));
      target.title = `${resolveDisplayName(item, lang)} · ${item.size.toFixed(1)}mm`;
      target.innerHTML = createSlotMarkup(item, lang, slotKind);
    });

    hydrateLazyImages(documentRef?.querySelector?.('[data-bead-config-panel="workshop"]'));
  }

  /**
   * 功能：执行工坊页珠子配置加载、渲染、错误提示与缓存降级的完整流程。
   * 参数：options object，包含 document、fetchImpl、storage、lang、force。
   * 返回：Promise<object>，最终加载结果。
   */
  async function mountWorkshopBeadConfigs(options = {}) {
    const documentRef = options.document || root?.document;
    const lang = options.lang || resolveLang(options.storage);
    const result = await loadBeadConfigData({
      fetchImpl: options.fetchImpl,
      storage: options.storage,
      endpoint: resolveEndpoint(options.endpoint),
      retries: options.retries,
      timeoutMs: options.timeoutMs,
      force: options.force
    });

    renderWorkshopBeadConfigs(documentRef, result, { lang });
    const messages = normalizeMessages(result.messages);
    if (result.source === 'cache') {
      showWorkshopBeadConfigStatus(
        documentRef,
        `${messages[lang].networkError}，${messages[lang].cached}`,
        messages[lang].retry,
        true
      );
    } else {
      clearWorkshopBeadConfigStatus(documentRef);
    }
    return result;
  }

  /**
   * 功能：加载珠子分类并在工坊和沙盒页渲染顶部水平滚动分类标签。
   * 参数：options object，包含 document, fetchImpl, endpoint。
   * 返回：Promise<void>，仅操作 DOM。
   */
  async function mountCategoryTabs(options = {}) {
    const documentRef = options.document || root?.document;
    const fetchImpl = options.fetchImpl || root?.fetch;
    if (!documentRef || typeof fetchImpl !== 'function') return;

    const apiBase = normalizeText(root?.__ZHUZI_API_BASE__) || DEFAULT_API_BASE;
    const categoryEndpoint = `${apiBase.replace(/\/$/, '')}/api/public/bead-categories`;

    try {
      const response = await fetchImpl(categoryEndpoint, {
        method: 'GET',
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error(`HTTP_${response.status}`);
      const payload = await response.json();
      const items = Array.isArray(payload?.items) ? payload.items : [];
      
      const typeCategories = items
        .filter(item => item.categoryKind === 'TYPE' && item.enabled !== false)
        .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

      const tabContainer = documentRef.getElementById('workshop-category-tabs');
      if (tabContainer && typeCategories.length > 0) {
        const activeType = options.currentType || (typeCategories.length > 0 ? typeCategories[0].name : '');
        
        let html = '';
        typeCategories.forEach((cat) => {
          const isActive = cat.name === activeType;
          if (isActive) {
            html += `<span class="font-bold text-black border-b-2 border-zen-orange py-1 px-1 cursor-pointer category-tab transition-colors" data-category="${escapeHtml(cat.name)}">${escapeHtml(cat.name)}</span>`;
          } else {
            html += `<span class="cursor-pointer hover:text-gray-700 border-b-2 border-transparent py-1 px-1 category-tab transition-colors" data-category="${escapeHtml(cat.name)}">${escapeHtml(cat.name)}</span>`;
          }
        });
        // 增加一个大小筛选的静态按钮，和截图对应
        html += `<span class="flex items-center space-x-1 cursor-pointer text-gray-500 hover:text-gray-700 ml-auto category-tab-size py-1 px-1">
          <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path>
          </svg>
          <span>大小</span>
        </span>`;
        tabContainer.innerHTML = html;
        
        // 绑定点击事件，切换选中样式
        const tabs = Array.from(tabContainer.querySelectorAll('.category-tab'));
        tabs.forEach(tab => {
          tab.addEventListener('click', () => {
            tabs.forEach(t => {
              t.classList.remove('font-bold', 'text-black', 'border-zen-orange');
              t.classList.add('hover:text-gray-700', 'border-transparent');
            });
            tab.classList.add('font-bold', 'text-black', 'border-zen-orange');
            tab.classList.remove('hover:text-gray-700', 'border-transparent');
            // 此处可抛出自定义事件或调用全局方法，实现分类过滤逻辑
            const event = new CustomEvent('beadCategorySelected', { detail: { category: tab.dataset.category } });
            documentRef.dispatchEvent(event);
          });
        });
      }
    } catch (error) {
      console.warn('Failed to load category tabs:', error);
    }
  }

  return {
    CACHE_KEY,
    CACHE_TTL_MS,
    API_PATH,
    DEFAULT_API_BASE,
    TRANSPARENT_PIXEL,
    ERROR_IMAGE,
    DEFAULT_MESSAGES,
    normalizeBeadConfigItem,
    normalizeMessages,
    normalizePayload,
    readCachedBeadConfigs,
    writeCachedBeadConfigs,
    resolveCssColorValue,
    resolveDisplayName,
    resolveBeadImagePixelSize,
    resolveEndpoint,
    createSlotMarkup,
    loadBeadConfigData,
    renderWorkshopBeadConfigs,
    mountWorkshopBeadConfigs,
    mountCategoryTabs,
    clearWorkshopBeadConfigStatus,
    showWorkshopBeadConfigStatus,
    resolveLang
  };
});
