import { ISmsMessageAttempt } from '@/services/messages/interfaces/ISmsMessageAttempt'
import { DataTable } from '@axolotesource/ui/components/Tables/DataTable/DataTable'
import type { IDataTableCustomProps } from '@axolotesource/ui/components/Tables/DataTable/IDataTableCustomProps'
import { DataTableColumn } from 'mantine-datatable'
import { useTranslation } from 'react-i18next'
import { formatSimSlot, getAttemptBatchId, getAttemptRemoteStatus } from '../../shared/smsStatus'
import { SmsAttemptDevice, SmsAttemptStatusBadge, SmsRemoteStatusBadge } from '../../shared/SmsStatusBadge'

interface Props {
  attempts: ISmsMessageAttempt[]
}

export const SmsAttemptsTable = ({ attempts }: Props) => {
  const { t } = useTranslation()

  const columns: DataTableColumn<Record<string, unknown>>[] = [
    {
      accessor: 'sequence',
      title: t('sms_detail_attempt'),
      render: (record) => `#${(record as unknown as ISmsMessageAttempt).sequence}`
    },
    {
      accessor: 'device_id',
      title: t('sms_detail_device'),
      render: (record) => <SmsAttemptDevice attempt={record as unknown as ISmsMessageAttempt} />
    },
    {
      accessor: 'sim_slot_index',
      title: t('sms_detail_sim_slot'),
      render: (record) => {
        const attempt = record as unknown as ISmsMessageAttempt

        return formatSimSlot(attempt.sim_slot_index) ?? t('sim_preferred_by_device')
      }
    },
    {
      accessor: 'status',
      title: t('sms_detail_attempt_status'),
      render: (record) => <SmsAttemptStatusBadge status={(record as unknown as ISmsMessageAttempt).status} />
    },
    {
      accessor: 'remote_status',
      title: t('sms_detail_remote_status'),
      render: (record) => {
        const remoteStatus = getAttemptRemoteStatus(record as unknown as ISmsMessageAttempt)

        return remoteStatus ? <SmsRemoteStatusBadge status={remoteStatus} /> : '-'
      }
    },
    {
      accessor: 'remote_id',
      title: t('sms_detail_remote_id'),
      render: (record) => {
        const attempt = record as unknown as ISmsMessageAttempt
        const batchId = getAttemptBatchId(attempt)

        if (!attempt.remote_id && !batchId) {
          return '-'
        }

        return (
          <div>
            {attempt.remote_id && <p className="text-xs">ID: {attempt.remote_id}</p>}
            {batchId && (
              <p className="text-xs">
                {t('sms_detail_batch')}: {batchId}
              </p>
            )}
          </div>
        )
      }
    },
    {
      accessor: 'http_status',
      title: t('sms_detail_http_status'),
      render: (record) => {
        const status = (record as unknown as ISmsMessageAttempt).http_status

        return typeof status === 'number' ? status : '-'
      }
    },
    {
      accessor: 'error_message',
      title: t('sms_detail_error'),
      render: (record) => {
        const attempt = record as unknown as ISmsMessageAttempt

        if (!attempt.error_code && !attempt.error_message) {
          return '-'
        }

        return (
          <div className="max-w-xs text-xs break-words whitespace-normal text-red-700">
            {attempt.error_code && <p className="font-medium">{attempt.error_code}</p>}
            {attempt.error_message && <p>{attempt.error_message}</p>}
          </div>
        )
      }
    },
    {
      accessor: 'created_at',
      title: t('created_at'),
      render: (record) => {
        const createdAt = (record as unknown as ISmsMessageAttempt).created_at

        return createdAt ? new Date(createdAt).toLocaleString() : '-'
      }
    }
  ]

  return (
    <DataTable
      datatablePros={
        {
          records: attempts as unknown as Record<string, unknown>[],
          columns,
          noRecordsText: t('sms_detail_no_attempts'),
          minHeight: 120,
          highlightOnHover: true,
          className: 'whitespace-nowrap table-hover',
          idAccessor: 'id'
        } as unknown as IDataTableCustomProps['datatablePros']
      }
    />
  )
}
