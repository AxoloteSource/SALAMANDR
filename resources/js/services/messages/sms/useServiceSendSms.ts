import { ApisEnum } from '@/configs/apisEnum'
import { usePOST } from '@/hooks/useApi'
import { ISmsSendMessageData } from './interfaces/ISmsSendMessage'

export const SMS_SEND_URL = '/api/v1/messages/sms/send'

export const useServiceSendSms = () => {
  return usePOST<ISmsSendMessageData>({ customHost: ApisEnum.BaseMessages, url: SMS_SEND_URL })
}
