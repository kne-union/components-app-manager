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
          <Route path={`${baseUrl}/*`} element={<Approval baseUrl={baseUrl} />} />
          <Route path="*" element={<Navigate to={`${baseUrl}/todo`} replace />} />
        </Routes>
      </Layout>
    </PureGlobal>
  );
});

render(<BaseExample />);
