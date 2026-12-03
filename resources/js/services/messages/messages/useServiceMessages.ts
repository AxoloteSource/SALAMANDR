import { ApisEnum } from '@/configs/apisEnum'
import { useGET } from '@/hooks/useApi'
import { IPaginate } from '@/interfaces/IPaginate'
import { IMessage } from '@/services/messages/interfaces/IMessage'

const url = '/api/v1/messages'

export const useServiceIndexMessages = (params: Record<string, unknown> = {}) => {
  return useGET<IPaginate<IMessage>>({ url, filters: params, customHost: ApisEnum.BaseMessages })
}

export const useServiceIndexSentEmails = (params: Record<string, unknown> = {}) => {
  const incomingFilters = Array.isArray(params.filters) ? params.filters : []

  return useServiceIndexMessages({
    ...params,
    filters: [...incomingFilters, { property: 'channel', value: 'email' }]
  })
}
