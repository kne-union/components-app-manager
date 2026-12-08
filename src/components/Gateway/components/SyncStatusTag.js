import { Tag } from 'antd';
import { SYNC_STATUS_COLOR } from '../utils';

const LABEL_ID = {
  synced: 'Synced',
  pending: 'Pending',
  syncing: 'Syncing',
  failed: 'Failed'
};

const SyncStatusTag = ({ status, formatMessage }) => {
  const key = status || 'pending';
  const label = LABEL_ID[key] ? formatMessage({ id: LABEL_ID[key] }) : key;
  return <Tag color={SYNC_STATUS_COLOR[key] || 'default'}>{label}</Tag>;
};

export default SyncStatusTag;
