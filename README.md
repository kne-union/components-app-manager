<!--START_SECTION:DOC_MD-->

# Apis

### 概述

生成应用中心前端所需的接口配置，与后端 `@kne/fastify-app-manager` 的路由一一对应。宿主只需传入插件注册时的前缀，即可得到可直接放进 `preset.apis.appManager` 的完整配置。


### 示例

#### 示例代码

- 生成接口配置
- 按后端 @kne/fastify-app-manager 的注册前缀生成 apis.appManager，放入宿主 preset
- _Apis(@components/Apis)

```jsx
const { getApis } = _Apis;

const BaseExample = () => {
  const apis = getApis({ prefix: '/api/v1/app-manager' });
  return (
    <pre style={{ maxHeight: 400, overflow: 'auto' }}>
      {JSON.stringify({ appManager: { list: apis.list, detail: apis.detail, deploy: apis.deploy, centerList: apis.centerList } }, null, 2)}
    </pre>
  );
};

render(<BaseExample />);

```

### API

#### getApis

生成 `apis.appManager` 接口配置。

##### 参数说明

| 参数           | 类型   | 必填 | 默认值                | 说明                                              |
| -------------- | ------ | ---- | --------------------- | ------------------------------------------------- |
| options.prefix | string | 否   | `/api/v1/app-manager` | 后端 `@kne/fastify-app-manager` 注册时的 `prefix` |

##### 返回值

| 类型   | 说明                                                                                                                                                                                               |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| object | 以接口名为 key（如 `list`、`detail`、`deploy`、`logsStream`、`centerList`、`centerMenus`、`centerStatus`、`centerToken`、`centerDisplaySettings`、`openApi`）的 `{ url, method, paramsType }` 配置 |

#### getGatewayApis

生成 `apis.gateway` 接口配置，对接 `@kne/fastify-gateway`。

##### 参数说明

| 参数           | 类型   | 必填 | 默认值         | 说明             |
| -------------- | ------ | ---- | -------------- | ---------------- |
| options.prefix | string | 否   | `/api/gateway` | 网关管理接口前缀 |

##### 返回值

| 类型   | 说明                                                                                                                                               |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| object | `routeList` / `routeDetail` / `routeCreate` / `routeSave` / `routeRemove`、`instance*`、`syncStatus` / `syncRetry` / `syncAbandon` / `syncTrigger` |

# AppDisplaySettings

### 概述

租户设置里的「应用展示方式」面板：列出当前租户可见的应用，每个应用选择在左菜单还是应用中心展示。可直接放进宿主的租户设置页，不含页面标题与保存按钮。

- **二选一**：设置为「左菜单」的应用出现在宿主左侧菜单并从应用中心隐藏，设置为「应用中心」反之
- **仅声明了菜单的应用可选左菜单**：没有声明菜单（或菜单读取失败且无历史快照）的应用恒为应用中心
- **即点即存**：切换后立即保存并刷新列表
- **超级管理员配置**：由超级管理员的租户详情页传入 `tenantId`，设置保存到该租户；未传 `tenantId` 时不渲染（普通租户不能在此配置）
- **多语言名称**：每个应用可为各语言分别设置显示名称（弹窗），留空的语言显示应用默认名称；未传 `languages` 时默认支持中文与英文


### 示例(全屏)

#### 示例代码

- 租户设置：应用展示方式
- 每个应用单选「应用中心」或「左菜单」；没有声明菜单的应用只能在应用中心展示（公告栏），切换后立即保存
- _AppDisplaySettings(@components/AppDisplaySettings),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: AppDisplaySettings } = _AppDisplaySettings;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal']
})(({ remoteModules }) => {
  const [PureGlobal] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <AppDisplaySettings tenantId="demo-tenant" />
    </PureGlobal>
  );
});

render(<BaseExample />);

