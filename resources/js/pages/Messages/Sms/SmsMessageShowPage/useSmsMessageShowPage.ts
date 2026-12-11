import { IMessageDetail } from '@/services/messages/interfaces/IMessage'
import { ISmsMessageAttempt } from '@/services/messages/interfaces/ISmsMessageAttempt'
import { messageShowQueryKey, useServiceShowMessage } from '@/services/messages/messages/useServiceMessages'
import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import {
  getAttemptRemoteStatus,
  hasLateSuccessAfterFallback,
  isTerminalMessageStatus,
  resolveAttemptStatusKey,
  resolveRemoteStatusKey,
  resolveSmsStatusKey
} from '../shared/smsStatus'

const POLL_INTERVAL_MS = 5000
const MAX_POLLS = 12

type SmsDetailErrorKind = 'not_found' | 'forbidden' | 'network' | 'server' | 'unknown' | null

const resolveErrorKind = (error: unknown): SmsDetailErrorKind => {
  if (!error) {
    return null
  }

  const status = (error as { response?: { status?: number } } | null | undefined)?.response?.status

  if (status === 404) {
    return 'not_found'
  }

  if (status === 401 || status === 403) {
    return 'forbidden'
  }

  if (!status) {
    return 'network'
  }

  if (status >= 500) {
    return 'server'
  }

  return 'unknown'
}

export const useSmsMessageShowPage = () => {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { id } = useParams<{ id: string }>()
  const hasId = Boolean(id)
  const [isPaused, setIsPaused] = useState(false)
  const pollWindowStart = useRef(0)

  const { data, isLoading, isFetching, isError, error, refetch } = useServiceShowMessage(id ?? '', {
    enabled: hasId,
    refetchInterval: (query) => {
      if (isPaused) {
        return false
      }

      const message = query.state.data as IMessageDetail | undefined

      if (
        !message ||
        query.state.status === 'error' ||
        isTerminalMessageStatus(message) ||
        query.state.dataUpdateCount - pollWindowStart.current >= MAX_POLLS
      ) {
        return false
      }

      return POLL_INTERVAL_MS
    }
  })

  const refresh = useCallback(() => {
    void refetch()
  }, [refetch])

  const togglePause = useCallback(() => {
    if (isPaused && id) {
      const queryState = queryClient.getQueryState(messageShowQueryKey(id))
      pollWindowStart.current = queryState?.dataUpdateCount ?? 0
    }

    setIsPaused((paused) => !paused)
  }, [id, isPaused, queryClient])

  const attempts: ISmsMessageAttempt[] = [...(data?.sms_attempts ?? data?.smsAttempts ?? [])].sort(
    (first, second) => first.sequence - second.sequence
  )
  const histories = data?.histories ?? []
  const details = data?.details ?? {}
  const messageBody = typeof details.message === 'string' ? details.message : null
  const recipient = data?.phone_number ?? data?.destination ?? data?.to ?? null
  const batchId = data?.sms_batch_id ?? data?.smsBatchId ?? null
  const statusKey = resolveSmsStatusKey(data)
  const isTerminal = isTerminalMessageStatus(data)
  const errorKind = resolveErrorKind(error)
  const duplicateRisk = hasLateSuccessAfterFallback(attempts)
  const showUnknownWarning =
    Boolean(data) &&
    (statusKey === 'unknown' ||
      attempts.some(
        (attempt) => resolveAttemptStatusKey(attempt.status) === 'unknown' || resolveRemoteStatusKey(getAttemptRemoteStatus(attempt)) === 'unknown'
      ))

  return {
    id: id ?? null,
    hasId,
    message: data ?? null,
    statusKey,
    recipient,
    messageBody,
    batchId,
    details,
    attempts,
    histories,
    isLoading: hasId && isLoading,
    isFetching,
    isError,
    errorKind,
    errorTitle: errorKind ? t(`sms_detail_error_${errorKind}_title`) : null,
    errorMessage: errorKind ? t(`sms_detail_error_${errorKind}_help`) : null,
    refresh,
    isPaused,
    togglePause,
    isTerminal,
    duplicateRisk,
    showUnknownWarning
  }
}
