import { fetchRequestHandler } from '@trpc/server/adapters/fetch'

import { createTrpcContext } from '../../../../server/trpc/context'
import { appRouter } from '../../../../server/trpc/root'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

const privateNoStoreCacheControl = 'private, no-store, no-cache, must-revalidate'

const handler = async (request: Request) => {
  const response = await fetchRequestHandler({
    createContext: createTrpcContext,
    endpoint: '/api/trpc',
    req: request,
    router: appRouter,
  })

  response.headers.set('Cache-Control', privateNoStoreCacheControl)

  return response
}

export { handler as GET, handler as POST }
