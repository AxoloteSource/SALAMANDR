import { ISmsDevice } from '@/services/messages/sms/interfaces/ISmsDevice'
import { useServiceUpdateSmsDevice } from '@/services/messages/sms/useServiceSmsDevices'
import { IOptions } from '@axolotesource/ui/components/Form/Select/interfaces/IOptions'
import { FormikHelpers } from 'formik'
import { useTranslation } from 'react-i18next'
import { sileo } from 'sileo'
import * as Yup from 'yup'

export const DEVICE_DEFAULT_SIM = 'device_default'

export type SmsDeviceSimValue = number | typeof DEVICE_DEFAULT_SIM

export interface ISmsDeviceFormValues {
  active: boolean
  is_default: boolean
  priority: number | string
  sim_slot_index: SmsDeviceSimValue
}

export const useSmsDeviceForm = ({ selectedItem, onSuccess }: { selectedItem: ISmsDevice | null; onSuccess: () => void }) => {
  const { t } = useTranslation()
  const updateMutation = useServiceUpdateSmsDevice()

  const simOptions: IOptions[] = [{ value: DEVICE_DEFAULT_SIM, label: t('sim_preferred_by_device') }]
  const reportedSlots = new Set<number>()

  selectedItem?.sims?.forEach((sim) => reportedSlots.add(sim.sim_slot_index))

  if (selectedItem?.sim_slot_index !== null && selectedItem?.sim_slot_index !== undefined) {
    reportedSlots.add(selectedItem.sim_slot_index)
  }

  const hasSimInfo = (selectedItem?.sims?.length ?? 0) > 0
  const slots = hasSimInfo ? Array.from(reportedSlots).sort((first, second) => first - second) : [0, 1, 2, 3, 4, 5, 6, 7]

  slots.forEach((slot) => {
    const sim = selectedItem?.sims?.find((item) => item.sim_slot_index === slot)
    const details = [sim?.carrier_name, sim?.subscription_type].filter(Boolean).join(' · ')

    simOptions.push({
      value: slot,
      label: details ? `SIM ${slot + 1} · ${details}` : `SIM ${slot + 1}`
    })
  })

  const initialValues: ISmsDeviceFormValues = {
    active: selectedItem?.active ?? true,
    is_default: selectedItem?.is_default ?? false,
    priority: selectedItem?.priority ?? 100,
    sim_slot_index:
      selectedItem?.sim_slot_index === null || selectedItem?.sim_slot_index === undefined ? DEVICE_DEFAULT_SIM : selectedItem.sim_slot_index
  }

  const validationSchema = Yup.object().shape({
    priority: Yup.number()
      .typeError(t('priority_invalid'))
      .integer(t('priority_invalid'))
      .min(0, t('priority_range'))
      .max(65535, t('priority_range'))
      .required(t('priority_is_required')),
    sim_slot_index: Yup.mixed().required(t('sim_slot_is_required'))
  })

  const onSubmit = async (values: ISmsDeviceFormValues, { setErrors, setSubmitting }: FormikHelpers<ISmsDeviceFormValues>) => {
    if (selectedItem?.id === null || selectedItem?.id === undefined) {
      setSubmitting(false)
      return
    }

    try {
      await updateMutation.mutateAsync({
        id: selectedItem.id,
        payload: {
          active: values.active,
          is_default: values.active ? values.is_default : false,
          priority: Number(values.priority),
          sim_slot_index: values.sim_slot_index === DEVICE_DEFAULT_SIM ? null : Number(values.sim_slot_index)
        }
      })

      sileo.success({ title: t('sms_device_updated') })
      onSuccess()
    } catch (value) {
      const err = value as { response?: { data?: { data?: Record<string, string>; message?: string } } } | null

      if (err?.response?.data?.data) {
        setErrors(err.response.data.data)
      } else {
        sileo.error({ title: t('error_occurred'), description: err?.response?.data?.message ?? t('error_occurred') })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return {
    initialValues,
    validationSchema,
    onSubmit,
    simOptions
  }
}