```

### API

#### AppDisplaySettings

租户设置里的应用展示方式面板（应用列表 + 展示位置单选）。

##### 属性说明

| 属性名    | 类型                            | 必填 | 默认值 | 说明                                         |
| --------- | ------------------------------- | ---- | ------ | -------------------------------------------- |
| tenantId  | string                          | 是   | -      | 要配置的租户 ID（超级管理员租户详情页传入）  |
| languages | string[]                        | 否   | ['zh-CN', 'en-US'] | 编辑多语言名称时可填写的语言码（通常传租户的 supportLanguage），未传或为空时默认中文与英文 |
| className | string                          | 否   | -      | 追加到根节点的类名                           |
| onChange  | ({ name, labelI18n? , displayMode? }) => void | 否 | - | 某个应用保存成功后触发（展示方式或多语言名称），宿主可借此刷新左菜单 |

##### 可定制的固定类名

| 类名                       | 元素             |
| -------------------------- | ---------------- |
| app-display-settings       | 根节点           |
| app-display-settings-row   | 单个应用行       |
| app-display-settings-icon  | 应用图标容器     |
| app-display-settings-label | 应用名称         |
| app-display-settings-mode  | 展示方式单选控件 |

##### 依赖的 preset 字段

| 字段                                      | 类型   | 必填 | 说明                                                  |
| ----------------------------------------- | ------ | ---- | ----------------------------------------------------- |
| ajax                                      | func   | 是   | 保存时发起请求                                        |
| apis.appManager.centerDisplaySettings     | object | 是   | 读取当前租户的应用展示方式，`Apis@getApis` 生成时自带 |
| apis.appManager.centerDisplaySettingsSave | object | 是   | 保存某个应用的展示方式，`Apis@getApis` 生成时自带     |

##### 多语言名称

每个应用可点「多语言名称」按语言设置租户级名称，保存到 `apis.appManager.centerDisplaySettingsSave` 的 `labelI18n`（整体替换，留空的语言被移除）。输入框占位文案为不含租户配置的默认名称（应用中心配置覆盖子应用声明，没有则为应用 `label`）。语言范围由 `languages` 决定，宿主通常传租户的 `supportLanguage`，未传时默认中文与英文。

后端 `@kne/fastify-app-manager` 需配置 `getTenantId`、`canManageDisplay`，可选 `defaultDisplayMode`（`center` / `menu`，默认 `center`）。

# AppEmbed

### 概述

把应用中心里某个应用的菜单页面嵌入宿主页面（通常是租户端左菜单右侧的内容区）。宿主只需要提供路由，页面如何加载、鉴权由组件处理。

- **远程组件优先**：`integration=remote` 的应用，直接加载子应用的 `ComponentPreset` 与菜单页面组件，与宿主共用同一个 React 与路由；iframe、新窗口作为降级
- **用户级令牌**：向应用中心申请以当前登录用户、当前租户签发的令牌，只放内存，到期前自动刷新，`401` 时强制刷新
- **只渲染有权限的菜单**：菜单来自应用中心的 `centerMenus`（已按租户展示设置、租户开通与用户权限裁剪），找不到应用或菜单时给出提示
- **应用挂了的状态检测**：页面照常渲染，进入后异步向应用中心查一次应用状态（`centerStatus`）；正常什么都不做，不正常再切换成错误状态，可重新检测。检测请求本身失败不打断页面；应用挂了时菜单沿用应用中心缓存的上一份快照，入口不会消失
- **版本变化提示**：联邦入口加载后无法热替换，应用升版本后提示用户刷新页面


### 示例(全屏)

#### 示例代码

- 按应用与菜单嵌入
- 传入 appName 与 menuKey，组件自行读取当前租户设置为左菜单展示的应用并渲染对应菜单页面；示例应用为新窗口（blank）集成方式，显示打开按钮
- _AppEmbed(@components/AppEmbed),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: AppEmbed } = _AppEmbed;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal']
})(({ remoteModules }) => {
  const [PureGlobal] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <AppEmbed appName="hr-portal" menuKey="jobs" baseUrl="/tenant/ext/hr-portal/jobs" />
    </PureGlobal>
  );
});

render(<BaseExample />);

```

- 应用或菜单不可用
- 应用没有设置为左菜单展示、没有访问权限或菜单不存在时，给出提示而不是空白页
- _AppEmbed(@components/AppEmbed),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: AppEmbed } = _AppEmbed;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const MissingExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal']
})(({ remoteModules }) => {
  const [PureGlobal] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <AppEmbed appName="ghost-app" menuKey="home" baseUrl="/tenant/ext/ghost-app/home" />
    </PureGlobal>
  );
});

render(<MissingExample />);

