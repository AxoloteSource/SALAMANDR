import IssueDetailsModal from '@/appComponents/IssuesAlert/IssueDetailsModal'
import IssuesAlert from '@/appComponents/IssuesAlert/IssuesAlert'
import { useAxios } from '@/hooks/useAxios'
import { Page } from '@axolotesource/ui/components/Page/Page'
import { useTranslation } from 'react-i18next'
import { useHomePage } from './useHomePage'

const highlights = [
  { key: 'total_customers', value: '1,248' },
  { key: 'active_rewards', value: '32' },
  { key: 'points_redeemed', value: '86,530' }
]

const breadCrumblesItems = [{ children: 'home' }]

const HomePage = () => {
  const { t } = useTranslation()
  const { user } = useAxios()
  const { issues, total, isDetailsOpen, issueDetail, isDetailLoading, isDetailError, handleViewIssue, handleCloseDetails } = useHomePage()

  return (
    <Page title={t('home_greeting', { name: user?.name ?? '' })} breadCrumblesItems={breadCrumblesItems}>
      <div className="space-y-6">
        {issues.length > 0 && <IssuesAlert issues={issues} total={total} onViewDetails={handleViewIssue} />}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map((item) => (
            <div key={item.key} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <p className="text-sm text-gray-500 dark:text-gray-400">{t(item.key)}</p>
              <p className="mt-2 text-3xl font-semibold text-gray-800 dark:text-white">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      <IssueDetailsModal isOpen={isDetailsOpen} close={handleCloseDetails} issue={issueDetail} isLoading={isDetailLoading} isError={isDetailError} />
    </Page>
  )
}

export default HomePage
