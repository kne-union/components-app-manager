/** 对齐 Kong Manager：按类别选插件 + schema 默认值与字段说明（对接 fastify-gateway 内置插件） */

export const PLUGIN_CATEGORIES = {
  traffic: 'Traffic Control',
  security: 'Security',
  transform: 'Transformations'
};

export const PLUGIN_SCHEMAS = {
  'rate-limit': {
    category: 'traffic',
    kongPlugin: 'rate-limiting',
    label: 'rate-limit',
    descriptionId: 'PluginDescRateLimit',
    defaults: { minute: 60, second: null, hour: null, key: 'ip' },
    summarize: config => {
      const parts = [];
      if (config?.minute != null) parts.push(`${config.minute}/min`);
      if (config?.second != null) parts.push(`${config.second}/sec`);
      if (config?.hour != null) parts.push(`${config.hour}/hour`);
      if (config?.key) parts.push(`key=${config.key}`);
      return parts.join(' · ') || '-';
    }
  },
  cors: {
    category: 'security',
    kongPlugin: 'cors',
    label: 'cors',
    descriptionId: 'PluginDescCors',
    defaults: { origins: ['*'], methods: ['GET', 'POST'], headers: [], credentials: false },
    summarize: config => {
      const origins = Array.isArray(config?.origins) ? config.origins.join(',') : '*';
      return `origins=${origins}`;
    }
  },
  rewrite: {
    category: 'transform',
    kongPlugin: 'request-transformer',
    label: 'rewrite',
    descriptionId: 'PluginDescRewrite',
    defaults: { uri: '', headers: {}, query: {} },
    summarize: config => config?.uri || (config?.headers && Object.keys(config.headers).length ? 'headers' : '-')
  },
  'header-inject': {
    category: 'transform',
    kongPlugin: 'request-transformer',
    label: 'header-inject',
    descriptionId: 'PluginDescHeaderInject',
    defaults: { headers: { 'x-gateway': 'fastify-gateway' } },
    summarize: config => {
      const keys = config?.headers ? Object.keys(config.headers) : [];
      return keys.length ? keys.join(', ') : '-';
    }
  }
};

export const PLUGIN_SELECT_OPTIONS = Object.entries(PLUGIN_SCHEMAS).map(([value, meta]) => ({
  value,
  label: `${PLUGIN_CATEGORIES[meta.category]} / ${meta.label}`
}));

export const getPluginDefaults = name => {
  const schema = PLUGIN_SCHEMAS[name];
  if (!schema) {
    return {};
  }
  return JSON.parse(JSON.stringify(schema.defaults));
};

export const objectToKvList = obj => {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return [];
  }
  return Object.entries(obj).map(([key, value]) => ({
    key,
    value: value == null ? '' : String(value)
  }));
};

export const kvListToObject = list =>
  (Array.isArray(list) ? list : []).reduce((acc, item) => {
    const key = String(item?.key || '').trim();
    if (!key) {
      return acc;
    }
    acc[key] = item?.value == null ? '' : item.value;
    return acc;
  }, {});

/** 只返回当前插件相关字段（不含 undefined），避免 setFormData 污染其它控件 */
export const pluginConfigToForm = (name, config = {}) => {
  const merged = Object.assign({}, getPluginDefaults(name), config || {});
  if (name === 'rate-limit') {
    return {
      name,
      minute: merged.minute ?? 60,
      second: merged.second,
      hour: merged.hour,
      key: merged.key || 'ip'
    };
  }
  if (name === 'cors') {
    return {
      name,
      origins: Array.isArray(merged.origins) && merged.origins.length ? merged.origins.filter(v => v != null && v !== '') : ['*'],
      corsMethods: Array.isArray(merged.methods) && merged.methods.length ? merged.methods.filter(Boolean) : ['GET', 'POST'],
      corsHeaders: Array.isArray(merged.headers) ? merged.headers.filter(Boolean) : [],
      credentials: !!merged.credentials
    };
  }
  if (name === 'rewrite') {
    return {
      name,
      uri: merged.uri || '',
      rewriteHeaders: objectToKvList(merged.headers),
      rewriteQuery: objectToKvList(merged.query)
    };
  }
  if (name === 'header-inject') {
    return {
      name,
      injectHeaders: objectToKvList(merged.headers)
    };
  }
  return name ? { name } : {};
};

/** EditableList 行表单 → { name, config } */
export const pluginFormToConfig = (formData, { formatMessage }) => {
  const name = formData.name;
  if (!name || typeof name !== 'string') {
    throw new Error(formatMessage({ id: 'PluginNameRequired' }));
  }
  if (name === 'rate-limit') {
    const config = { key: formData.key || 'ip' };
    if (formData.minute != null && formData.minute !== '') config.minute = Number(formData.minute);
    if (formData.second != null && formData.second !== '') config.second = Number(formData.second);
    if (formData.hour != null && formData.hour !== '') config.hour = Number(formData.hour);
    return { name, config };
  }
  if (name === 'cors') {
    return {
      name,
      config: {
        origins: Array.isArray(formData.origins) && formData.origins.length ? formData.origins.filter(Boolean) : ['*'],
        methods: formData.corsMethods?.length ? formData.corsMethods.filter(Boolean) : ['GET', 'POST'],
        headers: Array.isArray(formData.corsHeaders) ? formData.corsHeaders.filter(Boolean) : [],
        credentials: !!formData.credentials
      }
    };
  }
  if (name === 'rewrite') {
    return {
      name,
      config: {
        uri: formData.uri || undefined,
        headers: kvListToObject(formData.rewriteHeaders),
        query: kvListToObject(formData.rewriteQuery)
      }
    };
  }
  if (name === 'header-inject') {
    return {
      name,
      config: {
        headers: kvListToObject(formData.injectHeaders)
      }
    };
  }
  throw new Error(formatMessage({ id: 'PluginNameRequired' }));
};

export const summarizePluginRow = item => {
  if (!item?.name || typeof item.name !== 'string') {
    return '';
  }
  const meta = PLUGIN_SCHEMAS[item.name];
  if (!meta?.summarize) {
    return item.name;
  }
  try {
    const { config } = pluginFormToConfig(item, {
      formatMessage: ({ id }) => id
    });
    return meta.summarize(config);
  } catch (e) {
    return item.name;
  }
};
