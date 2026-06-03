import 'server-only'

import type { Brand } from '@repo/domain'

import type { AppLocale } from '@/i18n/config'

export type UserId = Brand<string, 'UserId'>
export type OrganizationId = Brand<string, 'OrganizationId'>
export type CommunityId = Brand<string, 'CommunityId'>

export type RequestSurface = 'rsc_route' | 'trpc' | 'server_action' | 'test'

export type AccessMode =
  | {
      readonly kind: 'fixture_demo'
    }
  | {
      readonly kind: 'authenticated_private'
    }

export type PlatformRole = 'platform_admin' | 'support' | 'user'

export type OrganizationRole =
  | 'owner'
  | 'admin'
  | 'operator'
  | 'finance'
  | 'legal'
  | 'compliance'
  | 'viewer'

export type CommunityRole = 'owner' | 'admin' | 'member' | 'reviewer' | 'viewer'

export type ViewerContext =
  | {
      readonly kind: 'anonymous'
    }
  | {
      readonly kind: 'authenticated'
      readonly userId: UserId
      readonly email: string
      readonly platformRole: PlatformRole
    }

export type TenantContext =
  | {
      readonly kind: 'none'
    }
  | {
      readonly kind: 'organization'
      readonly organizationId: OrganizationId
      readonly role: OrganizationRole
    }
  | {
      readonly kind: 'community'
      readonly communityId: CommunityId
      readonly role: CommunityRole
    }

export type AppRequestContext = {
  readonly requestId: string
  readonly surface: RequestSurface
  readonly now: string
  readonly locale: AppLocale
  readonly accessMode: AccessMode
  readonly viewer: ViewerContext
  readonly tenant: TenantContext
}
