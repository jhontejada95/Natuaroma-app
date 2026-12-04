import { ResetPasswordForm } from './ResetPasswordForm'

export default async function WellnessResetPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  return <ResetPasswordForm error={error} />
}
