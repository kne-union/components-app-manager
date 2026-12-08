/** 业务码非 0/200 时返回 ok=false；五段式无 code 时直接用 body */
export const requestApi = async (ajax, api, options) => {
  const { data: resData } = await ajax(Object.assign({}, api, options));
  if (!resData) {
    return { ok: false, data: null };
  }
  if (Object.prototype.hasOwnProperty.call(resData, 'code')) {
    if (resData.code !== 0 && resData.code !== 200) {
      return { ok: false, data: null };
    }
    return { ok: true, data: resData.data };
  }
  return { ok: true, data: resData };
};

export const withPathId = (api, id) => Object.assign({}, api, { url: String(api.url || '').replace('{id}', encodeURIComponent(id)) });

export const unwrapList = payload => {
  if (!payload) {
    return { pageData: [], totalCount: 0 };
  }
  if (Array.isArray(payload.pageData)) {
    return { pageData: payload.pageData, totalCount: payload.totalCount ?? payload.pageData.length };
  }
  if (Array.isArray(payload)) {
    return { pageData: payload, totalCount: payload.length };
  }
  return { pageData: [], totalCount: 0 };
};

export const COLUMN_WIDTH = {
  name: 160,
  path: 200,
  service: 140,
  methods: 140,
  status: 110,
  weight: 90,
  url: 240,
  version: 120,
  time: 180,
  error: 220,
  type: 100
};

export const SYNC_STATUS_COLOR = {
  synced: 'success',
  pending: 'processing',
  syncing: 'processing',
  failed: 'error'
};

export const HEALTH_STATUS_COLOR = {
  healthy: 'success',
  unhealthy: 'error'
};

export const formatDateTime = value => {
  if (!value) {
    return '-';
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
};

export const parseJsonField = (value, fallback) => {
  if (value == null || value === '') {
    return fallback;
  }
  if (typeof value === 'object') {
    return value;
  }
  try {
    return JSON.parse(value);
  } catch (e) {
    throw new Error(e.message || 'Invalid JSON');
  }
};

export const parseCsvList = value => {
  if (Array.isArray(value)) {
    return value.map(item => String(item).trim()).filter(Boolean);
  }
  if (typeof value !== 'string' || !value.trim()) {
    return [];
  }
  return value
    .split(/[\s,]+/)
    .map(item => item.trim())
    .filter(Boolean);
};

export const stringifyPretty = value => {
  if (value == null) {
    return '';
  }
  if (typeof value === 'string') {
    return value;
  }
  try {
    return JSON.stringify(value, null, 2);
  } catch (e) {
    return '';
  }
};
