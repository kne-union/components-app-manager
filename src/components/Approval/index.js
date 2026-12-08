import AppChildrenRouter from '@kne/app-children-router';
import InstanceList from './InstanceList';
import TypeList from './FlowDesign/TypeList';
import FlowList from './FlowDesign/FlowList';
import Designer from './FlowDesign/Designer';
import Handover from './Handover';
import Delegation from './Delegation';
import ApprovalDetail from './ApprovalDetail';
import ApprovalContent from './ApprovalContent';
import AttachmentPanel from './AttachmentPanel';
import Menu from './Menu';

/**
 * 审批中心：待办 / 已办 / 我发起 / 抄送 / 流程设计 / 实例监控 / 交接 / 委托。
 * 对接 @kne/fastify-approval。
 */
const Approval = ({ baseUrl = '', children, pageProps = {}, ...props }) => {
  const root = (baseUrl || '').replace(/\/$/, '');
  const menu = <Menu baseUrl={root} />;
  const sharedPageProps = Object.assign({ menuFixed: true }, props, pageProps, { menu });
  const shared = { baseUrl: root, pageProps: sharedPageProps };

  return (
    <AppChildrenRouter
      list={[
        { index: true, element: <InstanceList kind="todo" {...shared} /> },
        { path: 'todo', element: <InstanceList kind="todo" {...shared} /> },
        { path: 'done', element: <InstanceList kind="done" {...shared} /> },
        { path: 'mine', element: <InstanceList kind="mine" {...shared} /> },
        { path: 'cc', element: <InstanceList kind="cc" {...shared} /> },
        { path: 'detail', element: <ApprovalDetail {...shared} /> },
        { path: 'flow', element: <TypeList {...shared} /> },
        { path: 'flow/:typeCode', element: <FlowList {...shared} /> },
        { path: 'flow/:typeCode/:versionId/designer', element: <Designer {...shared} /> },
        { path: 'monitor', element: <InstanceList kind="admin" {...shared} /> },
        { path: 'handover', element: <Handover {...shared} /> },
        { path: 'delegation', element: <Delegation {...shared} /> }
      ]}
    >
      {children}
    </AppChildrenRouter>
  );
};

export default Approval;

export { InstanceList, ApprovalDetail, ApprovalContent, AttachmentPanel, Menu };
export { default as enums } from './enums';
export { default as withLocale } from './withLocale';
export { getMenuItems } from './Menu';
