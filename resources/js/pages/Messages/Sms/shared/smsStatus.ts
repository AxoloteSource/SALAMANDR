import { IMessage } from '@/services/messages/interfaces/IMessage'
import { ISmsMessageAttempt } from '@/services/messages/interfaces/ISmsMessageAttempt'

export type SmsMessageStatusKey = 'processing' | 'accepted' | 'delivered' | 'not_delivered' | 'unknown'

export type SmsAttemptStatusKey = 'pending' | 'accepted' | 'rejected' | 'unknown'

export type SmsRemoteStatusKey = 'pending' | 'dispatched' | 'sent' | 'delivered' | 'failed' | 'unknown'

export const smsStatusColors: Record<SmsMessageStatusKey, string> = {
  processing: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-blue-100 text-blue-800',
  delivered: 'bg-green-100 text-green-800',
  not_delivered: 'bg-red-100 text-red-800',
  unknown: 'bg-gray-100 text-gray-800'
}

export const smsAttemptStatusColors: Record<SmsAttemptStatusKey, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-blue-100 text-blue-800',
  rejected: 'bg-red-100 text-red-800',
  unknown: 'bg-gray-100 text-gray-800'
}

export const smsRemoteStatusColors: Record<SmsRemoteStatusKey, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  dispatched: 'bg-blue-100 text-blue-800',
  sent: 'bg-blue-100 text-blue-800',
  delivered: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  unknown: 'bg-gray-100 text-gray-800'
}

const normalize = (value: string | null | undefined): string => (value ?? '').trim().toLowerCase()

export const resolveSmsStatusKey = (message: Pick<IMessage, 'message_status_id' | 'status_name'> | null | undefined): SmsMessageStatusKey => {
  if (!message) {
    return 'unknown'
  }

  switch (message.message_status_id) {
    case 1:
      return 'processing'
    case 2:
      return 'accepted'
    case 3:
      return 'delivered'
    case 4:
      return 'not_delivered'
  }

  const status = normalize(message.status_name)

  if (status === 'procesando' || status === 'processing') {
    return 'processing'
  }

  if (status === 'enviado' || status === 'sent' || status === 'send' || status === 'aceptado') {
    return 'accepted'
  }

  if (status === 'entregado' || status === 'delivered') {
    return 'delivered'
  }

  if (status === 'no entregado' || status === 'not delivered' || status === 'not_delivered') {
    return 'not_delivered'
  }

  return 'unknown'
}

export const resolveAttemptStatusKey = (status: string | null | undefined): SmsAttemptStatusKey => {
  const value = normalize(status)

  if (value === 'pending' || value === 'processing' || value === 'dispatched') {
    return 'pending'
  }

  if (value === 'accepted' || value === 'sent' || value === 'delivered' || value === 'success' || value === 'ok') {
    return 'accepted'
  }

  if (value === 'rejected' || value === 'failed' || value === 'not_delivered' || value === 'error') {
    return 'rejected'
  }

  return 'unknown'
}

export const resolveRemoteStatusKey = (status: string | null | undefined): SmsRemoteStatusKey => {
  const value = normalize(status)

  if (value === 'pending' || value === 'queued') {
    return 'pending'
  }

  if (value === 'dispatched') {
    return 'dispatched'
  }

  if (value === 'sent') {
    return 'sent'
  }

  if (value === 'delivered') {
    return 'delivered'
  }

  if (value === 'failed' || value === 'not_delivered' || value === 'error') {
    return 'failed'
  }

  return 'unknown'
}

export const isTerminalMessageStatus = (message: Pick<IMessage, 'message_status_id' | 'status_name'> | null | undefined): boolean => {
  const status = resolveSmsStatusKey(message)

  return status === 'delivered' || status === 'not_delivered'
}

export const getAttemptRemoteStatus = (attempt: ISmsMessageAttempt): string | null => attempt.remote_status ?? attempt.remoteStatus ?? null

export const getAttemptBatchId = (attempt: ISmsMessageAttempt): string | null => attempt.sms_batch_id ?? attempt.smsBatchId ?? null

export const isRemoteAttemptSuccess = (attempt: ISmsMessageAttempt): boolean => {
  const status = normalize(getAttemptRemoteStatus(attempt))

  return status === 'sent' || status === 'delivered'
}

export const hasLateSuccessAfterFallback = (attempts: ISmsMessageAttempt[] | null | undefined): boolean => {
  if (!Array.isArray(attempts) || attempts.length < 2) {
    return false
  }

  const ordered = [...attempts].sort((first, second) => first.sequence - second.sequence)

  return ordered.some((attempt, index) => index < ordered.length - 1 && isRemoteAttemptSuccess(attempt))
}

export const formatSimSlot = (slot: number | null | undefined): string | null => {
  if (typeof slot !== 'number' || !Number.isFinite(slot)) {
    return null
  }

  return `SIM ${slot + 1}`
}
