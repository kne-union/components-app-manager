import { useCallback, useMemo, useRef, useState } from 'react';
import { App, Tag } from 'antd';
import { createWithRemoteLoader } from '@kne/remote-loader';
import { useIntl } from '@kne/react-intl';
import ActionButton from '../components/ActionButton';
import SyncStatusTag from '../components/SyncStatusTag';
import withLocale from '../withLocale';
import { COLUMN_WIDTH, formatDateTime, requestApi, withPathId } from '../utils';
import style from '../style.module.scss';

const Sync = createWithRemoteLoader({
  modules: ['components-admin:BizUnit', 'components-core:Global@usePreset', 'components-core:FormInfo', 'components-core:FormInfo@useFormModal']
})(
  withLocale(({ remoteModules, pageProps = {} }) => {
    const [BizUnit, usePreset, FormInfo, useFormModal] = remoteModules;
    const { Select, TextArea } = FormInfo.fields;
    const { ajax, apis } = usePreset();
    const formModal = useFormModal();
    const { message, modal } = App.useApp();
    const { formatMessage } = useIntl();
    const [listVersion, setListVersion] = useState(0);
    const [metrics, setMetrics] = useState({ routes: 0, instances: 0, failed: 0 });
    const gatewayApis = apis?.gateway;
    const metricsRef = useRef(metrics);
    metricsRef.current = metrics;
    const refreshList = useCallback(() => setListVersion(value => value + 1), []);

    const retryItem = useCallback(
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

    const abandonItem = useCallback(
      ({ data }) => {
        formModal({
          title: formatMessage({ id: 'AbandonTitle' }),
          size: 'small',
          formProps: {
            data: { mode: 'keep', reason: '' },
            onSubmit: async formData => {
              const { ok } = await requestApi(ajax, withPathId(gatewayApis.syncAbandon, data.id), {
                data: {
                  mode: formData.mode,
                  reason: formData.reason || undefined
                }
              });
              if (!ok) {
                return false;
              }
              message.success(formatMessage({ id: 'AbandonSuccess' }));
              refreshList();
            }
          },
          children: (
            <FormInfo
              column={1}
              list={[
                <Select
                  name="mode"
                  label={formatMessage({ id: 'AbandonMode' })}
                  rule="REQ"
                  options={[
                    { label: formatMessage({ id: 'AbandonModeKeep' }), value: 'keep' },
                    { label: formatMessage({ id: 'AbandonModeForceLocal' }), value: 'force-local' }
                  ]}
                  block
                />,
                <TextArea name="reason" label={formatMessage({ id: 'AbandonReason' })} block />
              ]}
            />
          )
        });
      },
      [FormInfo, Select, TextArea, ajax, formModal, formatMessage, gatewayApis, message, refreshList]
    );

    const triggerSync = useCallback(() => {
      modal.confirm({
        title: formatMessage({ id: 'TriggerSync' }),
        content: formatMessage({ id: 'TriggerSyncConfirm' }),
        onOk: async () => {
          const { ok } = await requestApi(ajax, gatewayApis.syncTrigger, { data: {} });
          if (!ok) {
            return Promise.reject();
          }
          message.success(formatMessage({ id: 'SyncTriggered' }));
          refreshList();
        }
      });
    }, [ajax, formatMessage, gatewayApis, message, modal, refreshList]);

    const columns = useMemo(
      () => [
        {
          name: 'type',
          width: COLUMN_WIDTH.type,
          title: formatMessage({ id: 'Type' }),
          getValueOf: item => (
            <Tag color={item.type === 'route' ? 'blue' : 'purple'}>
              {item.type === 'route' ? formatMessage({ id: 'TypeRoute' }) : formatMessage({ id: 'TypeInstance' })}
            </Tag>
          )
        },
        {
          name: 'label',
          width: COLUMN_WIDTH.path,
          title: formatMessage({ id: 'Name' }),
          renderType: 'main',
          getValueOf: item => item.name || item.path || item.serviceName || item.id
        },
        {
          name: 'serviceName',
          width: COLUMN_WIDTH.service,
          title: formatMessage({ id: 'ServiceName' }),
          getValueOf: item => item.serviceName || '-'
        },
        {
          name: 'syncStatus',
          width: COLUMN_WIDTH.status,
          title: formatMessage({ id: 'SyncStatus' }),
          getValueOf: item => <SyncStatusTag status={item.syncStatus} formatMessage={formatMessage} />
        },
        {
          name: 'pendingAction',
          width: 120,
          title: formatMessage({ id: 'PendingAction' }),
          getValueOf: item => item.pendingAction || '-'
        },
        {
          name: 'retryCount',
          width: 90,
          title: formatMessage({ id: 'RetryCount' }),
          getValueOf: item => item.retryCount ?? 0
        },
        {
          name: 'nextRetryAt',
          width: COLUMN_WIDTH.time,
          title: formatMessage({ id: 'NextRetryAt' }),
          getValueOf: item => formatDateTime(item.nextRetryAt)
        },
        {
          name: 'lastError',
          width: COLUMN_WIDTH.error,
          title: formatMessage({ id: 'LastError' }),
          getValueOf: item => (item.lastError ? <span className={style['error-text']}>{item.lastError}</span> : '-')
        }
      ],
      [formatMessage]
    );

    if (!gatewayApis) {
      return null;
    }

    return (
      <BizUnit
        key={listVersion}
        isNext
        name="gateway-sync"
        page={Object.assign({}, pageProps, { title: formatMessage({ id: 'Sync' }) })}
        apis={{
          list: {
            loader: async () => {
              const { ok, data } = await requestApi(ajax, gatewayApis.syncStatus);
              const routeRows =
                ok && Array.isArray(data?.routes) ? data.routes.map(item => Object.assign({ type: 'route', rowKey: `route:${item.id}` }, item)) : [];
              const instanceRows =
                ok && Array.isArray(data?.instances)
                  ? data.instances.map(item => Object.assign({ type: 'instance', rowKey: `instance:${item.id}` }, item))
                  : [];
              const pageData = [...routeRows, ...instanceRows];
              setMetrics({
                routes: routeRows.length,
                instances: instanceRows.length,
                failed: pageData.filter(item => item.syncStatus === 'failed').length
              });
              return { pageData, totalCount: pageData.length };
            }
          }
        }}
        getColumns={() => columns}
        getActionList={({ data, ...props }) => {
          const actions = [
            {
              ...props,
              data,
              buttonComponent: ActionButton,
              children: formatMessage({ id: 'Retry' }),
              onAction: retryItem
            }
          ];
          if (data.type === 'route') {
            actions.push({
              ...props,
              data,
              buttonComponent: ActionButton,
              children: formatMessage({ id: 'Abandon' }),
              onAction: abandonItem
            });
          }
          return actions;
        }}
        options={{
          bizName: formatMessage({ id: 'Sync' }),
          allowKeywordSearch: false,
          createButtonProps: { hidden: true },
          showLength: 0,
          tableProps: {
            rowKey: 'rowKey',
            pagination: { open: false },
            topArea: () => (
              <div>
                <div className={style['metric-strip']}>
                  <div className={style['metric-card']}>
                    <span className={style['metric-label']}>{formatMessage({ id: 'TypeRoute' })}</span>
                    <span className={style['metric-value']}>{metricsRef.current.routes}</span>
                  </div>
                  <div className={style['metric-card']}>
                    <span className={style['metric-label']}>{formatMessage({ id: 'TypeInstance' })}</span>
                    <span className={style['metric-value']}>{metricsRef.current.instances}</span>
                  </div>
                  <div className={style['metric-card']}>
                    <span className={style['metric-label']}>{formatMessage({ id: 'Failed' })}</span>
                    <span className={style['metric-value']}>{metricsRef.current.failed}</span>
                  </div>
                </div>
                <div className={style['page-tip']}>{formatMessage({ id: 'GatewayDesc' })}</div>
              </div>
            ),
            buttonGroup: {
              list: [
                {
                  type: 'primary',
                  children: formatMessage({ id: 'TriggerSync' }),
                  onClick: triggerSync
                },
                {
                  children: formatMessage({ id: 'Refresh' }),
                  onClick: refreshList
                }
              ]
            }
          }
        }}
      />
    );
  })
);

export default Sync;
