import { createWithRemoteLoader } from '@kne/remote-loader';
import withLocale from '@common/withLocale';
import { useIntl } from '@kne/react-intl';

const FormInner = createWithRemoteLoader({
  modules: ['components-core:FormInfo', 'components-admin:GroupSelect@GroupFolderField', 'components-core:Global@usePreset']
})(
  withLocale(({ remoteModules, isEdit }) => {
    const [FormInfo, GroupFolderField, usePreset] = remoteModules;
    const { apis } = usePreset();
    const { TableList } = FormInfo;
    const { Input, TextArea, Avatar, Switch, Select } = FormInfo.fields;
    const { formatMessage } = useIntl();

    return (
      <>
        <Avatar name="icon" label={formatMessage({ id: 'common.icon' })} block shape="square" interceptor="photo-string" />
        <Input
          name="name"
          label={formatMessage({ id: 'appManager.form.name' })}
          rule="REQ LEN-1-64"
          placeholder={formatMessage({ id: 'appManager.form.namePlaceholder' })}
          disabled={!!isEdit}
          block
        />
        <Input
          name="label"
          label={formatMessage({ id: 'appManager.form.label' })}
          tips={formatMessage({ id: 'appManager.form.labelI18nTips' })}
          rule="REQ LEN-1-100"
          block
        />
        <Input name="labelI18n.zh-CN" label={formatMessage({ id: 'appManager.form.labelZhCN' })} rule="LEN-0-100" block />
        <Input name="labelI18n.en-US" label={formatMessage({ id: 'appManager.form.labelEnUS' })} rule="LEN-0-100" block />
        <Input
          name="domain"
          label={formatMessage({ id: 'appManager.form.domain' })}
          rule="LEN-0-200"
          placeholder={formatMessage({ id: 'appManager.form.domainPlaceholder' })}
          block
        />
        <GroupFolderField
          name="category"
          type="app"
          apis={apis.appManager.group}
          showColor
          label={formatMessage({ id: 'appManager.form.category' })}
          groupName={formatMessage({ id: 'appManager.form.category' })}
          block
        />
        <Switch name="isPublic" label={formatMessage({ id: 'common.isPublic' })} defaultValue={true} />
        <Select
          name="defaultDisplayMode"
          label={formatMessage({ id: 'appManager.form.defaultDisplayMode' })}
          tips={formatMessage({ id: 'appManager.form.defaultDisplayModeTips' })}
          rule="REQ"
          defaultValue="center"
          options={[
            { label: formatMessage({ id: 'appDisplay.mode.center' }), value: 'center' },
            { label: formatMessage({ id: 'appDisplay.mode.menu' }), value: 'menu' }
          ]}
          block
        />
        <Input
          name="homePath"
          label={formatMessage({ id: 'appManager.form.homePath' })}
          rule="LEN-0-500"
          defaultValue="/"
          placeholder={formatMessage({ id: 'appManager.form.homePathPlaceholder' })}
          block
        />
        <TextArea name="description" label={formatMessage({ id: 'common.description' })} rule="LEN-0-1000" block />
        <TableList
          title={formatMessage({ id: 'appManager.form.entries' })}
          name="entries"
          defaultLength={0}
          addText={formatMessage({ id: 'appManager.form.addEntry' })}
          list={[
            <Input
              name="label"
              label={formatMessage({ id: 'appManager.form.entryLabel' })}
              rule="REQ LEN-1-50"
              placeholder={formatMessage({ id: 'appManager.form.entryLabelPlaceholder' })}
            />,
            <Input name="path" label={formatMessage({ id: 'appManager.form.entryPath' })} rule="REQ LEN-1-200" placeholder="/mobile" />,
            <Switch name="showInCenter" label={formatMessage({ id: 'appManager.form.entryShowInCenter' })} defaultValue={true} />
          ]}
        />
      </>
    );
  })
);

export default FormInner;
