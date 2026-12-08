import { createWithRemoteLoader } from '@kne/remote-loader';
import { Alert, Typography } from 'antd';
import { getByPath } from '../utils';
import withLocale from '../withLocale';

const LinkBlock = ({ block, FileLink }) => {
  const items = Array.isArray(block.items) ? block.items : [];
  return (
    <div>
      {items.map((item, index) => (
        <div key={item.fileId || item.id || index} style={{ marginBottom: 8 }}>
          {item.fileId || item.id ? (
            <FileLink fileId={item.fileId || item.id} filename={item.filename || item.name || item.fileId} />
          ) : (
            <Typography.Link href={item.url} target="_blank" rel="noreferrer">
              {item.label || item.url}
            </Typography.Link>
          )}
        </div>
      ))}
    </div>
  );
};

const FallbackBlock = ({ block, data }) => (
  <Alert
    type="warning"
    showIcon
    message={block.title || block.token || 'remote'}
    description={<pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{JSON.stringify({ block, sample: data }, null, 2)}</pre>}
  />
);

/** react-flow-chart 的 children 必须是节点对象，不能是 id 字符串 */
export const isFlowGraph = graph => {
  if (!Array.isArray(graph) || !graph.length) {
    return false;
  }
  const walk = nodes =>
    nodes.every(node => {
      if (!node || typeof node !== 'object' || !node.id) {
        return false;
      }
      if (node.children == null) {
        return true;
      }
      if (!Array.isArray(node.children)) {
        return false;
      }
      return node.children.every(child => {
        if (Array.isArray(child)) {
          return walk(child);
        }
        return child && typeof child === 'object' && child.id;
      });
    });
  return walk(graph);
};

const ApprovalContent = createWithRemoteLoader({
  modules: [
    'components-core:InfoPage',
    'components-core:InfoPage@Content',
    'components-core:TablePage@TableView',
    'components-core:File@FileLink',
    'components-core:Image'
  ]
})(
  withLocale(({ remoteModules, displaySchema = [], data = {}, embedded = false }) => {
    const [InfoPage, Content, TableView, FileLink, Image] = remoteModules;
    const blocks = Array.isArray(displaySchema) ? displaySchema : [];
    const Wrapper = embedded ? ({ children }) => <>{children}</> : InfoPage;
    const Part = embedded
      ? ({ title, children }) => (
          <div style={{ marginBottom: 16 }}>
            {title ? <Typography.Title level={5}>{title}</Typography.Title> : null}
            {children}
          </div>
        )
      : InfoPage.Part;

    if (!blocks.length) {
      return (
        <Wrapper>
          <Part title="data">
            <Content
              list={[
                {
                  label: 'payload',
                  content: <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{JSON.stringify(data, null, 2)}</pre>
                }
              ]}
            />
          </Part>
        </Wrapper>
      );
    }

    return (
      <Wrapper>
        {blocks.map((block, index) => {
          const key = block.key || `${block.type || 'block'}-${index}`;
          if (block.type === 'descriptions') {
            return (
              <Part key={key} title={block.title}>
                <Content
                  list={(block.fields || []).map(field => ({
                    label: field.label || field.path,
                    content: String(getByPath(data, field.path) ?? '-')
                  }))}
                />
              </Part>
            );
          }
          if (block.type === 'table') {
            const rows = getByPath(data, block.path) || [];
            return (
              <Part key={key} title={block.title}>
                <TableView
                  rowKey={(row, i) => row.id || i}
                  dataSource={Array.isArray(rows) ? rows : []}
                  columns={(block.columns || []).map(col => ({
                    name: col.path || col.name,
                    title: col.label || col.path,
                    getValueOf: item => getByPath(item, col.path || col.name)
                  }))}
                />
              </Part>
            );
          }
          if (block.type === 'attachments' || block.type === 'link') {
            return (
              <Part key={key} title={block.title}>
                <LinkBlock block={block} FileLink={FileLink} />
              </Part>
            );
          }
          if (block.type === 'richText') {
            const html = getByPath(data, block.path) || block.content || '';
            return (
              <Part key={key} title={block.title}>
                <div dangerouslySetInnerHTML={{ __html: html }} />
              </Part>
            );
          }
          if (block.type === 'image') {
            const id = getByPath(data, block.path) || block.fileId;
            return (
              <Part key={key} title={block.title}>
                {id ? <Image id={id} /> : '-'}
              </Part>
            );
          }
          return (
            <Part key={key} title={block.title || block.type || block.token}>
              <FallbackBlock block={block} data={data} />
            </Part>
          );
        })}
      </Wrapper>
    );
  })
);

export default ApprovalContent;
