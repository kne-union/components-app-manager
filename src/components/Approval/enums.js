export const INSTANCE_STATUS = {
  running: 'StatusRunning',
  approved: 'StatusApproved',
  rejected: 'StatusRejected',
  cancelled: 'StatusCancelled',
  returned: 'StatusReturned',
  suspended: 'StatusSuspended',
  failed: 'StatusFailed'
};

export const INSTANCE_STATUS_COLOR = {
  running: 'processing',
  approved: 'success',
  rejected: 'error',
  cancelled: 'default',
  returned: 'warning',
  suspended: 'warning',
  failed: 'error'
};

export const ATTACHMENT_SOURCE_LABEL = {
  submit: 'SubmitSource',
  opinion: 'OpinionSource',
  supplement: 'SupplementSource',
  subprocess: 'SubprocessSource'
};

export const toOptions = (map, formatMessage) =>
  Object.keys(map).map(value => ({
    value,
    label: formatMessage({ id: map[value], defaultMessage: value })
  }));

export const getStatusLabel = (status, formatMessage) => {
  const id = INSTANCE_STATUS[status];
  return id ? formatMessage({ id, defaultMessage: status }) : status || '-';
};

const enums = {
  INSTANCE_STATUS,
  INSTANCE_STATUS_COLOR,
  ATTACHMENT_SOURCE_LABEL,
  toOptions,
  getStatusLabel
};

export default enums;
