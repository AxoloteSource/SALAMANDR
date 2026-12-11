import { ApisEnum } from '@/configs/apisEnum'
import { axiosDELETE, axiosPATCH, useGET, usePOST } from '@/hooks/useApi'
import { useAxios } from '@/hooks/useAxios'
import { useMutation } from '@tanstack/react-query'
import { AxiosResponse } from 'axios'
import { ISmsDevice, IUpdateSmsDevicePayload } from './interfaces/ISmsDevice'

export const SMS_DEVICES_URL = '/api/v1/sms/devices'

export const useServiceIndexSmsDevices = () => useGET<ISmsDevice[]>({ url: SMS_DEVICES_URL, customHost: ApisEnum.BaseMessages })

export const useServiceStoreSmsDevice = () => usePOST<ISmsDevice>({ url: SMS_DEVICES_URL, customHost: ApisEnum.BaseMessages })

export const useServiceUpdateSmsDevice = () => {
  const { axiosApi } = useAxios()

  return useMutation<AxiosResponse<ISmsDevice>, Error, { id: number; payload: IUpdateSmsDevicePayload }>({
    mutationFn: ({ id, payload }) => axiosPATCH(axiosApi, { url: `${SMS_DEVICES_URL}/${id}`, data: payload, customHost: ApisEnum.BaseMessages })
  })
}

export const useServiceDeleteSmsDevice = () => {
  const { axiosApi } = useAxios()

  return useMutation<AxiosResponse, Error, number>({
    mutationFn: (id) => axiosDELETE(axiosApi, { url: `${SMS_DEVICES_URL}/${id}`, customHost: ApisEnum.BaseMessages })
  })
}

export type { ISmsDevice, ISmsDeviceSim, ISmsDevicesResponse, IStoreSmsDevicePayload, IUpdateSmsDevicePayload } from './interfaces/ISmsDevice'
