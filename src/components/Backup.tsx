import { useRef, useState } from 'react'
import { migrate, type State } from '@/lib/store'

type Props = {
  state: State
  today: string
  onImport: (state: State) => void
}

/** The only backup there is: local-only means the export file is the safety net. */
export function Backup({ state, today, onImport }: Props) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<string | null>(null)

  function exportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `training-arc-${today}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMessage('Exported.')
  }

  async function importJson(file: File) {
    try {
      const parsed = migrate(JSON.parse(await file.text()))
      if (!parsed) {
        setMessage('That file is not a Training Arc backup.')
        return
      }
      if (!window.confirm('Replace all current data with this backup?')) return
      onImport(parsed)
      setMessage('Backup restored.')
    } catch {
      setMessage('Could not read that file.')
    }
  }

  return (
    <section aria-label="Backup" className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={exportJson}
        className="press rounded-xl border border-line px-4 py-2 text-sm text-ink-muted hover:text-ink">
        Export backup
      </button>
      <button type="button" onClick={() => fileInput.current?.click()}
        className="press rounded-xl border border-line px-4 py-2 text-sm text-ink-muted hover:text-ink">
        Import
      </button>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void importJson(file)
          e.target.value = ''
        }}
      />
      {message && <p role="status" className="w-full text-sm text-ink-muted">{message}</p>}
    </section>
  )
}
