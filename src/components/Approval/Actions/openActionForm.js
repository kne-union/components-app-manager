import { requestApi } from '../utils';

const FIELD = {
  opinion: (Input, t) => <Input label={t('Opinion')} name="opinion" rule="REQ" block />,
  toUserId: (Input, t) => <Input label={t('ToUser')} name="toUserId" rule="REQ" block />,
  userId: (Input, t) => <Input label={t('AddSignUser')} name="userId" rule="REQ" block />,
  addSignType: (Select, t) => (
    <Select
      label={t('AddSignType')}
      name="type"
      rule="REQ"
      block
      options={[
        { value: 'before', label: t('Before') },
        { value: 'after', label: t('After') },
        { value: 'parallel', label: t('Parallel') }
      ]}
    />
  ),
  returnTarget: (Select, t) => (
    <Select
      label={t('ReturnTarget')}
      name="target"
      rule="REQ"
      block
      options={[
        { value: 'initiator', label: t('InitiatorTarget') },
        { value: 'prev', label: t('PrevNode') }
      ]}
    />
  ),
  reason: (TextArea, t) => <TextArea label={t('Reason')} name="reason" block />,
  forceResult: (Select, t) => (
    <Select
      label={t('ForceResult')}
      name="result"
      rule="REQ"
      block
      options={[
        { value: 'pass', label: t('ForcePass') },
        { value: 'reject', label: t('ForceReject') }
      ]}
    />
  ),
  nodeKey: (Input, t) => <Input label={t('NodeKey')} name="nodeKey" rule="REQ" block />,
  output: (TextArea, t) => <TextArea label={t('Output')} name="output" block />,
  targetVersionId: (Input, t) => <Input label={t('TargetVersion')} name="targetVersionId" rule="REQ" block />
};

const FORM_FIELDS = {
  approve: ['opinion'],
  reject: ['opinion'],
  transfer: ['toUserId', 'opinion'],
  addSign: ['userId', 'addSignType'],
  return: ['returnTarget', 'opinion'],
  comment: ['opinion'],
  force: ['forceResult', 'reason'],
  reassign: ['toUserId', 'reason'],
  jump: ['nodeKey', 'reason'],
  migrate: ['targetVersionId', 'reason'],
  markComplete: ['output', 'reason'],
  suspend: ['reason'],
  resume: ['reason'],
  wake: ['reason']
};

const API_MAP = {
  approve: 'taskApprove',
  reject: 'taskReject',
  transfer: 'taskTransfer',
  addSign: 'taskAddSign',
  return: 'taskReturn',
  comment: 'taskComment',
  force: 'adminInstanceForce',
  reassign: 'adminInstanceReassign',
  jump: 'adminInstanceJump',
  migrate: 'adminInstanceMigrate',
  markComplete: 'adminInstanceMarkComplete',
  suspend: 'adminInstanceSuspend',
  resume: 'adminInstanceResume',
  wake: 'adminInstanceWake'
};

const TITLE_MAP = {
  approve: 'Approve',
  reject: 'Reject',
  transfer: 'Transfer',
  addSign: 'AddSign',
  return: 'Return',
  comment: 'Comment',
  force: 'Force',
  reassign: 'Reassign',
  jump: 'Jump',
  migrate: 'Migrate',
  markComplete: 'MarkComplete',
  suspend: 'Suspend',
  resume: 'Resume',
  wake: 'Wake'
};

export const openActionForm = ({ name, record, FormInfo, formModal, ajax, apis, formatMessage, message, onSuccess }) => {
  const t = id => formatMessage({ id, defaultMessage: id });
  const { Input, TextArea, Select } = FormInfo.fields;
  const fieldIds = FORM_FIELDS[name] || ['opinion'];
  const apiKey = API_MAP[name];
  if (!apiKey || !apis?.approval?.[apiKey]) {
    return;
  }

  const resolveField = id => {
    if (id === 'opinion') return FIELD.opinion(Input, t);
    if (id === 'toUserId') return FIELD.toUserId(Input, t);
    if (id === 'userId') return FIELD.userId(Input, t);
    if (id === 'addSignType') return FIELD.addSignType(Select, t);
    if (id === 'returnTarget') return FIELD.returnTarget(Select, t);
    if (id === 'reason') return FIELD.reason(TextArea, t);
    if (id === 'forceResult') return FIELD.forceResult(Select, t);
    if (id === 'nodeKey') return FIELD.nodeKey(Input, t);
    if (id === 'output') return FIELD.output(TextArea, t);
    if (id === 'targetVersionId') return FIELD.targetVersionId(Input, t);
    return null;
  };

  formModal({
    title: t(TITLE_MAP[name] || name),
    formProps: {
      onSubmit: async formData => {
        const payload = Object.assign({}, formData);
        if (record?.taskId || record?.currentTaskId || record?.currentTask?.id) {
          payload.taskId = record.taskId || record.currentTaskId || record.currentTask?.id;
        }
        if (record?.id && !payload.instanceId) {
          payload.instanceId = record.id;
        }
        if (payload.output && typeof payload.output === 'string') {
          try {
            payload.output = JSON.parse(payload.output);
          } catch (e) {
            // keep string
          }
        }
        const { ok, msg } = await requestApi(ajax, apis.approval[apiKey], { data: payload });
        if (!ok) {
          message.error(msg || t('Error'));
          return false;
        }
        message.success(t('Success'));
        onSuccess?.();
      }
    },
    children: <FormInfo column={1} list={fieldIds.map(resolveField).filter(Boolean)} />
  });
};

export default openActionForm;
