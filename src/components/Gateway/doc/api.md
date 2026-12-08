### Gateway

网关独立管理台。按 `baseUrl` 挂载子路由；左栏「转发规则 / 服务实例 / 同步中心」。规则与实例走五段式 API，同步运维走 REST。列表用 `BizUnit`，弹窗用 `FormInfo@useFormModal`。

#### 属性说明

| 属性名    | 类型      | 必填 | 默认值 | 说明                                                     |
| --------- | --------- | ---- | ------ | -------------------------------------------------------- |
| baseUrl   | string    | 否   | ''     | 模块根路径，用于子路由与菜单路径拼接                     |
| children  | ReactNode | 否   | -      | 透传给 `@kne/app-children-router` 的额外路由             |
| pageProps | object    | 否   | {}     | 透传给各页 BizUnit `page`（会合并 `menu` / `menuFixed`） |

### Menu

模块一级导航：转发规则 / 服务实例 / 同步中心。

#### 属性说明

| 属性名  | 类型   | 必填 | 默认值 | 说明           |
| ------- | ------ | ---- | ------ | -------------- |
| baseUrl | string | 否   | ''     | 菜单项路径前缀 |

### getMenuItems

以数据方式获取菜单项，便于宿主自行渲染。

#### 参数说明

| 参数名        | 类型     | 必填 | 默认值 | 说明                            |
| ------------- | -------- | ---- | ------ | ------------------------------- |
| locale        | string   | 否   | zh-CN  | 语言，zh-CN / en-US             |
| formatMessage | function | 否   | -      | 自定义格式化函数，优先于 locale |
| rootPath      | string   | 否   | -      | 菜单路径前缀                    |

### 接口依赖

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