```

- 应用挂了
- 页面照常渲染，进入后异步检测应用状态；检测到应用不可用时切换为错误状态，可点击「重新检测」，恢复后回到页面。应用正常时检测不产生任何界面变化
- _AppEmbed(@components/AppEmbed),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: AppEmbed } = _AppEmbed;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

// 模拟应用已挂：状态检测返回不可用，页面先照常渲染，检测完成后切换到错误状态
const downPreset = {
  ...mockPreset,
  apis: {
    ...mockPreset.apis,
    appManager: {
      ...mockPreset.apis.appManager,
      centerStatus: {
        ...mockPreset.apis.appManager.centerStatus,
        loader: () => new Promise(resolve => setTimeout(() => resolve({ name: 'hr-portal', status: 'error', healthy: false, message: 'pm2 process errored' }), 1000))
      }
    }
  }
};

const DownExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal']
})(({ remoteModules }) => {
  const [PureGlobal] = remoteModules;
  return (
    <PureGlobal preset={downPreset}>
      <AppEmbed appName="hr-portal" menuKey="jobs" baseUrl="/tenant/ext/hr-portal/jobs" />
    </PureGlobal>
  );
});

render(<DownExample />);

```

### API

#### AppEmbed

嵌入某个应用的某个菜单页面。

##### 属性说明

| 属性名     | 类型   | 必填 | 默认值 | 说明                                                                                           |
| ---------- | ------ | ---- | ------ | ---------------------------------------------------------------------------------------------- |
| appName    | string | 是\* | -      | 应用 slug；未传 `app` 与 `menu` 时据此从 `centerMenus` 查找                                    |
| menuKey    | string | 是\* | -      | 菜单的 `fullKey`（如 `report/sales`，顶层菜单即 `key`）                                        |
| app        | object | 否   | -      | `centerMenus` 返回的应用项；与 `menu` 同时传入时不再请求 `centerMenus`，宿主已有菜单数据时使用 |
| menu       | object | 否   | -      | 菜单节点（叶子）                                                                               |
| baseUrl    | string | 否   | -      | 该菜单在宿主中的路由前缀，原样传给子应用页面组件，用于内部子路由与跳转                         |
| tenantId   | string | 否   | -      | 当前租户，传给子应用（切换租户时宿主应以它为 key 重新挂载）                                    |
| themeToken | object | 否   | -      | 宿主主题，传给子应用的 `ComponentPreset`                                                       |
| className  | string | 否   | -      | 追加到内容根节点的类名                                                                         |

\* 传了 `app` 与 `menu` 时可省略 `appName` / `menuKey`。

##### 集成方式

| integration | 表现                                                                                         |
| ----------- | -------------------------------------------------------------------------------------------- |
| remote      | 加载 `{remote.name}:{remote.preset}` 作为外层，`{remote.name}:{menu.component}` 作为页面组件 |
| iframe      | 嵌入 `{baseUrl}{menu.path}?embed=1`；linked 应用加 `sandbox`                                 |
| blank       | 显示「在新窗口打开」按钮，打开 `{baseUrl}{menu.path}`                                        |

##### 传给子应用的属性（remote）

外层 `ComponentPreset`：`ajax`（宿主的请求方法，带宿主登录令牌）、`apiHost`（`/app/{name}`，同源经应用中心网关转发，网关把宿主令牌换成子应用令牌）、`themeToken`、`tenantId`。子应用接口地址用 `${apiHost}/api/...` 拼接并用传入的 `ajax` 发起，不要自行申请令牌或直连子应用域名。页面组件：`appName`、`baseUrl`、`tenantId`、`menu`，以及菜单声明的 `props`。

##### 依赖的 preset 字段

| 字段                        | 类型   | 必填 | 说明                                                      |
| --------------------------- | ------ | ---- | --------------------------------------------------------- |
| ajax                        | func   | 是   | 请求菜单，并原样传给子应用                                |
| apis.appManager.centerMenus | object | 是   | 当前租户左菜单展示的应用及菜单，`Apis@getApis` 生成时自带 |
| apis.appManager.centerStatus | object | 是   | 应用状态检测（`GET .../app/center/status`），`Apis@getApis` 生成时自带；返回 `{ status, healthy, message }` |

##### 应用状态检测

渲染菜单页面的同时，组件异步请求一次 `centerStatus`（只在应用切换时请求，不轮询）：

- `healthy` 为 true：什么都不做，页面保持原样
- `healthy` 为 false：页面切换为错误状态，显示应用状态与原因，并提供「重新检测」；重新检测恢复后回到页面
- 检测请求本身失败（网络、鉴权）：视为无法判断，不打断页面

应用挂了时，应用中心 `centerMenus` 仍会返回它上一次缓存的菜单（带 `status: 'error'`），所以入口不会消失，是否可用以进入页面后的状态检测为准。

##### 其它导出

`findMenu(menus, menuKey)`：在菜单树中按 `fullKey` 查找节点。

