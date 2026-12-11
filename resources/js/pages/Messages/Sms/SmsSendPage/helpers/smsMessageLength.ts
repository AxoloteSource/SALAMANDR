export const SMS_MAX_MODIFIED_UTF8_BYTES = 9000

/**
 * Calcula la longitud del mensaje con el mismo criterio que el backend:
 * UTF-8 modificado, donde los caracteres fuera del plano básico multilingüe
 * (por ejemplo los emoji) cuentan como 6 bytes y U+0000 como 2.
 */
export const smsModifiedUtf8Length = (value: string): number => {
  let length = 0

  for (const character of value) {
    const codePoint = character.codePointAt(0) ?? 0

    length += codePoint === 0 ? 2 : codePoint <= 0x7f ? 1 : codePoint <= 0x7ff ? 2 : codePoint <= 0xffff ? 3 : 6
  }

  return length
}
