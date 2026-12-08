import { useState } from 'react';
import { App, Button, Space, Typography } from 'antd';
import { createWithRemoteLoader } from '@kne/remote-loader';
import { useIntl } from '@kne/react-intl';
import withLocale from './withLocale';
import { requestApi } from './utils';

const Handover = createWithRemoteLoader({
  modules: ['components-core:Global@usePreset', 'components-core:Layout@Page', 'components-core:FormInfo', 'components-core:FormInfo@useFormModal']
})(
  withLocale(({ remoteModules, pageProps = {} }) => {
    const [usePreset, Page, FormInfo, useFormModal] = remoteModules;
    const { ajax, apis } = usePreset();
    const formModal = useFormModal();
    const { message } = App.useApp();
    const { formatMessage } = useIntl();
    const [result, setResult] = useState(null);
    const t = id => formatMessage({ id, defaultMessage: id });
    const { Input } = FormInfo.fields;

    const openResign = () => {
      formModal({
        title: t('Resign'),
        formProps: {
          onSubmit: async formData => {
            const { ok, data, msg } = await requestApi(ajax, apis.approval.handoverResign, { data: formData });
            if (!ok) {
              message.error(msg || t('Error'));
              return false;
            }
            message.success(t('Success'));
            setResult(data);
          }
        },
        children: (
          <FormInfo
            column={1}
            list={[
              <Input key="userId" label={t('FromUser')} name="userId" rule="REQ" block />,
              <Input key="handoverTo" label={t('HandoverTo')} name="handoverTo" block />
            ]}
          />
        )
      });
    };

    const openReferencing = () => {
      formModal({
        title: t('Referencing'),
        formProps: {
          onSubmit: async formData => {
            const { ok, data, msg } = await requestApi(
              ajax,
              Object.assign({}, apis.approval.handoverReferencing, {
                params: { userId: formData.userId }
              })
            );
            if (!ok) {
              message.error(msg || t('Error'));
              return false;
            }
            setResult(data);
            message.success(t('Success'));
          }
        },
        children: <FormInfo column={1} list={[<Input key="userId" label={t('FromUser')} name="userId" rule="REQ" block />]} />
      });
    };

    const openBatchTransfer = () => {
      formModal({
        title: t('BatchTransfer'),
        formProps: {
          onSubmit: async formData => {
            const { ok, data, msg } = await requestApi(ajax, apis.approval.handoverBatchTransfer, { data: formData });
            if (!ok) {
              message.error(msg || t('Error'));
              return false;
            }
            message.success(t('Success'));
            setResult(data);
          }
        },
        children: (
          <FormInfo
            column={1}
            list={[
              <Input key="fromUserId" label={t('FromUser')} name="fromUserId" rule="REQ" block />,
              <Input key="toUserId" label={t('HandoverTo')} name="toUserId" rule="REQ" block />
            ]}
          />
        )
      });
    };

    if (!apis?.approval) {
      return null;
    }

    return (
      <Page name="approval-handover" title={t('Handover')} {...pageProps}>
        <Space style={{ marginBottom: 16 }}>
          <Button type="primary" onClick={openResign}>
            {t('Resign')}
          </Button>
          <Button onClick={openReferencing}>{t('Referencing')}</Button>
          <Button onClick={openBatchTransfer}>{t('BatchTransfer')}</Button>
        </Space>
        {result ? (
          <Typography.Paragraph>
            <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(result, null, 2)}</pre>
          </Typography.Paragraph>
        ) : null}
      </Page>
    );
  })
);

export default Handover;
