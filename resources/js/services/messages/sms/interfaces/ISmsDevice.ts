export interface ISmsDeviceSim {
  sim_slot_index: number
  carrier_name: string | null
  subscription_type: string | null
  service_state: string | null
  sim_state: string | null
}

export interface ISmsDevice {
  id: number | null
  textbee_device_id: string | null
  registered: boolean
  paired: boolean | null
  active: boolean
  is_default: boolean
  priority: number | null
  sim_slot_index: number | null
  name: string | null
  model: string | null
  enabled: boolean | null
  remote_is_default: boolean | null
  last_heartbeat: string | null
  sims: ISmsDeviceSim[] | null
  warnings: string[]
}

export interface ISmsDevicesResponse {
  status: string
  message: string | null
  data: ISmsDevice[]
}

export interface IStoreSmsDevicePayload {
  textbee_device_id: string
}

export interface IUpdateSmsDevicePayload {
  active?: boolean
  is_default?: boolean
  priority?: number
  sim_slot_index?: number | null
}
