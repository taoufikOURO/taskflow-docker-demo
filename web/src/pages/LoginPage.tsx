import { useState } from 'react'
import { useLocation } from 'react-router'
import { AuthForm } from '../components/auth/AuthForm'
import { AuthLayout } from '../components/auth/AuthLayout'
import { AuthLink } from '../components/auth/AuthLink'
import { Button } from '../components/ui/Button'
import { Field, PasswordField } from '../components/ui/Field'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { focusFirstInvalid } from '../lib/dom'
import { hasErrors, validateLogin, type LoginValues } from '../lib/validation'
import { errorMessage } from '../services/apiClient'

export function LoginPage() {
  const { login } = useAuth()
  const toast = useToast()
  const location = useLocation()
  const [values, setValues] = useState<LoginValues>({ username: '', password: '' })
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [failures, setFailures] = useState(0)

  const errors = submitted ? validateLogin(values) : {}

  function update(field: keyof LoginValues, value: string) {
    setValues((v) => ({ ...v, [field]: value }))
    setServerError(null)
  }

  async function handleSubmit() {
    setSubmitted(true)
    setServerError(null)
    if (hasErrors(validateLogin(values))) {
      setFailures((n) => n + 1)
      focusFirstInvalid()
      return
    }
    setLoading(true)
    try {
      const user = await login({ username: values.username.trim(), password: values.password })
      toast.success(`Bon retour, ${user.name} !`)
      // La redirection est faite par PublicOnlyRoute dès que la session est ouverte.
    } catch (error) {
      setServerError(errorMessage(error))
      setFailures((n) => n + 1)
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <title>Connexion – Surligne</title>
      <AuthForm
        title="Bon retour."
        subtitle="Connectez-vous pour retrouver vos tâches là où vous les avez laissées."
        error={serverError}
        onSubmit={handleSubmit}
        shakeSignal={failures}
        footer={
          <>
            Pas encore de compte ?{' '}
            <AuthLink to="/inscription" state={location.state}>
              Créer un compte
            </AuthLink>
          </>
        }
      >
        <Field
          label="Nom d'utilisateur"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          value={values.username}
          onChange={(e) => update('username', e.target.value)}
          error={errors.username}
        />
        <PasswordField
          label="Mot de passe"
          name="password"
          autoComplete="current-password"
          value={values.password}
          onChange={(e) => update('password', e.target.value)}
          error={errors.password}
        />
        <Button type="submit" size="lg" loading={loading} className="w-full">
          Se connecter
        </Button>
      </AuthForm>
    </AuthLayout>
  )
}
