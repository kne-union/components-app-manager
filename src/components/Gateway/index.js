import AppChildrenRouter from '@kne/app-children-router';
import Routes from './Routes';
import Instances from './Instances';
import Sync from './Sync';
import Menu from './Menu';

/**
 * 网关独立管理台：侧栏 转发规则 / 服务实例 / 同步中心。
 * 对接 @kne/fastify-gateway（五段式 route/instance + REST sync）。
 */
const Gateway = ({ baseUrl = '', children, pageProps = {}, ...props }) => {
  const root = (baseUrl || '').replace(/\/$/, '');
  const menu = <Menu baseUrl={root} />;
  const sharedPageProps = Object.assign({ menuFixed: true }, props, pageProps, { menu });
  const shared = { baseUrl: root, pageProps: sharedPageProps };

  return (
    <AppChildrenRouter
      list={[
        { index: true, element: <Routes {...shared} /> },
        { path: 'routes', element: <Routes {...shared} /> },
        { path: 'instances', element: <Instances {...shared} /> },
        { path: 'sync', element: <Sync {...shared} /> }
      ]}
    >
      {children}
    </AppChildrenRouter>
  );
};

export default Gateway;

export { Routes, Instances, Sync };
export { default as Menu, getMenuItems } from './Menu';
