import { useOnSubmit } from '@/hooks/useOnSubmit'
import { useServiceSendEmail } from '@/services/messages/email/useServiceSendEmail'
import { IEmail } from '@/services/messages/interfaces/IEmail'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import * as Yup from 'yup'

export interface IEmailTestFormValues {
  to: string
  params: Array<{
    key: string
    value: string
  }>
}

interface Props {
  email: IEmail
}

export const useEmailTestForm = ({ email }: Props) => {
  const { t } = useTranslation()
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const { mutateAsync } = useServiceSendEmail()

  const initialValues: IEmailTestFormValues = {
    to: '',
    params: email.variables.map((variable) => ({
      key: variable.name,
      value: variable.example_value ?? ''
    }))
  }

  const validationSchema = Yup.object().shape({
    to: Yup.string().trim().email(t('email_invalid')).required(t('email_required')),
    params: Yup.array().of(
      Yup.object().shape({
        key: Yup.string().required(),
        value: Yup.string().required(t('variable_value_required'))
      })
    )
  })

  const { onSubmit } = useOnSubmit({
    mutateAsync,
    onSuccess: () => setSuccessMessage(t('test_email_sent')),
    formatData: (data: IEmailTestFormValues) => ({
      template_name: email.name,
      subject: email.subject ?? email.name,
      to: data.to.trim(),
      cc: null,
      params: data.params
    })
  })

  return {
    initialValues,
    validationSchema,
    onSubmit,
    successMessage
  }
}
