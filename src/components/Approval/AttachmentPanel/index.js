import { createWithRemoteLoader } from '@kne/remote-loader';
import { useIntl } from '@kne/react-intl';
import { Empty, Tag, Typography } from 'antd';
import withLocale from '../withLocale';
import { formatDateTime, groupAttachments } from '../utils';

/**
 * 附件汇总：只展示 fileId，下载/打开走 FileLink（后端不提供 download-url）。
 */
const AttachmentPanel = createWithRemoteLoader({
  modules: ['components-core:File@FileLink', 'components-core:TablePage@TableView']
})(
  withLocale(({ remoteModules, attachments = [], title }) => {
    const [FileLink, TableView] = remoteModules;
    const { formatMessage } = useIntl();
    const t = id => formatMessage({ id, defaultMessage: id });
    const groups = groupAttachments(attachments, formatMessage);

    if (!attachments.length) {
      return <Empty description={t('NoAttachments')} />;
    }

    return (
      <div>
        {title ? <Typography.Title level={5}>{title}</Typography.Title> : null}
        {groups.map(group => (
          <div key={group.source} style={{ marginBottom: 16 }}>
            <Tag color="processing" style={{ marginBottom: 8 }}>
              {group.label}
            </Tag>
            <TableView
              rowKey={row => row.id || row.fileId}
              size="small"
              dataSource={group.list}
              columns={[
                {
                  name: 'filename',
                  title: t('FileName'),
                  render: (value, { dataSource: row }) => <FileLink fileId={row.fileId || row.id} filename={value || row.name || row.filename} />
                },
                {
                  name: 'size',
                  title: t('Size'),
                  width: 100,
                  render: value => (value ? `${Math.round(value / 1024)} KB` : '-')
                },
                { name: 'uploaderName', title: t('Uploader'), width: 120 },
                {
                  name: 'createdAt',
                  title: t('StartedAt'),
                  width: 160,
                  render: value => formatDateTime(value)
                }
              ]}
            />
          </div>
        ))}
      </div>
    );
  })
);

export default AttachmentPanel;
