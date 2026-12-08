import { useCallback, useState } from 'react';
import { App } from 'antd';
import { createWithRemoteLoader } from '@kne/remote-loader';
import { useIntl } from '@kne/react-intl';
import withLocale from './withLocale';
import ActionButton from './components/ActionButton';
import { formatDateTime, requestApi, unwrapList } from './utils';

const Delegation = createWithRemoteLoader({
  modules: ['components-admin:BizUnit', 'components-core:Global@usePreset', 'components-core:FormInfo', 'components-core:FormInfo@useFormModal']
})(
  withLocale(({ remoteModules, pageProps = {} }) => {
    const [BizUnit, usePreset, FormInfo, useFormModal] = remoteModules;
    const { ajax, apis } = usePreset();
    const formModal = useFormModal();
    const { message } = App.useApp();
    const { formatMessage } = useIntl();
    const [listVersion, setListVersion] = useState(0);
    const refreshList = useCallback(() => setListVersion(v => v + 1), []);
    const t = id => formatMessage({ id, defaultMessage: id });
    const { Input } = FormInfo.fields;

    const openCreate = () => {
      formModal({
        title: t('CreateDelegation'),
        formProps: {
          onSubmit: async formData => {
            const payload = {
              ...formData,
              typeCodes: String(formData.typeCodes || '')
                .split(/[\s,]+/)
                .filter(Boolean)
            };
            const { ok, msg } = await requestApi(ajax, apis.approval.delegationCreate, { data: payload });
            if (!ok) {
              message.error(msg || t('Error'));
              return false;
            }
            message.success(t('Success'));
            refreshList();
          }
        },
        children: (
          <FormInfo
            column={1}
            list={[
              <Input key="delegateId" label={t('DelegateTo')} name="delegateId" rule="REQ" block />,
              <Input key="typeCodes" label={t('TypeCodes')} name="typeCodes" block />,
              <Input key="startAt" label={t('StartAt')} name="startAt" block />,
              <Input key="endAt" label={t('EndAt')} name="endAt" block />
            ]}
          />
        )
      });
    };

    if (!apis?.approval) {
      return null;
    }

    return (
      <BizUnit
        key={listVersion}
        isNext
        name="approval-delegation"
        page={Object.assign({}, pageProps, { title: t('Delegation') })}
        apis={{
          list: {
            loader: async ({ data } = {}) => {
              const { ok, data: payload } = await requestApi(ajax, apis.approval.delegationList, {
                params: {
                  currentPage: data?.currentPage || 1,
                  perPage: data?.pageSize || data?.perPage || 20
                }
              });
              return ok ? unwrapList(payload) : { pageData: [], totalCount: 0 };
            }
          }
        }}
        getColumns={() => [
          { name: 'delegateName', title: t('DelegateTo'), renderType: 'main', getValueOf: item => item.delegateName || item.delegateId },
          {
            name: 'typeCodes',
            title: t('TypeCodes'),
            getValueOf: item => (item.typeCodes || []).join(', ') || '-'
          },
          { name: 'startAt', title: t('StartAt'), getValueOf: item => formatDateTime(item.startAt) },
          { name: 'endAt', title: t('EndAt'), getValueOf: item => formatDateTime(item.endAt) },
          { name: 'status', title: t('Status'), getValueOf: item => item.status || '-' }
        ]}
        getActionList={({ data, ...props }) => [
          {
            ...props,
            data,
            buttonComponent: ActionButton,
            children: t('Remove'),
            confirm: t('DeleteConfirm'),
            isDelete: true,
            onAction: async ({ data: row, onSuccess }) => {
              const { ok, msg } = await requestApi(ajax, apis.approval.delegationRemove, { data: { id: row.id } });
              if (!ok) {
                message.error(msg || t('Error'));
                return;
              }
              message.success(t('Success'));
              onSuccess?.();
              refreshList();
            }
          }
        ]}
        options={{
          bizName: t('Delegation'),
          createButtonProps: { hidden: true },
          showLength: 0,
          tableProps: {
            rowKey: 'id',
            pagination: { paramsType: 'params' },
            buttonGroup: {
              list: [{ type: 'primary', children: t('CreateDelegation'), onClick: openCreate }]
            }
          }
        }}
      />
    );
  })
);

export default Delegation;
