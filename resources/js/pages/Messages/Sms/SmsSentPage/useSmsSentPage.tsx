import { smsSentShowPath } from '@/routes/modules/messages.routes'
import { IMessage } from '@/services/messages/interfaces/IMessage'
import { useServiceIndexSentSms } from '@/services/messages/messages/useServiceMessages'
import { IFilters } from '@axolotesource/ui/components/Filters/ModalFilter/types'
import { DataTableColumn } from 'mantine-datatable'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { SmsStatusBadge } from '../shared/SmsStatusBadge'

export interface IFilterSmsSent {
  status: string | null
  to: string
  date_from: string
  date_to: string
}

const getUrlParam = (name: string): string | null => {
  if (typeof window === 'undefined') {
    return null
  }

  return new URL(window.location.href).searchParams.get(name)
}

const initializeSmsSentTable = (): void => {
  if (typeof window === 'undefined') {
    return
  }

  const url = new URL(window.location.href)

  if (!getUrlParam('page')) {
    url.searchParams.set('page', '1')
  }

  if (!getUrlParam('order_by')) {
    url.searchParams.set('order_by', 'created_at')
  }

  if (!getUrlParam('order')) {
    url.searchParams.set('order', 'desc')
  }

  window.history.replaceState({}, '', url.toString())
}

export const useSmsSentTableService = (params: Record<string, unknown> = {}) => {
  const { t } = useTranslation()
  const result = useServiceIndexSentSms(params)

  const columns = useMemo<DataTableColumn<IMessage>[]>(
    () => [
      {
        accessor: 'status_name',
        title: t('status'),
        render: (record) => <SmsStatusBadge message={record as unknown as IMessage} />
      },
      {
        accessor: 'destination',
        title: t('recipient'),
        render: (record) => {
          const message = record as unknown as IMessage

          return message.phone_number ?? message.destination ?? message.to ?? '-'
        }
      },
      {
        accessor: 'attempts',
        title: t('sms_attempts'),
        render: (record) => {
          const attempts = (record as unknown as IMessage).attempts

          return typeof attempts === 'number' ? attempts : '-'
        }
      },
      {
        accessor: 'created_at',
        title: t('created_at'),
        render: (record) => {
          const createdAt = (record as unknown as IMessage).created_at

          return createdAt ? new Date(createdAt).toLocaleString() : '-'
        }
      },
      {
        accessor: 'actions',
        title: '',
        textAlign: 'right',
        render: (record) => {
          const message = record as unknown as IMessage

          return (
            <Link className="font-medium underline" to={smsSentShowPath(message.id)}>
              {t('sms_view_detail')}
            </Link>
          )
        }
      }
    ],
    [t]
  )

  return useMemo(() => {
    if (!result.data) {
      return result
    }

    return {
      ...result,
      data: {
        ...result.data,
        columns
      }
    }
  }, [columns, result])
}

const getListErrorMessage = (error: unknown, t: (key: string) => string): string => {
  const status = (error as { response?: { status?: number } } | null | undefined)?.response?.status

  if (status === 401 || status === 403) {
    return t('sms_history_forbidden')
  }

  if (!status) {
    return t('sms_history_network_error')
  }

  return t('sms_history_load_error')
}

export const useSmsSentPage = () => {
  const { t } = useTranslation()
  const [listError, setListError] = useState<unknown | null>(null)
  const [retryKey, setRetryKey] = useState(0)

  useState(() => {
    initializeSmsSentTable()
    return null
  })

  const filters: IFilters<IFilterSmsSent>[] = [
    {
      property: 'status',
      initialValue: ''
    },
    {
      property: 'to',
      initialValue: ''
    },
    {
      property: 'date_from',
      initialValue: ''
    },
    {
      property: 'date_to',
      initialValue: ''
    }
  ]

  const retryList = () => {
    setListError(null)
    setRetryKey((current) => current + 1)
  }

  return {
    filters,
    listError,
    errorMessage: listError ? getListErrorMessage(listError, t) : null,
    retryList,
    retryKey,
    setListError,
    service: useSmsSentTableService
  }
}
