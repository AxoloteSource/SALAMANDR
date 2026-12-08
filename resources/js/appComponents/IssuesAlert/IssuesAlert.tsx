import { IIssue } from '@/interfaces/models/Issue/IIssue'
import { AlertTriangle, ChevronDown, Info } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

interface IssuesAlertProps {
  issues: IIssue[]
  total?: number
  onViewDetails: (issue: IIssue) => void
}

const formatDate = (value: string): string => {
  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

const IssuesAlert = ({ issues, total = issues.length, onViewDetails }: IssuesAlertProps) => {
  const { t } = useTranslation()
  const [isExpanded, setIsExpanded] = useState(false)

  if (issues.length === 0) {
    return null
  }

  return (
    <div className="rounded-lg border border-amber-200/70 bg-amber-50/60 text-sm dark:border-amber-400/30 dark:bg-amber-500/10">
      <button
        type="button"
        onClick={() => setIsExpanded((value) => !value)}
        aria-expanded={isExpanded}
        aria-controls="issues-alert-list"
        className="flex w-full items-center gap-2 px-3 py-2 text-left"
      >
        <AlertTriangle size={16} className="shrink-0 text-amber-500" />
        <span className="flex-1 text-amber-800 dark:text-amber-200">{t('issues_alert_count', { total })}</span>
        <ChevronDown size={16} className={`shrink-0 text-amber-500 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
      </button>

      {isExpanded && (
        <div id="issues-alert-list" className="border-t border-amber-200/60 px-3 py-2">
          <ul className="max-h-64 space-y-0.5 overflow-auto">
            {issues.map((issue) => (
              <li
                key={issue.id}
                className="flex items-start justify-between gap-3 rounded-md px-2 py-1.5 hover:bg-amber-50 dark:hover:bg-amber-500/10"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-2">
                    <span className="truncate font-mono text-xs text-gray-700 dark:text-gray-200">{issue.code}</span>
                    <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:bg-amber-500/20 dark:text-amber-200">
                      {issue.severity}
                    </span>
                  </p>
                  <p className="mt-0.5 truncate text-gray-700 dark:text-gray-200" title={issue.message}>
                    {issue.message}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                    {t('issue_occurrence_count', { count: issue.occurrences })} · {formatDate(issue.last_seen_at)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onViewDetails(issue)}
                  className="text-primary hover:bg-primary/10 inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-1 text-xs font-medium"
                >
                  <Info size={13} />
                  {t('issue_view_details')}
                </button>
              </li>
            ))}
          </ul>

          {total > issues.length && (
            <p className="mt-1 text-right text-xs text-amber-700 dark:text-amber-300">{t('issue_showing_count', { shown: issues.length, total })}</p>
          )}
        </div>
      )}
    </div>
  )
}

export default IssuesAlert
