import { ApisEnum } from '@/configs/apisEnum'
import { usePOST } from '@/hooks/useApi'

const url = '/api/v1/messages/email/send'

export const useServiceSendEmail = () => {
  return usePOST<Record<string, unknown>>({ customHost: ApisEnum.BaseMessages, url })
}
