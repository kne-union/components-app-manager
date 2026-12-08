import { useEffect, useMemo, useState } from 'react';
import { App, Button, Space, Typography } from 'antd';
import { createWithRemoteLoader } from '@kne/remote-loader';
import { useIntl } from '@kne/react-intl';
import { useParams } from 'react-router-dom';
import ApprovalFlowDesigner, { validateFlow } from '@kne/react-approval-flow';
import withLocale from '../withLocale';
import useApprovalFetch from '../hooks/useApprovalFetch';
import { normalizeCapabilities, requestApi } from '../utils';

const mapDirectoryOptions = list =>
  (Array.isArray(list) ? list : []).map(item => ({
    value: item.value || item.id,
    label: item.label || item.name || item.value || item.id
  }));

const Designer = createWithRemoteLoader({
  modules: ['components-core:Global@usePreset', 'components-core:Layout@Page']
})(
  withLocale(({ remoteModules, pageProps = {}, typeCode: typeCodeProp, versionId: versionIdProp }) => {
    const [usePreset, Page] = remoteModules;
    const { ajax, apis } = usePreset();
    const { message } = App.useApp();
    const { formatMessage } = useIntl();
    const routeParams = useParams();
    const typeCode = typeCodeProp || routeParams.typeCode;
    const versionId = versionIdProp || routeParams.versionId;
    const t = id => formatMessage({ id, defaultMessage: id });
    const [graph, setGraph] = useState([]);
    const [issues, setIssues] = useState([]);

    const { data: typeData } = useApprovalFetch(ajax, apis?.approval?.typeDetail, {
      params: { typeCode },
      ready: !!apis?.approval?.typeDetail && !!typeCode,
      deps: [typeCode]
    });
    const { data: versionData } = useApprovalFetch(ajax, apis?.approval?.flowVersions, {
      params: { perPage: 200 },
      ready: !!apis?.approval?.flowVersions
    });
    const { data: capabilities } = useApprovalFetch(ajax, apis?.approval?.designerCapabilities, {
      ready: !!apis?.approval?.designerCapabilities
    });
    const version = (versionData?.pageData || []).find(item => String(item.id) === String(versionId));

    useEffect(() => {
      if (version?.graph) {
        setGraph(version.graph);
      }
    }, [version?.graph, versionId]);

    const pickers = useMemo(
      () => ({
        user: {
          loadOptions: keyword =>
            ajax({ ...apis.approval.directorySearch, params: { keyword, type: 'user' } }).then(({ data }) =>
              mapDirectoryOptions(data?.data ?? data?.results ?? data)
            )
        },
        role: {
          loadOptions: keyword =>
            ajax({ ...apis.approval.directorySearch, params: { keyword, type: 'role' } }).then(({ data }) =>
              mapDirectoryOptions(data?.data ?? data?.results ?? data)
            )
        },
        dept: {
          loadOptions: keyword =>
            ajax({ ...apis.approval.directorySearch, params: { keyword, type: 'dept' } }).then(({ data }) =>
              mapDirectoryOptions(data?.data ?? data?.results ?? data)
            )
        }
      }),
      [ajax, apis.approval.directorySearch]
    );

    const save = async () => {
      const localIssues = validateFlow(graph, { inputSchema: typeData?.inputSchema });
      setIssues(localIssues);
      if (localIssues.some(item => item.level === 'error')) {
        message.error(t('ValidationFailed'));
        return;
      }
      const { ok, msg } = await requestApi(ajax, apis.approval.flowSaveDraft, {
        data: {
          definitionId: version?.definitionId,
          versionId,
          graph,
          expectedVersion: version?.versionNo
        }
      });
      if (!ok) {
        message.error(msg || t('Error'));
        return;
      }
      message.success(t('Success'));
    };

    if (!apis?.approval) {
      return null;
    }

    return (
      <Page name="approval-flow-designer" title={`${t('FlowDesign')} · ${typeData?.name || typeCode || ''}`} {...pageProps}>
        <Space style={{ marginBottom: 16 }}>
          <Button type="primary" onClick={save}>
            {t('SaveDraftAndValidate')}
          </Button>
          <Typography.Text type="secondary">{issues.length ? `${t('ValidationFailed')} (${issues.length})` : t('ValidationPassed')}</Typography.Text>
        </Space>
        <ApprovalFlowDesigner
          value={graph}
          onChange={setGraph}
          inputSchema={typeData?.inputSchema}
          capabilities={normalizeCapabilities(capabilities)}
          pickers={pickers}
        />
      </Page>
    );
  })
);

export default Designer;
