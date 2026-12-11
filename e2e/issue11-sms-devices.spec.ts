import { expect, Page, Request, test } from '@playwright/test'

interface MockSim {
  sim_slot_index: number
  carrier_name: string | null
  subscription_type: string | null
  service_state: string | null
  sim_state: string | null
}

interface MockSmsDevice {
  id: number | null
  textbee_device_id: string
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
  sims: MockSim[] | null
  warnings: string[]
  [key: string]: unknown
}

const SMS_URL_PATTERN = /\/api\/v1\/sms\/devices/

const buildDevice = (overrides: Partial<MockSmsDevice> = {}): MockSmsDevice => ({
  id: null,
  textbee_device_id: 'textbee-device-1',
  registered: false,
  paired: true,
  active: false,
  is_default: false,
  priority: 100,
  sim_slot_index: null,
  name: 'QA Phone',
  model: 'Pixel 8',
  enabled: true,
  remote_is_default: false,
  last_heartbeat: '2026-12-08T12:00:00.000Z',
  sims: [
    {
      sim_slot_index: 0,
      carrier_name: 'Telcel',
      subscription_type: 'PHYSICAL_SIM',
      service_state: 'IN_SERVICE',
      sim_state: 'READY'
    }
  ],
  warnings: [],
  ...overrides
})

const E2E_USER = { id: 1, name: 'E2E Operator', email: 'e2e@example.test', business_id: 1 }

const E2E_MENU = {
  id: 'menu-1',
  application_id: 'application-1',
  application: 'Salamandr',
  name: 'Salamandr',
  slug: 'salamandr',
  icon: null,
  size: 'md',
  sort_order: 1,
  active: true,
  items_count: 1,
  created_at: '2026-12-10T00:00:00.000Z',
  items: [
    {
      id: 'item-sms',
      menu_id: 'menu-1',
      parent_id: null,
      type: 'link',
      name: 'SMS',
      slug: 'sms',
      route: null,
      path: '/messages/sms/devices',
      icon: null,
      sort_order: 1,
      active: true,
      children: [],
      created_at: '2026-12-10T00:00:00.000Z'
    }
  ]
}

const envelope = (data: unknown) => ({ status: 'OK', message: null, data })

const fulfillJson = (route: Parameters<Parameters<Page['route']>[1]>[0], body: unknown, status = 200) =>
  route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body)
  })

async function authenticate(page: Page) {
  await page.addInitScript((user) => {
    window.localStorage.setItem('authToken', 'e2e-access-token')
    window.localStorage.setItem('refreshToken', 'e2e-refresh-token')
    window.localStorage.setItem('authSessionId', 'e2e-session')
    window.localStorage.setItem('user', JSON.stringify(user))
  }, E2E_USER)

  await page.route('**/api/v1/me', (route) =>
    fulfillJson(route, {
      status: 'OK',
      message: null,
      data: { user: E2E_USER }
    })
  )

  await page.route('**/api/v1/menus/salamandr', (route) => fulfillJson(route, envelope(E2E_MENU)))
}

const methodOf = (request: Request) => request.method()
const bodyOf = (request: Request): Record<string, unknown> => {
  try {
    return JSON.parse(request.postData() ?? '{}') as Record<string, unknown>
  } catch {
    return {}
  }
}

const collectTextbeeCalls = (page: Page) => {
  const calls: string[] = []
  page.on('request', (request) => {
    if (request.url().includes('sms-api.axoloterewards.com')) {
      calls.push(`${request.method()} ${request.url()}`)
    }
  })
  return calls
}

const openSmsPage = async (page: Page) => {
  await page.goto('/messages/sms/devices', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: 'Dispositivos SMS' })).toBeVisible({ timeout: 15000 })
}

test('Issue #11: empty list shows pairing instructions and the SMS menu entry', async ({ page }) => {
  await authenticate(page)

  await page.route(SMS_URL_PATTERN, (route) => fulfillJson(route, envelope([])))
  await openSmsPage(page)

  await expect(page.getByText('Empareja primero el teléfono en TextBee')).toBeVisible()
  await expect(page.getByText('Disponibles en TextBee')).toBeVisible()
  await expect(page.getByText('Habilitados para esta instalación')).toBeVisible()
  await expect(page.getByText('No se encontraron resultados').first()).toBeVisible()
  expect(await page.locator('a[href="/messages/sms/devices"]').count()).toBeGreaterThan(0)
})

