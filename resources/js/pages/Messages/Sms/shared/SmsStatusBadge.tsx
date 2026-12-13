import { IMessage } from '@/services/messages/interfaces/IMessage'
import { ISmsMessageAttempt } from '@/services/messages/interfaces/ISmsMessageAttempt'
import { Badge } from '@axolotesource/ui/components/ui/badge'
import { useTranslation } from 'react-i18next'
import {
  resolveAttemptStatusKey,
  resolveRemoteStatusKey,
  resolveSmsStatusKey,
  smsAttemptStatusColors,
  smsRemoteStatusColors,
  smsStatusColors
} from './smsStatus'

type MessageStatusSource = Pick<IMessage, 'message_status_id' | 'status_name'>

export const SmsStatusBadge = ({ message }: { message: MessageStatusSource | null | undefined }) => {
  const { t } = useTranslation()
  const status = resolveSmsStatusKey(message)

  return <Badge className={smsStatusColors[status]}>{t(`sms_status_${status}`)}</Badge>
}

export const SmsAttemptStatusBadge = ({ status }: { status: string | null | undefined }) => {
  const { t } = useTranslation()
  const key = resolveAttemptStatusKey(status)

  return <Badge className={smsAttemptStatusColors[key]}>{t(`sms_attempt_status_${key}`)}</Badge>
}

export const SmsRemoteStatusBadge = ({ status }: { status: string | null | undefined }) => {
  const { t } = useTranslation()
  const key = resolveRemoteStatusKey(status)

  return <Badge className={smsRemoteStatusColors[key]}>{t(`sms_remote_status_${key}`)}</Badge>
}

export const SmsAttemptDevice = ({ attempt }: { attempt: ISmsMessageAttempt }) => {
  const { t } = useTranslation()
  const name = attempt.device_name?.trim()
  const deviceId = attempt.device_id?.trim()

  if (!name && !deviceId) {
    return <span>-</span>
  }

  return (
    <div>
      <p className="font-medium">{name ?? deviceId}</p>
      {name && deviceId && <p className="text-xs text-gray-500">{deviceId}</p>}
      {!name && <p className="text-xs text-gray-500">{t('sms_historical_device')}</p>}
    </div>
  )
}
