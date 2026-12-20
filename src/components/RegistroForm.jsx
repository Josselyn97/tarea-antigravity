import { useState } from 'react'

const INITIAL_VALUES = {
  nombres: '',
  correo: '',
  edad: '',
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const POSITIVE_INT_REGEX = /^\d+$/

function isFieldValid(name, value) {
  const trimmed = String(value).trim()
  if (name === 'nombres') return trimmed.length > 0
  if (name === 'correo') return EMAIL_REGEX.test(trimmed)
  if (name === 'edad') return POSITIVE_INT_REGEX.test(trimmed) && Number(trimmed) > 0
  return false
}

function validateFields(values) {
  const errors = {}
  const nombres = values.nombres.trim()
  const correo = values.correo.trim()
  const edadStr = String(values.edad).trim()

  if (!nombres) {
    errors.nombres = 'Cuéntanos tu nombre para continuar.'
  }

  if (!correo) {
    errors.correo = 'El campo correo es obligatorio.'
  } else if (!EMAIL_REGEX.test(correo)) {
    errors.correo = 'Ingresa un correo electrónico con formato válido.'
  }

  if (!edadStr) {
    errors.edad = 'El campo edad es obligatorio.'
  } else if (!POSITIVE_INT_REGEX.test(edadStr) || Number(edadStr) <= 0) {
    errors.edad = 'La edad debe ser un número entero positivo mayor a 0.'
  }

  return errors
}

const UserIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M5 20a7 7 0 0 1 14 0" />
  </svg>
)

const MailIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="m4 7 8 6 8-6" />
  </svg>
)

const SparkIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
    <circle cx="12" cy="12" r="4" />
  </svg>
)

const CornerFlourish = () => (
  <svg
    className="card__flourish"
    viewBox="0 0 120 120"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M112 8C92 22 72 48 64 82C58 56 38 38 14 34"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    <path
      d="M96 22C90 36 80 42 70 40C72 28 82 20 96 22Z"
      fill="currentColor"
      fillOpacity="0.12"
      stroke="currentColor"
      strokeWidth="1"
    />
    <path
      d="M46 42C36 52 24 52 16 46C22 36 36 34 46 42Z"
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="1"
    />
    <circle cx="88" cy="60" r="2.2" fill="currentColor" fillOpacity="0.4" />
    <circle cx="62" cy="22" r="1.8" fill="currentColor" fillOpacity="0.35" />
    <circle cx="38" cy="66" r="1.6" fill="currentColor" fillOpacity="0.3" />
  </svg>
)

