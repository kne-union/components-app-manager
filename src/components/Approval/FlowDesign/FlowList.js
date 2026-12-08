import { useCallback, useState } from 'react';
import { App } from 'antd';
import { createWithRemoteLoader } from '@kne/remote-loader';
import { useIntl } from '@kne/react-intl';
import { useNavigate, useParams } from 'react-router-dom';
import withLocale from '../withLocale';
import ActionButton from '../components/ActionButton';
import Bindings from './Bindings';
import useApprovalFetch from '../hooks/useApprovalFetch';
import { requestApi, unwrapList } from '../utils';

const FlowList = createWithRemoteLoader({
  modules: [
    'components-admin:BizUnit',
    'components-core:Global@usePreset',
    'components-core:FormInfo',
    'components-core:FormInfo@useFormModal',
    'components-core:Modal@useModal'
  ]
})(
  withLocale(({ remoteModules, baseUrl, pageProps = {}, typeCode: typeCodeProp }) => {
    const [BizUnit, usePreset, FormInfo, useFormModal, useModal] = remoteModules;
    const { ajax, apis } = usePreset();
    const formModal = useFormModal();
    const modal = useModal();
    const { message } = App.useApp();
    const { formatMessage } = useIntl();
    const navigate = useNavigate();
    const params = useParams();
    const typeCode = typeCodeProp || params.typeCode;
    const [listVersion, setListVersion] = useState(0);
    const refreshList = useCallback(() => setListVersion(v => v + 1), []);
    const t = id => formatMessage({ id, defaultMessage: id });
    const { Input } = FormInfo.fields;

    const { data: versionsData } = useApprovalFetch(ajax, apis?.approval?.flowVersions, {
      params: { perPage: 200 },
      ready: !!apis?.approval?.flowVersions
    });
    const versions = versionsData?.pageData || [];

    const openCreate = () => {
      formModal({
        title: t('CreateFlow'),
        formProps: {
          onSubmit: async formData => {
            const { ok, msg } = await requestApi(ajax, apis.approval.flowCreate, {
              data: { typeCode, name: formData.name }
            });
            if (!ok) {
              message.error(msg || t('Error'));
              return false;
            }
            message.success(t('Success'));
            refreshList();
          }
        },
        children: <FormInfo column={1} list={[<Input key="name" label={t('FlowName')} name="name" rule="REQ" block />]} />
      });
    };

    const call = async (api, data, success) => {
      const { ok, msg } = await requestApi(ajax, api, { data });
      if (!ok) {
        message.error(msg || t('Error'));
        return;
      }
      message.success(t('Success'));
      success?.();
      refreshList();
    };

    if (!apis?.approval) {
      return null;
    }

    return (
      <BizUnit
        key={listVersion}
        isNext
        name="approval-flows"
        page={Object.assign({}, pageProps, { title: `${t('FlowList')} · ${typeCode}` })}
        apis={{
          list: {
            loader: async ({ data } = {}) => {
              const { ok, data: payload } = await requestApi(ajax, apis.approval.flowDefinitions, {
                params: {
                  currentPage: data?.currentPage || 1,
                  perPage: data?.pageSize || data?.perPage || 20,
                  filter: { typeCode }
                }
              });
              return ok ? unwrapList(payload) : { pageData: [], totalCount: 0 };
            }
          }
        }}
        getColumns={() => [
          {
            name: 'name',
            title: t('FlowName'),
            renderType: 'main',
            getValueOf: item => item.name
          },
          {
            name: 'status',
            title: t('Status'),
            getValueOf: item => item.status || '-'
          }
        ]}
        getActionList={({ data, ...props }) => {
          const defVersions = versions.filter(v => v.definitionId === data.id);
          const latest = defVersions[0];
          return [
            {
              ...props,
              data,
              buttonComponent: ActionButton,
              children: t('Design'),
              onAction: ({ data: row }) => {
                const ver = versions.find(v => v.definitionId === row.id) || latest;
                if (!ver) {
                  message.error(t('Error'));
                  return;
                }
                navigate(`${baseUrl}/flow/${encodeURIComponent(typeCode)}/${ver.id}/designer`);
              }
            },
            {
              ...props,
              data,
              buttonComponent: ActionButton,
              children: t('Publish'),
              onAction: ({ data: row }) => {
                const ver = versions.find(v => v.definitionId === row.id);
                if (ver) call(apis.approval.flowPublish, { versionId: ver.id });
              }
            },
            {
              ...props,
              data,
              buttonComponent: ActionButton,
              children: t('Disable'),
              onAction: ({ data: row }) => {
                const ver = versions.find(v => v.definitionId === row.id);
                if (ver) call(apis.approval.flowDisable, { versionId: ver.id });
              }
            },
            {
              ...props,
              data,
              buttonComponent: ActionButton,
              children: t('Clone'),
              onAction: ({ data: row }) => {
                const ver = versions.find(v => v.definitionId === row.id);
                if (ver) call(apis.approval.flowClone, { versionId: ver.id, definitionId: row.id });
              }
            },
            {
              ...props,
              data,
              buttonComponent: ActionButton,
              children: t('Bindings'),
              onAction: ({ data: row }) => {
                modal({
                  title: t('Bindings'),
                  size: 'large',
                  children: <Bindings typeCode={typeCode} versions={versions.filter(v => v.definitionId === row.id)} />
                });
              }
            },
            {
              ...props,
              data,
              buttonComponent: ActionButton,
              children: t('Remove'),
              confirm: t('DeleteConfirm'),
              isDelete: true,
              onAction: ({ data: row }) => call(apis.approval.flowDefinitionRemove, { definitionId: row.id })
            }
          ];
        }}
        options={{
          bizName: t('FlowList'),
          createButtonProps: { hidden: true },
          showLength: 0,
          tableProps: {
            rowKey: 'id',
            pagination: { paramsType: 'params' },
            buttonGroup: {
              list: [{ type: 'primary', children: t('CreateFlow'), onClick: openCreate }]
            }
          }
        }}
      />
    );
  })
);

export default FlowList;
