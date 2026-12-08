import { createWithRemoteLoader } from '@kne/remote-loader';

/** BizUnit getActionList 自定义动作；收入「更多」时须用 buttonComponent */
const ActionButton = createWithRemoteLoader({
  modules: ['components-core:LoadingButton', 'components-core:ConfirmButton']
})(({ remoteModules, data, onSuccess, onAction, confirm, isDelete, ...props }) => {
  const [LoadingButton, ConfirmButton] = remoteModules;
  const onClick = () => onAction && onAction({ data, onSuccess });
  if (confirm) {
    return <ConfirmButton {...props} message={confirm} isDelete={!!isDelete} onClick={onClick} />;
  }
  return <LoadingButton {...props} onClick={onClick} />;
});

export default ActionButton;
