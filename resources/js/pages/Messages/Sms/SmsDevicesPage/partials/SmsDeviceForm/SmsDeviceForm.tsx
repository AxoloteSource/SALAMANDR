import { ISmsDevice } from '@/services/messages/sms/interfaces/ISmsDevice'
import Button from '@axolotesource/ui/components/Buttons/Button'
import { ButtonTypeEnum } from '@axolotesource/ui/components/Buttons/enums/buttonType.enum'
import Input from '@axolotesource/ui/components/Form/Input/Input'
import { InputTypeEnum } from '@axolotesource/ui/components/Form/Input/InputType.enum'
import InputSelect from '@axolotesource/ui/components/Form/Select/Select'
import Switch from '@axolotesource/ui/components/Form/Switch/Switch'
import Modal from '@axolotesource/ui/components/Modal/Modal'
import { Badge } from '@axolotesource/ui/components/ui/badge'
import { Form, Formik, FormikProps } from 'formik'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { ISmsDeviceFormValues, useSmsDeviceForm } from './useSmsDeviceForm'

interface Props {
  isOpen: boolean
  close: () => void
  selectedItem: ISmsDevice | null
  onSuccess: () => void
}

const InactiveDefaultGuard = ({ formik }: { formik: FormikProps<ISmsDeviceFormValues> }) => {
  const active = formik.values.active
  const isDefault = formik.values.is_default
  const setFieldValue = formik.setFieldValue

  useEffect(() => {
    if (!active && isDefault) {
      void setFieldValue('is_default', false)
    }
  }, [active, isDefault, setFieldValue])

  return null
}

const formatHeartbeat = (value: string | null) => {
  if (!value) {
    return null
  }

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

export const SmsDeviceForm = ({ isOpen, close, selectedItem, onSuccess }: Props) => {
  const { t } = useTranslation()
  const { initialValues, validationSchema, onSubmit, simOptions } = useSmsDeviceForm({ selectedItem, onSuccess })

  const heartbeat = formatHeartbeat(selectedItem?.last_heartbeat ?? null)

  return (
    <Modal isOpen={isOpen} close={close} title={t('edit_sms_device')} className="w-full max-w-2xl">
      <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={onSubmit}>
        {(formik) => (
          <Form>
            <InactiveDefaultGuard formik={formik} />
            <div className="space-y-4">
              <div className="rounded-lg border border-[var(--border)] p-4">
                <p className="mb-3 text-sm font-semibold">{selectedItem?.name ?? selectedItem?.model ?? t('unnamed_device')}</p>
                <div className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">{t('device_id')}</p>
                    <p className="break-all">{selectedItem?.textbee_device_id ?? '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">{t('remote_status')}</p>
                    <div className="flex flex-wrap gap-1">
                      {selectedItem?.enabled === true && <Badge className="bg-success text-white">{t('remote_enabled')}</Badge>}
                      {selectedItem?.enabled === false && <Badge className="bg-danger text-white">{t('remote_disabled')}</Badge>}
                      {selectedItem?.remote_is_default === true && <Badge className="bg-blue-100 text-blue-800">{t('remote_default')}</Badge>}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">{t('last_heartbeat')}</p>
                    <p>{heartbeat ?? t('no_heartbeat')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">{t('pairing_status')}</p>
                    <p>{selectedItem?.paired === false ? t('no_longer_paired') : t('paired_in_textbee')}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Switch name="active" label={t('active')} formik={formik} />
                <Switch name="is_default" label={t('local_default')} formik={formik} disabled={!formik.values.active} />
              </div>

              {!formik.values.active && <p className="text-xs text-amber-600">{t('inactive_device_default_hint')}</p>}

              <Input
                name="priority"
                type={InputTypeEnum.Number}
                label={t('priority')}
                formik={formik}
                placeholder={t('priority')}
                tooltip={t('priority_hint')}
              />

              <InputSelect name="sim_slot_index" label={t('sim_slot')} formik={formik} options={simOptions} isLoading={false} isClearable={false} />

              <p className="text-xs text-gray-500">{t('sim_slot_hint')}</p>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button type={ButtonTypeEnum.Button} onClick={close}>
                {t('cancel')}
              </Button>
              <Button type={ButtonTypeEnum.Submit} loading={formik.isSubmitting}>
                {t('update')}
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </Modal>
  )
}
