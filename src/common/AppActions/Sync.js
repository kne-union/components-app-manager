import { useState } from 'react';
import { createWithRemoteLoader } from '@kne/remote-loader';
import { App, Button } from 'antd';
import withLocale from '@common/withLocale';
import { useIntl } from '@kne/react-intl';

const Sync = createWithRemoteLoader({
  modules: ['components-core:Global@usePreset']
})(
  withLocale(({ remoteModules, data, onSuccess, ...props }) => {
    const [usePreset] = remoteModules;
    const { ajax, apis } = usePreset();
    const { message } = App.useApp();
    const { formatMessage } = useIntl();
    const [loading, setLoading] = useState(false);

    return (
      <Button
        {...props}
        loading={loading}
        onClick={async () => {
          if (!data?.name || loading) {
            return;
          }
          setLoading(true);
          try {
            const syncApi = Object.assign({}, apis.appManager.linkSyncOne, {
              url: String(apis.appManager.linkSyncOne.url || '').replace('{name}', encodeURIComponent(data.name))
            });
            const { data: resData } = await ajax(syncApi);
            if (resData?.code !== 0) {
              message.error(formatMessage({ id: 'appManager.actions.syncFailed' }));
              return;
            }
            const result = resData.data || {};
            if (result.ok === false) {
              message.error(result.syncError || formatMessage({ id: 'appManager.actions.syncFailed' }));
              onSuccess && onSuccess();
              return;
            }
            message.success(formatMessage({ id: 'appManager.actions.syncSuccess' }));
            onSuccess && onSuccess();
          } catch (e) {
            message.error(formatMessage({ id: 'appManager.actions.syncFailed' }));
          } finally {
            setLoading(false);
          }
        }}
      />
    );
  })
);

export default Sync;
