export const LIMITS = {
  name: 100,
  usernameMin: 3,
  usernameMax: 50,
  passwordMin: 8,
  passwordMax: 128,
  title: 200,
  description: 2000,
} as const

const USERNAME_RE = /^[a-z0-9_.-]+$/i

export type FieldErrors<K extends string> = Partial<Record<K, string>>

export interface LoginValues {
  username: string
  password: string
}

export interface RegisterValues extends LoginValues {
  name: string
  confirm: string
}

export function validateLogin(values: LoginValues): FieldErrors<keyof LoginValues> {
  const errors: FieldErrors<keyof LoginValues> = {}
  if (!values.username.trim()) errors.username = "Saisissez votre nom d'utilisateur."
  if (!values.password) errors.password = 'Saisissez votre mot de passe.'
  return errors
}

export function validateRegister(values: RegisterValues): FieldErrors<keyof RegisterValues> {
  const errors: FieldErrors<keyof RegisterValues> = {}
  const name = values.name.trim()
  const username = values.username.trim()

  if (!name) errors.name = 'Indiquez votre nom.'
  else if (name.length > LIMITS.name) errors.name = `${LIMITS.name} caractères au maximum.`

  if (!username) errors.username = "Choisissez un nom d'utilisateur."
  else if (username.length < LIMITS.usernameMin || username.length > LIMITS.usernameMax)
    errors.username = `Entre ${LIMITS.usernameMin} et ${LIMITS.usernameMax} caractères.`
  else if (!USERNAME_RE.test(username)) errors.username = 'Uniquement des lettres sans accent, des chiffres, « . », « _ » et « - ».'

  if (!values.password) errors.password = 'Choisissez un mot de passe.'
  else if (values.password.length < LIMITS.passwordMin) errors.password = `Au moins ${LIMITS.passwordMin} caractères.`
  else if (values.password.length > LIMITS.passwordMax) errors.password = `${LIMITS.passwordMax} caractères au maximum.`

  if (!values.confirm) errors.confirm = 'Confirmez votre mot de passe.'
  else if (values.confirm !== values.password) errors.confirm = 'Les deux mots de passe ne correspondent pas.'

  return errors
}

export function hasErrors(errors: object): boolean {
  return Object.values(errors).some(Boolean)
}
