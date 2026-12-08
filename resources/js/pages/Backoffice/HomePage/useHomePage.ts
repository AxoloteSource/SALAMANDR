import { useModal } from '@/hooks/useModal'
import { IIssue } from '@/interfaces/models/Issue/IIssue'
import { useServiceIndexIssues, useServiceShowIssue } from '@/services/authxolote/issues/useServiceIssues'
import { useState } from 'react'

export const useHomePage = () => {
  const { data } = useServiceIndexIssues({ page: 1, limit: 100 })
  const { isOpen: isDetailsOpen, open: openDetails, close: closeDetails } = useModal(false)
  const [selectedIssue, setSelectedIssue] = useState<IIssue | null>(null)

  const {
    data: issueDetail,
    isLoading: isDetailLoading,
    isError: isDetailError
  } = useServiceShowIssue(selectedIssue?.id ?? '', isDetailsOpen && Boolean(selectedIssue))

  const handleViewIssue = (issue: IIssue) => {
    setSelectedIssue(issue)
    openDetails()
  }

  const handleCloseDetails = () => {
    closeDetails()
    setSelectedIssue(null)
  }

  const issues = data?.data ?? []
  const total = data?.total ?? issues.length

  return {
    issues,
    total,
    isDetailsOpen,
    issueDetail,
    isDetailLoading,
    isDetailError,
    handleViewIssue,
    handleCloseDetails
  }
}
