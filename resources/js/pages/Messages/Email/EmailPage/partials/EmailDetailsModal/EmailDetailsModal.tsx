import { IEmail } from '@/services/messages/interfaces/IEmail'
import Modal from '@axolotesource/ui/components/Modal/Modal'
import { Badge } from '@axolotesource/ui/components/ui/badge'
import { Button } from '@axolotesource/ui/components/ui/button'
import { Skeleton } from '@axolotesource/ui/components/ui/skeleton'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { buildEmailVariableValues } from '../../helpers/applyEmailVariables'
import { EmailPreview } from '../EmailPreview/EmailPreview'
import { EmailTestForm } from '../EmailTestForm/EmailTestForm'

interface Props {
  isOpen: boolean
  close: () => void
  email?: IEmail | null
  isLoading: boolean
}

const InfoField = ({ label, value }: { label: string; value: string }) => (
  <div className="space-y-1">
    <p className="text-muted-foreground text-sm">{label}</p>
    <p className="text-sm font-medium break-words">{value}</p>
  </div>
)

const formatDate = (value?: string | null): string => {
  if (!value) {
    return '-'
  }

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

export const EmailDetailsModal = ({ isOpen, close, email, isLoading }: Props) => {
  const { t } = useTranslation()
  const [isTesting, setIsTesting] = useState(false)
  const [testValues, setTestValues] = useState<Record<string, string> | null>(null)

  const handleClose = () => {
    setIsTesting(false)
    setTestValues(null)
    close()
  }

  const handleCancelTesting = () => {
    setIsTesting(false)
    setTestValues(null)
  }

  const variableValues = testValues ?? buildEmailVariableValues(email?.variables ?? [])

  return (
    <Modal isOpen={isOpen} close={handleClose} title={t('email_template_detail')} className="w-full max-w-3xl">
      {isLoading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
          <Skeleton className="h-[420px] w-full rounded-md" />
        </div>
      ) : !email ? (
        <p className="text-muted-foreground text-sm">{t('error_occurred')}</p>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <InfoField label={t('name')} value={email.name} />
            <InfoField label={t('view_path')} value={email.view_path} />
            <InfoField label={t('subject')} value={email.subject ?? '-'} />
            <InfoField label={t('created_at')} value={formatDate(email.created_at)} />
            <div className="sm:col-span-2">
              <InfoField label={t('description')} value={email.description ?? '-'} />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-muted-foreground text-sm font-medium">{t('variables')}</p>
            {email.variables.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {email.variables.map((variable) => (
                  <Badge key={variable.id} variant="outline" className="text-xs">
                    {variable.name}
                    {variable.example_value ? `: ${variable.example_value}` : ''}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">{t('no_variables')}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-muted-foreground text-sm font-medium">{t('email_preview')}</p>
              {!isTesting && (
                <Button variant="outline" onClick={() => setIsTesting(true)}>
                  {t('test')}
                </Button>
              )}
            </div>
            <EmailPreview html={email.preview_html} values={variableValues} />
          </div>

          {isTesting && <EmailTestForm email={email} onCancel={handleCancelTesting} onValuesChange={setTestValues} />}
        </div>
      )}
    </Modal>
  )
}
