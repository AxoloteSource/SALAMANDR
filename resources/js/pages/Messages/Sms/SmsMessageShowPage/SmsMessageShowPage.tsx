import { RoutesMessages } from '@/routes/modules/messages.routes'
import Alert from '@axolotesource/ui/components/Alert/Alert'
import Button from '@axolotesource/ui/components/Buttons/Button'
import { ButtonTypeEnum } from '@axolotesource/ui/components/Buttons/enums/buttonType.enum'
import { ButtonVariantEnum } from '@axolotesource/ui/components/Buttons/enums/buttonVariant.enum'
import Card from '@axolotesource/ui/components/Card/Card'
import { Page } from '@axolotesource/ui/components/Page/Page'
import { Pause, Play, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { SmsStatusBadge } from '../shared/SmsStatusBadge'
import { SmsAttemptsTable } from './partials/SmsAttemptsTable'
import { SmsHistoryList } from './partials/SmsHistoryList'
import { useSmsMessageShowPage } from './useSmsMessageShowPage'

const SmsMessageShowPage = () => {
  const { t } = useTranslation()
  const {
    id,
    hasId,
    message,
    statusKey,
    recipient,
    messageBody,
    batchId,
    attempts,
    histories,
    isLoading,
    isFetching,
    isError,
    errorTitle,
    errorMessage,
    refresh,
    isPaused,
    togglePause,
    isTerminal,
    duplicateRisk,
    showUnknownWarning
  } = useSmsMessageShowPage()

  const breadcrumbs = [{ children: t('sms') }, { children: t('sms_sent'), to: RoutesMessages.SmsSent }, { children: id ? `#${id}` : '...' }]

  const refreshButton = (
    <div className="flex flex-wrap items-center gap-2">
      {!isTerminal && (
        <Button type={ButtonTypeEnum.Button} variant={ButtonVariantEnum.Outline} onClick={togglePause}>
          {isPaused ? <Play className="mr-2 h-4 w-4" /> : <Pause className="mr-2 h-4 w-4" />}
          {isPaused ? t('sms_resume_auto_refresh') : t('sms_pause_auto_refresh')}
        </Button>
      )}
      <Button type={ButtonTypeEnum.Button} onClick={refresh} loading={isFetching} disabled={isFetching}>
        <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
        {t('refresh')}
      </Button>
    </div>
  )

  if (!hasId) {
    return (
      <Page titleTranslation="sms_message_detail" breadCrumblesItems={breadcrumbs}>
        <Alert type="error" title={t('sms_detail_error_not_found_title')}>
          {t('sms_detail_error_not_found_help')}
        </Alert>
      </Page>
    )
  }

  if (isLoading) {
    return (
      <Page titleTranslation="sms_message_detail" breadCrumblesItems={breadcrumbs}>
        <div className="flex items-center justify-center p-8">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
        </div>
      </Page>
    )
  }

  if (isError || !message) {
    return (
      <Page titleTranslation="sms_message_detail" breadCrumblesItems={breadcrumbs}>
        <Alert type="error" title={errorTitle ?? t('sms_detail_error_unknown_title')}>
          <p>{errorMessage ?? t('sms_detail_error_unknown_help')}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button type={ButtonTypeEnum.Button} onClick={refresh} loading={isFetching}>
              <RefreshCw className="mr-2 h-4 w-4" />
              {t('retry')}
            </Button>
            <Link className="font-medium underline" to={RoutesMessages.SmsSent}>
              {t('sms_back_to_history')}
            </Link>
          </div>
        </Alert>
      </Page>
    )
  }

  const statusAlertType = {
    processing: 'info',
    accepted: 'info',
    delivered: 'success',
    not_delivered: 'error',
    unknown: 'warning'
  } as const

  return (
    <Page titleTranslation="sms_message_detail" breadCrumblesItems={breadcrumbs} headerAction={refreshButton}>
      <div className="space-y-4">
        <Alert type={statusAlertType[statusKey]} title={t('sms_detail_delivery_title')}>
          <p>{t(`sms_detail_status_help_${statusKey}`)}</p>
          {!isTerminal && <p className="mt-2 text-xs">{isPaused ? t('sms_detail_polling_paused') : t('sms_detail_polling_active')}</p>}
        </Alert>

        {duplicateRisk && (
          <Alert type="warning" title={t('sms_detail_duplicate_title')}>
            {t('sms_detail_duplicate_help')}
          </Alert>
        )}

        {showUnknownWarning && statusKey !== 'unknown' && (
          <Alert type="warning" title={t('sms_detail_unknown_title')}>
            {t('sms_detail_unknown_help')}
          </Alert>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <h3 className="mb-4 text-lg font-semibold text-[var(--text)]">{t('sms_detail_properties')}</h3>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm text-gray-500">{t('status')}</dt>
                <dd>
                  <SmsStatusBadge message={message} />
                </dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">{t('recipient')}</dt>
                <dd className="break-words text-[var(--text)]">{recipient ?? '-'}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">{t('channel')}</dt>
                <dd className="text-[var(--text)]">{message.channel_name ?? '-'}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">{t('provider')}</dt>
                <dd className="text-[var(--text)]">{message.provider_name ?? '-'}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">{t('sms_attempts')}</dt>
                <dd className="text-[var(--text)]">{message.attempts}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">{t('sms_result_message_id')}</dt>
                <dd className="text-[var(--text)]">{message.id}</dd>
              </div>
              {batchId && (
                <div>
                  <dt className="text-sm text-gray-500">{t('sms_detail_batch')}</dt>
                  <dd className="break-all text-[var(--text)]">{batchId}</dd>
                </div>
              )}
              <div>
                <dt className="text-sm text-gray-500">{t('created_at')}</dt>
                <dd className="text-[var(--text)]">{new Date(message.created_at).toLocaleString()}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">{t('updated_at')}</dt>
                <dd className="text-[var(--text)]">{new Date(message.updated_at).toLocaleString()}</dd>
              </div>
            </dl>
          </Card>

          <Card className="p-6">
            <h3 className="mb-4 text-lg font-semibold text-[var(--text)]">{t('sms_detail_message')}</h3>
            {messageBody ? (
              <pre className="font-sans text-sm break-words whitespace-pre-wrap text-[var(--text)]">{messageBody}</pre>
            ) : (
              <p className="text-sm text-gray-500">{t('sms_not_available')}</p>
            )}
          </Card>
        </div>

        <Card className="p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-[var(--text)]">{t('sms_detail_attempts')}</h3>
            <p className="text-sm text-gray-500">{t('sms_detail_attempts_help')}</p>
          </div>
          <SmsAttemptsTable attempts={attempts} />
        </Card>

        <Card className="p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-[var(--text)]">{t('sms_detail_history')}</h3>
            <p className="text-sm text-gray-500">{t('sms_detail_history_help')}</p>
          </div>
          <SmsHistoryList histories={histories} />
        </Card>
      </div>
    </Page>
  )
}

export default SmsMessageShowPage
