import Button from '@axolotesource/ui/components/Buttons/Button'
import { ButtonTypeEnum } from '@axolotesource/ui/components/Buttons/enums/buttonType.enum'
import Input from '@axolotesource/ui/components/Form/Input/Input'
import { Form, Formik } from 'formik'
import { useTranslation } from 'react-i18next'
import { SmsSendResult } from '../SmsSendResult/SmsSendResult'
import { ISmsSendFormValues, useSmsSendForm } from './useSmsSendForm'

export const SmsSendForm = () => {
  const { t } = useTranslation()
  const { initialValues, validationSchema, onSubmit, result, maxMessageBytes, messageLength } = useSmsSendForm()

  return (
    <>
      <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={onSubmit}>
        {(formik) => {
          const messageBytes = messageLength(formik.values.message)
          const isMessageTooLong = messageBytes > maxMessageBytes

          return (
            <Form className="space-y-4" noValidate>
              <Input<ISmsSendFormValues>
                name="phone_number"
                label={t('sms_phone_label')}
                formik={formik}
                placeholder={t('sms_phone_placeholder')}
                tooltip={t('sms_phone_help')}
              />

              <div>
                <Input<ISmsSendFormValues>
                  name="message"
                  as="textarea"
                  rows={6}
                  label={t('sms_message_label')}
                  formik={formik}
                  placeholder={t('sms_message_placeholder')}
                />
                <p className={`mt-1 text-xs ${isMessageTooLong ? 'text-danger font-medium' : 'text-gray-500'}`}>
                  {t('sms_message_length', { count: messageBytes, max: maxMessageBytes })}
                </p>
                <p className="mt-1 text-xs text-gray-500">{t('sms_message_length_hint')}</p>
              </div>

              <Button type={ButtonTypeEnum.Submit} loading={formik.isSubmitting} disabled={formik.isSubmitting}>
                {t('sms_send_action')}
              </Button>
            </Form>
          )
        }}
      </Formik>

      <SmsSendResult result={result} />
    </>
  )
}
