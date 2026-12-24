'use client'
import { useTranslation } from 'react-i18next'
import { useUserDossier } from '@components/Dashboard/Pages/Users/UserAnalytics/useUserAudit'
import UserDossier from '@components/Dashboard/Pages/Users/UserAnalytics/UserDossier'
import LearnHouseSpinner from '@components/Objects/Loaders/LearnHouseSpinner'

export default function UserDossierPanel({ userId }: { userId: number }) {
  const { t } = useTranslation()
  const { data, isLoading, isError } = useUserDossier(userId, 365)
  if (isLoading) return <LearnHouseSpinner />
  if (isError || !data) return <p role="alert">{t('dashboard.users.analytics.failed_load')}</p>
  return <UserDossier dossier={data} />
}
