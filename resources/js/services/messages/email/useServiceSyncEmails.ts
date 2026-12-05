import { ApisEnum } from '@/configs/apisEnum'
import { usePOST } from '@/hooks/useApi'

const url = '/api/v1/emails/sync'

export const useServiceSyncEmails = () => {
  return usePOST<{ synced: number }>({ customHost: ApisEnum.BaseMessages, url })
}
