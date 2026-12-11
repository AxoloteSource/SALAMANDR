import { RoutesMessages } from '@/routes/modules/messages.routes'
import Alert from '@axolotesource/ui/components/Alert/Alert'
import Card from '@axolotesource/ui/components/Card/Card'
import { Page } from '@axolotesource/ui/components/Page/Page'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { SmsSendForm } from './partials/SmsSendForm/SmsSendForm'
import { useSmsSendPage } from './useSmsSendPage'

const SmsSendPage = () => {
  const { t } = useTranslation()
  const { showNoActiveDeviceWarning } = useSmsSendPage()

  return (
    <Page
      titleTranslation="sms_send"
      helpDescription="sms_send_description"
      breadCrumblesItems={[{ children: t('sms') }, { children: t('sms_send') }]}
    >
      <div className="space-y-6">
        <Alert type="info" title={t('sms_acceptance_title')}>
          <p>{t('sms_acceptance_help')}</p>
          <p className="mt-2">
            {t('sms_manage_devices_hint')}{' '}
            <Link className="font-medium underline" to={RoutesMessages.SmsDevices}>
              {t('review_sms_devices')}
            </Link>
          </p>
        </Alert>

        {showNoActiveDeviceWarning && (
          <Alert type="warning" title={t('sms_no_active_device_title')}>
            <p>{t('sms_no_active_device_help')}</p>
            <Link className="mt-2 inline-block font-medium underline" to={RoutesMessages.SmsDevices}>
              {t('review_sms_devices')}
            </Link>
          </Alert>
        )}

        <Card className="p-6">
          <SmsSendForm />
        </Card>
      </div>
    </Page>
  )
}

export default SmsSendPage
