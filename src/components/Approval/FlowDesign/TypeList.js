import { useCallback, useState } from 'react';
import { App } from 'antd';
import { createWithRemoteLoader } from '@kne/remote-loader';
import { useIntl } from '@kne/react-intl';
import { useNavigate } from 'react-router-dom';
import withLocale from '../withLocale';
import ActionButton from '../components/ActionButton';
import { requestApi, unwrapList } from '../utils';

const TypeList = createWithRemoteLoader({
  modules: ['components-admin:BizUnit', 'components-core:Global@usePreset', 'components-core:FormInfo', 'components-core:FormInfo@useFormModal']
})(
  withLocale(({ remoteModules, baseUrl, pageProps = {} }) => {
    const [BizUnit, usePreset, FormInfo, useFormModal] = remoteModules;
    const { ajax, apis } = usePreset();
    const formModal = useFormModal();
    const { message } = App.useApp();
    const { formatMessage } = useIntl();
    const navigate = useNavigate();
    const [listVersion, setListVersion] = useState(0);
    const refreshList = useCallback(() => setListVersion(v => v + 1), []);
    const t = id => formatMessage({ id, defaultMessage: id });
    const { Input, TextArea } = FormInfo.fields;

    const openRegister = () => {
      formModal({
        title: t('RegisterType'),
        formProps: {
          onSubmit: async formData => {
            const { ok, msg } = await requestApi(ajax, apis.approval.typeRegister, { data: formData });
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
              <Input key="typeCode" label={t('TypeCode')} name="typeCode" rule="REQ" block />,
              <Input key="name" label={t('TypeName')} name="name" rule="REQ" block />,
              <TextArea key="description" label={t('Description')} name="description" block />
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
        name="approval-types"
        page={Object.assign({}, pageProps, { title: t('FlowDesign') })}
        apis={{
          list: {
            loader: async ({ data } = {}) => {
              const { ok, data: payload } = await requestApi(ajax, apis.approval.typeList, {
                params: {
                  currentPage: data?.currentPage || 1,
                  perPage: data?.pageSize || data?.perPage || 20,
                  keyword: data?.keyword
                }
              });
              return ok ? unwrapList(payload) : { pageData: [], totalCount: 0 };
            }
          }
        }}
        getColumns={() => [
          {
            name: 'typeCode',
            title: t('TypeCode'),
            renderType: 'main',
            primary: true,
            hover: true,
            getValueOf: item => item.typeCode,
            onClick: ({ colItem }) => navigate(`${baseUrl}/flow/${encodeURIComponent(colItem.typeCode)}`)
          },
          { name: 'name', title: t('TypeName'), getValueOf: item => item.name || '-' },
          { name: 'description', title: t('Description'), getValueOf: item => item.description || '-' }
        ]}
        getActionList={({ data, ...props }) => [
          {
            ...props,
            data,
            buttonComponent: ActionButton,
            children: t('FlowList'),
            onAction: ({ data: row }) => navigate(`${baseUrl}/flow/${encodeURIComponent(row.typeCode)}`)
          }
        ]}
        options={{
          bizName: t('TypeList'),
          createButtonProps: { hidden: true },
          showLength: 0,
          tableProps: {
            rowKey: 'id',
            pagination: { paramsType: 'params' },
            buttonGroup: {
              list: [{ type: 'primary', children: t('RegisterType'), onClick: openRegister }]
            }
          }
        }}
      />
    );
  })
);

export default TypeList;
