import { useMemo } from 'react';
import { useIntl } from '@kne/react-intl';
import { EditableList as FormInfoPackageEditableList } from '@kne/form-info';
import '@kne/form-info/dist/index.css';
import withLocale from '../withLocale';
import {
  PLUGIN_CATEGORIES,
  PLUGIN_SCHEMAS,
  PLUGIN_SELECT_OPTIONS,
  pluginConfigToForm,
  pluginFormToConfig,
  summarizePluginRow
} from './pluginSchemas';

const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
const METHOD_OPTIONS = HTTP_METHODS.map(value => ({ label: value, value }));
const ORIGIN_OPTIONS = [{ label: '*', value: '*' }];

const isPlugin =
  (...names) =>
  ({ formData }) =>
    names.includes(formData?.name);

const pluginItemTitle = (formatMessage, data, index) => {
  const pluginName = data?.name;
  const meta = typeof pluginName === 'string' ? PLUGIN_SCHEMAS[pluginName] : null;
  if (meta) {
    return `${PLUGIN_CATEGORIES[meta.category]} / ${meta.label}`;
  }
  return formatMessage({ id: 'PluginItemTitle' }, { index: (index ?? 0) + 1 });
};

const applyPluginDefaults = (pluginName, openApi) => {
  if (!pluginName || typeof pluginName !== 'string' || !openApi?.setFields) {
    return;
  }
  const current = typeof openApi.getFormData === 'function' ? openApi.getFormData() : {};
  const defaults = pluginConfigToForm(pluginName, {});
  const fields = Object.entries(defaults)
    .filter(([key, value]) => key !== 'name' && value !== undefined)
    .map(([name, value]) => ({ name, value }));
  // 保留行 id
  if (current.id != null) {
    fields.push({ name: 'id', value: current.id });
  }
  // 等 display 字段挂载后再写入，避免 Select 读到空 option
  setTimeout(() => {
    openApi.setFields(fields, { runValidate: false });
  }, 0);
};

/**
 * 规则表单。
 * Plugins：EditableList + 按类型 display 的表单字段（无 JSON）。
 */
