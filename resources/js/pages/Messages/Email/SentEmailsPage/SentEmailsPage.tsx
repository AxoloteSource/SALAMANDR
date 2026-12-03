import { useServiceIndexSentEmails } from '@/services/messages/messages/useServiceMessages'
import { Page } from '@axolotesource/ui/components/Page/Page'
import { DataTableFilter } from '@axolotesource/ui/components/Tables/DataTableFilter/DataTableFilter'
import { FilterFormSentEmails } from './partials/FilterFormSentEmails'
import { useSentEmailsPage } from './useSentEmailsPage'

const SentEmailsPage = () => {
  const { filters, renderersMap } = useSentEmailsPage()

  return (
    <Page titleTranslation="sent_emails">
      <DataTableFilter filters={filters} showNewButton={false} onClickNew={() => {}} service={useServiceIndexSentEmails} renderersMap={renderersMap}>
        {(formik) => <FilterFormSentEmails formik={formik} />}
      </DataTableFilter>
    </Page>
  )
}

export default SentEmailsPage
