(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SandboxPriceMetrics = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  let cachedCatalog = null;
  let cachedCatalogPromise = null;

  function toFiniteNumber(value) {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : null;
  }

  function roundMoney(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  function formatMoney(value) {
    return roundMoney(value).toFixed(2).replace(/\.?0+$/, '');
  }

  function normalizeCatalogEntry(rawEntry) {
    if (!rawEntry || typeof rawEntry !== 'object') return null;

    const code = String(rawEntry.code || rawEntry.name || '').trim();
    const name = String(rawEntry.name || rawEntry.code || '').trim();
    const unitPriceYuan = toFiniteNumber(rawEntry.unitPriceYuan);
    if (!code || !name || unitPriceYuan === null || unitPriceYuan < 0) {
      return null;
    }

    return {
      code,
      name,
      aliases: Array.isArray(rawEntry.aliases) ? rawEntry.aliases.map((item) => String(item).trim()).filter(Boolean) : [],
      unitPriceYuan: roundMoney(unitPriceYuan)
    };
  }

  function normalizeCatalog(catalog) {
    const list = Array.isArray(catalog) ? catalog : [];
    return list.map(normalizeCatalogEntry).filter(Boolean);
  }

  function buildPriceIndex(catalog) {
    const index = new Map();
    normalizeCatalog(catalog).forEach((entry) => {
      index.set(entry.code, entry);
      index.set(entry.name, entry);
      entry.aliases.forEach((alias) => index.set(alias, entry));
    });
    return index;
  }

  function extractBeadKey(bead) {
    if (!bead || typeof bead !== 'object') return '';
    return String(bead.code || bead.name || '').trim();
  }

  function countSandboxBeads(beads) {
    const countsByKey = {};
    const unknownKeys = [];

    (Array.isArray(beads) ? beads : []).forEach((bead) => {
      const key = extractBeadKey(bead);
      if (!key) {
        unknownKeys.push('');
        return;
      }
      countsByKey[key] = (countsByKey[key] || 0) + 1;
    });

    return {
      countsByKey,
      unknownKeys,
      beadCount: Array.isArray(beads) ? beads.length : 0
    };
  }

  function computeSandboxPriceSummary(beads, priceIndex) {
    const counts = countSandboxBeads(beads);
    let totalPriceYuan = 0;
    const missingPriceKeys = [];

    Object.entries(counts.countsByKey).forEach(([key, count]) => {
      const entry = priceIndex instanceof Map ? priceIndex.get(key) : null;
      if (!entry) {
        missingPriceKeys.push(key);
        return;
      }
      totalPriceYuan += entry.unitPriceYuan * count;
    });

    return {
      beadCount: counts.beadCount,
      countsByKey: counts.countsByKey,
      unknownKeyCount: counts.unknownKeys.length,
      missingPriceKeys,
      totalPriceYuan: roundMoney(totalPriceYuan),
      hasError: counts.unknownKeys.length > 0 || missingPriceKeys.length > 0
    };
  }

  function buildSandboxPriceDisplay(summary) {
    if (!summary || summary.hasError) {
      return {
        text: '¥ --',
        tone: 'placeholder'
      };
    }

    if (summary.totalPriceYuan >= 20) {
      return {
        text: `¥ ${formatMoney(summary.totalPriceYuan)}`,
        tone: 'premium'
      };
    }

    return {
      text: `¥ ${formatMoney(summary.totalPriceYuan)}`,
      tone: 'default'
    };
  }

  async function loadSandboxPriceCatalog(options = {}) {
    const {
      fetchFn = typeof fetch === 'function' ? fetch.bind(globalThis) : null,
      url = './data/sandbox-price-catalog.json',
      force = false
    } = options;

    if (!force && cachedCatalog) {
      return cachedCatalog;
    }

    if (!force && cachedCatalogPromise) {
      return cachedCatalogPromise;
    }

    if (!fetchFn) {
      throw new Error('No fetch implementation available for sandbox price catalog');
    }

    cachedCatalogPromise = Promise.resolve(fetchFn(url))
      .then((response) => {
        if (!response || !response.ok) {
          throw new Error(`Failed to load sandbox price catalog: ${response?.status || 'unknown'}`);
        }
        return response.json();
      })
      .then((payload) => {
        cachedCatalog = normalizeCatalog(payload);
        return cachedCatalog;
      })
      .finally(() => {
        cachedCatalogPromise = null;
      });

    return cachedCatalogPromise;
  }

  function setSandboxPriceCatalog(catalog) {
    cachedCatalog = normalizeCatalog(catalog);
    cachedCatalogPromise = null;
    return cachedCatalog;
  }

  return {
    normalizeCatalogEntry,
    normalizeCatalog,
    buildPriceIndex,
    countSandboxBeads,
    computeSandboxPriceSummary,
    buildSandboxPriceDisplay,
    loadSandboxPriceCatalog,
    setSandboxPriceCatalog,
    roundMoney
  };
});