const RouteForm = ({ FormInfo }) => {
  const { Input, TextArea, Switch, Select, InputNumber } = FormInfo.fields;
  const { List } = FormInfo;
  const EditableList = FormInfo.EditableList || FormInfoPackageEditableList;
  const { formatMessage } = useIntl();

  const pluginEditList = useMemo(
    () => [
      <Select
        name="name"
        label={formatMessage({ id: 'PluginName' })}
        rule="REQ"
        options={PLUGIN_SELECT_OPTIONS}
        showSearch
        optionFilterProp="label"
        tips={formatMessage({ id: 'PluginSelectTip' })}
        block
        onChange={(value, _option, contextApi) => {
          const pluginName = typeof value === 'string' ? value : value?.value;
          applyPluginDefaults(pluginName, contextApi?.openApi);
        }}
      />,
      <InputNumber
        name="minute"
        label={formatMessage({ id: 'PluginFieldMinute' })}
        tips={formatMessage({ id: 'PluginFieldMinuteTip' })}
        min={0}
        display={isPlugin('rate-limit')}
      />,
      <InputNumber name="second" label={formatMessage({ id: 'PluginFieldSecond' })} min={0} display={isPlugin('rate-limit')} />,
      <InputNumber name="hour" label={formatMessage({ id: 'PluginFieldHour' })} min={0} display={isPlugin('rate-limit')} />,
      <Input
        name="key"
        label={formatMessage({ id: 'PluginFieldKey' })}
        tips={formatMessage({ id: 'PluginFieldKeyTip' })}
        rule="REQ"
        display={isPlugin('rate-limit')}
      />,
      <Select
        name="origins"
        label={formatMessage({ id: 'PluginFieldOrigins' })}
        tips={formatMessage({ id: 'PluginFieldOriginsTip' })}
        mode="tags"
        options={ORIGIN_OPTIONS}
        tokenSeparators={[',', ';']}
        display={isPlugin('cors')}
        block
      />,
      <Select
        name="corsMethods"
        label={formatMessage({ id: 'PluginFieldCorsMethods' })}
        mode="multiple"
        options={METHOD_OPTIONS}
        display={isPlugin('cors')}
        block
      />,
      <Select
        name="corsHeaders"
        label={formatMessage({ id: 'PluginFieldCorsHeaders' })}
        tips={formatMessage({ id: 'PluginFieldCorsHeadersTip' })}
        mode="tags"
        tokenSeparators={[',', ';']}
        display={isPlugin('cors')}
        block
      />,
      <Switch name="credentials" label={formatMessage({ id: 'PluginFieldCredentials' })} display={isPlugin('cors')} />,
      <Input
        name="uri"
        label={formatMessage({ id: 'PluginFieldUri' })}
        tips={formatMessage({ id: 'PluginFieldUriTip' })}
        display={isPlugin('rewrite')}
        block
      />,
      <List
        name="rewriteHeaders"
        title={formatMessage({ id: 'PluginFieldRewriteHeaders' })}
        tips={formatMessage({ id: 'PluginFieldRewriteHeadersTip' })}
        display={isPlugin('rewrite')}
        defaultLength={0}
        itemTitle={({ index }) => formatMessage({ id: 'PluginFieldKvItem' }, { index: index + 1 })}
        list={[
          <Input name="key" label={formatMessage({ id: 'PluginFieldHeaderKey' })} rule="REQ" />,
          <Input name="value" label={formatMessage({ id: 'PluginFieldHeaderValue' })} />
        ]}
      />,
      <List
        name="rewriteQuery"
        title={formatMessage({ id: 'PluginFieldQuery' })}
        tips={formatMessage({ id: 'PluginFieldQueryTip' })}
        display={isPlugin('rewrite')}
        defaultLength={0}
        itemTitle={({ index }) => formatMessage({ id: 'PluginFieldKvItem' }, { index: index + 1 })}
        list={[
          <Input name="key" label={formatMessage({ id: 'PluginFieldQueryKey' })} rule="REQ" />,
          <Input name="value" label={formatMessage({ id: 'PluginFieldQueryValue' })} />
        ]}
      />,
      <List
        name="injectHeaders"
        title={formatMessage({ id: 'PluginFieldInjectHeaders' })}
        tips={formatMessage({ id: 'PluginFieldInjectHeadersTip' })}
        display={isPlugin('header-inject')}
        defaultLength={0}
        itemTitle={({ index }) => formatMessage({ id: 'PluginFieldKvItem' }, { index: index + 1 })}
        list={[
          <Input name="key" label={formatMessage({ id: 'PluginFieldHeaderKey' })} rule="REQ" />,
          <Input name="value" label={formatMessage({ id: 'PluginFieldHeaderValue' })} />
        ]}
      />
    ],
    [Input, InputNumber, List, Select, Switch, formatMessage]
  );

  return (
    <>
      <FormInfo
        title={formatMessage({ id: 'FormGroupBasic' })}
        column={2}
        list={[
          <Input name="name" label={formatMessage({ id: 'Name' })} rule="REQ LEN-1-100" tips={formatMessage({ id: 'NameTip' })} />,
          <Input
            name="serviceName"
            label={formatMessage({ id: 'ServiceName' })}
            rule="REQ LEN-1-100"
            tips={formatMessage({ id: 'ServiceNameTip' })}
          />,
          <Input
            name="path"
            label={formatMessage({ id: 'Path' })}
            rule="REQ"
            placeholder={formatMessage({ id: 'PathPlaceholder' })}
            tips={formatMessage({ id: 'PathTip' })}
            block
          />,
          <Select
            name="methods"
            label={formatMessage({ id: 'Methods' })}
            mode="tags"
            options={METHOD_OPTIONS}
            tips={formatMessage({ id: 'MethodsTip' })}
            block
          />,
          <Switch name="stripPath" label={formatMessage({ id: 'StripPath' })} tips={formatMessage({ id: 'StripPathTip' })} />
        ]}
      />

      <FormInfo
        title={formatMessage({ id: 'FormGroupMatch' })}
        column={2}
        list={[
          <Select
            name="hosts"
            label={formatMessage({ id: 'Hosts' })}
            mode="tags"
            tokenSeparators={[',', ';']}
            tips={formatMessage({ id: 'HostsTip' })}
            placeholder={formatMessage({ id: 'HostsPlaceholder' })}
            block
          />,
          <InputNumber
            name="regexPriority"
            label={formatMessage({ id: 'RegexPriority' })}
            min={0}
            tips={formatMessage({ id: 'RegexPriorityTip' })}
          />,
          <TextArea name="headersText" label={formatMessage({ id: 'Headers' })} tips={formatMessage({ id: 'HeadersTip' })} block />
        ]}
      />

      <FormInfo
        title={formatMessage({ id: 'FormGroupProxy' })}
        column={2}
        list={[
          <Select
            name="protocol"
            label={formatMessage({ id: 'Protocol' })}
            options={[
              { label: 'http', value: 'http' },
              { label: 'https', value: 'https' }
            ]}
          />,
          <Select
            name="algorithm"
            label={formatMessage({ id: 'Algorithm' })}
            options={[
              { label: formatMessage({ id: 'RoundRobin' }), value: 'round-robin' },
              { label: formatMessage({ id: 'Weighted' }), value: 'weighted' }
            ]}
          />,
          <InputNumber name="timeout" label={formatMessage({ id: 'Timeout' })} min={0} tips={formatMessage({ id: 'TimeoutTip' })} />,
          <InputNumber name="retries" label={formatMessage({ id: 'Retries' })} min={0} />,
          <Select
            name="fallbackTargets"
            label={formatMessage({ id: 'FallbackTargets' })}
            mode="tags"
            tokenSeparators={[',', ';']}
            tips={formatMessage({ id: 'FallbackTip' })}
            placeholder="https://fallback.example.com"
            block
          />
        ]}
      />

      <EditableList
        name="plugins"
        title={formatMessage({ id: 'Plugins' })}
        addText={formatMessage({ id: 'AddPlugin' })}
        tips={formatMessage({ id: 'PluginsListTip' })}
        column={2}
        maxHeight={480}
        createItem={() => ({
          id: `plugin-${Date.now()}`
        })}
        itemTitle={({ index, data }) => pluginItemTitle(formatMessage, data, index)}
        renderItem={(item, { index }) => {
          const title = pluginItemTitle(formatMessage, item, index);
          const summary = summarizePluginRow(item);
          return (
            <div>
              <div>{title}</div>
              {summary ? (
                <div style={{ marginTop: 4, color: 'rgba(0,0,0,0.45)', fontSize: 12, wordBreak: 'break-all' }}>{summary}</div>
              ) : null}
            </div>
          );
        }}
        list={pluginEditList}
      />
    </>
  );
};

