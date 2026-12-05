import { useServiceIndexEmails } from '@/services/messages/email/useServiceEmail'
import { Page } from '@axolotesource/ui/components/Page/Page'
import { DataTableFilter } from '@axolotesource/ui/components/Tables/DataTableFilter/DataTableFilter'
import { Button } from '@axolotesource/ui/components/ui/button'
import { RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EmailDetailsModal } from './partials/EmailDetailsModal/EmailDetailsModal'
import { EmailForm } from './partials/EmailForm/EmailForm'
import { useEmailPage } from './useEmailPage'

const EmailPage = () => {
  const { t } = useTranslation()
  const {
    filters,
    renderersMap,
    refreshKey,
    handleSync,
    isSyncing,
    selectedItem,
    emailDetails,
    isDetailsLoading,
    isDetailsOpen,
    handleCloseDetails,
    isFormOpen,
    handleCloseForm,
    previewHtml,
    handleSuccess
  } = useEmailPage()

  return (
    <Page titleTranslation="emails">
      <div className="mb-4 flex justify-end">
        <Button onClick={handleSync} disabled={isSyncing}>
          <RefreshCw className={`mr-2 h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? t('syncing') : t('sync')}
        </Button>
      </div>

      <DataTableFilter
        key={refreshKey}
        filters={filters}
        showNewButton={false}
        onClickNew={() => {}}
        service={useServiceIndexEmails}
        renderersMap={renderersMap}
      />

      <EmailDetailsModal isOpen={isDetailsOpen} close={handleCloseDetails} email={emailDetails} isLoading={isDetailsLoading} />

      <EmailForm
        isOpen={isFormOpen}
        close={handleCloseForm}
        email={selectedItem}
        previewHtml={previewHtml}
        isPreviewLoading={isDetailsLoading}
        onSuccess={handleSuccess}
      />
    </Page>
  )
}

export default EmailPage
