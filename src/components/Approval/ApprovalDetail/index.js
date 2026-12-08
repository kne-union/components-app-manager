import { App, Button, Space, Timeline, Typography } from 'antd';
import { createWithRemoteLoader } from '@kne/remote-loader';
import { useIntl } from '@kne/react-intl';
import { useIsMobile } from '@kne/responsive-utils';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FlowPreview } from '@kne/react-approval-flow';
import withLocale from '../withLocale';
import ApprovalContent, { isFlowGraph } from '../ApprovalContent';
import AttachmentPanel from '../AttachmentPanel';
import ActionButton from '../components/ActionButton';
import buildActionList from '../Actions/buildActionList';
import useApprovalFetch from '../hooks/useApprovalFetch';
import { formatDateTime } from '../utils';
import { getStatusLabel } from '../enums';
import style from '../style.module.scss';

const ApprovalDetail = createWithRemoteLoader({
  modules: [
    'components-core:Global@usePreset',
    'components-core:Layout@Page',
    'components-core:FormInfo',
    'components-core:FormInfo@useFormModal',
    'components-core:InfoPage'
  ]
})(
  withLocale(({ remoteModules, pageProps = {} }) => {
    const [usePreset, Page, FormInfo, useFormModal, InfoPage] = remoteModules;
    const { ajax, apis } = usePreset();
    const formModal = useFormModal();
    const { message, modal } = App.useApp();
    const { formatMessage } = useIntl();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const instanceId = searchParams.get('instanceId');
    const isMobile = useIsMobile();
    const t = id => formatMessage({ id, defaultMessage: id });

    const { data: detail, isLoading, reload } = useApprovalFetch(ajax, apis?.approval?.instanceDetail, {
      params: { instanceId },
      ready: !!instanceId && !!apis?.approval?.instanceDetail,
      deps: [instanceId]
    });
    const { data: attachmentData, reload: reloadAttachments } = useApprovalFetch(ajax, apis?.approval?.attachmentList, {
      params: { instanceId },
      ready: !!instanceId && !!apis?.approval?.attachmentList,
      deps: [instanceId]
    });
    const attachments = Array.isArray(attachmentData) ? attachmentData : attachmentData?.pageData || [];

    const refresh = () => {
      reload();
      reloadAttachments();
    };

    const isInstance = detail && typeof detail === 'object' && (detail.id || detail.instanceNo);
    const actionKind = isInstance && (detail.taskId || detail.currentTaskId || detail.currentTask?.id) ? 'detail' : 'mine';
    const actions = isInstance
      ? buildActionList({
          kind: actionKind,
          record: detail,
          FormInfo,
          formModal,
          ajax,
          apis,
          formatMessage,
          message,
          modal,
          onSuccess: refresh
        })
      : [];

    if (!apis?.approval) {
      return null;
    }

    return (
      <Page
        name="approval-detail"
        title={t('ApprovalDetail')}
        {...pageProps}
        titleExtra={
          <Button type="link" onClick={() => navigate(-1)}>
            {t('Back')}
          </Button>
        }
      >
        <div className={isMobile ? style['detail-mobile'] : undefined}>
          {isLoading ? (
            <Typography.Text type="secondary">...</Typography.Text>
          ) : !isInstance ? (
            <Typography.Text type="secondary">{t('Error')}</Typography.Text>
          ) : (
            <InfoPage>
              <InfoPage.Part title={`${detail.instanceNo || detail.id} · ${getStatusLabel(detail.status, formatMessage)}`}>
                <Typography.Paragraph type="secondary">
                  {detail.summary || detail.bizKey || '-'} · {detail.typeName || detail.typeCode} · {detail.initiatorName}
                </Typography.Paragraph>
                <Space wrap style={{ marginBottom: 16 }}>
                  {actions.map((action, index) => (
                    <ActionButton
                      key={action.children || index}
                      type={index === 0 ? 'primary' : 'default'}
                      confirm={action.confirm}
                      isDelete={action.isDelete}
                      data={action.data}
                      onAction={action.onAction}
                    >
                      {action.children}
                    </ActionButton>
                  ))}
                </Space>
              </InfoPage.Part>

              <InfoPage.Part title={t('ApprovalDetail')}>
                <ApprovalContent
                  embedded
                  displaySchema={detail.displaySchema || []}
                  data={{ input: detail.input, display: detail.display, ...(detail.display || {}), ...detail }}
                />
              </InfoPage.Part>

              {isFlowGraph(detail.graph) ? (
                <InfoPage.Part title={t('Progress')}>
                  <FlowPreview value={detail.graph} nodeStatus={detail.nodeStatus || {}} />
                </InfoPage.Part>
              ) : null}

              <InfoPage.Part title={t('Attachments')}>
                <AttachmentPanel attachments={attachments} />
              </InfoPage.Part>

              <InfoPage.Part title={t('Timeline')}>
                <Timeline
                  items={(detail.timeline || []).map(item => ({
                    children: (
                      <div>
                        <div>
                          <strong>{item.operatorName || item.action}</strong> · {formatDateTime(item.createdAt)}
                        </div>
                        {item.opinion ? <div>{item.opinion}</div> : null}
                      </div>
                    )
                  }))}
                />
              </InfoPage.Part>
            </InfoPage>
          )}
        </div>
      </Page>
    );
  })
);

export default ApprovalDetail;