# Center

### 概述

面向普通用户的应用中心面板，展示宿主上所有运行中的应用，点开即用。只包含分类标签与应用网格，页面标题、导航等由宿主布局提供。

- **分类浏览**：按应用分类切换标签，分类名称与排序来自宿主的分组接口
- **多入口应用**：一个应用配置了多个入口（如候选人端、管理端）时，点击后弹窗选择
- **登录态区分**：已登录用户看到全部运行中应用，未登录只看到公开应用
- **PWA 友好**：同步应用列表到 `@kne/pwa-document`，安装为独立窗口后同源应用在当前窗口内打开


### 示例(全屏)

#### 示例代码

- 应用中心
- 用户侧应用中心：按分类浏览运行中的应用，多入口应用点击后弹窗选择入口；已登录用户看到全部运行中应用，未登录只看到公开应用
- _AppCenter(@components/Center),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: Center } = _AppCenter;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal']
})(({ remoteModules }) => {
  const [PureGlobal] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <Center />
    </PureGlobal>
  );
});

render(<BaseExample />);

```

- 无边框
- bordered={false}：去掉面板边框、背景与阴影，融入宿主页面；分类标签与默认图标跟随主题色
- _AppCenter(@components/Center),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: Center } = _AppCenter;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const BorderlessExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal']
})(({ remoteModules }) => {
  const [PureGlobal] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <div style={{ padding: 24, background: 'linear-gradient(180deg, #f5f0ff, #eef4ff)' }}>
        <Center bordered={false} />
      </div>
    </PureGlobal>
  );
});

render(<BorderlessExample />);

```

### API

#### Center

用户侧应用中心面板（分类标签 + 应用网格），不含页面标题与搜索，直接嵌入宿主页面。

##### 属性说明

| 属性名    | 类型    | 必填 | 默认值 | 说明                                                                    |
| --------- | ------- | ---- | ------ | ----------------------------------------------------------------------- |
| className | string  | 否   | -      | 追加到面板根节点的类名，配合下方固定类名定制内部样式                    |
| bordered  | boolean | 否   | true   | 为 `false` 时去掉面板边框、背景与阴影，分类标签与默认图标改用宿主主题色 |

##### 应用名称多语言

应用名称按当前语言显示：取列表项的 `labelI18n[当前语言]`，没有则显示 `label`。`labelI18n` 由后端合并租户配置、应用中心配置与子应用声明后下发，用户切换语言时无需重新请求列表。

##### 可定制的固定类名

内部元素在 CSS Modules 类名之外，额外带有固定的全局类名，宿主可通过 `className` 限定作用域后覆盖样式（CSS Modules 中写作 `.custom :global(.app-center-tab)`）。

| 类名                  | 元素                          |
| --------------------- | ----------------------------- |
| app-center            | 面板根节点                    |
| app-center-borderless | 根节点，`bordered={false}` 时 |
| app-center-header     | 顶部栏（分类标签 + 数量）     |
| app-center-tabs       | 分类标签容器                  |
| app-center-tab        | 单个分类标签                  |
| app-center-tab-active | 当前选中的分类标签            |
| app-center-count      | 应用数量文字                  |
| app-center-grid       | 应用网格                      |
| app-center-app        | 单个应用入口                  |
| app-center-icon       | 应用图标容器                  |
| app-center-label      | 应用名称                      |
| app-center-empty      | 空状态                        |

##### 依赖的 preset 字段

| 字段                             | 类型                 | 必填 | 说明                                                                                                                                             |
| -------------------------------- | -------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| apis.appManager.centerList       | object               | 是   | 登录用户可见的应用列表接口                                                                                                                       |
| apis.appManager.centerPublicList | object               | 是   | 未登录时的公开应用列表接口                                                                                                                       |
| apis.appManager.group.groupList  | object               | 否   | 应用分类接口（`@kne/fastify-app-manager` 内置的分组接口，`type=app`），使用 `Apis@getApis` 生成时自带；不提供时分类标签显示应用自带的 `category` |
| getUserAccessToken               | () => string \| null | 否   | 用于判断是否已登录，未提供时视为未登录                                                                                                           |

# DataOps

### 概述

应用详情的「数据运维」内容：直接查看和维护应用自己的数据表。 可单独使用，也是 `Detail` / `Manager` 中对应 Tab 的内容。

- **数据浏览**：左侧表列表，右侧分页浏览行数据并支持筛选
- **行编辑**：按列类型生成表单，增删改行数据并可恢复
- **只读 SQL**：执行查询语句查看结果
- **数据库连接**：切换默认托管库或自定义连接


