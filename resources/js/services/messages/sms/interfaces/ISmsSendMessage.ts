export type SmsMessageStatus = 'Processing' | 'Send' | 'Delivered' | 'Not_Delivered' | (string & {})

export interface ISmsSendMessagePayload {
  phone_number: string
  message: string
}

export interface ISmsSendMessageData {
  id: number | null
  status: SmsMessageStatus | null
  status_name: string | null
  message_status_id: number | null
  attempts: number | null
  driver: string | null
  remote_id: string | null
}

export interface ISmsSendErrorData {
  message_id?: number | null
  driver?: string | null
  status?: SmsMessageStatus | null
  message_status_id?: number | null
  status_name?: string | null
  attempts?: number | null
  channel_id?: number | null
  [key: string]: unknown
}

export interface ISmsSendErrorPayload {
  status?: string
  message?: string | null
  data?: ISmsSendErrorData | Record<string, string[]> | null
}

export interface ISmsSendMessageEnvelope {
  status: string
  message: string | null
  data: ISmsSendMessageData
}
