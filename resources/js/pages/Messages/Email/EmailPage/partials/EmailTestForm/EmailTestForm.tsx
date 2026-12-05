import { IEmail } from '@/services/messages/interfaces/IEmail'
import { Input } from '@axolotesource/ui/components/Form/Input'
import { InputTypeEnum } from '@axolotesource/ui/components/Form/Input/InputType.enum'
import { Button } from '@axolotesource/ui/components/ui/button'
import { Form, Formik } from 'formik'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { IEmailTestFormValues, useEmailTestForm } from './useEmailTestForm'

interface Props {
  email: IEmail
  onCancel: () => void
  onValuesChange?: (values: Record<string, string>) => void
}

interface ValuesSyncProps {
  params: IEmailTestFormValues['params']
  onChange?: (values: Record<string, string>) => void
}

const PREVIEW_DEBOUNCE_MS = 400

const ValuesSync = ({ params, onChange }: ValuesSyncProps) => {
  useEffect(() => {
    if (!onChange) {
      return
    }

    const timeout = setTimeout(() => {
      onChange(Object.fromEntries(params.map((param) => [param.key, param.value])))
    }, PREVIEW_DEBOUNCE_MS)

    return () => clearTimeout(timeout)
  }, [params, onChange])

  return null
}

export const EmailTestForm = ({ email, onCancel, onValuesChange }: Props) => {
  const { t } = useTranslation()
  const { initialValues, validationSchema, onSubmit, successMessage } = useEmailTestForm({ email })

  return (
    <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={onSubmit}>
      {(formik) => (
        <Form className="mt-4 space-y-3 border-t pt-4">
          <ValuesSync params={formik.values.params} onChange={onValuesChange} />

          <Input<IEmailTestFormValues> name="to" type={InputTypeEnum.Email} label={t('email')} formik={formik} placeholder={t('email')} />

          {email.variables.map((variable, index) => (
            <Input<IEmailTestFormValues>
              key={variable.id}
              name={`params.${index}.value` as keyof IEmailTestFormValues}
              label={variable.name}
              formik={formik}
              placeholder={variable.name}
            />
          ))}

          <div className="flex gap-2">
            <Button type="submit" disabled={formik.isSubmitting}>
              {t('send')}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              {t('cancel')}
            </Button>
          </div>

          {successMessage && <p className="text-sm font-medium text-green-600">{successMessage}</p>}
        </Form>
      )}
    </Formik>
  )
}