export default function RegistroForm({
  idPrefix,
  title,
  subtitle,
  tag,
  variant,
  icon,
  successMessage,
  onSubmitRecord,
}) {
  const [values, setValues] = useState(INITIAL_VALUES)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ type: 'idle', message: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [savedCount, setSavedCount] = useState(0)

  const validStates = {
    nombres: isFieldValid('nombres', values.nombres),
    correo: isFieldValid('correo', values.correo),
    edad: isFieldValid('edad', values.edad),
  }
  const completedCount = Object.values(validStates).filter(Boolean).length

  function handleChange(event) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }

    if (status.type !== 'idle') {
      setStatus({ type: 'idle', message: '' })
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const validationErrors = validateFields(values)
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      setStatus({ type: 'idle', message: '' })
      return
    }

    const payload = {
      nombres: values.nombres.trim(),
      correo: values.correo.trim(),
      edad: Number(values.edad.trim()),
    }

    setIsSubmitting(true)
    setStatus({ type: 'idle', message: '' })

    try {
      await onSubmitRecord(payload)
      setValues(INITIAL_VALUES)
      setErrors({})
      setSavedCount((prev) => prev + 1)
      setStatus({ type: 'success', message: successMessage })
    } catch (error) {
      const detail =
        error instanceof Error && error.message
          ? error.message
          : 'Ocurrió un error inesperado al guardar el registro.'
      setStatus({ type: 'error', message: detail })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className={`card card--${variant}`} aria-labelledby={`${idPrefix}-title`}>
      <CornerFlourish />

      <div className="card__meta">
        <span className={`pill pill--${variant}`}>{tag}</span>
        {savedCount > 0 && (
          <span className="counter-chip" aria-live="polite">
            ✦ {savedCount} {savedCount === 1 ? 'guardado' : 'guardados'}
          </span>
        )}
      </div>

      <header className="card__header">
        <div className={`card__badge card__badge--${variant}`} aria-hidden="true">
          {icon}
        </div>
        <div>
          <h2 id={`${idPrefix}-title`} className="card__title">
            {title}
          </h2>
          <p className="card__subtitle">{subtitle}</p>
        </div>
      </header>

      <div className="progress-row" aria-label={`Campos completos: ${completedCount} de 3`}>
        <div className="progress-dots" aria-hidden="true">
          <span className={`progress-dot ${validStates.nombres ? `progress-dot--filled progress-dot--${variant}` : ''}`} />
          <span className={`progress-dot ${validStates.correo ? `progress-dot--filled progress-dot--${variant}` : ''}`} />
          <span className={`progress-dot ${validStates.edad ? `progress-dot--filled progress-dot--${variant}` : ''}`} />
        </div>
        <span className="progress-label">
          {completedCount === 3 ? 'Listo para enviar ✦' : `${completedCount} de 3 campos listos`}
        </span>
      </div>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="field__label" htmlFor={`${idPrefix}-nombres`}>
            Nombres <span className="field__required" aria-hidden="true">*</span>
            {validStates.nombres && (
              <span className={`field__check field__check--${variant}`} aria-hidden="true">✓</span>
            )}
          </label>
          <div className="field__control">
            <span className="field__icon" aria-hidden="true">{UserIcon}</span>
            <input
              id={`${idPrefix}-nombres`}
              name="nombres"
              type="text"
              className={`field__input ${errors.nombres ? 'field__input--error' : ''}`}
              placeholder="Ej. Valeria Sofía Mena"
              value={values.nombres}
              onChange={handleChange}
              disabled={isSubmitting}
              autoComplete="name"
              aria-invalid={Boolean(errors.nombres)}
              aria-describedby={errors.nombres ? `${idPrefix}-nombres-error` : undefined}
            />
          </div>
          {errors.nombres && (
            <p id={`${idPrefix}-nombres-error`} className="field__error" role="alert">
              {errors.nombres}
            </p>
          )}
        </div>

        <div className="field">
          <label className="field__label" htmlFor={`${idPrefix}-correo`}>
            Correo <span className="field__required" aria-hidden="true">*</span>
            {validStates.correo && (
              <span className={`field__check field__check--${variant}`} aria-hidden="true">✓</span>
            )}
          </label>
          <div className="field__control">
            <span className="field__icon" aria-hidden="true">{MailIcon}</span>
            <input
              id={`${idPrefix}-correo`}
              name="correo"
              type="email"
              className={`field__input ${errors.correo ? 'field__input--error' : ''}`}
              placeholder="Ej. valeria@estudio.com"
              value={values.correo}
              onChange={handleChange}
              disabled={isSubmitting}
              autoComplete="email"
              aria-invalid={Boolean(errors.correo)}
              aria-describedby={errors.correo ? `${idPrefix}-correo-error` : undefined}
            />
          </div>
          {errors.correo && (
            <p id={`${idPrefix}-correo-error`} className="field__error" role="alert">
              {errors.correo}
            </p>
          )}
        </div>

        <div className="field">
          <label className="field__label" htmlFor={`${idPrefix}-edad`}>
            Edad <span className="field__required" aria-hidden="true">*</span>
            {validStates.edad && (
              <span className={`field__check field__check--${variant}`} aria-hidden="true">✓</span>
            )}
          </label>
          <div className="field__control">
            <span className="field__icon" aria-hidden="true">{SparkIcon}</span>
            <input
              id={`${idPrefix}-edad`}
              name="edad"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              className={`field__input ${errors.edad ? 'field__input--error' : ''}`}
              placeholder="Ej. 24"
              value={values.edad}
              onChange={handleChange}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.edad)}
              aria-describedby={errors.edad ? `${idPrefix}-edad-error` : undefined}
            />
          </div>
          {errors.edad && (
            <p id={`${idPrefix}-edad-error`} className="field__error" role="alert">
              {errors.edad}
            </p>
          )}
        </div>

        <button
          type="submit"
          className={`btn btn--${variant}`}
          disabled={isSubmitting}
        >
          <span>{isSubmitting ? 'Enviando...' : 'Enviar'}</span>
          {!isSubmitting && (
            <svg className="btn__arrow" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z"
                clipRule="evenodd"
              />
            </svg>
          )}
        </button>

        {status.type === 'success' && (
          <div className="alert alert--success" role="status" aria-live="polite">
            <span className="alert__badge alert__badge--success" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
            <span>{status.message}</span>
          </div>
        )}

        {status.type === 'error' && (
          <div className="alert alert--error" role="alert">
            <svg
              className="alert__icon"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z"
                clipRule="evenodd"
              />
            </svg>
            <span>{status.message}</span>
          </div>
        )}
      </form>
    </section>
  )
}
