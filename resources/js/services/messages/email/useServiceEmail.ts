import { ApisEnum } from '@/configs/apisEnum'
import { useGET, usePUT } from '@/hooks/useApi'
import { IPaginate } from '@/interfaces/IPaginate'
import { IEmail } from '@/services/messages/interfaces/IEmail'

const url = '/api/v1/emails'

export const useServiceIndexEmails = (params: Record<string, unknown> = {}) => {
  return useGET<IPaginate<IEmail>>({ url, filters: params, customHost: ApisEnum.BaseMessages })
}

export const useServiceShowEmail = (id: string, enabled = true) => {
  return useGET<IEmail>({ url: `${url}/${id}`, customHost: ApisEnum.BaseMessages, enabled })
}

export const useServiceUpdateEmail = (id: string) => {
  return usePUT<IEmail>({ url: `${url}/${id}`, customHost: ApisEnum.BaseMessages })
}
