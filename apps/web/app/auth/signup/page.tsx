import { Suspense } from 'react'
import { inviteTokenFrom } from '@/lib/auth/signup'
import { redirect } from 'next/navigation'

export default async function SignUp({ searchParams }: {
  searchParams: Promise<{ inviteCode?: string; invite?: string }>
}) {
  const { inviteCode, invite } = await searchParams
  // Personal invitations carry an address-bound token and can require MFA.
  // Keep that flow separate from the public password signup form.
  if (typeof invite === 'string') {
    const { default: InviteLinkSignup, InviteLinkInvalid } = await import('./InviteLinkSignup')
    const { getAuthOrgSlug } = await import('@services/org/orgResolution')
    const { getOrganizationContextInfo } = await import('@services/organizations/orgs')
    const { default: AuthLayout } = await import('@components/Auth/AuthLayout')
    const slug = await getAuthOrgSlug()
    const org = slug ? await getOrganizationContextInfo(slug, null) : null
    const token = inviteTokenFrom(invite)
    return (
      <AuthLayout org={org}>
        <Suspense>
          {token ? <InviteLinkSignup token={token} org={org} googleOnly /> : <InviteLinkInvalid org={org} />}
        </Suspense>
      </AuthLayout>
    )
  }
  const query = inviteCode ? `?${new URLSearchParams({ inviteCode })}` : ''
  redirect(`/login${query}`)
}
