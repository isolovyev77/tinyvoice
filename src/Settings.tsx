import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  CaretRightIcon,
  CloudArrowDownIcon,
  CopyIcon,
  CheckIcon,
  GithubLogoIcon,
  MagnifyingGlassIcon,
  QrCodeIcon,
  SpinnerGapIcon,
  TrashIcon,
  XIcon,
  StackIcon,
  HardDrivesIcon,
  WaveformIcon,
} from '@phosphor-icons/react'
import { Sticker } from './Sticker'
import { QRCodeSVG } from 'qrcode.react'
import engine from '../engine.json'
import {
  native,
  languageFlag,
  languageName,
  type Locale,
  type Strings,
  type Space,
  type Tab,
} from './native'

const address = 'UQC2Zg72IAKewj2icvbM7HJw58I5s7Mxs6ouTjug4KYntIpK'
const profile = 'https://github.com/itskabanov'

export function Support({
  t,
  version,
  copy,
}: {
  t: Strings
  version: string
  copy: (text: string) => Promise<boolean>
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [showLink, setShowLink] = useState(false)
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1750)
    return () => clearTimeout(timer)
  }, [copied])
  async function copyAddress() {
    if (await copy(address)) setCopied(true)
  }
  const button = (
    <button
      className="wallet"
      tabIndex={0}
      aria-label={copied ? t.copied : t.copy + ' GRAM'}
      onClick={copyAddress}
    >
      <code dir="ltr">
        <span>{address.slice(0, 24)}</span>
        <span>{address.slice(24)}</span>
      </code>
      {copied ? <CheckIcon weight="bold" /> : <CopyIcon weight="bold" />}
    </button>
  )
  return (
    <>
      <div className="fund">
        <Sticker name="gram" />
        <div className="fund-body">
          <h2>{t.support}</h2>
          {button}
        </div>
        <button
          className="qr-toggle"
          tabIndex={0}
          aria-label="GRAM QR"
          onClick={() => dialog.current?.showModal()}
        >
          <QrCodeIcon weight="bold" />
          <small>GRAM</small>
        </button>
      </div>
      <dialog
        className="shortcut-dialog donation"
        ref={dialog}
        aria-label="GRAM QR"
        onKeyDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <div>
          <h1 tabIndex={-1}>GRAM</h1>
          <button
            tabIndex={0}
            aria-label={t.cancel}
            className="icon"
            onClick={() => dialog.current?.close()}
          >
            <XIcon />
          </button>
          <QRCodeSVG
            value={address}
            marginSize={4}
            level="M"
            size={210}
            fgColor="#0c1930"
            title={address}
          />
          {button}
        </div>
      </dialog>
      <div className="byline">
        <div dir="ltr" className="signature">
          <strong>Ivan Kabanov</strong>
          <a
            href={profile}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub @itskabanov"
            onClick={(event) => {
              event.preventDefault()
              void native.openAuthor().then(
                () => setShowLink(false),
                () => setShowLink(true),
              )
            }}
          >
            <GithubLogoIcon weight="fill" />
            @itskabanov
          </a>
        </div>
        {showLink && (
          <button className="link" onClick={() => copy(profile)} aria-label={t.copy + ' GitHub'}>
            {profile} <CopyIcon />
          </button>
        )}
        <div>{t.animationCredit}</div>
        <div className="version">
          {t.version} <bdi dir="ltr">{version}</bdi>
        </div>
      </div>
    </>
  )
}

export function Subpages({ t, go }: { t: Strings; go: (tab: Tab) => void }) {
  const link = (tab: Tab, label: string, icon: ReactNode) => (
    <button className={'row page-link ' + tab} onClick={() => go(tab)}>
      <span className="setting-icon">{icon}</span>
      <span>{label}</span>
      <CaretRightIcon weight="bold" />
    </button>
  )
  return (
    <div className="setting-group pages">
      {link('shortbar', t.shortbar, <WaveformIcon weight="bold" />)}
      {link('models', t.models, <StackIcon weight="fill" />)}
      {link('cache', t.cache, <HardDrivesIcon weight="fill" />)}
    </div>
  )
}

function format(bytes: number, locale: Locale) {
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: bytes > 999999 ? 'megabyte' : 'kilobyte',
    maximumFractionDigits: 1,
  }).format(bytes / (bytes > 999999 ? 1e6 : 1000))
}

