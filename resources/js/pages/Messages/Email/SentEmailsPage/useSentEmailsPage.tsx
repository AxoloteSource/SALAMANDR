import { IMessage } from '@/services/messages/interfaces/IMessage'
import { IFilters } from '@axolotesource/ui/components/Filters/ModalFilter/types'
import { Badge } from '@axolotesource/ui/components/ui/badge'
import { useState } from 'react'

export interface IFilterSentEmails {
  status: string | null
  to: string
  subject: string
  template_name: string
  date_from: string
  date_to: string
}

const statusColors: Record<string, string> = {
  Procesando: 'bg-yellow-100 text-yellow-800',
  Enviado: 'bg-blue-100 text-blue-800',
  Entregado: 'bg-green-100 text-green-800',
  'No entregado': 'bg-red-100 text-red-800'
}

const initializeSentEmailsTable = (): void => {
  if (typeof window === 'undefined') {
    return
  }

  const url = new URL(window.location.href)
  url.searchParams.set('page', '1')
  url.searchParams.set('order_by', 'created_at')
  url.searchParams.set('order', 'desc')
  window.history.replaceState({}, '', url.toString())
}

export const useSentEmailsPage = () => {
  useState(() => {
    initializeSentEmailsTable()
    return null
  })

  const renderersMap = {
    status_name: (record: IMessage) =>
      record && <Badge className={statusColors[record.status_name ?? ''] ?? 'bg-gray-100 text-gray-800'}>{record.status_name}</Badge>,
    created_at: (record: IMessage) => (record.created_at ? new Date(record.created_at).toLocaleString() : ''),
    actions: () => null
  }

  const filters: IFilters<IFilterSentEmails>[] = [
    {
      property: 'status',
      initialValue: ''
    },
    {
      property: 'to',
      initialValue: ''
    },
    {
      property: 'subject',
      initialValue: ''
    },
    {
      property: 'template_name',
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

  return {
    filters,
    renderersMap
  }
}
