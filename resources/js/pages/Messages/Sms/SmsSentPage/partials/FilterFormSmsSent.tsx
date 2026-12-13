import { DatePicker } from '@axolotesource/ui/components/Form/DatePicker/DatePicker'
import { Input } from '@axolotesource/ui/components/Form/Input'
import InputSelect from '@axolotesource/ui/components/Form/Select/Select'
import { FormikProps } from 'formik'
import { useTranslation } from 'react-i18next'
import { IFilterSmsSent } from '../useSmsSentPage'

interface IFilterFormSmsSentProps {
  formik: FormikProps<IFilterSmsSent>
}

export const FilterFormSmsSent = ({ formik }: IFilterFormSmsSentProps) => {
  const { t } = useTranslation()

  const statusOptions = [
    { value: 'processing', label: t('Processing') },
    { value: 'sent', label: t('Sent') },
    { value: 'delivered', label: t('Delivered') },
    { value: 'not_delivered', label: t('Not delivered') }
  ]

  return (
    <>
      <InputSelect<IFilterSmsSent>
        className="col-span-12"
        name="status"
        label={t('status')}
        formik={formik}
        options={statusOptions}
        isLoading={false}
      />
      <Input<IFilterSmsSent> className="col-span-12" name="to" label={t('recipient')} formik={formik} tooltip={t('sms_recipient_filter_help')} />
      <DatePicker<IFilterSmsSent> className="col-span-6" name="date_from" label={t('date_from')} formik={formik} allowEmpty />
      <DatePicker<IFilterSmsSent> className="col-span-6" name="date_to" label={t('date_to')} formik={formik} allowEmpty />
    </>
  )
}
