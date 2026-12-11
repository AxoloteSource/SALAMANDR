import { IMessageHistory } from './IMessageHistory'
import { ISmsMessageAttempt } from './ISmsMessageAttempt'

export interface IMessage {
  id: number
  channel_id: number | null
  channel_name: string | null
  provider_name: string | null
  message_status_id: number
  status_name: string | null
  destination: string | null
  to: string | null
  cc: string | null
  phone_number: string | null
  subject: string | null
  template_name: string | null
  attempts: number
  created_at: string
  updated_at: string
}

export interface IMessageDetail extends IMessage {
  details?: Record<string, unknown> | null
  params?: unknown
  histories?: IMessageHistory[] | null
  sms_batch_id?: string | null
  smsBatchId?: string | null
  sms_attempts?: ISmsMessageAttempt[] | null
  smsAttempts?: ISmsMessageAttempt[] | null
}
