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
import { hasErrors, LIMITS, validateRegister, type RegisterValues } from '../lib/validation'
import { ApiError, errorMessage } from '../services/apiClient'

export function RegisterPage() {
  const { register } = useAuth()
  const toast = useToast()
  const location = useLocation()
  const [values, setValues] = useState<RegisterValues>({ name: '', username: '', password: '', confirm: '' })
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [usernameTaken, setUsernameTaken] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [failures, setFailures] = useState(0)

  const errors = submitted ? validateRegister(values) : {}
  const usernameError = errors.username ?? usernameTaken ?? undefined

  function update(field: keyof RegisterValues, value: string) {
    setValues((v) => ({ ...v, [field]: value }))
    setServerError(null)
    if (field === 'username') setUsernameTaken(null)
  }

  async function handleSubmit() {
    setSubmitted(true)
    setServerError(null)
    if (hasErrors(validateRegister(values))) {
      setFailures((n) => n + 1)
      focusFirstInvalid()
      return
    }
    setLoading(true)
    try {
      const user = await register({
        name: values.name.trim(),
        username: values.username.trim(),
        password: values.password,
      })
      toast.success(`Bienvenue, ${user.name} !`, 'Votre compte est créé.')
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setUsernameTaken(`${error.message}. Essayez une variante.`)
        focusFirstInvalid()
      } else {
        setServerError(errorMessage(error))
      }
      setFailures((n) => n + 1)
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <title>Inscription – Surligne</title>
      <AuthForm
        title="Créer un compte."
        subtitle="Quelques secondes suffisent. Vos tâches resteront privées."
        error={serverError}
        onSubmit={handleSubmit}
        shakeSignal={failures}
        footer={
          <>
            Déjà inscrit ?{' '}
            <AuthLink to="/connexion" state={location.state}>
              Se connecter
            </AuthLink>
          </>
        }
      >
        <Field
          label="Nom"
          name="name"
          autoComplete="name"
          autoFocus
          maxLength={LIMITS.name}
          value={values.name}
          onChange={(e) => update('name', e.target.value)}
          error={errors.name}
          hint="Affiché dans votre message de bienvenue."
        />
        <Field
          label="Nom d'utilisateur"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={LIMITS.usernameMax}
          value={values.username}
          onChange={(e) => update('username', e.target.value)}
          error={usernameError}
          hint="3 à 50 caractères : lettres, chiffres, « . », « _ » ou « - »."
        />
        <PasswordField
          label="Mot de passe"
          name="password"
          autoComplete="new-password"
          maxLength={LIMITS.passwordMax}
          value={values.password}
          onChange={(e) => update('password', e.target.value)}
          error={errors.password}
          hint={`Au moins ${LIMITS.passwordMin} caractères.`}
        />
        <PasswordField
          label="Confirmation du mot de passe"
          name="confirm"
          autoComplete="new-password"
          maxLength={LIMITS.passwordMax}
          value={values.confirm}
          onChange={(e) => update('confirm', e.target.value)}
          error={errors.confirm}
        />
        <Button type="submit" size="lg" loading={loading} className="w-full">
          Créer mon compte
        </Button>
      </AuthForm>
    </AuthLayout>
  )
}
