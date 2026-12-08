import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import enMessages from './locales/en.json'
import esMessages from './locales/es.json'
import themeConfig from './theme.config'

/**
 * Unified-host i18n (HAG-9 / HAG-14).
 *
 * `locales/en.json` + `locales/es.json` hold the section translations (currently
 * merged from the LaraAxMessages public/locales files; Authxolote keys merge
 * here later). Because section keys are one flat namespace, the host shell keys
 * below intentionally WIN on conflict (brand name, nav labels, menu helpers).
 */
const shellEn = {
  brand_name: 'Salamandr',
  admin: 'Admin',
  logout: 'Log out',
  email: 'Email',
  password: 'Password',
  sign_in: 'Sign in',
  sign_in_subtitle: 'Enter your credentials to continue',
  invalid_email_format: 'Invalid email format',
  the_email_field_is_required: 'The email field is required',
  password_is_required: 'The password field is required',
  home: 'Home',
  dashboard: 'Dashboard',
  menu_1: 'Menu',
  menu_main: 'Main',
  menu_slug_missing: 'No menu configured for this section.',
  welcome_back: 'Welcome back',
  home_greeting: 'Hello, {{name}}',
  dashboard_title: 'Dashboard',
  dashboard_description: 'Overview of the rewards program.',
  total_customers: 'Customers',
  active_rewards: 'Active rewards',
  points_redeemed: 'Points redeemed',
  issues_alert_count: 'Issues detected ({{total}})',
  issue_view_details: 'View details',
  issue_details: 'Issue details',
  issue_message: 'Message',
  issue_severity: 'Severity',
  issue_occurrences: 'Occurrences',
  issue_occurrence_count_one: '{{count}} occurrence',
  issue_occurrence_count_other: '{{count}} occurrences',
  issue_first_seen: 'First seen',
  issue_last_seen: 'Last seen',
  issue_context: 'Context',
  issue_exception: 'Exception',
  issue_file: 'File',
  issue_line: 'Line',
  issue_trace: 'Trace',
  issue_no_context: 'No context recorded.',
  issue_no_trace: 'No trace recorded.',
  issue_load_error: 'Could not load the issue details.',
  issue_showing_count: 'Showing {{shown}} of {{total}}',
  not_found: 'Page not found',
  go_home: 'Go home',
  'salamandr-home': 'Home',
  'salamandr-auth': 'Authxolote',
  'salamandr-messages': 'Messages',
  'salamandr-messages-whatsapp': 'WhatsApp',
  'salamandr-messages-email': 'Email',
  'salamandr-messages-push-notifications': 'Push notifications',
  webhook: 'Webhook',
  webhook_url: 'Webhook URL',
  new_webhook_url: 'New webhook URL',
  edit_webhook_url: 'Edit webhook URL',
  invalid_url: 'Invalid URL',
  url_is_required: 'The URL is required',
  delete_webhook_confirmation_text: 'You will not be able to revert this',
  webhook_url_deleted: 'Webhook URL deleted',
  toggle_active: 'Enable / disable',
  inactive: 'Inactive',
  ui: 'UI',
  menu: { catalogs: 'Catalogs', menus: 'Menus' }
}

const shellEs: typeof shellEn = {
  brand_name: 'Salamandr',
  admin: 'Administrador',
  logout: 'Cerrar sesión',
  email: 'Correo electrónico',
  password: 'Contraseña',
  sign_in: 'Iniciar sesión',
  sign_in_subtitle: 'Ingresa tus credenciales para continuar',
  invalid_email_format: 'Formato de correo inválido',
  the_email_field_is_required: 'El campo correo es obligatorio',
  password_is_required: 'El campo contraseña es obligatorio',
  home: 'Inicio',
  dashboard: 'Tablero',
  menu_1: 'Menú',
  menu_main: 'Principal',
  menu_slug_missing: 'No hay menú configurado para esta sección.',
  welcome_back: 'Bienvenido de nuevo',
  home_greeting: 'Hola, {{name}}',
  dashboard_title: 'Tablero',
  dashboard_description: 'Resumen del programa de recompensas.',
  total_customers: 'Clientes',
  active_rewards: 'Recompensas activas',
  points_redeemed: 'Puntos canjeados',
  issues_alert_count: 'Incidencias detectadas ({{total}})',
  issue_view_details: 'Ver detalle',
  issue_details: 'Detalle de la incidencia',
  issue_message: 'Mensaje',
  issue_severity: 'Severidad',
  issue_occurrences: 'Ocurrencias',
  issue_occurrence_count_one: '{{count}} ocurrencia',
  issue_occurrence_count_other: '{{count}} ocurrencias',
  issue_first_seen: 'Primera ocurrencia',
  issue_last_seen: 'Última ocurrencia',
  issue_context: 'Contexto',
  issue_exception: 'Excepción',
  issue_file: 'Archivo',
  issue_line: 'Línea',
  issue_trace: 'Traza',
  issue_no_context: 'No hay contexto registrado.',
  issue_no_trace: 'No hay traza registrada.',
  issue_load_error: 'No se pudo cargar el detalle de la incidencia.',
  issue_showing_count: 'Mostrando {{shown}} de {{total}}',
  not_found: 'Página no encontrada',
  go_home: 'Ir al inicio',
  'salamandr-home': 'Inicio',
  'salamandr-auth': 'Authxolote',
  'salamandr-messages': 'Mensajes',
  'salamandr-messages-whatsapp': 'WhatsApp',
  'salamandr-messages-email': 'Correo',
  'salamandr-messages-push-notifications': 'Notificaciones push',
  webhook: 'Webhook',
  webhook_url: 'URL del webhook',
  new_webhook_url: 'Nueva URL de webhook',
  edit_webhook_url: 'Editar URL de webhook',
  invalid_url: 'URL inválida',
  url_is_required: 'La URL es obligatoria',
  delete_webhook_confirmation_text: 'No podrás revertir este proceso',
  webhook_url_deleted: 'URL de webhook eliminada',
  toggle_active: 'Habilitar / deshabilitar',
  inactive: 'Inactivo',
  ui: 'UI',
  menu: { catalogs: 'Catálogos', menus: 'Menús' }
}

const resources = {
  en: { translation: { ...enMessages, ...shellEn } },
  es: { translation: { ...esMessages, ...shellEs } }
}

void i18n.use(initReactI18next).init({
  resources,
  lng: themeConfig.locale || 'es',
  fallbackLng: 'es',
  interpolation: {
    escapeValue: false
  }
})

export default i18n