const pluginConfigObject = plugin => {
  if (!plugin || typeof plugin !== 'object') {
    return {};
  }
  if (plugin.config && typeof plugin.config === 'object' && !Array.isArray(plugin.config)) {
    return plugin.config;
  }
  const { name, config, enabled, ...rest } = plugin;
  return rest;
};

export const toFormData = route => {
  const source = route || {};
  return {
    id: source.id,
    version: source.version,
    name: source.name || '',
    path: source.path || '',
    serviceName: source.serviceName || '',
    methods: source.methods?.length ? source.methods : ['GET'],
    hosts: Array.isArray(source.hosts) ? source.hosts : [],
    headersText: source.headers && Object.keys(source.headers).length ? JSON.stringify(source.headers, null, 2) : '',
    stripPath: source.stripPath != null ? !!source.stripPath : true,
    regexPriority: source.regexPriority ?? 0,
    protocol: source.protocol || 'http',
    timeout: source.timeout ?? 10000,
    retries: source.retries ?? 0,
    algorithm: source.algorithm || 'round-robin',
    fallbackTargets: Array.isArray(source.fallbackTargets)
      ? source.fallbackTargets.map(item => (typeof item === 'string' ? item : item?.url)).filter(Boolean)
      : [],
    plugins: (source.plugins || []).map((plugin, index) => {
      const name = plugin?.name;
      const config = pluginConfigObject(plugin);
      return Object.assign(
        {
          id: plugin?.id || `plugin-${index}-${name || 'item'}`
        },
        pluginConfigToForm(name, config)
      );
    })
  };
};

export const fromFormData = (formData, { parseJsonField, parseCsvList, formatMessage }) => {
  let headers = {};
  try {
    headers = parseJsonField(formData.headersText, {});
  } catch (e) {
    throw new Error(`${formatMessage({ id: 'InvalidJson' })}: headers`);
  }

  const plugins = (formData.plugins || [])
    .filter(item => item && item.name)
    .map(item => {
      const { name, config } = pluginFormToConfig(item, { formatMessage });
      return { name, config };
    });

  // Kong Upstream healthchecks 由网关强制关闭；探测路径在「服务实例」的 healthPath，规则表单不暴露 healthCheck
  const payload = {
    name: formData.name,
    path: formData.path,
    serviceName: formData.serviceName,
    methods: formData.methods?.length ? formData.methods : ['GET'],
    hosts: Array.isArray(formData.hosts) ? formData.hosts.filter(Boolean) : parseCsvList(formData.hostsText),
    headers,
    stripPath: !!formData.stripPath,
    regexPriority: formData.regexPriority ?? 0,
    protocol: formData.protocol || 'http',
    timeout: formData.timeout,
    retries: formData.retries,
    algorithm: formData.algorithm || 'round-robin',
    fallbackTargets: Array.isArray(formData.fallbackTargets) ? formData.fallbackTargets.filter(Boolean) : parseCsvList(formData.fallbackTargetsText),
    plugins
  };

  if (formData.id) {
    payload.id = formData.id;
  }
  if (formData.version != null) {
    payload.version = formData.version;
  }
  return payload;
};

export default withLocale(RouteForm);