test('Issue #11: add, update default/priority/SIM and remove locally without calling TextBee', async ({ page }) => {
  await authenticate(page)

  const textbeeCalls = collectTextbeeCalls(page)
  const devices: MockSmsDevice[] = [buildDevice()]

  await page.route(SMS_URL_PATTERN, async (route) => {
    const request = route.request()
    const method = methodOf(request)

    if (method === 'GET') {
      return fulfillJson(route, envelope(devices))
    }

    if (method === 'POST') {
      const body = bodyOf(request)
      expect(body.textbee_device_id).toBe('textbee-device-1')

      const registered: MockSmsDevice = {
        ...devices[0],
        id: 41,
        registered: true,
        paired: true,
        active: true,
        is_default: false,
        priority: 100,
        sim_slot_index: 0
      }

      devices[0] = registered
      return fulfillJson(route, envelope(registered), 201)
    }

    if (method === 'PATCH') {
      const body = bodyOf(request)
      const id = Number(request.url().split('/').pop())
      const updated: MockSmsDevice = {
        ...devices[0],
        id,
        active: Boolean(body.active),
        is_default: Boolean(body.is_default),
        priority: Number(body.priority),
        sim_slot_index: body.sim_slot_index === null ? null : Number(body.sim_slot_index)
      }

      devices[0] = updated
      return fulfillJson(route, envelope(updated))
    }

    if (method === 'DELETE') {
      devices[0] = { ...devices[0], id: null, registered: false, active: false, is_default: false }
      return route.fulfill({ status: 204 })
    }

    return route.continue()
  })

  await openSmsPage(page)

  const [postResponse] = await Promise.all([
    page.waitForResponse((response) => SMS_URL_PATTERN.test(response.url()) && response.request().method() === 'POST'),
    page.getByRole('button', { name: 'Agregar a esta instalación' }).click()
  ])
  expect(postResponse.status()).toBe(201)

  const enabledRow = page.locator('tr', { hasText: 'QA Phone' }).first()
  await expect(enabledRow).toBeVisible()

  await enabledRow.getByRole('button').first().click()

  await expect(page.getByLabel('Predeterminado local')).toBeVisible()
  await page.getByLabel('Predeterminado local').check()
  await page.locator('input[name="priority"]').fill('10')
  await page.locator('input[role="combobox"]').click()
  await page.getByText('SIM 1 · Telcel · PHYSICAL_SIM').last().click()

  const [patchResponse] = await Promise.all([
    page.waitForResponse((response) => SMS_URL_PATTERN.test(response.url()) && response.request().method() === 'PATCH'),
    page.getByRole('button', { name: 'Actualizar' }).click()
  ])
  expect(patchResponse.status()).toBe(200)
  expect(bodyOf(patchResponse.request())).toMatchObject({
    active: true,
    is_default: true,
    priority: 10,
    sim_slot_index: 0
  })

  const updatedRow = page.locator('tr', { hasText: 'QA Phone' }).first()
  await expect(updatedRow.getByText('Predeterminado local')).toBeVisible()

  await updatedRow.getByRole('button').first().click()
  await page.getByLabel('Activo').uncheck()
  await page.locator('input[role="combobox"]').click()
  await page.getByText('Usar la SIM preferida por el teléfono').last().click()

  const [nullSimPatch] = await Promise.all([
    page.waitForResponse((response) => SMS_URL_PATTERN.test(response.url()) && response.request().method() === 'PATCH'),
    page.getByRole('button', { name: 'Actualizar' }).click()
  ])
  expect(bodyOf(nullSimPatch.request())).toMatchObject({ active: false, is_default: false, sim_slot_index: null })

  const rowToRemove = page.locator('tr', { hasText: 'QA Phone' }).first()
  await rowToRemove.getByRole('button').nth(1).click()
  await expect(page.locator('.swal2-confirm')).toBeVisible()
  const [deleteResponse] = await Promise.all([
    page.waitForResponse((response) => SMS_URL_PATTERN.test(response.url()) && response.request().method() === 'DELETE'),
    page.locator('.swal2-confirm').click()
  ])
  expect(deleteResponse.status()).toBe(204)

  await expect(page.getByRole('button', { name: 'Agregar a esta instalación' })).toBeVisible()
  expect(textbeeCalls, 'browser must never call TextBee directly').toEqual([])
})

