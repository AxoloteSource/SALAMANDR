import { expect, Page, Request, test } from '@playwright/test'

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
  sims: unknown[]
  warnings: string[]
  [key: string]: unknown
}

const SEND_URL_PATTERN = /\/api\/v1\/messages\/sms\/send/
const DEVICES_URL_PATTERN = /\/api\/v1\/sms\/devices/

const buildDevice = (overrides: Partial<MockSmsDevice> = {}): MockSmsDevice => ({
  id: 1,
  textbee_device_id: 'textbee-device-1',
  registered: true,
  paired: true,
  active: true,
  is_default: true,
  priority: 1,
  sim_slot_index: 0,
  name: 'QA Phone',
  model: 'Pixel 8',
  enabled: true,
  remote_is_default: false,
  last_heartbeat: '2026-12-08T12:00:00.000Z',
  sims: [],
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
      type: 'section',
      name: 'SMS',
      slug: 'sms',
      route: null,
      path: '/messages/sms/send',
      icon: null,
      sort_order: 1,
      active: true,
      children: [
        {
          id: 'item-sms-send',
          menu_id: 'menu-1',
          parent_id: 'item-sms',
          type: 'link',
          name: 'Send SMS',
          slug: 'sms-send',
          route: null,
          path: '/messages/sms/send',
          icon: null,
          sort_order: 1,
          active: true,
          children: [],
          created_at: '2026-12-10T00:00:00.000Z'
        },
        {
          id: 'item-sms-devices',
          menu_id: 'menu-1',
          parent_id: 'item-sms',
          type: 'link',
          name: 'SMS Devices',
          slug: 'sms-devices',
          route: null,
          path: '/messages/sms/devices',
          icon: null,
          sort_order: 2,
          active: true,
          children: [],
          created_at: '2026-12-10T00:00:00.000Z'
        }
      ],
      created_at: '2026-12-10T00:00:00.000Z'
    }
  ]
}

const envelope = (data: unknown) => ({ status: 'OK', message: null, data })

const acceptedMessage = {
  id: 501,
  status: 'Send',
  status_name: 'Enviado',
  message_status_id: 3,
  attempts: 1,
  driver: 'textbee',
  remote_id: 'batch-9'
}

const fulfillJson = (route: Parameters<Parameters<Page['route']>[1]>[0], body: unknown, status = 200) =>
  route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body)
  })

async function authenticate(page: Page, devices: MockSmsDevice[] = [buildDevice()]) {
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

  await page.route(DEVICES_URL_PATTERN, (route) => fulfillJson(route, envelope(devices)))
}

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

const sendButton = (page: Page) => page.getByRole('button', { name: 'Enviar SMS' })
const phoneInput = (page: Page) => page.getByLabel('Número de teléfono')
const messageInput = (page: Page) => page.getByLabel('Mensaje', { exact: true })

const openSendPage = async (page: Page) => {
  await page.goto('/messages/sms/send', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: 'Enviar SMS', exact: true })).toBeVisible({ timeout: 15000 })
}

const fillForm = async (page: Page, phone = '+523312345678', message = 'Hola desde SALAMANDR 😀') => {
  await phoneInput(page).fill(phone)
  await messageInput(page).fill(message)
}

test('Issue #12: sends one SMS, shows accepted/pending and the message ID', async ({ page }) => {
  await authenticate(page)
  const textbeeCalls = collectTextbeeCalls(page)
  let payload: Record<string, unknown> | null = null

  await page.route(SEND_URL_PATTERN, (route) => {
    payload = bodyOf(route.request())
    return fulfillJson(route, envelope(acceptedMessage))
  })

  await openSendPage(page)
  await fillForm(page)

  const [response] = await Promise.all([
    page.waitForResponse((item) => SEND_URL_PATTERN.test(item.url()) && item.request().method() === 'POST'),
    sendButton(page).click()
  ])

  expect(response.status()).toBe(200)
  expect(payload).toEqual({
    phone_number: '+523312345678',
    message: 'Hola desde SALAMANDR 😀'
  })

  await expect(page.getByText('Aceptado, pendiente de entrega')).toBeVisible()
  await expect(page.getByText('501', { exact: true })).toBeVisible()
  await expect(page.getByText('batch-9', { exact: true })).toBeVisible()
  await expect(page.getByText('textbee', { exact: true })).toBeVisible()
  expect(textbeeCalls, 'browser must never call TextBee directly').toEqual([])
})

