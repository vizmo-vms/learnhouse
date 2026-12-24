import { getOrganizationContextInfo } from '@services/organizations/orgs'
import { getAuthOrgSlug } from '@services/org/orgResolution'
import LoginClient from './login'
import { Metadata } from 'next'
import OrgNotFound from '@components/Objects/StyledElements/Error/OrgNotFound'

export async function generateMetadata(): Promise<Metadata> {
  const orgslug = await getAuthOrgSlug()

  if (!orgslug) {
    // Apex (org-less) login.
    return { title: 'Login | LearnHouse', robots: { index: false, follow: false } }
  }

  let org: any = null
  try {
    org = await getOrganizationContextInfo(orgslug, {
      revalidate: 60,
      tags: ['organizations'],
    })
  } catch {
    // Stale cookie or unknown org: fall back to generic title
  }

  return {
    title: 'Login' + ` | ${org?.name || 'LearnHouse'}`,
    robots: { index: false, follow: false },
  }
}

const Login = async ({ searchParams }: { searchParams: Promise<{ inviteCode?: string }> }) => {
  const { inviteCode } = await searchParams
  const orgslug = await getAuthOrgSlug()

  // No org slug → bare apex (learn.io) → generic, org-less login.
  let org: any = null
  if (orgslug) {
    try {
      org = await getOrganizationContextInfo(orgslug, {
        revalidate: 60,
        tags: ['organizations'],
      })
    } catch {
      org = null
    }
    // A subdomain (or single-tenancy) slug that can't be resolved is a real error.
    if (!org) {
      return <OrgNotFound />
    }
  }

  return (
    <div>
      <LoginClient org={org} inviteCode={typeof inviteCode === 'string' ? inviteCode : undefined}></LoginClient>
    </div>
  )
}

export default Login
