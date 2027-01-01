import { CloudArrowDownIcon } from '@phosphor-icons/react'
import { Sticker } from './Sticker'
import { Pick } from './Pick'
import { languageFlag, languageName, languages, translations, type Locale } from './native'

type Props = {
  locale: Locale
  lang: string
  local: boolean
  progress?: number
  cancel: () => void
  choose?: (lang: string) => void
  install: () => void
}

export default function ModelSetup({
  locale,
  lang,
  local,
  progress,
  cancel,
  install,
  choose,
}: Props) {
  const t = translations(locale)
  const pack = languages.find((l) => l.code === lang)!
  const name = languageName(lang, locale)
  const title = local ? t.preparing : progress === undefined ? t.language : t.downloading
  const percent = Math.floor(progress ?? 0)
  const size = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return (
    <section className="setup" role="dialog" aria-label={title} aria-modal="true">
      <Sticker name="duck" />
      <h1>{title}</h1>
      {choose && progress === undefined && !local ? (
        <Pick
          label={t.language}
          value={lang}
          choose={choose}
          showFlag
          search={t}
          options={languages
            .map(({ code }) => ({
              id: code,
              label: languageName(code, locale),
              alias: languageName(code, 'en') + ' ' + languageName(code, code),
            }))
            .sort((a, b) => a.label.localeCompare(b.label, locale))}
        />
      ) : (
        <p className="sub">
          <span className="flag" aria-hidden="true">
            {languageFlag(lang)}
          </span>{' '}
          <bdi>{name}</bdi>
        </p>
      )}
      {progress === undefined && !local ? (
        <div className="actions">
          {!choose && <button onClick={cancel}>{t.cancel}</button>}
          <button autoFocus className="primary" onClick={install}>
            <CloudArrowDownIcon weight="bold" />
            {t.download} · {size.format(pack.mb)} MB
          </button>
        </div>
      ) : (
        <div className="track">
          <div
            className={local ? 'bar loading' : 'bar'}
            role="progressbar"
            aria-label={title}
            aria-valuenow={local ? undefined : percent}
          >
            <span style={local ? undefined : { width: progress + '%' }} />
          </div>
          <div className="details">
            {local ? (
              <span>{t.loaded}</span>
            ) : (
              <span dir="ltr">
                {size.format((pack.mb * (progress || 0)) / 100)} / {size.format(pack.mb)} MB
              </span>
            )}
            <span dir="ltr">{local ? size.format(pack.mb) + ' MB' : percent + '%'}</span>
          </div>
        </div>
      )}
    </section>
  )
}
