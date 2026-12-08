import { createWithRemoteLoader } from '@kne/remote-loader';
import { useIntl } from '@kne/react-intl';
import { ApiOutlined, CloudSyncOutlined, ClusterOutlined } from '@ant-design/icons';
import withLocale, { createFormatMessage } from './withLocale';

const MENU_LIST = [
  { key: 'routes', path: '/', labelId: 'Routes', Icon: ApiOutlined },
  { key: 'instances', path: '/instances', labelId: 'Instances', Icon: ClusterOutlined },
  { key: 'sync', path: '/sync', labelId: 'Sync', Icon: CloudSyncOutlined }
];

const toItem = ({ key, path, labelId, Icon }, formatMessage, rootPath) => ({
  key,
  icon: <Icon />,
  label: formatMessage({ id: labelId }),
  path: rootPath === undefined ? path : path === '/' ? rootPath : `${rootPath}${path}`
});

export const getMenuItems = ({ locale, formatMessage = createFormatMessage(locale || 'zh-CN'), rootPath } = {}) =>
  MENU_LIST.map(item => toItem(item, formatMessage, rootPath));

const Menu = createWithRemoteLoader({
  modules: ['components-core:Menu']
})(
  withLocale(({ remoteModules, baseUrl }) => {
    const [Menu] = remoteModules;
    const { formatMessage } = useIntl();
    return <Menu items={getMenuItems({ formatMessage, rootPath: baseUrl || '' })} />;
  })
);

export default Menu;
