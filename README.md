
# components-app-manager

应用中心前端组件：应用管理后台与用户侧应用中心，配合 @kne/fastify-app-manager 使用

[更多文档](https://www.kne-union.top/#/components)

开始：

```shell
npm run start
```

<!--START_SECTION:DOC_MD-->

| 组件 | 简介 |
|------|------|
| [Apis](docs/Apis.md) | 生成应用中心前端所需的接口配置，与后端 `@kne/fastify-app-manager` 的路由一一对应。宿主只需传入插件注册时的前缀，即可得到可直接放进 `preset.apis.appManager` 的完整配置。 |
| [AppDisplaySettings](docs/AppDisplaySettings.md) | 租户设置里的「应用展示方式」面板：列出当前租户可见的应用，每个应用选择在左菜单还是应用中心展示。可直接放进宿主的租户设置页，不含页面标题与保存按钮。 -… |
| [AppEmbed](docs/AppEmbed.md) | 把应用中心里某个应用的菜单页面嵌入宿主页面（通常是租户端左菜单右侧的内容区）。宿主只需要提供路由，页面如何加载、鉴权由组件处理。 - **远程组件优先**：`integration=remote` 的应用，直接加载子应用的… |
| [Center](docs/Center.md) | 面向普通用户的应用中心面板，展示宿主上所有运行中的应用，点开即用。只包含分类标签与应用网格，页面标题、导航等由宿主布局提供。 - **分类浏览**：按应用分类切换标签，分类名称与排序来自宿主的分组接口 -… |
| [DataOps](docs/DataOps.md) | 应用详情的「数据运维」内容：直接查看和维护应用自己的数据表。 可单独使用，也是 `Detail` / `Manager` 中对应 Tab 的内容。 - **数据浏览**：左侧表列表，右侧分页浏览行数据并支持筛选 -… |
| [Detail](docs/Detail.md) | 应用详情页，组合了七个独立的 Tab 组件。可单独使用，也是 `Manager` 的详情路由内容。 - **页头操作**：编辑、上传版本、删除 - **运行控制**：启动 / 停止 / 重启，部署或恢复中显示当前步骤并自动轮询 -… |
| [Env](docs/Env.md) | 应用详情的「环境变量」内容：读取当前版本的 `env.schema.json`，按声明逐项编辑环境变量。 可单独使用，也是 `Detail` / `Manager` 中对应 Tab 的内容。 - **按 schema… |
| [Gateway](docs/Gateway.md) | 网关独立管理台：侧栏管理转发规则、服务实例与同步状态，对接 `@kne/fastify-gateway`。 - **转发规则**：五段式 `/route/*` CRUD，支持匹配条件、负载算法与插件配置 -… |
| [List](docs/List.md) | 管理员视角的应用列表页，基于 `components-admin:BizUnit`。可单独使用，也是 `Manager` 的列表路由内容。 - **筛选与搜索**：按状态筛选、按名称关键字搜索 -… |
| [Logs](docs/Logs.md) | 应用详情的「日志」内容：通过 SSE 实时查看应用进程输出。 可单独使用，也是 `Detail` / `Manager` 中对应 Tab 的内容。 - **实时推送**：开启 /… |
| [Manager](docs/Manager.md) | 应用中心的管理后台页面，配合 `@kne/fastify-app-manager` 使用。管理员可以在一个页面内完成应用从创建到上线运维的全部操作。由 `List`（列表）与 `Detail`（详情）组合而成，详情内的七个 Tab… |
| [OpenApi](docs/OpenApi.md) | 应用详情的「接口文档」内容：读取运行中应用的 `open-api.json`，提供接口浏览与在线调试。 可单独使用，也是 `Detail` / `Manager` 中对应 Tab 的内容。 -… |
| [Overview](docs/Overview.md) | 应用详情的「概览」内容：顶部展示应用图标、名称、状态与端口等运行指标，下方是基于 SSE 的实时负载卡片和访问信息。 可单独使用，也是 `Detail` / `Manager` 中对应 Tab 的内容。 -… |
| [PlatformLink](docs/PlatformLink.md) | 外部应用本地管理员的「平台关联」页：登记主平台、生成一次性 installKey、解绑，并查看访问记录。需开启 `APP_OPS_ENABLED`，接口走本机 `/app-ops/link/*`。 -… |
| [Settings](docs/Settings.md) | 应用详情的「设置」内容：按应用调整 PM2 进程参数。 可单独使用，也是 `Detail` / `Manager` 中对应 Tab 的内容。 - **按需覆盖**：只保存与默认值不同的项，留空使用应用中心默认配置 -… |
| [Versions](docs/Versions.md) | 应用详情的「版本」内容：列出应用的全部版本，可上传新版本、部署指定版本并管理 SQL 迁移。 可单独使用，也是 `Detail` / `Manager` 中对应 Tab 的内容。 - **上传版本**：上传 zip… |

<!--END_SECTION:DOC_MD-->
