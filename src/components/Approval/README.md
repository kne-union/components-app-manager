# Approval

### 概述

审批中心：待办 / 已办 / 我发起 / 抄送、流程设计、实例监控、审批交接与委托，对接 `@kne/fastify-approval`。


### 示例(全屏)

#### 示例代码

- 完整模块
- 挂载审批中心：待办 / 流程设计 / 监控 / 交接 / 委托；需 ModalContextHolder
- _Approval(@components/Approval),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader),reactRouterDom(react-router-dom)

```jsx
const { default: Approval } = _Approval;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;
const { Route, Routes, Navigate } = reactRouterDom;

const baseUrl = '/Approval/approval';

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal', 'components-core:Layout', 'components-core:Modal@ModalContextHolder']
})(({ remoteModules }) => {
  const [PureGlobal, Layout, ModalContextHolder] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <ModalContextHolder />
      <Layout navigation={{ isFixed: false }}>
        <Routes>
          <Route path={&#96;${baseUrl}/*&#96;} element={<Approval baseUrl={baseUrl} />} />
          <Route path="*" element={<Navigate to={&#96;${baseUrl}/todo&#96;} replace />} />
        </Routes>
      </Layout>
    </PureGlobal>
  );
});

render(<BaseExample />);

```

### API

#### Approval

审批中心远程模块，侧栏组织待办、流程配置与运维能力。

##### 参数说明

| 参数      | 类型   | 必填 | 默认值 | 说明                                  |
| --------- | ------ | ---- | ------ | ------------------------------------- |
| baseUrl   | string | 否   | `''`   | 挂载前缀，内部子路由相对该路径        |
| pageProps | object | 否   | `{}`   | 传给 Layout@Page / BizUnit 的页面属性 |
| children  | node   | 否   | -      | `AppChildrenRouter` 额外子路由        |

##### 子路由

| 路径                                       | 说明               |
| ------------------------------------------ | ------------------ |
| `todo` / `done` / `mine` / `cc`            | 四类实例列表       |
| `detail?instanceId=`                       | 审批详情           |
| `flow` / `flow/:typeCode` / `.../designer` | 类型、流程、设计器 |
| `monitor`                                  | 实例监控           |
| `handover` / `delegation`                  | 审批交接 / 委托    |

##### 导出

| 名称            | 说明                          |
| --------------- | ----------------------------- |
| ApprovalDetail  | 可单独嵌入业务页的详情        |
| ApprovalContent | 按 displaySchema 渲染发起内容 |
| AttachmentPanel | 附件汇总（FileLink）          |
| getApprovalApis | 见 `Apis.getApprovalApis`     |

宿主需在 `preset.apis.approval` 挂上 `getApprovalApis()`；附件仅存 `fileId`，下载走 `components-core:File@FileLink`。
