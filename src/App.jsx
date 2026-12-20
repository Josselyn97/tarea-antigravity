import RegistroForm from './components/RegistroForm'
import { isSupabaseConfigured, supabase } from './lib/supabaseClient'

async function submitToSupabase({ nombres, correo, edad }) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Faltan variables de entorno de Supabase (VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY).'
    )
  }

  const { error } = await supabase
    .from('registros')
    .insert([{ nombres, correo, edad: Number(edad) }])

  if (error) {
    throw new Error(`Error de Supabase: ${error.message}`)
  }
}

async function submitToAirtable({ nombres, correo, edad }) {
  const token = import.meta.env.VITE_AIRTABLE_TOKEN?.trim()
  const baseId = import.meta.env.VITE_AIRTABLE_BASE_ID?.trim()
  const tableName = import.meta.env.VITE_AIRTABLE_TABLE_NAME?.trim()

  if (!token || !baseId || !tableName) {
    throw new Error(
      'Faltan variables de entorno de Airtable (VITE_AIRTABLE_TOKEN, VITE_AIRTABLE_BASE_ID o VITE_AIRTABLE_TABLE_NAME).'
    )
  }

  const endpoint = `https://api.airtable.com/v0/${encodeURIComponent(baseId)}/${encodeURIComponent(tableName)}`

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fields: {
        nombres,
        correo,
        edad: Number(edad),
      },
    }),
  })

  if (!response.ok) {
    let errorMessage = `Error HTTP ${response.status} al guardar en Airtable.`
    try {
      const data = await response.json()
      const apiMsg =
        typeof data?.error === 'string' ? data.error : data?.error?.message
      if (apiMsg) {
        errorMessage = `Error de Airtable: ${apiMsg}`
      }
    } catch {
      // Mantiene el mensaje HTTP genérico si el cuerpo no es JSON
    }
    throw new Error(errorMessage)
  }
}

const SupabaseIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3c-4 4-6 7.5-6 10.5a6 6 0 0 0 12 0C18 10.5 16 7 12 3Z" />
    <path d="M12 13v6M12 16l2.5-2" />
  </svg>
)

const AirtableIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3 4 7.5 12 12l8-4.5L12 3Z" />
    <path d="M4 12.5 12 17l8-4.5" />
    <path d="M4 16.5 12 21l8-4.5" />
  </svg>
)

export default function App() {
  const airtableTable = import.meta.env.VITE_AIRTABLE_TABLE_NAME || 'Registros'

  return (
    <div className="backdrop">
      <div className="ambient ambient--blush" aria-hidden="true" />
      <div className="ambient ambient--sage" aria-hidden="true" />
      <div className="ambient ambient--lilac" aria-hidden="true" />

      <main className="page">
        <header className="page__header">
          <p className="eyebrow">
            <span className="eyebrow__dot" aria-hidden="true" />
            Colección de registros · Hecho con detalle
            <span className="eyebrow__dot" aria-hidden="true" />
          </p>

          <h1 className="page__title">
            Registro de <em>Usuarios</em>
          </h1>

          <p className="page__subtitle">
            Dos destinos, un mismo cuidado en cada campo: conecta tus datos con{' '}
            <strong className="accent-sage">Supabase</strong> o{' '}
            <strong className="accent-rose">Airtable</strong> al instante.
          </p>

          <div className="ornament" aria-hidden="true">
            <span className="ornament__line" />
            <svg className="ornament__petal" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2c1.6 4.2 3.8 6.4 8 8-4.2 1.6-6.4 3.8-8 8-1.6-4.2-3.8-6.4-8-8 4.2-1.6 6.4-3.8 8-8Z" />
            </svg>
            <span className="ornament__line" />
          </div>
        </header>

        <div className="forms-grid">
          <RegistroForm
            idPrefix="supabase"
            title="Supabase"
            subtitle="Inserta en la tabla registros"
            tag="Base en la nube"
            variant="supabase"
            icon={SupabaseIcon}
            successMessage="Registro guardado correctamente en Supabase."
            onSubmitRecord={submitToSupabase}
          />

          <RegistroForm
            idPrefix="airtable"
            title="Airtable"
            subtitle={`Inserta en la tabla ${airtableTable}`}
            tag="Espacio visual"
            variant="airtable"
            icon={AirtableIcon}
            successMessage="Registro guardado correctamente en Airtable."
            onSubmitRecord={submitToAirtable}
          />
        </div>

        <footer className="page__footer">
          <span className="footer__heart" aria-hidden="true">✿</span>
          <span>Diseñado con cariño, calma y atención a cada pequeño detalle</span>
          <span className="footer__heart" aria-hidden="true">✿</span>
        </footer>
      </main>
    </div>
  )
}
