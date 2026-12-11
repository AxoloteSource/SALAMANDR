import { RoutesMessages, smsSentShowPath } from '@/routes/modules/messages.routes'
import { SmsMessageStatus } from '@/services/messages/sms/interfaces/ISmsSendMessage'
import Alert from '@axolotesource/ui/components/Alert/Alert'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ISmsSendResult, SmsSendResultKind } from '../SmsSendForm/useSmsSendForm'

interface Props {
  result: ISmsSendResult | null
}

const statusLabel = (status: SmsMessageStatus, translate: (key: string) => string): string => {
  switch (status) {
    case 'Send':
      return translate('Sent')
    case 'Processing':
      return translate('Processing')
    case 'Delivered':
      return translate('Delivered')
    case 'Not_Delivered':
      return translate('Not delivered')
    default:
      return status
  }
}

const titleKey: Record<SmsSendResultKind, string> = {
  accepted: 'sms_result_accepted_title',
  delivered: 'sms_result_delivered_title',
  failed: 'sms_result_failed_title',
  uncertain: 'sms_result_uncertain_title'
}

const helpKey: Record<SmsSendResultKind, string> = {
  accepted: 'sms_result_accepted_help',
  delivered: 'sms_result_delivered_help',
  failed: 'sms_result_failed_help',
  uncertain: 'sms_result_uncertain_help'
}

const alertTypeByKind: Record<SmsSendResultKind, 'success' | 'warning' | 'error'> = {
  accepted: 'success',
  delivered: 'success',
  failed: 'error',
  uncertain: 'warning'
}

export const SmsSendResult = ({ result }: Props) => {
  const { t } = useTranslation()

  if (!result) {
    return null
  }

  const showBackendMessage = result.errorMessage !== null && (result.kind === 'failed' || result.kind === 'uncertain')

  return (
    <Alert type={alertTypeByKind[result.kind]} title={t(titleKey[result.kind])} className="mt-6">
      <p>{showBackendMessage ? result.errorMessage : t(helpKey[result.kind])}</p>

      {showBackendMessage && result.kind === 'uncertain' && <p className="mt-2">{t(helpKey[result.kind])}</p>}
      {result.kind === 'uncertain' && <p className="mt-2 font-medium">{t('sms_result_uncertain_no_retry')}</p>}

      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-medium">{t('sms_result_message_id')}</dt>
          <dd>{result.messageId ?? t('sms_not_available')}</dd>
        </div>
        {result.status && (
          <div>
            <dt className="font-medium">{t('sms_result_status')}</dt>
            <dd>{statusLabel(result.status, t)}</dd>
          </div>
        )}
        {result.driver && (
          <div>
            <dt className="font-medium">{t('sms_result_driver')}</dt>
            <dd>{result.driver}</dd>
          </div>
        )}
        {result.remoteId && (
          <div>
            <dt className="font-medium">{t('sms_result_provider_id')}</dt>
            <dd>{result.remoteId}</dd>
          </div>
        )}
      </dl>

      {result.kind === 'failed' && (
        <Link className="mt-3 inline-block font-medium underline" to={RoutesMessages.SmsDevices}>
          {t('review_sms_devices')}
        </Link>
      )}

      {result.messageId !== null && (
        <Link className="mt-3 inline-block font-medium underline" to={smsSentShowPath(result.messageId)}>
          {t('sms_view_delivery_history')}
        </Link>
      )}
    </Alert>
  )
}