test('Issue #12: only a backend Delivered status is presented as confirmed delivery', async ({ page }) => {
  await authenticate(page)

  await page.route(SEND_URL_PATTERN, (route) =>
    fulfillJson(
      route,
      envelope({
        ...acceptedMessage,
        status: 'Delivered',
        status_name: 'Entregado'
      })
    )
  )

  await openSendPage(page)
  await fillForm(page)
  await sendButton(page).click()

  await expect(page.getByText('Entrega confirmada')).toBeVisible()
  await expect(page.getByText('Entregado', { exact: true })).toBeVisible()
})

test('Issue #12: a double click creates a single request', async ({ page }) => {
  await authenticate(page)
  let sendCount = 0

  await page.route(SEND_URL_PATTERN, async (route) => {
    sendCount++
    await new Promise((resolve) => setTimeout(resolve, 400))
    return fulfillJson(route, envelope(acceptedMessage))
  })

  await openSendPage(page)
  await fillForm(page)
  await sendButton(page).dblclick()

  await expect(page.getByText('Aceptado, pendiente de entrega')).toBeVisible()
  expect(sendCount).toBe(1)
})

test('Issue #12: validates phone, empty text and the modified UTF-8 limit', async ({ page }) => {
  await authenticate(page)
  let sendCount = 0

  await page.route(SEND_URL_PATTERN, (route) => {
    sendCount++
    return fulfillJson(route, envelope(acceptedMessage))
  })

  await openSendPage(page)
  await fillForm(page, '123', '   ')
  await sendButton(page).click()

  await expect(page.getByText('El número debe incluir el código de país y entre 6 y 15 dígitos.')).toBeVisible()
  await expect(page.getByText('Indica el texto del SMS.')).toBeVisible()
  expect(sendCount).toBe(0)

  await phoneInput(page).fill('+523312345678')
  await messageInput(page).fill('😀'.repeat(1501))
  await sendButton(page).click()

  await expect(page.getByText('El mensaje no puede superar los 9000 bytes permitidos.')).toBeVisible()
  expect(sendCount).toBe(0)

  await messageInput(page).fill('😀'.repeat(1500))
  const [response] = await Promise.all([
    page.waitForResponse((item) => SEND_URL_PATTERN.test(item.url()) && item.request().method() === 'POST'),
    sendButton(page).click()
  ])

  expect(response.status()).toBe(200)
  expect(sendCount).toBe(1)
  await expect(page.getByText('Aceptado, pendiente de entrega')).toBeVisible()
})

test('Issue #12: backend field validation keeps the typed values', async ({ page }) => {
  await authenticate(page)

  await page.route(SEND_URL_PATTERN, (route) =>
    fulfillJson(
      route,
      {
        status: 'error',
        message: null,
        data: { phone_number: ['El número no es válido para Messages.'] }
      },
      422
    )
  )

  await openSendPage(page)
  await fillForm(page, '+523312345678', 'Mensaje que no se debe perder')
  await sendButton(page).click()

  await expect(page.getByText('El número no es válido para Messages.')).toBeVisible()
  await expect(phoneInput(page)).toHaveValue('+523312345678')
  await expect(messageInput(page)).toHaveValue('Mensaje que no se debe perder')
  await expect(page.getByText('Aceptado, pendiente de entrega')).not.toBeVisible()
})

