import Alert from '@axolotesource/ui/components/Alert/Alert'
import Button from '@axolotesource/ui/components/Buttons/Button'
import { ButtonTypeEnum } from '@axolotesource/ui/components/Buttons/enums/buttonType.enum'
import { Page } from '@axolotesource/ui/components/Page/Page'
import { DataTableFilter } from '@axolotesource/ui/components/Tables/DataTableFilter/DataTableFilter'
import { RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { FilterFormSmsSent } from './partials/FilterFormSmsSent'
import { IFilterSmsSent, useSmsSentPage } from './useSmsSentPage'

const SmsSentPage = () => {
  const { t } = useTranslation()
  const { filters, errorMessage, retryList, retryKey, setListError, service } = useSmsSentPage()

  return (
    <Page
      titleTranslation="sms_sent"
      helpDescription="sms_sent_description"
      breadCrumblesItems={[{ children: t('sms') }, { children: t('sms_sent') }]}
    >
      <Alert type="info" title={t('sms_acceptance_title')} className="mb-4">
        {t('sms_history_acceptance_help')}
      </Alert>

      {errorMessage && (
        <Alert type="error" title={t('sms_history_load_error_title')} className="mb-4">
          <p>{errorMessage}</p>
          <Button className="mt-3" type={ButtonTypeEnum.Button} onClick={retryList}>
            <RefreshCw className="mr-2 h-4 w-4" />
            {t('retry')}
          </Button>
        </Alert>
      )}

      <DataTableFilter<IFilterSmsSent>
        key={retryKey}
        filters={filters}
        showNewButton={false}
        onClickNew={() => {}}
        service={service}
        payload={{ onErrorState: setListError }}
      >
        {(formik) => <FilterFormSmsSent formik={formik} />}
      </DataTableFilter>
    </Page>
  )
}

export default SmsSentPage