### 示例(全屏)

#### 示例代码

- 数据运维
- 浏览应用数据表、编辑与恢复行数据、执行只读 SQL，并可切换应用数据库连接
- _AppDataOps(@components/DataOps),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: DataOps } = _AppDataOps;
const { default: mockPreset, mockApp } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal']
})(({ remoteModules }) => {
  const [PureGlobal] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <DataOps data={mockApp} onSuccess={() => {}} />
    </PureGlobal>
  );
});

render(<BaseExample />);

```

### API

#### DataOps

数据运维。

##### 属性说明

| 属性名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| data | object | 是 | - | 应用详情（`apis.appManager.detail` 的返回值） |
| onSuccess | () => void | 否 | - | 数据变更成功后的回调，通常用于刷新应用详情 |

接口配置通过 `components-core:Global@usePreset` 读取 `apis.appManager`，使用 `components-app-manager:Apis@getApis` 生成。

# Detail

### 概述

应用详情页，组合了七个独立的 Tab 组件。可单独使用，也是 `Manager` 的详情路由内容。

- **页头操作**：编辑、上传版本、删除
- **运行控制**：启动 / 停止 / 重启，部署或恢复中显示当前步骤并自动轮询
- **七个 Tab**：`Overview`、`Versions`、`OpenApi`、`Env`、`DataOps`、`Logs`、`Settings`，当前 Tab 记在 `?tab=`


### 示例(全屏)

#### 示例代码

- 应用详情
- 应用详情页：页头操作、运行控制条，以及概览 / 版本 / 接口文档 / 环境变量 / 数据运维 / 日志 / 设置七个 Tab
- _AppDetail(@components/Detail),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader),reactRouterDom(react-router-dom)

```jsx
const { default: Detail } = _AppDetail;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;
const { Route, Routes } = reactRouterDom;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal', 'components-core:Layout']
})(({ remoteModules }) => {
  const [PureGlobal, Layout] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <Layout navigation={{ isFixed: false }}>
        <Routes>
          <Route path="*" element={<Detail baseUrl="/Detail" name="hr-portal" />} />
        </Routes>
      </Layout>
    </PureGlobal>
  );
});

render(<BaseExample />);

```

### API

#### Detail

应用详情页。

##### 属性说明

| 属性名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| name | string | 否 | - | 应用标识；不传时读取地址栏 `?name=` |
| baseUrl | string | 否 | - | 返回列表与删除应用后跳转的地址 |

其余属性透传给 `components-core:Layout@StateBarPage`。

# Env

### 概述

应用详情的「环境变量」内容：读取当前版本的 `env.schema.json`，按声明逐项编辑环境变量。 可单独使用，也是 `Detail` / `Manager` 中对应 Tab 的内容。

- **按 schema 编辑**：展示类型、必填、默认值、枚举与说明
- **密钥保护**：密钥类变量脱敏展示，只能覆盖不能读取
- **校验提示**：缺失必填项或格式不符时，在对应行直接显示服务端校验信息
- **自定义变量**：可添加 schema 之外的变量并标记为密钥
- **批量导入**：支持粘贴或上传 `.env` 文本


### 示例(全屏)

#### 示例代码

- 环境变量
- 按版本内 env.schema.json 编辑环境变量，区分必填、默认值与密钥，校验失败直接提示
- _AppEnv(@components/Env),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: Env } = _AppEnv;
const { default: mockPreset, mockApp } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal']
})(({ remoteModules }) => {
  const [PureGlobal] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <Env data={mockApp} onSuccess={() => {}} />
    </PureGlobal>
  );
});

render(<BaseExample />);

```

### API

#### Env

环境变量。

##### 属性说明

| 属性名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| data | object | 是 | - | 应用详情（`apis.appManager.detail` 的返回值） |
| onSuccess | () => void | 否 | - | 数据变更成功后的回调，通常用于刷新应用详情 |

接口配置通过 `components-core:Global@usePreset` 读取 `apis.appManager`，使用 `components-app-manager:Apis@getApis` 生成。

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

# List

### 概述

管理员视角的应用列表页，基于 `components-admin:BizUnit`。可单独使用，也是 `Manager` 的列表路由内容。

