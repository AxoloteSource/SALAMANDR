import { IMessageHistory } from '@/services/messages/interfaces/IMessageHistory'
import { useTranslation } from 'react-i18next'
import { SmsStatusBadge } from '../../shared/SmsStatusBadge'

interface Props {
  histories: IMessageHistory[]
}

export const SmsHistoryList = ({ histories }: Props) => {
  const { t } = useTranslation()

  if (histories.length === 0) {
    return <p className="text-sm text-gray-500">{t('sms_detail_no_history')}</p>
  }

  const ordered = [...histories].sort((first, second) => new Date(first.created_at).getTime() - new Date(second.created_at).getTime())

  return (
    <ol className="space-y-3">
      {ordered.map((history) => (
        <li key={history.id} className="flex flex-wrap items-center gap-2">
          <SmsStatusBadge message={{ message_status_id: history.message_status_id, status_name: history.status_name }} />
          <span className="text-sm text-gray-500">{new Date(history.created_at).toLocaleString()}</span>
        </li>
      ))}
    </ol>
  )
}
