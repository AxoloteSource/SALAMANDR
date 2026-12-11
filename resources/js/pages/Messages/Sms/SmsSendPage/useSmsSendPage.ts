import { ISmsDevice } from '@/services/messages/sms/interfaces/ISmsDevice'
import { useServiceIndexSmsDevices } from '@/services/messages/sms/useServiceSmsDevices'

const hasActiveDevice = (device: ISmsDevice): boolean => device.registered && device.active && device.enabled !== false

export const useSmsSendPage = () => {
  const { data, isLoading, isError } = useServiceIndexSmsDevices()

  const devices = Array.isArray(data) ? data : []
  const activeDevices = devices.filter(hasActiveDevice)
  const showNoActiveDeviceWarning = !isLoading && !isError && data !== undefined && activeDevices.length === 0

  return {
    showNoActiveDeviceWarning
  }
}