type StorageProps = {
  portable: boolean
  mode: 'models' | 'cache'
  locale: Locale
  t: Strings
  active: string
  locked: boolean
  install: (lang: string) => void
  sync: (installed: string[]) => void
  issue: (error: unknown) => void
}
export function Storage({
  mode,
  locale,
  t,
  active,
  locked,
  install,
  sync,
  issue,
  portable,
}: StorageProps) {
  const [space, setSpace] = useState<Space>()
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const [remove, setRemove] = useState('')
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let alive = true
    function refresh() {
      native
        .storage()
        .then((data) => {
          if (alive) {
            setSpace(data)
            setFailed(false)
          }
        })
        .catch(() => {
          if (alive) setFailed(true)
        })
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      alive = false
      window.removeEventListener('focus', refresh)
    }
  }, [locked])
  async function change(lang?: string) {
    setBusy(true)
    try {
      const data = await (lang ? native.remove(lang) : native.clearCache())
      setSpace(data)
      sync(data.installed)
    } catch (e) {
      issue(e)
    } finally {
      setBusy(false)
      setRemove('')
    }
  }
  const content = () => {
    if (failed) return <p className="no-results">{t.modelError}</p>
    if (!space)
      return (
        <div className="loading-space">
          <SpinnerGapIcon className="spin" />
        </div>
      )
    if (mode === 'cache') {
      const total = space.bundled + space.downloaded + space.temporary
      const entries = [
        [t.bundled, space.bundled],
        [t.downloaded, space.downloaded],
        [t.files, space.temporary],
      ] as const
      return (
        <>
          <div className="setting-group storage-detail">
            <div className="capacity">
              <strong>{format(total, locale)}</strong>
              <div className="storage-bar">
                {entries.map(([name, bytes]) => (
                  <i key={name} style={{ width: (bytes * 100) / Math.max(1, total) + '%' }} />
                ))}
              </div>
            </div>
            {entries.map(([name, bytes]) => (
              <div className="space-row" key={name}>
                <i />
                {name}
                <bdi>{format(bytes, locale)}</bdi>
              </div>
            ))}
            <div className="space-row resident">
              <i />
              {t.memory}
              <bdi>{space.warmed ? t.loaded : '—'}</bdi>
            </div>
          </div>
          <p className="cache-note">{t.keep}</p>
          <button
            className="clear-cache"
            disabled={locked || busy || (!space.temporary && !space.warmed)}
            onClick={() => change()}
          >
            {busy ? <SpinnerGapIcon className="spin" /> : <TrashIcon />}
            {t.clear}
          </button>
        </>
      )
    }
    const query = search.toLocaleLowerCase(locale).trim()
    const packs = engine.packs
      .filter((p) => p.languages.length)
      .map((p) => {
        const code = p.languages[0]
        const names = p.languages.map((lang) => languageName(lang, locale))
        return {
          code,
          names,
          pack: p,
          installed: space.installed.includes(code),
          selected: p.languages.includes(active),
        }
      })
      .filter(
        ({ pack, names }) =>
          !query ||
          [
            ...names,
            ...pack.languages,
            ...pack.languages.flatMap((l) => [languageName(l, 'en'), languageName(l, l)]),
          ]
            .join(' ')
            .toLocaleLowerCase(locale)
            .includes(query),
      )
      .sort(
        (a, b) =>
          Number(b.selected) - Number(a.selected) ||
          Number(b.installed) - Number(a.installed) ||
          a.names[0].localeCompare(b.names[0], locale),
      )
    return (
      <>
        <label className="search">
          <MagnifyingGlassIcon />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setRemove('')
            }}
            placeholder={t.search}
            aria-label={t.search}
          />
        </label>
        <div className="setting-group">
          {packs.map(({ code, names, pack, selected, installed }) => {
            const title = names.join(' · ')
            return (
              <div key={code} className="pack">
                <span className="flag" aria-hidden="true">
                  {languageFlag(selected ? active : code)}
                </span>
                <div>
                  <div>{title}</div>
                  <small>
                    {format(pack.bytes, locale)}
                    {installed && ' · ' + (pack.bundled && !portable ? t.bundled : t.loaded)}
                  </small>
                </div>
                {selected ? (
                  <CheckIcon className="in-use" aria-label={t.language} weight="bold" />
                ) : !installed ? (
                  <button
                    disabled={locked || busy}
                    className="icon"
                    aria-label={t.download + ' ' + title}
                    onClick={() => install(code)}
                  >
                    <CloudArrowDownIcon weight="bold" />
                  </button>
                ) : (
                  (!pack.bundled || portable) &&
                  (remove === code ? (
                    <div className="actions">
                      <button aria-label={t.cancel} onClick={() => setRemove('')}>
                        <XIcon />
                      </button>
                      <button
                        className="danger"
                        disabled={locked || busy}
                        onClick={() => change(code)}
                      >
                        {t.remove}
                      </button>
                    </div>
                  ) : (
                    <button
                      className="icon remove"
                      disabled={locked || busy}
                      aria-label={t.remove + ' ' + title}
                      onClick={() => setRemove(code)}
                    >
                      <TrashIcon />
                    </button>
                  ))
                )}
              </div>
            )
          })}
          {!packs.length && <div className="no-results">{t.noResults}</div>}
        </div>
      </>
    )
  }
  return (
    <section className={'page ' + mode}>
      <div className="heading">
        <h1>{t[mode]}</h1>
      </div>
      {content()}
    </section>
  )
}
