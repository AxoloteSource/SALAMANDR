import { useOnSubmit } from '@/hooks/useOnSubmit'
import { SMS_MAX_MODIFIED_UTF8_BYTES, smsModifiedUtf8Length } from '@/pages/Messages/Sms/SmsSendPage/helpers/smsMessageLength'
import {
  ISmsSendErrorData,
  ISmsSendErrorPayload,
  ISmsSendMessageData,
  ISmsSendMessagePayload,
  SmsMessageStatus
} from '@/services/messages/sms/interfaces/ISmsSendMessage'
import { useServiceSendSms } from '@/services/messages/sms/useServiceSendSms'
import { FormikHelpers } from 'formik'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import * as Yup from 'yup'

export interface ISmsSendFormValues {
  phone_number: string
  message: string
}

export type SmsSendResultKind = 'accepted' | 'delivered' | 'failed' | 'uncertain'

export interface ISmsSendResult {
  kind: SmsSendResultKind
  messageId: number | null
  status: SmsMessageStatus | null
  driver: string | null
  remoteId: string | null
  errorMessage: string | null
}

const PHONE_NUMBER_PATTERN = /^\+?[1-9]\d{5,14}$/
const FIELD_ERROR_KEYS = new Set(['phone_number', 'message'])

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

const isFieldValidationData = (value: unknown): boolean =>
  isRecord(value) && Object.keys(value).length > 0 && Object.keys(value).every((key) => FIELD_ERROR_KEYS.has(key))

const isMessageErrorData = (value: unknown): value is ISmsSendErrorData =>
  isRecord(value) && (value.message_id !== undefined || value.status === 'Not_Delivered')

const toNumberOrNull = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null)

const toStringOrNull = (value: unknown): string | null => (typeof value === 'string' && value !== '' ? value : null)

const classifySuccess = (status: SmsMessageStatus | null): SmsSendResultKind => {
  switch (status) {
    case 'Delivered':
      return 'delivered'
    case 'Send':
    case 'Processing':
      return 'accepted'
    case 'Not_Delivered':
      return 'failed'
    default:
      return 'uncertain'
  }
}

export const useSmsSendForm = () => {
  const { t } = useTranslation()
  const [result, setResult] = useState<ISmsSendResult | null>(null)
  const { mutateAsync } = useServiceSendSms()
  const inFlight = useRef(false)

  const initialValues: ISmsSendFormValues = {
    phone_number: '',
    message: ''
  }

  const validationSchema = Yup.object().shape({
    phone_number: Yup.string().trim().required(t('sms_phone_required')).matches(PHONE_NUMBER_PATTERN, t('sms_phone_invalid')),
    message: Yup.string()
      .required(t('sms_message_required'))
      .test('sms-message-not-blank', t('sms_message_required'), (value) => (value ?? '').trim().length > 0)
      .test(
        'sms-message-length',
        t('sms_message_too_long', { max: SMS_MAX_MODIFIED_UTF8_BYTES }),
        (value) => smsModifiedUtf8Length(value ?? '') <= SMS_MAX_MODIFIED_UTF8_BYTES
      )
  })

  const { onSubmit } = useOnSubmit<ISmsSendFormValues, ISmsSendMessageData>({
    mutateAsync,
    onSuccess: (data) => {
      setResult({
        kind: classifySuccess(data.status),
        messageId: toNumberOrNull(data.id),
        status: data.status,
        driver: toStringOrNull(data.driver),
        remoteId: toStringOrNull(data.remote_id),
        errorMessage: null
      })
    },
    onError: (error) => {
      const err = error as { response?: { status?: number; data?: ISmsSendErrorPayload } } | null
      const response = err?.response
      const payload = response?.data
      const errorData = payload?.data
      const backendMessage = payload?.message ?? null

      if (response?.status === 422 && isFieldValidationData(errorData)) {
        // useOnSubmit already maps these to the Formik fields.
        return
      }

      if (isMessageErrorData(errorData)) {
        setResult({
          kind: 'failed',
          messageId: toNumberOrNull(errorData.message_id),
          status: errorData.status ?? null,
          driver: toStringOrNull(errorData.driver),
          remoteId: null,
          errorMessage: backendMessage ?? t('sms_result_failed_help')
        })
        return
      }

      if (!response) {
        setResult({
          kind: 'uncertain',
          messageId: null,
          status: null,
          driver: null,
          remoteId: null,
          errorMessage: null
        })
        return
      }

      if (response.status === 401 || response.status === 403) {
        setResult({
          kind: 'failed',
          messageId: null,
          status: null,
          driver: null,
          remoteId: null,
          errorMessage: backendMessage ?? t('sms_send_forbidden')
        })
        return
      }

      if (response.status === 422 || response.status === 404 || response.status === 429) {
        setResult({
          kind: 'failed',
          messageId: null,
          status: null,
          driver: null,
          remoteId: null,
          errorMessage: backendMessage ?? t('sms_result_failed_help')
        })
        return
      }

      setResult({
        kind: 'uncertain',
        messageId: null,
        status: null,
        driver: null,
        remoteId: null,
        errorMessage: backendMessage ?? t('sms_uncertain_generic')
      })
    },
    formatData: (data): ISmsSendMessagePayload => ({
      phone_number: data.phone_number.trim(),
      message: data.message
    })
  })

  const submit = async (values: ISmsSendFormValues, helpers: FormikHelpers<ISmsSendFormValues>) => {
    if (inFlight.current) {
      return
    }

    inFlight.current = true
    setResult(null)

    try {
      await onSubmit(values, { setErrors: helpers.setErrors })
    } finally {
      inFlight.current = false
    }
  }

  return {
    initialValues,
    validationSchema,
    onSubmit: submit,
    result,
    maxMessageBytes: SMS_MAX_MODIFIED_UTF8_BYTES,
    messageLength: (value: string) => smsModifiedUtf8Length(value)
  }
}
