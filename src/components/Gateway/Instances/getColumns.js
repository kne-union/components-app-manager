import { Tag } from 'antd';
import SyncStatusTag from '../components/SyncStatusTag';
import { COLUMN_WIDTH, HEALTH_STATUS_COLOR, formatDateTime } from '../utils';
import style from '../style.module.scss';

const getColumns = ({ formatMessage }) => [
  {
    name: 'serviceName',
    width: COLUMN_WIDTH.service,
    title: formatMessage({ id: 'ServiceName' }),
    renderType: 'main'
  },
  {
    name: 'url',
    width: COLUMN_WIDTH.url,
    title: formatMessage({ id: 'Url' }),
    getValueOf: item => <span className={style.mono}>{item.url}</span>
  },
  {
    name: 'weight',
    width: COLUMN_WIDTH.weight,
    title: formatMessage({ id: 'Weight' })
  },
  {
    name: 'status',
    width: COLUMN_WIDTH.status,
    title: formatMessage({ id: 'HealthStatus' }),
    getValueOf: item => (
      <Tag color={HEALTH_STATUS_COLOR[item.status] || 'default'}>
        {item.status === 'healthy'
          ? formatMessage({ id: 'Healthy' })
          : item.status === 'unhealthy'
            ? formatMessage({ id: 'Unhealthy' })
            : item.status || '-'}
      </Tag>
    )
  },
  {
    name: 'healthPath',
    width: 120,
    title: formatMessage({ id: 'HealthPath' }),
    getValueOf: item => <span className={style.mono}>{item.healthPath || '-'}</span>
  },
  {
    name: 'syncStatus',
    width: COLUMN_WIDTH.status,
    title: formatMessage({ id: 'SyncStatus' }),
    getValueOf: item => <SyncStatusTag status={item.syncStatus} formatMessage={formatMessage} />
  },
  {
    name: 'lastCheckedAt',
    width: COLUMN_WIDTH.time,
    title: formatMessage({ id: 'LastCheckedAt' }),
    getValueOf: item => formatDateTime(item.lastCheckedAt)
  }
];

export default getColumns;
