import { useOnSubmit } from '@/hooks/useOnSubmit'
import { useServiceUpdateEmail } from '@/services/messages/email/useServiceEmail'
import { IEmail } from '@/services/messages/interfaces/IEmail'
import { useTranslation } from 'react-i18next'
import * as Yup from 'yup'

export interface IEmailFormValues {
  subject: string
  description: string
}

interface Props {
  email: IEmail | null
  onSuccess: () => void
}

export const useEmailForm = ({ email, onSuccess }: Props) => {
  const { t } = useTranslation()
  const { mutateAsync } = useServiceUpdateEmail(email?.id ?? '')

  const { onSubmit } = useOnSubmit({
    mutateAsync,
    onSuccess,
    formatData: (data: IEmailFormValues) => ({
      subject: data.subject.trim() || null,
      description: data.description.trim() || null
    })
  })

  const initialValues: IEmailFormValues = {
    subject: email?.subject ?? '',
    description: email?.description ?? ''
  }

  const validationSchema = Yup.object().shape({
    subject: Yup.string().trim().max(255, t('subject_max_length')),
    description: Yup.string().trim()
  })

  return { initialValues, validationSchema, onSubmit }
}
