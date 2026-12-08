### getApis

生成 `apis.appManager` 接口配置。

#### 参数说明

| 参数           | 类型   | 必填 | 默认值                | 说明                                              |
| -------------- | ------ | ---- | --------------------- | ------------------------------------------------- |
| options.prefix | string | 否   | `/api/v1/app-manager` | 后端 `@kne/fastify-app-manager` 注册时的 `prefix` |

#### 返回值

| 类型   | 说明                                                                                                                                                                                               |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| object | 以接口名为 key（如 `list`、`detail`、`deploy`、`logsStream`、`centerList`、`centerMenus`、`centerStatus`、`centerToken`、`centerDisplaySettings`、`openApi`）的 `{ url, method, paramsType }` 配置 |

### getGatewayApis

生成 `apis.gateway` 接口配置，对接 `@kne/fastify-gateway`。

#### 参数说明

| 参数           | 类型   | 必填 | 默认值         | 说明             |
| -------------- | ------ | ---- | -------------- | ---------------- |
| options.prefix | string | 否   | `/api/gateway` | 网关管理接口前缀 |

#### 返回值

| 类型   | 说明                                                                                                                                               |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| object | `routeList` / `routeDetail` / `routeCreate` / `routeSave` / `routeRemove`、`instance*`、`syncStatus` / `syncRetry` / `syncAbandon` / `syncTrigger` |

### getApprovalApis

生成 `apis.approval` 接口配置，对接 `@kne/fastify-approval`。

#### 参数说明

| 参数           | 类型   | 必填 | 默认值             | 说明         |
| -------------- | ------ | ---- | ------------------ | ------------ |
| options.prefix | string | 否   | `/api/v1/approval` | 审批接口前缀 |

#### 返回值

| 类型   | 说明                                                                 |
| ------ | -------------------------------------------------------------------- |
| object | 待办/实例/任务/类型/流程/绑定/管理运维/委托/交接等 `{ url, method }` |

附件无 `download-url`；前端用 `fileId` + `FileLink`。
