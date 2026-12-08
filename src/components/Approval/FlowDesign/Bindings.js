import { useCallback, useState } from 'react';
import { App, Button, Space } from 'antd';
import { createWithRemoteLoader } from '@kne/remote-loader';
import { useIntl } from '@kne/react-intl';
import withLocale from '../withLocale';
import useApprovalFetch from '../hooks/useApprovalFetch';
import { requestApi, unwrapList } from '../utils';

const Bindings = createWithRemoteLoader({
  modules: [
    'components-core:Global@usePreset',
    'components-core:FormInfo',
    'components-core:FormInfo@useFormModal',
    'components-core:TablePage@TableView'
  ]
})(
  withLocale(({ remoteModules, typeCode, versions = [] }) => {
    const [usePreset, FormInfo, useFormModal, TableView] = remoteModules;
    const { ajax, apis } = usePreset();
    const formModal = useFormModal();
    const { message } = App.useApp();
    const { formatMessage } = useIntl();
    const [tick, setTick] = useState(0);
    const t = id => formatMessage({ id, defaultMessage: id });
    const { Input, TextArea } = FormInfo.fields;

    const { data, reload } = useApprovalFetch(ajax, apis?.approval?.bindingList, {
      params: { typeCode, perPage: 100 },
      ready: !!apis?.approval?.bindingList && !!typeCode,
      deps: [typeCode, tick]
    });
    const list = unwrapList(data).pageData;

    const call = useCallback(
      async (apiDef, payload) => {
        const { ok, msg } = await requestApi(ajax, apiDef, { data: payload });
        if (!ok) {
          message.error(msg || t('Error'));
          return false;
        }
        message.success(t('Success'));
        setTick(v => v + 1);
        reload();
        return true;
      },
      [ajax, message, reload, t]
    );

    const openRule = () => {
      formModal({
        title: t('AddRule'),
        formProps: {
          onSubmit: async formData =>
            call(apis.approval.bindingRule, {
              typeCode,
              versionId: formData.versionId,
              condition: formData.condition,
              priority: Number(formData.priority) || 10
            })
        },
        children: (
          <FormInfo
            column={1}
            list={[
              <Input key="versionId" label={t('Version')} name="versionId" rule="REQ" block />,
              <TextArea key="condition" label={t('Condition')} name="condition" block />,
              <Input key="priority" label={t('Priority')} name="priority" block />
            ]}
          />
        )
      });
    };

    return (
      <div>
        <Space style={{ marginBottom: 12 }}>
          <Button type="primary" onClick={openRule}>
            {t('AddRule')}
          </Button>
        </Space>
        <TableView
          rowKey="id"
          dataSource={list}
          columns={[
            { name: 'kind', title: t('Bindings'), getValueOf: item => item.kind },
            {
              name: 'versionId',
              title: t('Version'),
              getValueOf: item => {
                const ver = versions.find(v => v.id === item.versionId);
                return ver ? `v${ver.versionNo}` : item.versionId;
              }
            },
            { name: 'priority', title: t('Priority') },
            {
              name: 'options',
              title: t('Action'),
              renderType: 'options',
              getValueOf: row => [
                {
                  children: t('SetDefault'),
                  onClick: () => call(apis.approval.bindingDefault, { typeCode, versionId: row.versionId })
                },
                {
                  children: t('Remove'),
                  isDelete: true,
                  confirm: t('DeleteConfirm'),
                  onClick: () => call(apis.approval.bindingRemove, { id: row.id })
                }
              ]
            }
          ]}
        />
      </div>
    );
  })
);

export default Bindings;
