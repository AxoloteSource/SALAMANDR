import { IEmailVariable } from '@/services/messages/interfaces/IEmail'

const EMAIL_VARIABLE_TOKEN_PATTERN = /__EMAIL_VAR_([a-zA-Z_][a-zA-Z0-9_]*)__/g

const escapeHtml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

export const applyEmailVariables = (html: string | null | undefined, values: Record<string, string>): string | null => {
  if (!html) {
    return null
  }

  return html.replace(EMAIL_VARIABLE_TOKEN_PATTERN, (_, name: string) => escapeHtml(values[name] ?? ''))
}

export const buildEmailVariableValues = (variables: IEmailVariable[], overrides: Record<string, string> = {}): Record<string, string> => {
  return variables.reduce<Record<string, string>>((values, variable) => {
    values[variable.name] = overrides[variable.name] ?? variable.example_value ?? ''

    return values
  }, {})
}
