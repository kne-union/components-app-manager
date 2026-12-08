import { createWithRemoteLoader } from '@kne/remote-loader';
import { useIntl } from '@kne/react-intl';
import withLocale from '../withLocale';

const InstanceFormInner = createWithRemoteLoader({
  modules: ['components-thirdparty:JSONEditor']
})(({ remoteModules, FormInfo, weightOnly }) => {
  const [JSONEditor] = remoteModules;
  const { Input, InputNumber } = FormInfo.fields;
  const { formatMessage } = useIntl();

  if (weightOnly) {
    return <FormInfo column={1} list={[<InputNumber name="weight" label={formatMessage({ id: 'Weight' })} rule="REQ" min={1} block />]} />;
  }

  return (
    <FormInfo
      column={1}
      list={[
        <Input name="serviceName" label={formatMessage({ id: 'ServiceName' })} rule="REQ LEN-1-100" block />,
        <Input name="url" label={formatMessage({ id: 'Url' })} rule="REQ" placeholder={formatMessage({ id: 'UrlPlaceholder' })} block />,
        <InputNumber name="weight" label={formatMessage({ id: 'Weight' })} min={1} defaultValue={100} />,
        <Input name="healthPath" label={formatMessage({ id: 'HealthPath' })} defaultValue="/health" block />,
        <JSONEditor
          name="metadataText"
          label={formatMessage({ id: 'Metadata' })}
          tips={formatMessage({ id: 'MetadataTip' })}
          interceptor="json-string"
          height={240}
          block
        />
      ]}
    />
  );
});

export const toInstanceFormData = instance => ({
  id: instance?.id,
  serviceName: instance?.serviceName || '',
  url: instance?.url || '',
  weight: instance?.weight ?? 100,
  healthPath: instance?.healthPath || '/health',
  metadataText: instance?.metadata && Object.keys(instance.metadata).length ? JSON.stringify(instance.metadata, null, 2) : '{}'
});

export const fromInstanceFormData = (formData, { parseJsonField, formatMessage }) => {
  let metadata = {};
  try {
    metadata = parseJsonField(formData.metadataText, {});
  } catch (e) {
    throw new Error(formatMessage({ id: 'InvalidJson' }) + ': metadata');
  }
  return {
    serviceName: formData.serviceName,
    url: formData.url,
    weight: formData.weight ?? 100,
    healthPath: formData.healthPath || '/health',
    metadata
  };
};

export default withLocale(InstanceFormInner);
