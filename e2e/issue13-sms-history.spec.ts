import { expect, Page, Request, Route, test } from '@playwright/test'

const MESSAGES_URL_PATTERN = /\/api\/v1\/messages(?:\/[^?]*)?(?:\?.*)?$/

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
          id: 'item-sms-sent',
          menu_id: 'menu-1',
          parent_id: 'item-sms',
          type: 'link',
          name: 'Sent SMS',
          slug: 'sms-sent',
          route: null,
          path: '/messages/sms/sent',
          icon: null,
          sort_order: 3,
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

const fulfillJson = (route: Route, body: unknown, status = 200) =>
  route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body)
  })

const listResponse = (records: unknown[]) => ({
  data: records,
  columns: [],
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: records.length,
  from: records.length > 0 ? 1 : null,
  to: records.length > 0 ? records.length : null
})

const smsRecord = {
  id: 501,
  channel_id: 4,
  channel_name: 'SMS',
  provider_name: 'TextBee',
  message_status_id: 2,
  status_name: 'Enviado',
  destination: '+523312345678',
  to: null,
  cc: null,
  phone_number: '+523312345678',
  subject: null,
  template_name: null,
  attempts: 1,
  created_at: '2026-12-10T12:00:00.000Z',
  updated_at: '2026-12-10T12:00:00.000Z'
}

const history = (id: number, statusId: number, statusName: string, createdAt: string) => ({
  id,
  message_status_id: statusId,
  status_name: statusName,
  created_at: createdAt
})

const attempt = (overrides: Record<string, unknown> = {}) => ({
  id: 1,
  sequence: 1,
  driver: 'textbee',
  device_id: 'textbee-device-1',
  device_name: null,
  sim_slot_index: 0,
  status: 'accepted',
  remote_id: 'remote-1',
  sms_batch_id: 'batch-1',
  remote_status: 'sent',
  http_status: 200,
  error_code: null,
  error_message: null,
  created_at: '2026-12-10T12:00:00.000Z',
  updated_at: '2026-12-10T12:00:00.000Z',
  ...overrides
})

const messageDetail = (overrides: Record<string, unknown> = {}) => ({
  ...smsRecord,
  details: {
    phone_number: '+523312345678',
    message: 'Hola desde SALAMANDR'
  },
  histories: [history(1, 1, 'Procesando', '2026-12-10T12:00:00.000Z'), history(2, 2, 'Enviado', '2026-12-10T12:00:01.000Z')],
  sms_batch_id: 'batch-1',
  sms_attempts: [attempt()],
  ...overrides
})

const processingDetail = messageDetail({
  message_status_id: 1,
  status_name: 'Procesando',
  sms_attempts: [attempt({ status: 'pending', remote_status: 'pending', remote_id: null, sms_batch_id: null })]
})

const acceptedDetail = messageDetail({
  message_status_id: 2,
  status_name: 'Enviado',
  sms_attempts: [attempt({ status: 'accepted', remote_status: 'sent' })]
})

