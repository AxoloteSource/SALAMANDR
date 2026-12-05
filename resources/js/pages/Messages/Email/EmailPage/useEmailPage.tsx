import { useServiceShowEmail } from '@/services/messages/email/useServiceEmail'
import { useServiceSyncEmails } from '@/services/messages/email/useServiceSyncEmails'
import { IEmail } from '@/services/messages/interfaces/IEmail'
import { alertSwal } from '@axolotesource/ui/components/AlertSwal/AlertSwal'
import { Button } from '@axolotesource/ui/components/ui/button'
import { AlertTypeEnum } from '@axolotesource/ui/enums/types/AlertTypeEnum'
import { useModal } from '@axolotesource/ui/hooks/useModal'
import { Eye, Pencil } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

export const useEmailPage = () => {
  const { t } = useTranslation()
  const [refreshKey, setRefreshKey] = useState(0)
  const [selectedItem, setSelectedItem] = useState<IEmail | null>(null)
  const { isOpen: isDetailsOpen, open: openDetails, close: closeDetails } = useModal(false)
  const { isOpen: isFormOpen, open: openForm, close: closeForm } = useModal(false)
  const { mutateAsync: syncEmails, isPending: isSyncing } = useServiceSyncEmails()

  const { data: emailDetails, isLoading: isDetailsLoading } = useServiceShowEmail(String(selectedItem?.id ?? ''), isDetailsOpen || isFormOpen)

  const handleView = (email: IEmail) => {
    setSelectedItem(email)
    openDetails()
  }

  const handleEdit = (email: IEmail) => {
    setSelectedItem(email)
    openForm()
  }

  const handleCloseDetails = () => {
    closeDetails()
    setSelectedItem(null)
  }

  const handleCloseForm = () => {
    closeForm()
    setSelectedItem(null)
  }

  const handleSuccess = () => {
    closeForm()
    setSelectedItem(null)
    setRefreshKey((prev) => prev + 1)
    alertSwal({
      type: AlertTypeEnum.SuccessNotification,
      title: t('email_template_updated')
    })
  }

  const handleSync = async () => {
    try {
      const response = await syncEmails({})
      const synced = response?.data?.synced ?? 0
      alertSwal({
        type: AlertTypeEnum.SuccessNotification,
        title: t('sync_completed'),
        text: t('synced_templates', { count: synced })
      })
      setRefreshKey((prev) => prev + 1)
    } catch {
      alertSwal({
        type: AlertTypeEnum.ErrorNotification,
        title: t('sync_error'),
        text: t('sync_error_text')
      })
    }
  }

  const renderersMap = {
    variables: (record: IEmail) =>
      record && (
        <span>
          {record.variables.length} {t('variables')}
        </span>
      ),
    actions: (record: IEmail) => (
      <div className="flex gap-2">
        <Button size="icon" variant="outline" onClick={() => handleView(record)} title={t('view')}>
          <Eye className="h-4 w-4" />
        </Button>
        <Button size="icon" variant="outline" onClick={() => handleEdit(record)} title={t('edit')}>
          <Pencil className="h-4 w-4" />
        </Button>
      </div>
    )
  }

  const previewHtml = emailDetails?.id === selectedItem?.id ? emailDetails?.preview_html : null

  return {
    filters: [],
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
  }
}
