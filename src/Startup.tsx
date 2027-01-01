import { useEffect, useState } from 'react'
import { listen } from '@tauri-apps/api/event'
import icon from '../src-tauri/icons/128x128.png'
import { native, translations, type Snapshot } from './native'

type Progress = {
  phase: 'checking' | 'download' | 'installing'
  version: string
  percent: number | null
}

export function Startup({
  initial,
  finish,
}: {
  initial: Snapshot
  finish: (error?: unknown) => void
}) {
  const [progress, setProgress] = useState<Progress>({
    phase: 'checking',
    version: initial.version,
    percent: null,
  })
  const { phase, version, percent } = progress
  const t = translations(initial.locale)
  useEffect(() => {
    const stop = listen<Progress>('startup-update', (e) => setProgress(e.payload))
    void stop.then(() => native.startup()).then(() => finish(), finish)
    return () => {
      void stop.then((unlisten) => unlisten())
    }
  }, [finish])

  return (
    <main
      className="startup"
      data-tauri-drag-region=""
      dir={['ar', 'fa', 'ur', 'he', 'ku-Sorani'].includes(initial.locale) ? 'rtl' : 'ltr'}
    >
      <img src={icon} alt="" width="78" height="78" />
      <h1>TinyVoice</h1>
      <p className="sub" dir="ltr">
        {initial.version}
        {phase !== 'checking' && ' → ' + version}
      </p>
      <div className="track">
        <div className="details">
          <span role="status">{t[phase]}</span>
          {percent !== null && <bdi>{percent}%</bdi>}
        </div>
        <div
          className={percent === null ? 'bar loading' : 'bar'}
          role="progressbar"
          aria-label={t[phase]}
          aria-valuenow={percent ?? undefined}
          dir="ltr"
        >
          <span style={percent === null ? undefined : { width: percent + '%' }} />
        </div>
      </div>
      <div className="startup-action">
        {phase !== 'installing' && (
          <button className="link" onClick={native.skipUpdate}>
            {t.cancel}
          </button>
        )}
      </div>
    </main>
  )
}