test('Issue #12: a provider rejection shows failure, message ID and the devices action', async ({ page }) => {
  await authenticate(page)

  await page.route(SEND_URL_PATTERN, (route) =>
    fulfillJson(
      route,
      {
        status: 'error',
        message: 'El proveedor SMS rechazó el mensaje.',
        data: {
          message_id: 777,
          driver: 'textbee',
          status: 'Not_Delivered',
          message_status_id: 4,
          status_name: 'No entregado',
          attempts: 1
        }
      },
      422
    )
  )

  await openSendPage(page)
  await fillForm(page, '+523312345678', 'Mensaje rechazado')
  await sendButton(page).click()

  await expect(page.getByText('No se pudo enviar')).toBeVisible()
  await expect(page.getByText('El proveedor SMS rechazó el mensaje.')).toBeVisible()
  await expect(page.getByText('777', { exact: true })).toBeVisible()
  await expect(page.getByText('No entregado')).toBeVisible()
  expect(await page.locator('a[href="/messages/sms/devices"]').count()).toBeGreaterThan(1)
  await expect(phoneInput(page)).toHaveValue('+523312345678')
  await expect(messageInput(page)).toHaveValue('Mensaje rechazado')
})

test('Issue #12: no active devices is an advisory and does not block the send', async ({ page }) => {
  await authenticate(page, [buildDevice({ active: false })])

  await page.route(SEND_URL_PATTERN, (route) => fulfillJson(route, envelope(acceptedMessage)))

  await openSendPage(page)
  await expect(page.getByText('No hay teléfonos SMS activos')).toBeVisible()

  await fillForm(page)
  await sendButton(page).click()

  await expect(page.getByText('Aceptado, pendiente de entrega')).toBeVisible()
})

test('Issue #12: a forbidden response is shown without calling TextBee', async ({ page }) => {
  await authenticate(page)
  const textbeeCalls = collectTextbeeCalls(page)

  await page.route(SEND_URL_PATTERN, (route) =>
    fulfillJson(
      route,
      {
        status: 'error',
        message: 'No tienes permiso para enviar SMS.',
        data: null
      },
      403
    )
  )

  await openSendPage(page)
  await fillForm(page)
  await sendButton(page).click()

  await expect(page.getByText('No se pudo enviar')).toBeVisible()
  await expect(page.getByText('No tienes permiso para enviar SMS.')).toBeVisible()
  expect(textbeeCalls).toEqual([])
})

test('Issue #12: a 5xx without a message ID is uncertain and never retries automatically', async ({ page }) => {
  await authenticate(page)
  let sendCount = 0

  await page.route(SEND_URL_PATTERN, (route) => {
    sendCount++
    return fulfillJson(route, { status: 'error', message: null, data: null }, 500)
  })

  await openSendPage(page)
  await fillForm(page, '+523312345678', 'Mensaje con resultado incierto')
  await sendButton(page).click()

  await expect(page.getByText('Estado incierto')).toBeVisible()
  await expect(
    page.getByText('No hay un botón de reintento para evitar SMS duplicados. Conserva el ID mostrado para conciliar el envío.')
  ).toBeVisible()
  await expect(phoneInput(page)).toHaveValue('+523312345678')
  await expect(messageInput(page)).toHaveValue('Mensaje con resultado incierto')
  await expect(page.getByRole('button', { name: 'Reintentar' })).toHaveCount(0)
  expect(sendCount).toBe(1)
})

test('Issue #12: a network failure is uncertain and is not retried automatically', async ({ page }) => {
  await authenticate(page)
  let sendCount = 0

  await page.route(SEND_URL_PATTERN, (route) => {
    sendCount++
    return route.abort('failed')
  })

  await openSendPage(page)
  await fillForm(page)
  await sendButton(page).click()

  await expect(page.getByText('Estado incierto')).toBeVisible()
  await expect(phoneInput(page)).toHaveValue('+523312345678')
  expect(sendCount).toBe(1)
})
