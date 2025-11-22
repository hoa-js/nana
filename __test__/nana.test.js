import { Hoa } from 'hoa'
import { nanaValidator } from '../src/nana.js'
import { string, number, object } from 'nana'

describe('Nana validator middleware for Hoa', () => {
  it('No schemas -> throws', async () => {
    const app = new Hoa()
    let error
    try {
      // @ts-expect-error runtime check
      app.use(nanaValidator())
    } catch (e) {
      error = e
    }
    expect(error && error.message).toBe('schemas should be an object')
  })

  it('Wrong schema -> throws', async () => {
    const app = new Hoa()
    let error
    try {
      // non-function schema should be rejected
      app.use(nanaValidator({ body: { key: 1 } }))
    } catch (e) {
      error = e
    }
    expect(error && error.message).toBe('Schema for "body" must be a nana validator function')
  })

  it('validate JSON body -> success', async () => {
    const app = new Hoa()
    app.use(async (ctx, next) => {
      const ct = ctx.req.get('content-type') || ''
      if (ct.includes('application/json')) {
        ctx.req.body = await ctx.req.json()
      }
      await next()
    })
    app.use(nanaValidator({
      body: object({
        key1: string(),
        key2: number()
      })
    }))
    app.use(async (ctx) => {
      ctx.res.body = {
        valid: ctx.req.body
      }
    })

    const res = await app.fetch(new Request('http://localhost/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key1: '1', key2: 2, key3: '3' })
    }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      valid: { key1: '1', key2: 2 }
    })
  })

  it('validate JSON body -> fail', async () => {
    const app = new Hoa()
    app.use(async (ctx, next) => {
      const ct = ctx.req.get('content-type') || ''
      if (ct.includes('application/json')) {
        ctx.req.body = await ctx.req.json()
      }
      await next()
    })
    app.use(nanaValidator({
      body: object({
        key1: string(),
        key2: string()
      })
    }))

    const res = await app.fetch(new Request('http://localhost/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key1: 1, key2: 2 })
    }))
    expect(res.status).toBe(400)
    const text = await res.text()
    expect(text.length > 0).toBe(true)
  })

  it('validate query -> success', async () => {
    const app = new Hoa()
    app.use(nanaValidator({
      query: object({ key1: string(), key2: string() })
    }))
    app.use(async (ctx) => { ctx.res.body = { valid: ctx.req.query } })

    const res = await app.fetch(new Request('http://localhost/?key1=1&key2=2&key3=3'))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ valid: { key1: '1', key2: '2' } })
  })

  it('validate query -> fail', async () => {
    const app = new Hoa()
    app.use(nanaValidator({
      query: object({ key1: number(), key2: number() })
    }))

    const res = await app.fetch(new Request('http://localhost/?key1=1&key2=2'))
    expect(res.status).toBe(400)
    const text = await res.text()
    expect(text.length > 0).toBe(true)
  })

  it('404 when no handler sets response', async () => {
    const app = new Hoa()
    app.use(nanaValidator({}))
    const res = await app.fetch(new Request('http://localhost/404'))
    expect(res.status).toBe(404)
    expect(await res.text()).toBe('')
  })
})