const deliveredDetail = messageDetail({
  message_status_id: 3,
  status_name: 'Entregado',
  sms_attempts: [attempt({ status: 'accepted', remote_status: 'delivered' })]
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

interface MockOptions {
  list?: (route: Route, url: URL) => Promise<void> | void
  listRecords?: () => unknown[]
  detail?: (route: Route, id: string, call: number) => Promise<void> | void
}

const mockMessages = async (page: Page, options: MockOptions = {}) => {
  const state = {
    listUrls: [] as URL[],
    detailCalls: 0
  }

  await page.route(MESSAGES_URL_PATTERN, async (route) => {
    const url = new URL(route.request().url())
    const path = url.pathname

    if (path === '/api/v1/messages') {
      state.listUrls.push(url)

      if (options.list) {
        return options.list(route, url)
      }

      return fulfillJson(route, listResponse(options.listRecords?.() ?? [smsRecord]), 206)
    }

    const detailMatch = path.match(/^\/api\/v1\/messages\/(\d+)$/)

    if (detailMatch) {
      state.detailCalls++
      return options.detail?.(route, detailMatch[1], state.detailCalls)
    }

    return route.continue()
  })

  return state
}

const textbeeCalls = (page: Page) => {
  const calls: string[] = []
  page.on('request', (request: Request) => {
    if (request.url().includes('sms-api.axoloterewards.com')) {
      calls.push(`${request.method()} ${request.url()}`)
    }
  })
  return calls
}

const sendCalls = (page: Page) => {
  const calls: string[] = []
  page.on('request', (request: Request) => {
    if (/\/api\/v1\/messages\/sms\/send/.test(request.url())) {
      calls.push(`${request.method()} ${request.url()}`)
    }
  })
  return calls
}

test('Issue #13: lists only SMS, keeps the channel filter and opens the detail', async ({ page }) => {
  await authenticate(page)
  const state = await mockMessages(page, {
    detail: (route) => fulfillJson(route, envelope(deliveredDetail))
  })

  await page.goto('/messages/sms/sent', { waitUntil: 'domcontentloaded' })

  await expect(page.getByText('SMS enviados', { exact: true }).first()).toBeVisible({ timeout: 15000 })
  await expect(page.getByText('+523312345678')).toBeVisible()

  expect(state.listUrls.length).toBeGreaterThan(0)
  const filters = state.listUrls[0].searchParams
  expect(filters.get('filters[0][property]')).toBe('channel')
  expect(filters.get('filters[0][value]')).toBe('4')

  await page.getByRole('link', { name: 'Ver detalle' }).click()

  await expect(page).toHaveURL(/\/messages\/sms\/sent\/501$/)
  await expect(page.getByText('Detalle del SMS', { exact: true }).first()).toBeVisible()
})

test('Issue #13: the recipient filter searches the SMS phone number', async ({ page }) => {
  await authenticate(page)
  await mockMessages(page)

  await page.goto('/messages/sms/sent', { waitUntil: 'domcontentloaded' })
  await expect(page.getByText('SMS enviados', { exact: true }).first()).toBeVisible({ timeout: 15000 })

  await page.locator('input[name="search"]').locator('..').locator('svg').click()
  await page.locator('input[name="to"]').fill('+523312345678')

  const [request] = await Promise.all([
    page.waitForRequest((item) => {
      const url = new URL(item.url())
      return url.pathname === '/api/v1/messages' && url.searchParams.get('filters[0][property]') === 'search'
    }),
    page.getByRole('button', { name: 'Filtrar' }).click()
  ])

  const url = new URL(request.url())
  expect(url.searchParams.get('filters[0][property]')).toBe('search')
  expect(url.searchParams.get('filters[0][value]')).toBe('+523312345678')
  expect(url.searchParams.get('filters[1][property]')).toBe('channel')
  expect(url.searchParams.get('filters[1][value]')).toBe('4')
})

test('Issue #13: refetches Processing -> Send -> Delivered and stops polling at the terminal status', async ({ page }) => {
  await authenticate(page)
  const state = await mockMessages(page, {
    detail: (route, _id, call) => {
      const detail = call === 1 ? processingDetail : call === 2 ? acceptedDetail : deliveredDetail
      return fulfillJson(route, envelope(detail))
    }
  })

  await page.goto('/messages/sms/sent/501', { waitUntil: 'domcontentloaded' })

  await expect(page.getByText('Procesando').first()).toBeVisible({ timeout: 15000 })
  await page.getByRole('button', { name: 'Reanudar actualización' }).click()
  await expect(page.getByText('Aceptado (sin confirmar entrega)').first()).toBeVisible({ timeout: 12000 })
  await expect(page.getByText('Entregado').first()).toBeVisible({ timeout: 12000 })
  await expect(page.getByText('El backend confirmó la entrega al destinatario.')).toBeVisible()

  const callsAtTerminal = state.detailCalls
  await page.waitForTimeout(6000)
  expect(state.detailCalls, 'polling must stop after Delivered').toBe(callsAtTerminal)

  await page.getByRole('button', { name: 'Actualizar' }).click()
  await expect.poll(() => state.detailCalls, { message: 'manual refresh must query again' }).toBeGreaterThan(callsAtTerminal)
})

test('Issue #13: automatic refresh starts paused, resumes and pauses again', async ({ page }) => {
  await authenticate(page)
  const state = await mockMessages(page, {
    detail: (route) => fulfillJson(route, envelope(processingDetail))
  })

  await page.goto('/messages/sms/sent/501', { waitUntil: 'domcontentloaded' })
  await expect(page.getByText('Procesando').first()).toBeVisible({ timeout: 15000 })
  await expect(page.getByText('Actualización automática en pausa')).toBeVisible()

  const callsAtLoad = state.detailCalls
  await page.waitForTimeout(6000)
  expect(state.detailCalls, 'polling must be paused by default').toBe(callsAtLoad)

  await page.getByRole('button', { name: 'Reanudar actualización' }).click()
  await expect.poll(() => state.detailCalls, { timeout: 8000, message: 'resumed polling must fetch again' }).toBeGreaterThan(callsAtLoad)

  await page.getByRole('button', { name: 'Pausar actualización' }).click()
  await page.waitForTimeout(500)
  const callsAtPause = state.detailCalls
  await page.waitForTimeout(6000)
  expect(state.detailCalls, 'paused polling must not fetch').toBe(callsAtPause)
})

test('Issue #13: shows synchronous fallback attempts with the historical devices', async ({ page }) => {
  await authenticate(page)
  const fallbackDetail = messageDetail({
    message_status_id: 3,
    status_name: 'Entregado',
    attempts: 2,
    sms_attempts: [
      attempt({
        id: 1,
        sequence: 1,
        device_id: 'textbee-device-1',
        sim_slot_index: 0,
        status: 'rejected',
        remote_id: 'remote-1',
        sms_batch_id: 'batch-1',
        remote_status: 'failed',
        http_status: 422,
        error_code: 'DEVICE_FAILED',
        error_message: 'El dispositivo rechazó el mensaje.'
      }),
      attempt({
        id: 2,
        sequence: 2,
        device_id: 'textbee-device-2',
        sim_slot_index: 1,
        status: 'accepted',
        remote_id: 'remote-2',
        sms_batch_id: 'batch-2',
        remote_status: 'delivered',
        http_status: 200
      })
    ]
  })

  await mockMessages(page, {
    detail: (route) => fulfillJson(route, envelope(fallbackDetail))
  })

  await page.goto('/messages/sms/sent/501', { waitUntil: 'domcontentloaded' })

  await expect(page.getByText('Detalle del SMS', { exact: true }).first()).toBeVisible({ timeout: 15000 })
  await expect(page.getByText('textbee-device-1')).toBeVisible()
  await expect(page.getByText('textbee-device-2')).toBeVisible()
  await expect(page.getByText('SIM 1')).toBeVisible()
  await expect(page.getByText('SIM 2')).toBeVisible()
  await expect(page.getByText('Rechazado')).toBeVisible()
  await expect(page.getByText('DEVICE_FAILED').first()).toBeVisible()
  await expect(page.getByText('El dispositivo rechazó el mensaje.').first()).toBeVisible()
  await expect(page.getByText('batch-1').first()).toBeVisible()
  await expect(page.getByText('batch-2').first()).toBeVisible()
})

test('Issue #13: flags a possible duplicate when a previous attempt reports a late success', async ({ page }) => {
  await authenticate(page)
  const duplicateDetail = messageDetail({
    message_status_id: 3,
    status_name: 'Entregado',
    attempts: 2,
    sms_attempts: [
      attempt({ id: 1, sequence: 1, device_id: 'textbee-device-1', remote_status: 'delivered' }),
      attempt({ id: 2, sequence: 2, device_id: 'textbee-device-2', remote_status: 'sent' })
    ]
  })

  await mockMessages(page, {
    detail: (route) => fulfillJson(route, envelope(duplicateDetail))
  })

  await page.goto('/messages/sms/sent/501', { waitUntil: 'domcontentloaded' })

  await expect(page.getByText('Posible envío duplicado')).toBeVisible({ timeout: 15000 })
  await expect(page.getByText(/TextBee puede enviar reportes tardíos/)).toBeVisible()
})

test('Issue #13: Not_Delivered shows the exhausted attempts and never triggers a send', async ({ page }) => {
  await authenticate(page)
  const calls = sendCalls(page)
  const failedDetail = messageDetail({
    message_status_id: 4,
    status_name: 'No entregado',
    attempts: 2,
    sms_attempts: [
      attempt({ id: 1, sequence: 1, device_id: 'textbee-device-1', status: 'rejected', remote_status: 'failed', error_code: 'DEVICE_FAILED' }),
      attempt({ id: 2, sequence: 2, device_id: 'textbee-device-2', status: 'rejected', remote_status: 'failed', error_code: 'DEVICE_FAILED' })
    ]
  })

  await mockMessages(page, {
    detail: (route) => fulfillJson(route, envelope(failedDetail))
  })

  await page.goto('/messages/sms/sent/501', { waitUntil: 'domcontentloaded' })

  await expect(page.getByText('No entregado').first()).toBeVisible({ timeout: 15000 })
  await expect(page.getByText('El backend confirmó que no se pudo entregar el mensaje.')).toBeVisible()
  expect(calls, 'history must never resend from the browser').toEqual([])
})

test('Issue #13: unknown status warns about reconciliation and never resends', async ({ page }) => {
  await authenticate(page)
  const calls = sendCalls(page)
  const textbee = textbeeCalls(page)
  const unknownDetail = messageDetail({
    message_status_id: 0,
    status_name: null,
    attempts: 1,
    sms_attempts: [attempt({ status: 'unknown', remote_status: 'unknown' })]
  })

  await mockMessages(page, {
    detail: (route) => fulfillJson(route, envelope(unknownDetail))
  })

  await page.goto('/messages/sms/sent/501', { waitUntil: 'domcontentloaded' })

  await expect(page.getByText('Estado desconocido').first()).toBeVisible({ timeout: 15000 })
  await expect(page.getByText(/No reenvíes a ciegas/)).toBeVisible()
  expect(calls, 'history must never resend from the browser').toEqual([])
  expect(textbee, 'browser must never call TextBee directly').toEqual([])
})

test('Issue #13: 404, 403, 5xx and network errors show useful states', async ({ page }) => {
  await authenticate(page)
  let detailMode: 'not_found' | 'forbidden' | 'server' | 'network' = 'not_found'

  await mockMessages(page, {
    detail: (route) => {
      if (detailMode === 'network') {
        return route.abort('failed')
      }

      const status = detailMode === 'not_found' ? 404 : detailMode === 'forbidden' ? 403 : 500
      return fulfillJson(route, { status: 'error', message: 'backend detail', data: null }, status)
    }
  })

  await page.goto('/messages/sms/sent/501', { waitUntil: 'domcontentloaded' })
  await expect(page.getByText('SMS no encontrado')).toBeVisible({ timeout: 15000 })

  detailMode = 'forbidden'
  await page.goto('/messages/sms/sent/502', { waitUntil: 'domcontentloaded' })
  await expect(page.getByText('Acceso denegado')).toBeVisible({ timeout: 15000 })

  detailMode = 'server'
  await page.goto('/messages/sms/sent/503', { waitUntil: 'domcontentloaded' })
  await expect(page.getByText('Error del servicio')).toBeVisible({ timeout: 15000 })

  detailMode = 'network'
  await page.goto('/messages/sms/sent/504', { waitUntil: 'domcontentloaded' })
  await expect(page.getByText('Error de conexión')).toBeVisible({ timeout: 15000 })
})

test('Issue #13: sent emails still filter by channel=email', async ({ page }) => {
  await authenticate(page)
  const state = await mockMessages(page)

  await page.goto('/messages/emails/sent', { waitUntil: 'domcontentloaded' })

  await expect(page.getByText('Correos enviados', { exact: true }).first()).toBeVisible({ timeout: 15000 })
  await expect.poll(() => state.listUrls.length).toBeGreaterThan(0)
  const filters = state.listUrls[0].searchParams
  expect(filters.get('filters[0][property]')).toBe('channel')
  expect(filters.get('filters[0][value]')).toBe('email')
})

test('Issue #13: list permission errors show a retry and the empty state', async ({ page }) => {
  await authenticate(page)
  let listMode: 'forbidden' | 'empty' = 'forbidden'

  await mockMessages(page, {
    list: (route) => {
      if (listMode === 'forbidden') {
        return fulfillJson(route, { status: 'error', message: 'backend list error', data: null }, 403)
      }

      return fulfillJson(route, listResponse([]), 206)
    }
  })

  await page.goto('/messages/sms/sent', { waitUntil: 'domcontentloaded' })

  await expect(page.getByText('No tienes permiso para consultar el historial de SMS.')).toBeVisible({ timeout: 15000 })

  listMode = 'empty'
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.getByText('No se encontraron resultados que coincidan con tu búsqueda')).toBeVisible({ timeout: 15000 })
})

test('Issue #13: an accepted send links to its delivery history', async ({ page }) => {
  await authenticate(page)

  await page.route('**/api/v1/sms/devices', (route) => fulfillJson(route, envelope([])))
  await page.route('**/api/v1/messages/sms/send', (route) =>
    fulfillJson(
      route,
      envelope({
        id: 501,
        status: 'Send',
        status_name: 'Enviado',
        message_status_id: 2,
        attempts: 1,
        driver: 'textbee',
        remote_id: 'batch-9'
      })
    )
  )

  await page.goto('/messages/sms/send', { waitUntil: 'domcontentloaded' })

  await page.getByLabel('Número de teléfono').fill('+523312345678')
  await page.getByLabel('Mensaje', { exact: true }).fill('Hola desde SALAMANDR')
  await page.getByRole('button', { name: 'Enviar SMS' }).click()

  await expect(page.getByText('Aceptado, pendiente de entrega')).toBeVisible({ timeout: 15000 })
  await expect(page.getByRole('link', { name: 'Ver historial de entrega' })).toHaveAttribute('href', '/messages/sms/sent/501')
})
