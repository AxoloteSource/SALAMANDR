import { ISmsDevice } from '@/services/messages/sms/interfaces/ISmsDevice'
import {
  SMS_DEVICES_URL,
  useServiceDeleteSmsDevice,
  useServiceIndexSmsDevices,
  useServiceStoreSmsDevice
} from '@/services/messages/sms/useServiceSmsDevices'
import Button from '@axolotesource/ui/components/Buttons'
import { ButtonVariantEnum } from '@axolotesource/ui/components/Buttons/enums/buttonVariant.enum'
import { Badge } from '@axolotesource/ui/components/ui/badge'
import { SizeEnum } from '@axolotesource/ui/enums/SizeEnum'
import { useModal } from '@axolotesource/ui/hooks/useModal'
import { useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { DataTableColumn } from 'mantine-datatable'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { sileo } from 'sileo'
import Swal from 'sweetalert2'

const formatHeartbeat = (value: string | null) => {
  if (!value) {
    return null
  }

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

export const useSmsDevicesPage = () => {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { isOpen, open, close } = useModal(false)
  const [selectedItem, setSelectedItem] = useState<ISmsDevice | null>(null)
  const [addingDeviceId, setAddingDeviceId] = useState<string | null>(null)
  const [deletingDeviceId, setDeletingDeviceId] = useState<number | null>(null)

  const { data, isLoading, isFetching, isError, error, refetch } = useServiceIndexSmsDevices()
  const storeMutation = useServiceStoreSmsDevice()
  const deleteMutation = useServiceDeleteSmsDevice()

  const getErrorMessage = (value: unknown) => {
    if (!value) {
      return t('error_occurred')
    }

    const err = value as { response?: { data?: { message?: string } } }
    return err.response?.data?.message ?? t('error_occurred')
  }

  const invalidate = () => queryClient.invalidateQueries({ queryKey: [SMS_DEVICES_URL] })

  const devices = data ?? []
  const availableDevices = devices.filter((device) => !device.registered)
  const enabledDevices = devices
    .filter((device) => device.registered)
    .sort(
      (first, second) =>
        Number(second.is_default) - Number(first.is_default) ||
        (first.priority ?? 100) - (second.priority ?? 100) ||
        (first.id ?? 0) - (second.id ?? 0)
    )

  const renderDevice = (device: ISmsDevice) => (
    <div>
      <p className="font-medium">{device.name ?? device.model ?? t('unnamed_device')}</p>
      <p className="text-xs text-gray-500">{[device.model, device.textbee_device_id].filter(Boolean).join(' · ') || '-'}</p>
    </div>
  )

  const renderRemoteState = (device: ISmsDevice) => (
    <div className="flex flex-wrap gap-1">
      {device.enabled === true && <Badge className="bg-success text-white">{t('remote_enabled')}</Badge>}
      {device.enabled === false && <Badge className="bg-danger text-white">{t('remote_disabled')}</Badge>}
      {device.enabled === null && <span>-</span>}
      {device.remote_is_default === true && <Badge className="bg-blue-100 text-blue-800">{t('remote_default')}</Badge>}
    </div>
  )

  const renderHeartbeat = (device: ISmsDevice) => {
    const heartbeat = formatHeartbeat(device.last_heartbeat)
    return heartbeat ?? t('no_heartbeat')
  }

  const renderSim = (device: ISmsDevice) => {
    if (device.sim_slot_index === null) {
      return t('sim_preferred_by_device')
    }

    const sim = device.sims?.find((item) => item.sim_slot_index === device.sim_slot_index)
    const base = `SIM ${device.sim_slot_index + 1}`

    if (!sim) {
      return (
        <div>
          <p>{base}</p>
          <p className="text-xs text-amber-600">{t('sim_not_reported')}</p>
        </div>
      )
    }

    const details = [sim.carrier_name, sim.subscription_type, sim.service_state].filter(Boolean).join(' · ')

    return (
      <div>
        <p>{base}</p>
        {details && <p className="text-xs text-gray-500">{details}</p>}
      </div>
    )
  }

  const renderWarnings = (device: ISmsDevice) => {
    const warnings: string[] = []

    if (device.paired === false) {
      warnings.push(t('no_longer_paired'))
    }

    if (device.warnings.includes('SIM_SLOT_NOT_ACTIVE')) {
      warnings.push(t('sim_slot_not_active'))
    }

    if (warnings.length === 0) {
      return '-'
    }

    return (
      <div className="flex flex-wrap gap-1">
        {warnings.map((warning) => (
          <Badge key={warning} className="bg-amber-100 text-amber-800">
            {warning}
          </Badge>
        ))}
      </div>
    )
  }

  const handleAdd = async (device: ISmsDevice) => {
    if (!device.textbee_device_id) {
      return
    }

    setAddingDeviceId(device.textbee_device_id)

    try {
      await storeMutation.mutateAsync({ textbee_device_id: device.textbee_device_id })
      sileo.success({ title: t('sms_device_added') })
      await invalidate()
    } catch (value) {
      sileo.error({ title: t('error_occurred'), description: getErrorMessage(value) })
    } finally {
      setAddingDeviceId(null)
    }
  }

  const handleEdit = (device: ISmsDevice) => {
    setSelectedItem(device)
    open()
  }

  const handleDelete = async (device: ISmsDevice) => {
    if (device.id === null) {
      return
    }

    const result = await Swal.fire({
      title: t('remove_sms_device'),
      text: t('remove_sms_device_confirmation'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: t('remove_sms_device_action'),
      cancelButtonText: t('cancel')
    })

    if (!result.isConfirmed) {
      return
    }

    setDeletingDeviceId(device.id)

    try {
      await deleteMutation.mutateAsync(device.id)
      sileo.success({ title: t('sms_device_removed') })
      await invalidate()
    } catch (value) {
      sileo.error({ title: t('error_occurred'), description: getErrorMessage(value) })
    } finally {
      setDeletingDeviceId(null)
    }
  }

  const handleFormSuccess = async () => {
    close()
    setSelectedItem(null)
    await invalidate()
  }

  const availableColumns: DataTableColumn<Record<string, unknown>>[] = [
    {
      accessor: 'name',
      title: t('device'),
      render: (record) => renderDevice(record as unknown as ISmsDevice)
    },
    {
      accessor: 'enabled',
      title: t('remote_status'),
      render: (record) => renderRemoteState(record as unknown as ISmsDevice)
    },
    {
      accessor: 'last_heartbeat',
      title: t('last_heartbeat'),
      render: (record) => renderHeartbeat(record as unknown as ISmsDevice)
    },
    {
      accessor: 'actions',
      title: '',
      textAlign: 'right',
      render: (record) => {
        const device = record as unknown as ISmsDevice
        const disabled = device.enabled === false || !device.textbee_device_id

        return (
          <Button
            variant={ButtonVariantEnum.Solid}
            size={SizeEnum.XS}
            disabled={disabled}
            loading={addingDeviceId !== null && addingDeviceId === device.textbee_device_id}
            onClick={() => handleAdd(device)}
          >
            <Plus className="mr-1 h-4 w-4" />
            {t('add_to_installation')}
          </Button>
        )
      }
    }
  ]

  const enabledColumns: DataTableColumn<Record<string, unknown>>[] = [
    {
      accessor: 'name',
      title: t('device'),
      render: (record) => renderDevice(record as unknown as ISmsDevice)
    },
    {
      accessor: 'active',
      title: t('local_status'),
      render: (record) => {
        const device = record as unknown as ISmsDevice

        return (
          <div className="flex flex-wrap items-center gap-1">
            <Badge className={device.active ? 'bg-success text-white' : 'bg-gray-400 text-white'}>
              {device.active ? t('active') : t('inactive')}
            </Badge>
            {device.is_default && <Badge className="bg-blue-100 text-blue-800">{t('local_default')}</Badge>}
            <span className="text-xs text-gray-500">
              {t('priority')}: {device.priority ?? '-'}
            </span>
          </div>
        )
      }
    },
    {
      accessor: 'sim_slot_index',
      title: t('sim_slot'),
      render: (record) => renderSim(record as unknown as ISmsDevice)
    },
    {
      accessor: 'enabled',
      title: t('remote_status'),
      render: (record) => renderRemoteState(record as unknown as ISmsDevice)
    },
    {
      accessor: 'last_heartbeat',
      title: t('last_heartbeat'),
      render: (record) => renderHeartbeat(record as unknown as ISmsDevice)
    },
    {
      accessor: 'warnings',
      title: t('warnings'),
      render: (record) => renderWarnings(record as unknown as ISmsDevice)
    },
    {
      accessor: 'actions',
      title: '',
      textAlign: 'right',
      render: (record) => {
        const device = record as unknown as ISmsDevice

        return (
          <div className="flex justify-end gap-2">
            <Button variant={ButtonVariantEnum.IconOutline} size={SizeEnum.XXS} onClick={() => handleEdit(device)}>
              <Pencil size={14} />
            </Button>
            <Button
              variant={ButtonVariantEnum.IconOutline}
              size={SizeEnum.XXS}
              loading={deletingDeviceId !== null && deletingDeviceId === device.id}
              onClick={() => handleDelete(device)}
            >
              <Trash2 size={14} />
            </Button>
          </div>
        )
      }
    }
  ]

  const tableProps = {
    noRecordsText: t('no_results'),
    highlightOnHover: true,
    minHeight: 120,
    className: 'whitespace-nowrap table-hover',
    idAccessor: 'textbee_device_id'
  }

  return {
    isOpen,
    close,
    selectedItem,
    isError,
    errorMessage: getErrorMessage(error),
    isLoading,
    isFetching,
    refetch,
    availableDevices,
    enabledDevices,
    availableColumns,
    enabledColumns,
    tableProps,
    handleAdd,
    handleEdit,
    handleDelete,
    handleFormSuccess
  }
}
