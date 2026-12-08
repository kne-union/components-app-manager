import { useCallback, useMemo, useState } from 'react';
import { App } from 'antd';
import { createWithRemoteLoader } from '@kne/remote-loader';
import { useIntl } from '@kne/react-intl';
import ActionButton from '../components/ActionButton';
import withLocale from '../withLocale';
import { parseJsonField, requestApi, unwrapList } from '../utils';
import getColumns from './getColumns';
import InstanceForm, { fromInstanceFormData, toInstanceFormData } from './InstanceForm';

const Instances = createWithRemoteLoader({
  modules: [
    'components-admin:BizUnit',
    'components-core:Global@usePreset',
    'components-core:FormInfo',
    'components-core:FormInfo@useFormModal',
    'components-core:Filter'
  ]
})(
  withLocale(({ remoteModules, pageProps = {} }) => {
    const [BizUnit, usePreset, FormInfo, useFormModal, Filter] = remoteModules;
    const { ajax, apis } = usePreset();
    const formModal = useFormModal();
    const { message } = App.useApp();
    const { formatMessage } = useIntl();
    const { InputFilterItem } = Filter.fields;
    const [listVersion, setListVersion] = useState(0);
    const gatewayApis = apis?.gateway;
    const refreshList = useCallback(() => setListVersion(value => value + 1), []);

    const openCreate = useCallback(() => {
      formModal({
        title: formatMessage({ id: 'CreateInstance' }),
        size: 'small',
        formProps: {
          data: toInstanceFormData({}),
          onSubmit: async formData => {
            let payload;
            try {
              payload = fromInstanceFormData(formData, { parseJsonField, formatMessage });
            } catch (e) {
              message.error(e.message || formatMessage({ id: 'InvalidJson' }));
              return false;
            }
            const { ok } = await requestApi(ajax, gatewayApis.instanceCreate, { data: payload });
            if (!ok) {
              return false;
            }
            message.success(formatMessage({ id: 'SaveSuccess' }));
            refreshList();
          }
        },
        children: <InstanceForm FormInfo={FormInfo} />
      });
    }, [FormInfo, ajax, formModal, formatMessage, gatewayApis, message, refreshList]);

    const openWeight = useCallback(
      ({ data }) => {
        formModal({
          title: formatMessage({ id: 'EditWeight' }),
          size: 'small',
          formProps: {
            data: { id: data.id, weight: data.weight ?? 100 },
            onSubmit: async formData => {
              const { ok } = await requestApi(ajax, gatewayApis.instanceSave, {
                data: { id: data.id, weight: formData.weight }
              });
              if (!ok) {
                return false;
              }
              message.success(formatMessage({ id: 'SaveSuccess' }));
              refreshList();
            }
          },
          children: <InstanceForm FormInfo={FormInfo} weightOnly />
        });
      },
      [FormInfo, ajax, formModal, formatMessage, gatewayApis, message, refreshList]
    );

    const removeInstance = useCallback(
      async ({ data, onSuccess }) => {
        const { ok } = await requestApi(ajax, gatewayApis.instanceRemove, { data: { id: data.id } });
        if (!ok) {
          return;
        }
        message.success(formatMessage({ id: 'DeleteSuccess' }));
        onSuccess?.();
        refreshList();
      },
      [ajax, formatMessage, gatewayApis, message, refreshList]
    );

    const filter = useMemo(
      () => ({
        list: [
          [
            {
              type: InputFilterItem,
              props: {
                label: formatMessage({ id: 'ServiceName' }),
                name: 'serviceName'
              }
            }
          ]
        ]
      }),
      [InputFilterItem, formatMessage]
    );

    if (!gatewayApis) {
      return null;
    }

    return (
      <BizUnit
        key={listVersion}
        isNext
        name="gateway-instances"
        page={Object.assign({}, pageProps, { title: formatMessage({ id: 'Instances' }) })}
        filter={filter}
        apis={{
          list: {
            loader: async ({ data } = {}) => {
              const filterData = data?.filter || {};
              const { ok, data: payload } = await requestApi(ajax, gatewayApis.instanceList, {
                params: {
                  currentPage: data?.currentPage || 1,
                  perPage: data?.pageSize || data?.perPage || 20,
                  keyword: data?.keyword,
                  filter: {
                    serviceName: filterData.serviceName || undefined
                  }
                }
              });
              return ok ? unwrapList(payload) : { pageData: [], totalCount: 0 };
            }
          }
        }}
        getColumns={() => getColumns({ formatMessage })}
        getActionList={({ data, ...props }) => [
          {
            ...props,
            data,
            buttonComponent: ActionButton,
            children: formatMessage({ id: 'EditWeight' }),
            onAction: openWeight
          },
          {
            ...props,
            data,
            buttonComponent: ActionButton,
            children: formatMessage({ id: 'UnregisterInstance' }),
            confirm: formatMessage({ id: 'UnregisterConfirm' }, { url: data.url }),
            isDelete: true,
            onAction: removeInstance
          }
        ]}
        options={{
          bizName: formatMessage({ id: 'Instances' }),
          createButtonProps: { hidden: true },
          showLength: 0,
          tableProps: {
            rowKey: 'id',
            pagination: { paramsType: 'params' },
            buttonGroup: {
              list: [
                {
                  type: 'primary',
                  children: formatMessage({ id: 'CreateInstance' }),
                  onClick: openCreate
                }
              ]
            }
          }
        }}
      />
    );
  })
);

export default Instances;
