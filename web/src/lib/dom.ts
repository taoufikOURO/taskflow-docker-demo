/** Place le focus sur le premier champ invalide, une fois les erreurs rendues. */
export function focusFirstInvalid(form: HTMLElement | null = document.body) {
  requestAnimationFrame(() => {
    form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  })
}
