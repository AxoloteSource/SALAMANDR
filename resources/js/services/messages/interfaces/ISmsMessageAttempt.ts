export type SmsAttemptStatus = 'pending' | 'accepted' | 'rejected' | 'unknown' | (string & {})

export type SmsRemoteStatus = 'pending' | 'dispatched' | 'sent' | 'delivered' | 'failed' | 'unknown' | (string & {})

export interface ISmsMessageAttempt {
  id: number
  sequence: number
  driver: string | null
  device_id: string | null
  device_name?: string | null
  sim_slot_index: number | null
  status: SmsAttemptStatus | null
  remote_id: string | null
  sms_batch_id?: string | null
  smsBatchId?: string | null
  remote_status?: SmsRemoteStatus | null
  remoteStatus?: SmsRemoteStatus | null
  http_status: number | null
  error_code: string | null
  error_message: string | null
  created_at: string
  updated_at: string
}
