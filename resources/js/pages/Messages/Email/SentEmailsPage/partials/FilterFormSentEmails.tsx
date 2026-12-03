import { DatePicker } from '@axolotesource/ui/components/Form/DatePicker/DatePicker'
import { Input } from '@axolotesource/ui/components/Form/Input'
import InputSelect from '@axolotesource/ui/components/Form/Select/Select'
import { FormikProps } from 'formik'
import { useTranslation } from 'react-i18next'
import { IFilterSentEmails } from '../useSentEmailsPage'

interface IFilterFormSentEmailsProps {
  formik: FormikProps<IFilterSentEmails>
}

export const FilterFormSentEmails = ({ formik }: IFilterFormSentEmailsProps) => {
  const { t } = useTranslation()

  const statusOptions = [
    { value: 'processing', label: t('Processing') },
    { value: 'sent', label: t('Sent') },
    { value: 'delivered', label: t('Delivered') },
    { value: 'not_delivered', label: t('Not delivered') }
  ]

  return (
    <>
      <InputSelect<IFilterSentEmails>
        className="col-span-12"
        name="status"
        label={t('status')}
        formik={formik}
        options={statusOptions}
        isLoading={false}
      />
      <Input<IFilterSentEmails> className="col-span-12" name="to" label={t('recipient')} formik={formik} />
      <Input<IFilterSentEmails> className="col-span-12" name="subject" label={t('subject')} formik={formik} />
      <Input<IFilterSentEmails> className="col-span-12" name="template_name" label={t('template')} formik={formik} />
      <DatePicker<IFilterSentEmails> className="col-span-6" name="date_from" label={t('date_from')} formik={formik} allowEmpty />
      <DatePicker<IFilterSentEmails> className="col-span-6" name="date_to" label={t('date_to')} formik={formik} allowEmpty />
    </>
  )
}