test('Issue #11: disabled, unpaired and stale devices are shown with warnings and no sensitive data', async ({ page }) => {
  await authenticate(page)

  const device = buildDevice({
    id: 9,
    registered: true,
    paired: false,
    active: true,
    is_default: true,
    priority: 5,
    sim_slot_index: 3,
    enabled: false,
    remote_is_default: true,
    last_heartbeat: null,
    sims: [
      {
        sim_slot_index: 0,
        carrier_name: 'Movistar',
        subscription_type: 'ESIM',
        service_state: 'OUT_OF_SERVICE',
        sim_state: 'ABSENT'
      }
    ],
    warnings: ['SIM_SLOT_NOT_ACTIVE'],
    api_key: 'super-secret-api-key',
    fcmToken: 'super-secret-fcm-token',
    iccId: 'super-secret-iccid'
  })

  await page.route(SMS_URL_PATTERN, (route) => fulfillJson(route, envelope([device])))
  await openSmsPage(page)

  await expect(page.getByText('Ya no aparece en TextBee')).toBeVisible()
  await expect(page.getByText('Deshabilitado en TextBee')).toBeVisible()
  await expect(page.getByText('Predeterminado de la cuenta TextBee')).toBeVisible()
  await expect(page.getByText('Sin heartbeat')).toBeVisible()
  await expect(page.getByText('La SIM elegida no está activa')).toBeVisible()
  await expect(page.getByText('Este slot no aparece reportado por el teléfono.')).toBeVisible()

  const body = await page.locator('#root').innerText()
  expect(body).not.toContain('super-secret-api-key')
  expect(body).not.toContain('super-secret-fcm-token')
  expect(body).not.toContain('super-secret-iccid')
  expect(body).not.toContain('iccId')
  expect(body).not.toContain('fcmToken')
})

test('Issue #11: duplicate registration shows the backend 422 message', async ({ page }) => {
  await authenticate(page)

  await page.route(SMS_URL_PATTERN, async (route) => {
    if (route.request().method() === 'GET') {
      return fulfillJson(route, envelope([buildDevice()]))
    }

    return fulfillJson(
      route,
      {
        status: 'error',
        message: 'El dispositivo ya está registrado.',
        data: { textbee_device_id: 'El dispositivo ya está registrado.' }
      },
      422
    )
  })

  await openSmsPage(page)
  const [response] = await Promise.all([
    page.waitForResponse((item) => SMS_URL_PATTERN.test(item.url()) && item.request().method() === 'POST'),
    page.getByRole('button', { name: 'Agregar a esta instalación' }).click()
  ])

  expect(response.status()).toBe(422)
  await expect(page.getByText('El dispositivo ya está registrado.').first()).toBeVisible()
})

test('Issue #11: a failing TextBee provider renders an explicit error with retry', async ({ page }) => {
  await authenticate(page)

  let attempts = 0
  await page.route(SMS_URL_PATTERN, (route) => {
    attempts++

    if (attempts === 1) {
      return fulfillJson(
        route,
        {
          status: 'error',
          message: 'No se pudo conectar con TextBee.',
          data: null
        },
        504
      )
    }

    return fulfillJson(route, envelope([buildDevice()]))
  })

  await openSmsPage(page)
  await expect(page.getByText('No se pudieron cargar los dispositivos SMS')).toBeVisible()
  await expect(page.getByText('No se pudo conectar con TextBee.')).toBeVisible()

  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.getByRole('button', { name: 'Agregar a esta instalación' })).toBeVisible()
  expect(attempts).toBeGreaterThanOrEqual(2)
})

