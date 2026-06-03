import 'server-only'

import { initTRPC, TRPCError } from '@trpc/server'

import type { TrpcContext } from './context'

const t = initTRPC.context<TrpcContext>().create()

export const createCallerFactory = t.createCallerFactory
export const createTrpcRouter = t.router
export const publicProcedure = t.procedure
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (ctx.requestContext.viewer.kind !== 'authenticated') {
    throw new TRPCError({ code: 'UNAUTHORIZED' })
  }

  return next({ ctx })
})
