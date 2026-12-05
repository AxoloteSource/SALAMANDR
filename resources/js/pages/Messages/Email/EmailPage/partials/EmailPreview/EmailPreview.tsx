import { Skeleton } from '@axolotesource/ui/components/ui/skeleton'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { applyEmailVariables } from '../../helpers/applyEmailVariables'

interface Props {
  html?: string | null
  values?: Record<string, string>
  isLoading?: boolean
}

export const EmailPreview = ({ html, values = {}, isLoading = false }: Props) => {
  const { t } = useTranslation()
  const renderedHtml = useMemo(() => applyEmailVariables(html, values), [html, values])

  if (isLoading) {
    return <Skeleton className="h-[420px] w-full rounded-md" />
  }

  if (!renderedHtml) {
    return <p className="text-muted-foreground text-sm">{t('email_preview_unavailable')}</p>
  }

  return <iframe title={t('email_preview')} srcDoc={renderedHtml} sandbox="" className="h-[420px] w-full rounded-md border bg-white" />
}
