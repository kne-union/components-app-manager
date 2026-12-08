import { useCallback, useMemo, useState } from 'react';
import { App } from 'antd';
import { createWithRemoteLoader } from '@kne/remote-loader';
import { useIntl } from '@kne/react-intl';
import { useNavigate } from 'react-router-dom';
import withLocale from './withLocale';
import ActionButton from './components/ActionButton';
import buildActionList from './Actions/buildActionList';
import useApprovalFetch from './hooks/useApprovalFetch';
import { INSTANCE_STATUS, INSTANCE_STATUS_COLOR, getStatusLabel, toOptions } from './enums';
import { formatDateTime, getListApi, mapListFilter, requestApi, toDetailUrl, unwrapList } from './utils';

const KIND_TITLE = { todo: 'Todo', done: 'Done', mine: 'Mine', cc: 'Cc', admin: 'InstanceMonitor' };
const APPROVABLE_STATUS = ['running', 'returned'];

const InstanceList = createWithRemoteLoader({
  modules: [
    'components-admin:BizUnit',
    'components-core:Global@usePreset',
    'components-core:FormInfo',
    'components-core:FormInfo@useFormModal',
    'components-core:Filter',
    'components-core:TablePage@Table'
  ]
})(
  withLocale(({ remoteModules, baseUrl, kind = 'todo', pageProps = {} }) => {
    const [BizUnit, usePreset, FormInfo, useFormModal, Filter, Table] = remoteModules;
    const { ajax, apis } = usePreset();
    const formModal = useFormModal();
    const { message, modal } = App.useApp();
    const { formatMessage } = useIntl();
    const navigate = useNavigate();
    const { getRowSelection, clearSelectedRows } = Table.useSelectedRow({ rowKey: 'id' });
    const { fields: filterFields } = Filter;
    const { SuperSelectFilterItem, TypeDateRangePickerFilterItem } = filterFields;
    const [listVersion, setListVersion] = useState(0);
    const refreshList = useCallback(() => setListVersion(v => v + 1), []);
    const t = id => formatMessage({ id, defaultMessage: id });

    const listApi = getListApi(apis, kind);
    const { data: typeData } = useApprovalFetch(ajax, apis?.approval?.typeList, {
      params: { perPage: 100 },
      ready: !!apis?.approval?.typeList
    });
    const typeOptions = (typeData?.pageData || []).map(item => ({ value: item.typeCode, label: item.name || item.typeCode }));
    const statusOptions = toOptions(INSTANCE_STATUS, formatMessage);

    const batchApprove = useCallback(
      ({ selectedRowKeys, data, dataFormat, refresh }) => {
        const list = dataFormat ? dataFormat(data).list : data?.pageData || [];
        const taskIds = selectedRowKeys
          .map(id => list.find(item => item.id === id))
          .map(item => item && (item.taskId || item.currentTaskId))
          .filter(Boolean);
        if (!taskIds.length) {
          return;
        }
        modal.confirm({
          title: t('BatchApproveConfirm'),
          onOk: async () => {
            const { ok, msg } = await requestApi(ajax, apis.approval.taskBatchApprove, { data: { taskIds } });
            if (!ok) {
              message.error(msg || t('Error'));
              return;
            }
            message.success(t('BatchApproveSuccess'));
            clearSelectedRows();
            refresh?.();
            refreshList();
          }
        });
      },
      [ajax, apis, clearSelectedRows, message, modal, refreshList, t]
    );

    const filter = useMemo(
      () => ({
        list: [
          [
            {
              type: SuperSelectFilterItem,
              props: {
                single: true,
                label: t('Type'),
                name: 'typeCode',
                options: typeOptions
              }
            },
            {
              type: SuperSelectFilterItem,
              props: {
                single: true,
                label: t('Status'),
                name: 'status',
                options: statusOptions
              }
            },
            {
              type: TypeDateRangePickerFilterItem,
              props: {
                label: t('StartedAt'),
                name: 'startedAt'
              }
            }
          ]
        ]
      }),
      [SuperSelectFilterItem, TypeDateRangePickerFilterItem, statusOptions, t, typeOptions]
    );

    if (!apis?.approval || !listApi) {
      return null;
    }

    return (
      <BizUnit
        key={`${kind}-${listVersion}`}
        isNext
        name={`approval-${kind}`}
        page={Object.assign({}, pageProps, { title: t(KIND_TITLE[kind] || 'Todo') })}
        filter={filter}
        apis={{
          list: {
            loader: async ({ data } = {}) => {
              const { ok, data: payload } = await requestApi(ajax, listApi, {
                params: {
                  currentPage: data?.currentPage || 1,
                  perPage: data?.pageSize || data?.perPage || 20,
                  keyword: data?.keyword,
                  filter: mapListFilter(data?.filter)
                }
              });
              return ok ? unwrapList(payload) : { pageData: [], totalCount: 0 };
            }
          }
        }}
        getColumns={() => [
          {
            name: 'instanceNo',
            title: t('InstanceNo'),
            renderType: 'main',
            primary: true,
            hover: true,
            getValueOf: item => item.instanceNo || item.id,
            onClick: ({ colItem }) => navigate(toDetailUrl(baseUrl, colItem.id))
          },
          {
            name: 'summary',
            title: t('Summary'),
            getValueOf: item => item.summary || item.bizKey || '-'
          },
          {
            name: 'typeCode',
            title: t('Type'),
            getValueOf: item => item.typeName || item.typeCode || '-'
          },
          {
            name: 'status',
            title: t('Status'),
            renderType: 'tag',
            getValueOf: item => ({
              type: INSTANCE_STATUS_COLOR[item.status] || 'default',
              text: getStatusLabel(item.status, formatMessage)
            })
          },
          {
            name: 'initiatorName',
            title: t('Initiator'),
            getValueOf: item => item.initiatorName || item.initiatorId || '-'
          },
          {
            name: 'startedAt',
            title: t('StartedAt'),
            getValueOf: item => formatDateTime(item.startedAt)
          }
        ]}
        getActionList={({ data, ...props }) => {
          const openDetail = {
            ...props,
            data,
            buttonComponent: ActionButton,
            children: t('ViewDetail'),
            onAction: ({ data: row }) => navigate(toDetailUrl(baseUrl, row.id))
          };
          const kindActions = buildActionList({
            kind: kind === 'admin' ? 'admin' : kind === 'mine' ? 'mine' : kind === 'todo' ? 'todo' : 'todo',
            record: data,
            props,
            FormInfo,
            formModal,
            ajax,
            apis,
            formatMessage,
            message,
            modal,
            onSuccess: refreshList
          });
          if (kind === 'done' || kind === 'cc') {
            return [openDetail];
          }
          return [openDetail, ...kindActions];
        }}
        options={{
          bizName: t(KIND_TITLE[kind] || 'Todo'),
          createButtonProps: { hidden: true },
          showLength: 0,
          tableProps: Object.assign(
            {
              rowKey: 'id',
              pagination: { paramsType: 'params' }
            },
            kind === 'todo'
              ? {
                  rowSelection: getRowSelection({
                    getCheckboxProps: record => ({
                      disabled: !APPROVABLE_STATUS.includes(record.status) || !(record.taskId || record.currentTaskId)
                    })
                  }),
                  batchActions: [
                    {
                      children: t('BatchApprove'),
                      onClick: batchApprove
                    }
                  ]
                }
              : {}
          )
        }}
      />
    );
  })
);

export default InstanceList;
