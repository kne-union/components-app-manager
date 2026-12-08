import { useCallback, useMemo, useRef, useState } from 'react';
import { App } from 'antd';
import { createWithRemoteLoader } from '@kne/remote-loader';
import { useIntl } from '@kne/react-intl';
import ActionButton from '../components/ActionButton';
import withLocale from '../withLocale';
import { parseCsvList, parseJsonField, requestApi, unwrapList, withPathId } from '../utils';
import getColumns from './getColumns';
import RouteForm, { fromFormData, toFormData } from './RouteForm';

const Routes = createWithRemoteLoader({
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
    const { InputFilterItem, SuperSelectFilterItem } = Filter.fields;
    const [listVersion, setListVersion] = useState(0);
    const gatewayApis = apis?.gateway;
    const refreshList = useCallback(() => setListVersion(value => value + 1), []);
    const draftRef = useRef(false);

    const openForm = useCallback(
      async record => {
        if (!gatewayApis) {
          return;
        }
        let data = record ? toFormData(record) : toFormData({});
        if (record?.id) {
          const { ok, data: detail } = await requestApi(ajax, gatewayApis.routeDetail, {
            params: { id: record.id, draft: true }
          });
          if (ok && detail) {
            data = toFormData(detail);
          }
        }
        formModal({
          title: formatMessage({ id: record ? 'EditRoute' : 'CreateRoute' }),
          size: 'large',
          formProps: {
            data,
            onSubmit: async formData => {
              let payload;
              try {
                payload = fromFormData(formData, { parseJsonField, parseCsvList, formatMessage });
              } catch (e) {
                message.error(e.message || formatMessage({ id: 'InvalidJson' }));
                return false;
              }
              const api = record?.id ? gatewayApis.routeSave : gatewayApis.routeCreate;
              const { ok } = await requestApi(ajax, api, { data: payload });
              if (!ok) {
                return false;
              }
              message.success(formatMessage({ id: 'SaveSuccess' }));
              refreshList();
            }
          },
          children: <RouteForm FormInfo={FormInfo} />
        });
      },
      [FormInfo, ajax, formModal, formatMessage, gatewayApis, message, refreshList]
    );

    const removeRoute = useCallback(
      async ({ data, onSuccess }) => {
        const { ok } = await requestApi(ajax, gatewayApis.routeRemove, { data: { id: data.id } });
        if (!ok) {
          return;
        }
        message.success(formatMessage({ id: 'DeleteSuccess' }));
        onSuccess?.();
        refreshList();
      },
      [ajax, formatMessage, gatewayApis, message, refreshList]
    );

    const retryRoute = useCallback(
      async ({ data, onSuccess }) => {
        const { ok } = await requestApi(ajax, withPathId(gatewayApis.syncRetry, data.id));
        if (!ok) {
          return;
        }
        message.success(formatMessage({ id: 'RetrySuccess' }));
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
            },
            {
              type: SuperSelectFilterItem,
              props: {
                single: true,
                label: formatMessage({ id: 'IncludePending' }),
                name: 'includePending',
                options: [
                  { value: 'true', label: formatMessage({ id: 'Yes' }) },
                  { value: 'false', label: formatMessage({ id: 'No' }) }
                ]
              }
            },
            {
              type: SuperSelectFilterItem,
              props: {
                single: true,
                label: formatMessage({ id: 'DraftView' }),
                name: 'draft',
                options: [
                  { value: 'true', label: formatMessage({ id: 'Yes' }) },
                  { value: 'false', label: formatMessage({ id: 'No' }) }
                ]
              }
            }
          ]
        ]
      }),
      [InputFilterItem, SuperSelectFilterItem, formatMessage]
    );

    if (!gatewayApis) {
      return null;
    }

    return (
      <BizUnit
        key={listVersion}
        isNext
        name="gateway-routes"
        page={Object.assign({}, pageProps, { title: formatMessage({ id: 'Routes' }) })}
        filter={filter}
        apis={{
          list: {
            loader: async ({ data } = {}) => {
              const filterData = data?.filter || {};
              draftRef.current = filterData.draft === 'true' || filterData.draft === true;
              const { ok, data: payload } = await requestApi(ajax, gatewayApis.routeList, {
                params: {
                  currentPage: data?.currentPage || 1,
                  perPage: data?.pageSize || data?.perPage || 20,
                  keyword: data?.keyword,
                  filter: {
                    serviceName: filterData.serviceName || undefined,
                    draft: draftRef.current,
                    includePending: filterData.includePending === 'true' || filterData.includePending === true
                  }
                }
              });
              return ok ? unwrapList(payload) : { pageData: [], totalCount: 0 };
            }
          }
        }}
        getColumns={() => getColumns({ formatMessage })}
        getActionList={({ data, ...props }) => {
          const actions = [
            {
              ...props,
              data,
              buttonComponent: ActionButton,
              children: formatMessage({ id: 'EditRoute' }),
              onAction: ({ data: row }) => openForm(row)
            },
            {
              ...props,
              data,
              buttonComponent: ActionButton,
              children: formatMessage({ id: 'DeleteRoute' }),
              confirm: formatMessage({ id: 'DeleteRouteConfirm' }, { name: data.name || data.path }),
              isDelete: true,
              onAction: removeRoute
            }
          ];
          if (data.syncStatus === 'failed' || data.syncStatus === 'pending') {
            actions.unshift({
              ...props,
              data,
              buttonComponent: ActionButton,
              children: formatMessage({ id: 'Retry' }),
              onAction: retryRoute
            });
          }
          return actions;
        }}
        options={{
          bizName: formatMessage({ id: 'Routes' }),
          createButtonProps: { hidden: true },
          showLength: 0,
          tableProps: {
            rowKey: 'id',
            pagination: { paramsType: 'params' },
            buttonGroup: {
              list: [
                {
                  type: 'primary',
                  children: formatMessage({ id: 'CreateRoute' }),
                  onClick: () => openForm(null)
                }
              ]
            }
          }
        }}
      />
    );
  })
);

export default Routes;
