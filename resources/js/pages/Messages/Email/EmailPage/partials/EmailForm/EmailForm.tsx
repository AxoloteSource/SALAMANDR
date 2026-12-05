import { IEmail } from '@/services/messages/interfaces/IEmail'
import { Input } from '@axolotesource/ui/components/Form/Input'
import TextArea from '@axolotesource/ui/components/Form/TextArea/TextArea'
import Modal from '@axolotesource/ui/components/Modal/Modal'
import { Button } from '@axolotesource/ui/components/ui/button'
import { Form, Formik } from 'formik'
import { useTranslation } from 'react-i18next'
import { buildEmailVariableValues } from '../../helpers/applyEmailVariables'
import { EmailPreview } from '../EmailPreview/EmailPreview'
import { IEmailFormValues, useEmailForm } from './useEmailForm'

interface Props {
  isOpen: boolean
  close: () => void
  email: IEmail | null
  previewHtml?: string | null
  isPreviewLoading?: boolean
  onSuccess: () => void
}

export const EmailForm = ({ isOpen, close, email, previewHtml, isPreviewLoading = false, onSuccess }: Props) => {
  const { t } = useTranslation()
  const { initialValues, validationSchema, onSubmit } = useEmailForm({ email, onSuccess })

  return (
    <Modal isOpen={isOpen} close={close} title={t('edit_email_template')} className="w-full max-w-3xl">
      {isOpen && (
        <Formik enableReinitialize initialValues={initialValues} validationSchema={validationSchema} onSubmit={onSubmit}>
          {(formik) => (
            <Form className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-muted-foreground text-sm">{t('name')}</p>
                  <p className="text-sm font-medium break-words">{email?.name ?? '-'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground text-sm">{t('view_path')}</p>
                  <p className="text-sm font-medium break-words">{email?.view_path ?? '-'}</p>
                </div>
              </div>

              <Input<IEmailFormValues> name="subject" label={t('subject')} formik={formik} placeholder={t('subject')} />
              <TextArea<IEmailFormValues> name="description" label={t('description')} formik={formik} rows={3} />

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-muted-foreground text-sm font-medium">{t('content')}</p>
                  <span className="text-muted-foreground text-xs">{t('content_not_editable')}</span>
                </div>
                <EmailPreview html={previewHtml} values={buildEmailVariableValues(email?.variables ?? [])} isLoading={isPreviewLoading} />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={close}>
                  {t('cancel')}
                </Button>
                <Button type="submit" disabled={formik.isSubmitting}>
                  {t('update')}
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      )}
    </Modal>
  )
}
