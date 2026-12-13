import { ApisEnum } from '@/configs/apisEnum'
import { useGET } from '@/hooks/useApi'
import { IUseGetProps } from '@/interfaces/IAxiosProps'
import { IPaginate } from '@/interfaces/IPaginate'
import { ChannelEnum } from '@/services/messages/enums/ChannelEnum'
import { IMessage, IMessageDetail } from '@/services/messages/interfaces/IMessage'
import { useEffect } from 'react'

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

export const useServiceIndexSentSms = (params: Record<string, unknown> = {}) => {
  const { onErrorState, ...queryParams } = params as { onErrorState?: (error: unknown | null) => void } & Record<string, unknown>
  const incomingFilters = Array.isArray(queryParams.filters) ? queryParams.filters : []

  // SMS stores the recipient in the phone_number detail, so the list-wide
  // `search` filter (which includes phone_number) is used until the backend
  // exposes a dedicated SMS recipient filter. Email keeps its own `to` filter.
  const normalizedFilters = incomingFilters.map((filter) => {
    if (filter !== null && typeof filter === 'object' && (filter as { property?: unknown }).property === 'to') {
      return { ...filter, property: 'search' }
    }

    return filter
  })

  const result = useServiceIndexMessages({
    ...queryParams,
    filters: [...normalizedFilters, { property: 'channel', value: ChannelEnum.Sms }]
  })

  useEffect(() => {
    if (result.isError) {
      onErrorState?.(result.error)
      return
    }

    if (result.data) {
      onErrorState?.(null)
    }
  }, [onErrorState, result.data, result.error, result.isError])

  return result
}

interface IShowMessageOptions {
  enabled?: boolean
  refetchInterval?: IUseGetProps['refetchInterval']
}

export const messageShowQueryKey = (id: string | number) => [`${url}/${id}`, {}]

export const useServiceShowMessage = (id: string | number, options: IShowMessageOptions = {}) => {
  return useGET<IMessageDetail>({
    url: `${url}/${id}`,
    customHost: ApisEnum.BaseMessages,
    enabled: options.enabled ?? true,
    refetchInterval: options.refetchInterval ?? false
  })
}
