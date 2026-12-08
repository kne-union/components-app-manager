import { ATTACHMENT_SOURCE_LABEL } from './enums';

export const requestApi = async (ajax, api, options) => {
  const { data: resData } = await ajax(Object.assign({}, api, options));
  if (!resData) {
    return { ok: false, data: null, msg: '' };
  }
  if (Object.prototype.hasOwnProperty.call(resData, 'code')) {
    if (resData.code !== 0 && resData.code !== 200) {
      return { ok: false, data: null, msg: resData.msg || '' };
    }
    return { ok: true, data: resData.data, msg: resData.msg || '' };
  }
  return { ok: true, data: resData, msg: '' };
};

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

export const formatDateTime = value => {
  if (!value) {
    return '-';
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
};

export const getListApi = (apis, kind) => {
  const approval = apis?.approval || {};
  if (kind === 'done') return approval.doneList;
  if (kind === 'mine') return approval.mineList;
  if (kind === 'cc') return approval.ccList;
  if (kind === 'admin') return approval.adminInstanceList;
  return approval.todoList;
};

export const toDetailUrl = (baseUrl, instanceId) => {
  const root = (baseUrl || '').replace(/\/$/, '');
  return `${root}/detail?instanceId=${encodeURIComponent(instanceId)}`;
};

export const mapListFilter = (value, getFilterValue) => {
  const raw = typeof getFilterValue === 'function' ? getFilterValue(value) : value || {};
  const filter = {};
  if (raw.typeCode) filter.typeCode = raw.typeCode;
  if (raw.status) filter.status = raw.status;
  if (raw.startedAt) filter.startedAt = raw.startedAt;
  return filter;
};

export const getByPath = (obj, path) => {
  if (!path) return undefined;
  return String(path)
    .split('.')
    .reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
};

export const groupAttachments = (attachments = [], formatMessage) => {
  const groups = {};
  attachments.forEach(item => {
    const source = item.source || 'other';
    if (!groups[source]) {
      const labelId = ATTACHMENT_SOURCE_LABEL[source] || 'OtherSource';
      groups[source] = {
        source,
        label: formatMessage ? formatMessage({ id: labelId, defaultMessage: source }) : source,
        list: []
      };
    }
    groups[source].list.push(item);
  });
  return Object.values(groups);
};

export const normalizeCapabilities = payload => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.capabilities)) return payload.capabilities;
  return [];
};
