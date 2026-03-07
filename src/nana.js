import { validate } from 'nana'

/**
 * Nana validator middleware for Hoa.
 *
 * @param {Record<string, Function>} schemas - Nana validators keyed by field names on ctx.req
 * @returns {HoaMiddleware} Hoa middleware function
 */
export function nanaValidator (schemas) {
  if (!schemas || typeof schemas !== 'object') {
    throw new TypeError('schemas should be an object')
  }

  for (const key in schemas) {
    const schema = schemas[key]
    if (typeof schema !== 'function') {
      throw new TypeError(`Schema for "${key}" must be a nana validator function`)
    }
  }

  return async function nanaMiddleware (ctx, next) {
    for (const key in schemas) {
      const schema = schemas[key]
      const value = ctx.req[key]

      const { valid, result, error } = validate(schema, value, `ctx.req.${key}`)

      if (!valid) {
        error.status = error.status || 400
        throw error
      } else {
        ctx.req[key] = result
      }
    }

    return next()
  }
}
