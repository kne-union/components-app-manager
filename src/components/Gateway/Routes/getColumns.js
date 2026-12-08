import { Tag } from 'antd';
import SyncStatusTag from '../components/SyncStatusTag';
import { COLUMN_WIDTH, formatDateTime } from '../utils';
import style from '../style.module.scss';

const getColumns = ({ formatMessage }) => [
  {
    name: 'name',
    width: COLUMN_WIDTH.name,
    title: formatMessage({ id: 'Name' }),
    renderType: 'main'
  },
  {
    name: 'path',
    width: COLUMN_WIDTH.path,
    title: formatMessage({ id: 'Path' }),
    getValueOf: item => <span className={style.mono}>{item.path}</span>
  },
  {
    name: 'serviceName',
    width: COLUMN_WIDTH.service,
    title: formatMessage({ id: 'ServiceName' })
  },
  {
    name: 'methods',
    width: COLUMN_WIDTH.methods,
    title: formatMessage({ id: 'Methods' }),
    getValueOf: item => (
      <span className={style['tag-row']}>
        {(item.methods || []).map(method => (
          <Tag key={method}>{method}</Tag>
        ))}
      </span>
    )
  },
  {
    name: 'algorithm',
    width: 120,
    title: formatMessage({ id: 'Algorithm' })
  },
  {
    name: 'syncStatus',
    width: COLUMN_WIDTH.status,
    title: formatMessage({ id: 'SyncStatus' }),
    getValueOf: item => <SyncStatusTag status={item.syncStatus} formatMessage={formatMessage} />
  },
  {
    name: 'versions',
    width: COLUMN_WIDTH.version,
    title: formatMessage({ id: 'Version' }),
    getValueOf: item => (
      <span className={style.mono}>
        {item.activeVersion ?? '-'} / {item.desiredVersion ?? '-'}
      </span>
    )
  },
  {
    name: 'updatedAt',
    width: COLUMN_WIDTH.time,
    title: formatMessage({ id: 'UpdatedAt' }),
    getValueOf: item => formatDateTime(item.updatedAt)
  }
];

export default getColumns;
