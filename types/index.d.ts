import type { HoaMiddleware } from 'hoa'

export type NanaValidator = (value: any, ctx: any) => any

export function nanaValidator (schemas: Record<string, NanaValidator>): HoaMiddleware