- **筛选与搜索**：按状态筛选、按名称关键字搜索
- **两种视图**：表格与应用市场风格卡片切换，移动端自动使用卡片
- **新建与行操作**：新建应用、编辑、上传版本、启停、删除
- **跳转详情**：点击应用以相对路径跳转 `detail?name=`，需要宿主在同级注册 `Detail` 路由


### 示例(全屏)

#### 示例代码

- 应用列表
- BizUnit 应用列表：状态筛选、关键字搜索、表格 / 卡片视图切换、新建应用与行操作；点击应用跳转 detail?name=
- _AppList(@components/List),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader),reactRouterDom(react-router-dom)

```jsx
const { default: List } = _AppList;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;
const { Route, Routes } = reactRouterDom;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal', 'components-core:Layout']
})(({ remoteModules }) => {
  const [PureGlobal, Layout] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <Layout navigation={{ isFixed: false }}>
        <Routes>
          <Route path="*" element={<List baseUrl="/List" />} />
        </Routes>
      </Layout>
    </PureGlobal>
  );
});

render(<BaseExample />);

```

### API

#### List

应用列表页。

##### 属性说明

| 属性名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| baseUrl | string | 否 | - | 列表所在路由前缀 |
| menu | ReactNode | 否 | - | 透传给 BizUnit `page.menu` 的侧边菜单 |

其余属性透传给 `components-admin:BizUnit`。

# Logs

### 概述

应用详情的「日志」内容：通过 SSE 实时查看应用进程输出。 可单独使用，也是 `Detail` / `Manager` 中对应 Tab 的内容。

- **实时推送**：开启 / 停止实时推送，标准输出与错误输出分开查看，向上滚动加载更早的日志
- **过滤**：按关键字或正则过滤
- **归档**：查看历史日志文件并下载


### 示例(全屏)

#### 示例代码

- 运行日志
- 实时运行日志：SSE 推送、按输出流切换、关键字 / 正则过滤、加载历史，以及日志归档下载
- _AppLogs(@components/Logs),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: Logs } = _AppLogs;
const { default: mockPreset, mockApp } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal']
})(({ remoteModules }) => {
  const [PureGlobal] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <Logs data={mockApp} />
    </PureGlobal>
  );
});

render(<BaseExample />);

```

### API

#### Logs

运行日志。

##### 属性说明

| 属性名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| data | object | 是 | - | 应用详情（`apis.appManager.detail` 的返回值） |

接口配置通过 `components-core:Global@usePreset` 读取 `apis.appManager`，使用 `components-app-manager:Apis@getApis` 生成。

# Manager

### 概述

应用中心的管理后台页面，配合 `@kne/fastify-app-manager` 使用。管理员可以在一个页面内完成应用从创建到上线运维的全部操作。由 `List`（列表）与 `Detail`（详情）组合而成，详情内的七个 Tab 也都是独立组件，宿主可以按需单独引用。

- **完整生命周期**：新建应用、上传 zip 版本、部署（可选执行 SQL 迁移）、启动 / 停止 / 重启、删除
- **实时可观测**：部署进度、运行日志与负载曲线均通过 SSE 实时推送，支持日志归档下载
- **环境变量按 schema 编辑**：读取版本内 `env.schema.json`，区分必填、默认值与密钥，校验未通过时直接提示
- **数据运维**：浏览应用数据表、编辑与恢复行数据、执行只读 SQL
- **接口文档**：读取运行中应用的 `open-api.json` 在线调试，调用记录与用例按应用保存、管理员共享；需要宿主为插件配置 `getOpenApiToken` / `issueUserAccessToken`
- **进程设置**：按应用调整 PM2 运行模式、实例数、内存上限等，留空项使用应用中心默认值
- **宿主无关**：接口前缀、静态资源地址与访问令牌都由宿主 preset 注入，可挂到任意后台路由下


### 示例(全屏)

#### 示例代码

- 应用管理后台
- 管理员视角的应用管理：列表筛选、新建/编辑应用、上传版本、部署（含 SQL 迁移）、启停、环境变量、日志与数据运维；详情页通过 ?name= 打开
- _AppManager(@components/Manager),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader),reactRouterDom(react-router-dom)

```jsx
const { default: Manager } = _AppManager;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;
const { Route, Routes, Navigate } = reactRouterDom;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal', 'components-core:Layout']
})(({ remoteModules }) => {
  const [PureGlobal, Layout] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <Layout navigation={{ isFixed: false }}>
        <Routes>
          <Route path="/Manager/app-manager/*" element={<Manager baseUrl="/Manager" />} />
          <Route path="*" element={<Navigate to="/Manager/app-manager" replace />} />
        </Routes>
      </Layout>
    </PureGlobal>
  );
});

