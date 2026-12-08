import ActionButton from '../components/ActionButton';
import { requestApi } from '../utils';
import openActionForm from './openActionForm';

const DIRECT_APIS = {
  claim: 'taskClaim',
  unclaim: 'taskUnclaim',
  urge: 'instanceUrge',
  cancel: 'instanceCancel',
  retry: 'adminInstanceRetry',
  suspend: 'adminInstanceSuspend',
  resume: 'adminInstanceResume',
  markComplete: 'adminInstanceMarkComplete',
  wake: 'adminInstanceWake'
};

const FORM_ACTIONS = ['approve', 'reject', 'transfer', 'addSign', 'return', 'comment', 'force', 'reassign', 'jump', 'migrate'];

const LABELS = {
  approve: 'Approve',
  reject: 'Reject',
  transfer: 'Transfer',
  addSign: 'AddSign',
  return: 'Return',
  comment: 'Comment',
  claim: 'Claim',
  unclaim: 'Unclaim',
  urge: 'Urge',
  cancel: 'Cancel',
  suspend: 'Suspend',
  resume: 'Resume',
  force: 'Force',
  reassign: 'Reassign',
  retry: 'Retry',
  markComplete: 'MarkComplete',
  jump: 'Jump',
  wake: 'Wake',
  migrate: 'Migrate'
};

const KIND_ACTIONS = {
  todo: ['approve', 'reject', 'transfer', 'addSign', 'return', 'claim', 'unclaim'],
  detail: ['approve', 'reject', 'transfer', 'addSign', 'return', 'comment', 'claim', 'unclaim', 'urge', 'cancel'],
  admin: ['force', 'reassign', 'suspend', 'resume', 'retry', 'markComplete', 'jump', 'wake', 'migrate'],
  mine: ['urge', 'cancel']
};

const TASK_ACTIONS = ['approve', 'reject', 'transfer', 'addSign', 'return', 'claim', 'unclaim'];

/**
 * @param {object} options
 * @param {'todo'|'detail'|'admin'|'mine'} options.kind
 * @param {object} options.record 列表行或详情
 */
export const buildActionList = ({ kind = 'todo', record, props = {}, FormInfo, formModal, ajax, apis, formatMessage, message, modal, onSuccess }) => {
  const t = id => formatMessage({ id, defaultMessage: id });
  const names = KIND_ACTIONS[kind] || KIND_ACTIONS.todo;
  const task = record?.currentTask || {};
  const taskId = record?.taskId || record?.currentTaskId || task.id;
  const instanceId = record?.id;

  return names
    .filter(name => {
      if (TASK_ACTIONS.includes(name) && !taskId) return false;
      if (name === 'claim' && task.claimable !== true) return false;
      if (name === 'unclaim' && task.claimable === true) return false;
      if ((name === 'urge' || name === 'cancel') && !instanceId) return false;
      return true;
    })
    .map(name => {
      const base = {
        ...props,
        data: record,
        buttonComponent: ActionButton,
        children: t(LABELS[name] || name)
      };

      if (FORM_ACTIONS.includes(name)) {
        return {
          ...base,
          onAction: () =>
            openActionForm({
              name,
              record,
              FormInfo,
              formModal,
              ajax,
              apis,
              formatMessage,
              message,
              onSuccess
            })
        };
      }

      const apiKey = DIRECT_APIS[name];
      return {
        ...base,
        confirm: ['cancel', 'unclaim'].includes(name) ? t('DeleteConfirm') : undefined,
        onAction: async ({ onSuccess: rowSuccess } = {}) => {
          const run = async () => {
            const data = {};
            if (taskId) data.taskId = taskId;
            if (instanceId) data.instanceId = instanceId;
            const { ok, msg } = await requestApi(ajax, apis.approval[apiKey], { data });
            if (!ok) {
              message.error(msg || t('Error'));
              return;
            }
            message.success(t('Success'));
            rowSuccess?.();
            onSuccess?.();
          };
          if (modal && ['cancel'].includes(name)) {
            modal.confirm({ title: t(LABELS[name]), onOk: run });
            return;
          }
          await run();
        }
      };
    });
};

export default buildActionList;
