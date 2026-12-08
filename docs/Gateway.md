# Gateway

### 概述

网关独立管理台：侧栏管理转发规则、服务实例与同步状态，对接 `@kne/fastify-gateway`。

- **转发规则**：五段式 `/route/*` CRUD，支持匹配条件、负载算法与插件配置
- **服务实例**：注册、改权重、注销；展示健康状态与同步进度
- **同步中心**：合并展示非 synced 队列，支持重试、规则逃生与触发对账


### 示例(全屏)

#### 示例代码

- 完整模块
- 挂载独立网关管理台：侧栏转发规则 / 服务实例 / 同步中心
- _Gateway(@components/Gateway),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader),reactRouterDom(react-router-dom)

```jsx
const { default: Gateway } = _Gateway;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;
const { Route, Routes, Navigate } = reactRouterDom;

const baseUrl = '/Gateway/gateway';

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal', 'components-core:Layout']
})(({ remoteModules }) => {
  const [PureGlobal, Layout] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <Layout navigation={{ isFixed: false }}>
        <Routes>
          <Route path={&#96;${baseUrl}/*&#96;} element={<Gateway baseUrl={baseUrl} />} />
          <Route path="*" element={<Navigate to={baseUrl} replace />} />
        </Routes>
      </Layout>
    </PureGlobal>
  );
});

render(<BaseExample />);

```

### API

#### Gateway

网关独立管理台。按 `baseUrl` 挂载子路由；左栏「转发规则 / 服务实例 / 同步中心」。规则与实例走五段式 API，同步运维走 REST。列表用 `BizUnit`，弹窗用 `FormInfo@useFormModal`。

##### 属性说明

| 属性名    | 类型      | 必填 | 默认值 | 说明                                                     |
| --------- | --------- | ---- | ------ | -------------------------------------------------------- |
| baseUrl   | string    | 否   | ''     | 模块根路径，用于子路由与菜单路径拼接                     |
| children  | ReactNode | 否   | -      | 透传给 `@kne/app-children-router` 的额外路由             |
| pageProps | object    | 否   | {}     | 透传给各页 BizUnit `page`（会合并 `menu` / `menuFixed`） |

#### Menu

模块一级导航：转发规则 / 服务实例 / 同步中心。

##### 属性说明

| 属性名  | 类型   | 必填 | 默认值 | 说明           |
| ------- | ------ | ---- | ------ | -------------- |
| baseUrl | string | 否   | ''     | 菜单项路径前缀 |

#### getMenuItems

以数据方式获取菜单项，便于宿主自行渲染。

##### 参数说明

| 参数名        | 类型     | 必填 | 默认值 | 说明                            |
| ------------- | -------- | ---- | ------ | ------------------------------- |
| locale        | string   | 否   | zh-CN  | 语言，zh-CN / en-US             |
| formatMessage | function | 否   | -      | 自定义格式化函数，优先于 locale |
| rootPath      | string   | 否   | -      | 菜单路径前缀                    |

#### 接口依赖

通过 `components-core:Global@usePreset` 读取 `apis.gateway`，由 `components-app-manager:Apis@getGatewayApis` 生成（默认前缀 `/api/gateway`）：

| key                                                                            | 方法     | 路径                        | 说明                            |
| ------------------------------------------------------------------------------ | -------- | --------------------------- | ------------------------------- |
| routeList / routeDetail / routeCreate / routeSave / routeRemove                | GET/POST | `/route/*`                  | 规则五段式                      |
| instanceList / instanceDetail / instanceCreate / instanceSave / instanceRemove | GET/POST | `/instance/*`               | 实例五段式；save 主要用于改权重 |
| syncStatus                                                                     | GET      | `/sync-status`              | 非 synced 队列                  |
| syncRetry                                                                      | POST     | `/sync-status/{id}/retry`   | 重试                            |
| syncAbandon                                                                    | POST     | `/sync-status/{id}/abandon` | 规则逃生                        |
| syncTrigger                                                                    | POST     | `/sync`                     | 排空队列并触发对账              |

宿主示例：

```js
import { getGatewayApis } from '@kne-components/components-app-manager'; // 或远程 Apis@getGatewayApis

preset.apis.gateway = getGatewayApis({ prefix: '/api/gateway' });
```
