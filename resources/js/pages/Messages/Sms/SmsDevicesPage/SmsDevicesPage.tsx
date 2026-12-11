import Alert from '@axolotesource/ui/components/Alert/Alert'
import Button from '@axolotesource/ui/components/Buttons'
import Card from '@axolotesource/ui/components/Card/Card'
import { Page } from '@axolotesource/ui/components/Page/Page'
import { DataTable } from '@axolotesource/ui/components/Tables/DataTable/DataTable'
import type { IDataTableCustomProps } from '@axolotesource/ui/components/Tables/DataTable/IDataTableCustomProps'
import { RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SmsDeviceForm } from './partials/SmsDeviceForm/SmsDeviceForm'
import { useSmsDevicesPage } from './useSmsDevicesPage'

const SmsDevicesPage = () => {
  const { t } = useTranslation()
  const {
    isOpen,
    close,
    selectedItem,
    isError,
    errorMessage,
    isLoading,
    isFetching,
    refetch,
    availableDevices,
    enabledDevices,
    availableColumns,
    enabledColumns,
    tableProps,
    handleFormSuccess
  } = useSmsDevicesPage()

  return (
    <Page
      titleTranslation="sms_devices"
      helpDescription="sms_devices_description"
      breadCrumblesItems={[{ children: t('sms') }, { children: t('sms_devices') }]}
    >
      <div className="space-y-6">
        <Alert type="info" title={t('textbee_pairing_title')}>
          {t('textbee_pairing_help')}
        </Alert>

        {isError ? (
          <Card className="p-6">
            <Alert type="error" title={t('error_loading_sms_devices')}>
              {errorMessage}
            </Alert>
            <div className="mt-4">
              <Button onClick={() => refetch()} loading={isFetching}>
                <RefreshCw className="mr-2 h-4 w-4" />
                {t('retry')}
              </Button>
            </div>
          </Card>
        ) : (
          <>
            <Card className="p-6">
              <div className="mb-4">
                <h3 className="text-lg font-semibold">{t('available_in_textbee')}</h3>
                <p className="text-sm text-gray-500">{t('available_in_textbee_help')}</p>
              </div>
              <DataTable
                isLoading={isLoading}
                datatablePros={
                  {
                    ...tableProps,
                    records: availableDevices,
                    columns: availableColumns
                  } as unknown as IDataTableCustomProps['datatablePros']
                }
              />
            </Card>

            <Card className="p-6">
              <div className="mb-4">
                <h3 className="text-lg font-semibold">{t('enabled_for_installation')}</h3>
                <p className="text-sm text-gray-500">{t('enabled_for_installation_help')}</p>
              </div>
              <DataTable
                isLoading={isLoading}
                datatablePros={
                  {
                    ...tableProps,
                    records: enabledDevices,
                    columns: enabledColumns
                  } as unknown as IDataTableCustomProps['datatablePros']
                }
              />
            </Card>
          </>
        )}
      </div>

      <SmsDeviceForm
        key={`${String(selectedItem?.id ?? 'new')}-${isOpen}`}
        isOpen={isOpen}
        close={close}
        selectedItem={selectedItem}
        onSuccess={handleFormSuccess}
      />
    </Page>
  )
}

export default SmsDevicesPage
