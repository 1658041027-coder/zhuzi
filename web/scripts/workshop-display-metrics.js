(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.WorkshopDisplayMetrics = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  function toFiniteNumber(value) {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : null;
  }

  function roundTo(value, precision) {
    const factor = 10 ** precision;
    return Math.round((value + Number.EPSILON) * factor) / factor;
  }

  function formatTrimmed(value, precision) {
    return roundTo(value, precision).toFixed(precision).replace(/\.?0+$/, '');
  }

  function createWorkshopMetricConfig(overrides) {
    const base = {
      placeholder: {
        priceText: '¥ --',
        handText: '--cm',
        priceTone: 'placeholder',
        handTone: 'placeholder'
      },
      formatters: {
        priceText: (metrics) => `¥ ${formatTrimmed(metrics.priceYuan, 2)}`,
        handText: (metrics) => `${roundTo(metrics.handCircumferenceCm, 2).toFixed(1)}cm`
      },
      rules: [
        {
          id: 'invalid',
          whenInvalid: true,
          priceText: '¥ --',
          handText: '--cm',
          priceTone: 'placeholder',
          handTone: 'placeholder'
        },
        {
          id: 'diameter-and-price-emphasis',
          diameterRangeMm: { min: 48 },
          priceRangeYuan: { min: 20 },
          priceTone: 'premium',
          handTone: 'comfort'
        },
        {
          id: 'diameter-emphasis',
          diameterRangeMm: { min: 36 },
          handTone: 'comfort'
        },
        {
          id: 'price-emphasis',
          priceRangeYuan: { min: 10 },
          priceTone: 'premium'
        }
      ]
    };

    if (!overrides) return base;

    return {
      ...base,
      ...overrides,
      placeholder: {
        ...base.placeholder,
        ...(overrides.placeholder || {})
      },
      formatters: {
        ...base.formatters,
        ...(overrides.formatters || {})
      },
      rules: Array.isArray(overrides.rules) ? overrides.rules : base.rules
    };
  }

  function normalizeWorkshopBeadMeta(rawMeta) {
    if (!rawMeta || typeof rawMeta !== 'object') {
      return null;
    }

    const diameterMm = toFiniteNumber(rawMeta.diameterMm);
    const priceYuan = toFiniteNumber(rawMeta.priceYuan);
    if (diameterMm === null || priceYuan === null || diameterMm < 0 || priceYuan < 0) {
      return null;
    }

    return {
      diameterMm: roundTo(diameterMm, 2),
      priceYuan: roundTo(priceYuan, 2)
    };
  }

  function computeWorkshopMetricTotals(beads) {
    const list = Array.isArray(beads) ? beads : [];
    let diameterMm = 0;
    let priceYuan = 0;
    let validCount = 0;
    let invalidCount = 0;

    list.forEach((bead) => {
      const normalized = normalizeWorkshopBeadMeta(bead);
      if (!normalized) {
        invalidCount += 1;
        return;
      }

      diameterMm += normalized.diameterMm;
      priceYuan += normalized.priceYuan;
      validCount += 1;
    });

    return {
      diameterMm: roundTo(diameterMm, 2),
      handCircumferenceCm: roundTo(diameterMm / 10, 2),
      priceYuan: roundTo(priceYuan, 2),
      beadCount: list.length,
      validCount,
      invalidCount,
      hasInvalidData: invalidCount > 0
    };
  }

  function matchesRange(value, range) {
    if (!range) return true;
    if (value === null || value === undefined || !Number.isFinite(value)) return false;
    if (range.min !== undefined && value < range.min) return false;
    if (range.max !== undefined && value > range.max) return false;
    if (range.minExclusive !== undefined && value <= range.minExclusive) return false;
    if (range.maxExclusive !== undefined && value >= range.maxExclusive) return false;
    return true;
  }

  function resolveWorkshopMetricRule(metrics, config) {
    const rules = Array.isArray(config?.rules) ? config.rules : [];
    const matchedRules = rules.filter((rule) => {
      if (rule.whenInvalid && metrics.hasInvalidData) return true;
      if (rule.whenInvalid && !metrics.hasInvalidData) return false;
      if (!matchesRange(metrics.diameterMm, rule.diameterRangeMm)) return false;
      if (!matchesRange(metrics.priceYuan, rule.priceRangeYuan)) return false;
      if (typeof rule.predicate === 'function' && !rule.predicate(metrics)) return false;
      return true;
    });

    if (matchedRules.length === 0) {
      return null;
    }

    return matchedRules.reduce((accumulator, rule, index) => ({
      ...accumulator,
      ...rule,
      id: index === 0 ? rule.id : accumulator.id,
      matchedRuleIds: [
        ...(accumulator.matchedRuleIds || []),
        rule.id
      ]
    }), {});
  }

  function buildWorkshopMetricDisplay(metrics, config) {
    const resolvedConfig = createWorkshopMetricConfig(config);
    if (!metrics || metrics.hasInvalidData) {
      return {
        priceText: resolvedConfig.placeholder.priceText,
        handText: resolvedConfig.placeholder.handText,
        priceTone: resolvedConfig.placeholder.priceTone,
        handTone: resolvedConfig.placeholder.handTone
      };
    }

    const matchedRule = resolveWorkshopMetricRule(metrics, resolvedConfig);
    return {
      priceText: matchedRule?.priceText || resolvedConfig.formatters.priceText(metrics),
      handText: matchedRule?.handText || resolvedConfig.formatters.handText(metrics),
      priceTone: matchedRule?.priceTone || 'default',
      handTone: matchedRule?.handTone || 'default'
    };
  }

  return {
    createWorkshopMetricConfig,
    normalizeWorkshopBeadMeta,
    computeWorkshopMetricTotals,
    resolveWorkshopMetricRule,
    buildWorkshopMetricDisplay,
    roundTo
  };
});