render(<BaseExample />);

```

### API

#### Manager

应用管理页面（默认导出，等同 `AppListPage`）。内部注册 `index`（列表）与 `detail`（详情，`?name=` 指定应用）两个子路由，需挂在 `{baseUrl}/app-manager/*` 路由下。

##### 属性说明

| 属性名  | 类型   | 必填 | 默认值 | 说明                                                  |
| ------- | ------ | ---- | ------ | ----------------------------------------------------- |
| baseUrl | string | 是   | -      | 父级路由前缀，页面实际路径为 `${baseUrl}/app-manager` |

##### 依赖的 preset 字段

通过 `components-core:Global@usePreset` 读取：

| 字段               | 类型                 | 必填 | 说明                                                                        |
| ------------------ | -------------------- | ---- | --------------------------------------------------------------------------- |
| ajax               | function             | 是   | 请求方法，返回 `{ data: { code, data } }`                                   |
| apis.appManager    | object               | 是   | 接口配置，使用 `components-app-manager:Apis@getApis` 生成                   |
| staticUrl          | string               | 否   | SSE / 下载链接的域名，不传时使用当前站点                                    |
| getUserAccessToken | () => string \| null | 否   | 返回当前用户访问令牌；SSE 与下载链接无法带请求头，会以 `?token=` 拼到地址上 |

##### 其他导出

| 名称        | 说明                                     |
| ----------- | ---------------------------------------- |
| AppListPage | 与默认导出相同                           |
| getApis     | 同 `components-app-manager:Apis@getApis` |

# OpenApi

### 概述

应用详情的「接口文档」内容：读取运行中应用的 `open-api.json`，提供接口浏览与在线调试。 可单独使用，也是 `Detail` / `Manager` 中对应 Tab 的内容。

- **在线调试**：以宿主签发的令牌经网关调用子应用接口，令牌到期前自动续签
- **调用记录与用例**：存到服务端、管理员共享，支持分页加载与搜索
- **状态感知**：应用未运行或部署 / 恢复中时只提示状态，不发请求
- 宿主需要为 `@kne/fastify-app-manager` 配置 `getOpenApiToken` / `issueUserAccessToken`


### 示例(全屏)

#### 示例代码

- 接口文档
- 读取运行中应用的 open-api.json，按分组浏览接口并在线调试；调用记录与用例按应用保存
- _AppOpenApi(@components/OpenApi),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: OpenApi } = _AppOpenApi;
const { default: mockPreset, mockApp } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal']
})(({ remoteModules }) => {
  const [PureGlobal] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <OpenApi data={mockApp} />
    </PureGlobal>
  );
});

render(<BaseExample />);

```

### API

#### OpenApi

接口文档。

##### 属性说明

| 属性名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| data | object | 是 | - | 应用详情（`apis.appManager.detail` 的返回值） |

接口配置通过 `components-core:Global@usePreset` 读取 `apis.appManager`，使用 `components-app-manager:Apis@getApis` 生成。

# Overview

### 概述

应用详情的「概览」内容：顶部展示应用图标、名称、状态与端口等运行指标，下方是基于 SSE 的实时负载卡片和访问信息。 可单独使用，也是 `Detail` / `Manager` 中对应 Tab 的内容。

- **运行指标**：状态、端口、当前版本与 PM2 进程名
- **实时负载**：进程（CPU、内存、实例数、重启次数、运行时长）与网关请求（QPS、并发、平均 / P95 / P99 耗时、错误率）通过 SSE 推送，带趋势曲线
- **访问入口**：访问路径直接打开应用，部署 / 恢复中自动拦截


### 示例(全屏)

#### 示例代码

- 应用概览
- 应用基本信息、运行指标、进程与请求实时负载，以及访问路径、域名、状态说明
- _AppOverview(@components/Overview),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: Overview } = _AppOverview;
const { default: mockPreset, mockApp } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal']
})(({ remoteModules }) => {
  const [PureGlobal] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <Overview data={mockApp} />
    </PureGlobal>
  );
});

render(<BaseExample />);

```

### API

#### Overview

应用概览。

##### 属性说明

| 属性名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| data | object | 是 | - | 应用详情（`apis.appManager.detail` 的返回值） |

接口配置通过 `components-core:Global@usePreset` 读取 `apis.appManager`，使用 `components-app-manager:Apis@getApis` 生成。

# PlatformLink

### 概述

外部应用本地管理员的「平台关联」页：登记主平台、生成一次性 installKey、解绑，并查看访问记录。需开启 `APP_OPS_ENABLED`，接口走本机 `/app-ops/link/*`。

- **登记与密钥**：填写主平台地址后生成 installKey，弹窗内仅展示一次，供主平台「关联外部应用」导入
- **连接状态**：展示已配对 / 已出 Key / 待激活 / 异常等状态，未配对可重新生成 Key
- **访问记录**：默认查看全部平台，可按平台筛选；连续相同动作会折叠为「×N」


### 示例(全屏)

#### 示例代码

- 平台关联
- 外部应用本地管理员登记主平台、生成一次性 installKey、查看配对状态与访问记录（连续同类记录会折叠）
- _PlatformLink(@components/PlatformLink),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: PlatformLink } = _PlatformLink;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal']
})(({ remoteModules }) => {
  const [PureGlobal] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <PlatformLink />
    </PureGlobal>
  );
});

render(<BaseExample />);

```

### API

#### PlatformLink

外部应用 break-glass：登记主平台、生成 installKey、解绑与访问记录。

##### 属性说明

| 属性名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| prefix | string | 否 | `/app-ops` | app-ops 接口前缀；列表、登记、解绑、访问记录均相对此前缀请求 |

##### 依赖接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `{prefix}/link/platforms` | 平台列表 |
| POST | `{prefix}/link/register` | 登记 / 重新生成 Key，返回一次性 `installKey` |
| POST | `{prefix}/link/unlink` | 解绑平台 |
| GET | `{prefix}/link/access-logs` | 访问记录，支持 `platformOrigin` / `limit` / `offset` |

需本机管理员身份，且服务端开启 `APP_OPS_ENABLED`。

# Settings

### 概述

应用详情的「设置」内容：按应用调整 PM2 进程参数。 可单独使用，也是 `Detail` / `Manager` 中对应 Tab 的内容。

- **按需覆盖**：只保存与默认值不同的项，留空使用应用中心默认配置
- **集群模式**：切到 cluster 时才可设置实例数
- **格式校验**：内存上限、稳定时长按 PM2 格式校验；保存后重启应用生效


### 示例(全屏)

#### 示例代码

- 进程设置
- 按应用调整 PM2 运行模式、实例数、内存上限、自动重启等，留空项使用应用中心默认值
- _AppSettings(@components/Settings),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: Settings } = _AppSettings;
const { default: mockPreset, mockApp } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal']
})(({ remoteModules }) => {
  const [PureGlobal] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <Settings data={mockApp} onSuccess={() => {}} />
    </PureGlobal>
  );
});

render(<BaseExample />);

```

### API

#### Settings

进程设置。

##### 属性说明

| 属性名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| data | object | 是 | - | 应用详情（`apis.appManager.detail` 的返回值） |
| onSuccess | () => void | 否 | - | 数据变更成功后的回调，通常用于刷新应用详情 |

接口配置通过 `components-core:Global@usePreset` 读取 `apis.appManager`，使用 `components-app-manager:Apis@getApis` 生成。

# Versions

### 概述

应用详情的「版本」内容：列出应用的全部版本，可上传新版本、部署指定版本并管理 SQL 迁移。 可单独使用，也是 `Detail` / `Manager` 中对应 Tab 的内容。

- **上传版本**：上传 zip 包生成新版本，服务端自动安装依赖
- **部署**：选择版本部署，可逐个决定待执行的 SQL 迁移
- **部署记录**：查看历史部署进度与结果


### 示例(全屏)

#### 示例代码

- 版本管理
- 版本列表：上传 zip 版本、部署（可选执行 SQL 迁移）、查看部署记录、下载版本包
- _AppVersions(@components/Versions),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: Versions } = _AppVersions;
const { default: mockPreset, mockApp } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal']
})(({ remoteModules }) => {
  const [PureGlobal] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <Versions data={mockApp} onSuccess={() => {}} />
    </PureGlobal>
  );
});

render(<BaseExample />);

```

### API

#### Versions

版本管理。

##### 属性说明

| 属性名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| data | object | 是 | - | 应用详情（`apis.appManager.detail` 的返回值） |
| onSuccess | () => void | 否 | - | 数据变更成功后的回调，通常用于刷新应用详情 |

接口配置通过 `components-core:Global@usePreset` 读取 `apis.appManager`，使用 `components-app-manager:Apis@getApis` 生成。

<!--END_SECTION:DOC_MD-->
