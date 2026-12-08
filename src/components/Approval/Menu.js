import { createWithRemoteLoader } from '@kne/remote-loader';
import { useIntl } from '@kne/react-intl';
import {
  AuditOutlined,
  CheckCircleOutlined,
  ClusterOutlined,
  DeploymentUnitOutlined,
  FileDoneOutlined,
  SendOutlined,
  SwapOutlined,
  TeamOutlined
} from '@ant-design/icons';
import withLocale, { createFormatMessage } from './withLocale';

const MENU_LIST = [
  { key: 'todo', path: '/todo', labelId: 'Todo', Icon: AuditOutlined },
  { key: 'done', path: '/done', labelId: 'Done', Icon: CheckCircleOutlined },
  { key: 'mine', path: '/mine', labelId: 'Mine', Icon: SendOutlined },
  { key: 'cc', path: '/cc', labelId: 'Cc', Icon: FileDoneOutlined },
  { key: 'flow', path: '/flow', labelId: 'FlowDesign', Icon: DeploymentUnitOutlined },
  { key: 'monitor', path: '/monitor', labelId: 'InstanceMonitor', Icon: ClusterOutlined },
  { key: 'handover', path: '/handover', labelId: 'Handover', Icon: SwapOutlined },
  { key: 'delegation', path: '/delegation', labelId: 'Delegation', Icon: TeamOutlined }
];

const toItem = ({ key, path, labelId, Icon }, formatMessage, rootPath) => ({
  key,
  icon: <Icon />,
  label: formatMessage({ id: labelId }),
  path: rootPath === undefined ? path : `${rootPath}${path}`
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
