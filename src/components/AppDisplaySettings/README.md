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
- 租户未单独设置时，生效值优先取应用创建/编辑时配置的默认展示方式，再回落插件默认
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
