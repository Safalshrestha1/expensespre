import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, Search, Bell, Sun, Moon, CalendarDays, ChevronDown, ChevronRight, Settings, User, LogOut, LifeBuoy, X, CornerDownLeft } from 'lucide-react'
import { Button, Dropdown, DropdownItem, Divider, SearchField, Tooltip } from '../ui'
import { getRouteMeta } from './nav'
import { useClickOutside, useTheme } from '../../hooks'
import { dateRanges, initialNotifications, searchSuggestions, user } from '../../data/mock'

const cx = (...a) => a.filter(Boolean).join(' ')
const toneDot = { primary: 'bg-primary', success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger' }

/* Global search with suggestion panel; ⌘K / Ctrl+K focuses it */
function GlobalSearch({ className, autoFocus, onDone }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const inputRef = useRef(null)
  const navigate = useNavigate()
  useClickOutside(ref, () => setOpen(false), open)

  useEffect(() => {
    const on = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); inputRef.current?.focus() }
    }
    document.addEventListener('keydown', on)
    return () => document.removeEventListener('keydown', on)
  }, [])

  const results = useMemo(() => {
    const t = q.trim().toLowerCase()
    return t ? searchSuggestions.filter((s) => (s.label + s.hint).toLowerCase().includes(t)) : searchSuggestions
  }, [q])

  const go = (to) => { setOpen(false); setQ(''); inputRef.current?.blur(); onDone?.(); navigate(to) }
  const submit = (e) => {
    e.preventDefault()
    if (q.trim()) go(`/transactions?q=${encodeURIComponent(q.trim())}`)
  }

  return (
    <div ref={ref} className={cx('relative', className)}>
      <form onSubmit={submit} role="search">
        <SearchField ref={inputRef} value={q} autoFocus={autoFocus}
          onChange={(e) => { setQ(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          onClear={() => { setQ(''); inputRef.current?.focus() }}
          onKeyDown={(e) => e.key === 'Escape' && (setOpen(false), inputRef.current?.blur())}
          shortcut="Ctrl K" placeholder="Search transactions, reports..." aria-label="Search" />
      </form>
      {open && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 animate-pop rounded-lg border border-line bg-surface p-1.5 shadow-pop">
          <p className="px-2.5 pb-1 pt-1.5 text-caption font-semibold text-muted">{q ? 'Matches' : 'Jump to'}</p>
          {results.length ? results.map((r) => (
            <button key={r.to} type="button" onClick={() => go(r.to)}
              className="flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left transition-colors hover:bg-sunken">
              <span>
                <span className="block text-small font-semibold">{r.label}</span>
                <span className="block text-caption text-muted">{r.hint}</span>
              </span>
            </button>
          )) : <p className="px-2.5 py-3 text-small text-muted">No shortcuts match.</p>}
          {q.trim() && (
            <button type="button" onClick={submit}
              className="mt-1 flex w-full items-center gap-2 rounded-md border-t border-line px-2.5 pb-2 pt-3 text-left text-small font-semibold text-primary-ink">
              <CornerDownLeft size={14} /> Search transactions for “{q.trim()}”
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function Notifications({ preferences }) {
  const [items, setItems] = useState(initialNotifications)
  const visibleItems = items.filter((item) => {
    if (item.kind === 'goal') return true
    return preferences?.[item.kind] !== false
  })
  const unread = visibleItems.filter((n) => n.unread).length
  return (
    <Dropdown width="w-[min(22rem,calc(100vw-2rem))]"
      trigger={({ open, toggle }) => (
        <Tooltip content="Notifications" side="bottom">
          <Button variant="ghost" iconOnly icon={Bell} onClick={toggle} aria-expanded={open}
            aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'} className="relative">
            {unread > 0 && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-danger ring-2 ring-canvas" aria-hidden />}
          </Button>
        </Tooltip>
      )}>
      <div className="flex items-center justify-between px-2.5 pb-2 pt-1.5">
        <h2 className="text-small font-bold">Notifications</h2>
        <button type="button" disabled={!unread} onClick={() => setItems((l) => l.map((n) => ({ ...n, unread: false })))}
          className="text-caption font-semibold text-primary-ink disabled:text-muted">Mark all as read</button>
      </div>
      <Divider />
      <ul className="max-h-80 overflow-y-auto scroll-thin py-1">
        {visibleItems.map((n) => (
          <li key={n.id}>
            <button type="button" onClick={() => setItems((l) => l.map((x) => x.id === n.id ? { ...x, unread: false } : x))}
              className="flex w-full gap-3 rounded-md px-2.5 py-2.5 text-left transition-colors hover:bg-sunken">
              <span className={cx('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.unread ? toneDot[n.tone] : 'bg-line')} aria-hidden />
              <span className="min-w-0">
                <span className={cx('block text-small', n.unread ? 'font-bold' : 'font-medium text-muted')}>{n.title}</span>
                <span className="block text-caption text-muted">{n.body}</span>
                <span className="mt-1 block text-caption text-muted/70">{n.time}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Dropdown>
  )
}

function DateSelector({ range, setRange }) {
  const current = dateRanges.find((r) => r.id === range)
  return (
    <Dropdown width="w-52"
      trigger={({ open, toggle }) => (
        <Button variant="secondary" onClick={toggle} aria-expanded={open} aria-label={`Date range: ${current.label}`}
          className="!px-3 lg:!px-3.5">
          <CalendarDays size={16} className="text-muted" />
          <span className="hidden lg:inline">{current.label}</span>
          <ChevronDown size={15} className={cx('hidden text-muted transition-transform lg:inline', open && 'rotate-180')} />
        </Button>
      )}>
      {({ close }) => dateRanges.map((r) => (
        <DropdownItem key={r.id} selected={r.id === range} onClick={() => { setRange(r.id); close() }}>{r.label}</DropdownItem>
      ))}
    </Dropdown>
  )
}

function UserMenu({ profile = user }) {
  return (
    <Dropdown width="w-64"
      trigger={({ open, toggle }) => (
        <button type="button" onClick={toggle} aria-expanded={open} aria-label="Open profile menu"
          className="flex h-10 items-center gap-1.5 rounded-full pl-1 pr-1.5 transition-colors hover:bg-sunken sm:pr-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-caption font-bold text-white">{profile.initials}</span>
          <ChevronDown size={14} className={cx('hidden text-muted transition-transform sm:block', open && 'rotate-180')} />
        </button>
      )}>
      {({ close }) => (
        <>
          <div className="px-2.5 pb-2.5 pt-2">
            <p className="text-small font-bold">{profile.name}</p>
            <p className="text-caption text-muted">{profile.email}</p>
          </div>
          <Divider className="mb-1.5" />
          <DropdownItem icon={User} to="/profile" onClick={close}>Profile</DropdownItem>
          <DropdownItem icon={Settings} to="/settings" onClick={close}>Settings</DropdownItem>
          <DropdownItem icon={LifeBuoy} to="/help" onClick={close}>Help & Support</DropdownItem>
          <Divider className="my-1.5" />
          <DropdownItem icon={LogOut} danger to="/logout" onClick={close}>Log out</DropdownItem>
        </>
      )}
    </Dropdown>
  )
}

export default function Navbar({ onMenu, range, setRange, profile = user, preferences }) {
  const { pathname } = useLocation()
  const { title, crumbs } = getRouteMeta(pathname)
  const { theme, toggle } = useTheme()
  const [mobileSearch, setMobileSearch] = useState(false)
  const dark = theme === 'dark'

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="flex h-navbar items-center gap-3 px-4 sm:px-6 lg:px-10">
        {/* Left: menu + title + breadcrumb */}
        <Button variant="ghost" iconOnly icon={Menu} onClick={onMenu} aria-label="Open navigation" className="-ml-2 md:hidden" />
        <div className="min-w-0 md:w-56 lg:w-64 xl:w-72">
          <h1 className="truncate text-h4 leading-5 sm:text-h3 sm:leading-6">{title}</h1>
          <nav aria-label="Breadcrumb" className="hidden sm:block">
            <ol className="flex items-center gap-1 text-caption text-muted">
              {crumbs.map((c, i) => (
                <li key={c} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight size={12} aria-hidden />}
                  {i < crumbs.length - 1 ? <Link to="/" className="transition-colors hover:text-ink">{c}</Link> : <span aria-current="page" className="text-ink/80">{c}</span>}
                </li>
              ))}
            </ol>
          </nav>
        </div>

        {/* Center: search */}
        <div className="mx-auto hidden w-full max-w-md flex-1 md:block">
          <GlobalSearch />
        </div>

        {/* Right: actions */}
        <div className="ml-auto flex items-center gap-1 sm:gap-1.5 md:ml-0">
          <Button variant="ghost" iconOnly icon={mobileSearch ? X : Search} onClick={() => setMobileSearch((s) => !s)}
            aria-label={mobileSearch ? 'Close search' : 'Search'} className="md:hidden" />
          <DateSelector range={range} setRange={setRange} />
          <Notifications preferences={preferences} />
          <Tooltip content={dark ? 'Light mode' : 'Dark mode'} side="bottom" className="hidden sm:inline-flex">
            <Button variant="ghost" iconOnly icon={dark ? Sun : Moon} onClick={toggle}
              aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} />
          </Tooltip>
          <Divider vertical className="mx-1 hidden sm:inline-block" />
          <UserMenu profile={profile} />
        </div>
      </div>

      {/* Mobile search row */}
      {mobileSearch && (
        <div className="animate-fade border-t border-line px-4 py-3 md:hidden">
          <GlobalSearch autoFocus onDone={() => setMobileSearch(false)} />
        </div>
      )}
    </header>
  )
}