test('Issue #11: a forbidden response renders an explicit permission error', async ({ page }) => {
  await authenticate(page)

  await page.route(SMS_URL_PATTERN, (route) =>
    fulfillJson(
      route,
      {
        status: 'error',
        message: 'No tienes permiso para consultar los dispositivos SMS.',
        data: null
      },
      403
    )
  )

  await openSmsPage(page)
  await expect(page.getByText('No se pudieron cargar los dispositivos SMS')).toBeVisible()
  await expect(page.getByText('No tienes permiso para consultar los dispositivos SMS.')).toBeVisible()
})

test('Issue #11: a 401 expires the session and returns to login', async ({ page }) => {
  await authenticate(page)

  await page.route('**/api/v1/refresh-token', (route) =>
    fulfillJson(
      route,
      {
        status: 'error',
        message: 'Unauthenticated',
        data: null
      },
      401
    )
  )

  await page.route(SMS_URL_PATTERN, (route) =>
    fulfillJson(
      route,
      {
        status: 'error',
        message: 'Unauthenticated',
        data: null
      },
      401
    )
  )

  await page.goto('/messages/sms/devices', { waitUntil: 'domcontentloaded' })
  await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 })
  await expect(page.getByText('Tu sesión expiró. Inicia sesión de nuevo.')).toBeVisible()
})

test('Issue #11: provider form does not resend masked TextBee secrets', async ({ page }) => {
  await authenticate(page)

  const provider = {
    id: 'provider-1',
    name: 'TextBee',
    active: true,
    channels: [{ id: 4, name: 'SMS' }],
    driver_name: 'TextBee',
    default: true,
    provider_config: {
      id: 'config-1',
      name: 'TextBee default',
      driver_id: 4,
      driver_name: 'TextBee',
      active: true,
      default: true,
      config: {
        base_url: 'https://sms-api.example.test',
        connect_timeout: 5,
        timeout: 15
      }
    }
  }

  const columns = [
    { accessor: 'name', title: 'Name', sortable: true },
    { accessor: 'channels', title: 'Channels', sortable: false },
    { accessor: 'driver_name', title: 'Driver', sortable: false },
    { accessor: 'default', title: 'Default', sortable: false },
    { accessor: 'active', title: 'Active', sortable: false },
    { accessor: 'actions', title: 'Actions', sortable: false }
  ]

  let savedBody: Record<string, unknown> | null = null

  await page.route(/\/api\/v1\/providers/, async (route) => {
    const request = route.request()

    if (request.method() === 'GET') {
      return fulfillJson(
        route,
        {
          data: [provider],
          columns,
          current_page: 1,
          last_page: 1,
          per_page: 10,
          total: 1
        },
        206
      )
    }

    if (request.method() === 'PUT') {
      savedBody = bodyOf(request)
      return fulfillJson(route, envelope(provider))
    }

    return route.continue()
  })

  await page.route(/\/api\/v1\/channels/, (route) =>
    fulfillJson(route, { data: [{ id: 4, name: 'SMS' }], columns: [{ accessor: 'name', title: 'Name', sortable: true }] }, 206)
  )

  await page.route(/\/api\/v1\/drivers/, (route) =>
    fulfillJson(route, { data: [{ id: 4, name: 'TextBee', config_key: 'services.textbee' }], columns: [], total: 1, per_page: 10 }, 206)
  )

  await page.goto('/messages/config/providers', { waitUntil: 'domcontentloaded' })
  await expect(page.getByText('TextBee').first()).toBeVisible({ timeout: 15000 })

  await page.locator('tr', { hasText: 'TextBee' }).first().getByRole('button').first().click()
  await expect(page.locator('textarea[name="config_json"]')).toBeVisible()

  const [putResponse] = await Promise.all([
    page.waitForResponse((response) => /\/api\/v1\/providers/.test(response.url()) && response.request().method() === 'PUT'),
    page.getByRole('button', { name: 'Actualizar' }).click()
  ])

  expect(putResponse.status()).toBe(200)
  expect(savedBody).not.toBeNull()

  const config = (savedBody as unknown as { provider_config: { config: Record<string, unknown> } }).provider_config.config
  expect(config).not.toHaveProperty('api_key')
})
