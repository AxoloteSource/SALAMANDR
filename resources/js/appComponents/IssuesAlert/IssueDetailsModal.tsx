import { IIssueContext, IIssueDetail } from '@/interfaces/models/Issue/IIssue'
import { CodeBlock } from '@axolotesource/ui/components/CodeBlock/CodeBlock'
import Modal from '@axolotesource/ui/components/Modal/Modal'
import { Skeleton } from '@axolotesource/ui/components/ui/skeleton'
import { useTranslation } from 'react-i18next'

interface IssueDetailsModalProps {
  isOpen: boolean
  close: () => void
  issue?: IIssueDetail | null
  isLoading: boolean
  isError?: boolean
}

const formatDate = (value?: string | null): string => {
  if (!value) {
    return '-'
  }

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

const formatValue = (value: unknown): string => {
  if (value === null || value === undefined || value === '') {
    return '-'
  }

  if (typeof value === 'object') {
    return JSON.stringify(value)
  }

  return String(value)
}

const InfoField = ({ label, value }: { label: string; value?: string | number | null }) => (
  <div className="space-y-1">
    <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
    <p className="text-sm font-medium break-words text-gray-800 dark:text-gray-100">{value ?? '-'}</p>
  </div>
)

const IssueDetailsModal = ({ isOpen, close, issue, isLoading, isError = false }: IssueDetailsModalProps) => {
  const { t } = useTranslation()

  const contextEntries = Object.entries((issue?.context ?? {}) as IIssueContext)

  return (
    <Modal isOpen={isOpen} close={close} title={t('issue_details')} className="w-full max-w-3xl">
      {isLoading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
          <Skeleton className="h-32 w-full rounded-md" />
        </div>
      ) : isError || !issue ? (
        <p className="text-sm text-rose-600 dark:text-rose-400">{t('issue_load_error')}</p>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <InfoField label={t('code')} value={issue.code} />
            <InfoField label={t('type')} value={issue.type} />
            <InfoField label={t('issue_severity')} value={issue.severity} />
            <InfoField label={t('issue_occurrences')} value={issue.occurrences} />
            <InfoField label={t('issue_first_seen')} value={formatDate(issue.first_seen_at)} />
            <InfoField label={t('issue_last_seen')} value={formatDate(issue.last_seen_at)} />
            <div className="sm:col-span-2">
              <InfoField label={t('issue_message')} value={issue.message} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <InfoField label={t('issue_exception')} value={issue.exception} />
            <InfoField label={t('issue_file')} value={issue.file} />
            <InfoField label={t('issue_line')} value={issue.line} />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('issue_context')}</p>
            {contextEntries.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 rounded-md border border-gray-200 p-3 sm:grid-cols-2 dark:border-gray-700">
                {contextEntries.map(([key, value]) => (
                  <div key={key} className="min-w-0">
                    <p className="text-xs text-gray-400 dark:text-gray-500">{key}</p>
                    <p className="font-mono text-xs break-all text-gray-700 dark:text-gray-200">{formatValue(value)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">{t('issue_no_context')}</p>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('issue_trace')}</p>
            {issue.trace ? (
              <CodeBlock code={issue.trace} showLanguage={false} showLineNumbers className="!my-0" />
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">{t('issue_no_trace')}</p>
            )}
          </div>
        </div>
      )}
    </Modal>
  )
}

export default IssueDetailsModal
