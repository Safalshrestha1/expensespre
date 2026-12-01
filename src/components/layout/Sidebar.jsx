import { Link, NavLink } from 'react-router-dom'
import { PanelLeftClose, PanelLeftOpen, LogOut, Sparkles } from 'lucide-react'
import Logo from './Logo'
import { mainNav, footerNav } from './nav'
import { Tooltip } from '../ui'
import { user } from '../../data/mock'

const cx = (...a) => a.filter(Boolean).join(' ')

function NavItem({ item, collapsed, onNavigate }) {
  const Icon = item.icon
  return (
    <Tooltip content={item.label} side="right" disabled={!collapsed} className="w-full">
      <NavLink
        to={item.to}
        end={item.end}
        onClick={onNavigate}
        aria-label={collapsed ? item.label : undefined}
        className={({ isActive }) => cx(
          'group relative flex h-10 w-full items-center gap-3 rounded-md px-3 text-small font-semibold transition-colors duration-150',
          collapsed && 'justify-center px-0',
          isActive ? 'bg-white/[0.08] text-white' : 'text-white/60 hover:bg-white/[0.05] hover:text-white',
        )}
      >
        {({ isActive }) => (
          <>
            {/* Active indicator */}
            <span aria-hidden className={cx(
              'absolute -left-3 top-2 h-6 w-[3px] rounded-r-full bg-accent transition-all duration-200 ease-out',
              isActive ? 'scale-y-100 opacity-100' : 'scale-y-50 opacity-0',
            )} />
            <Icon size={19} strokeWidth={isActive ? 2.25 : 1.9}
              className={cx('shrink-0 transition-colors', isActive ? 'text-accent' : 'group-hover:text-white')} />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </>
        )}
      </NavLink>
    </Tooltip>
  )
}

/** Shared sidebar body, used by the fixed desktop rail and the mobile drawer. */
export function SidebarContent({ collapsed = false, onToggle, onNavigate, showToggle = true, profile = user }) {
  const groupedNav = mainNav.reduce((groups, item) => {
    const group = groups.find((entry) => entry.label === item.group)
    if (group) group.items.push(item)
    else groups.push({ label: item.group, items: [item] })
    return groups
  }, [])

  return (
    <div className="on-dark flex h-full flex-col bg-sidebar px-3 pb-3 pt-4 text-white">
      {/* Brand */}
      <div className={cx('flex items-center gap-3 px-1.5', collapsed && 'justify-center px-0')}>
        <Logo />
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-h4 leading-5 tracking-tight">ExpenseFlow</p>
            <p className="text-caption text-white/50">Understand your money.</p>
          </div>
        )}
      </div>

      {/* Primary navigation */}
      <nav aria-label="Primary" className="mt-7 flex flex-col gap-4">
        {groupedNav.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p className="mb-1.5 px-3 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-white/35">
                {group.label}
              </p>
            )}
            <div className="flex flex-col gap-1">
              {group.items.map((item) => (
                <NavItem key={item.to} item={item} collapsed={collapsed} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="flex-1" />

      <Tooltip content="Set up a monthly budget" side="right" disabled={!collapsed} className="mb-3 w-full">
        <Link
          to="/budgets"
          onClick={onNavigate}
          aria-label={collapsed ? 'Set up a monthly budget' : undefined}
          className={cx(
            'flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.05] p-3 transition-colors hover:bg-white/[0.09]',
            collapsed && 'justify-center px-0',
          )}
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primary/20 text-accent">
            <Sparkles size={17} />
          </span>
          {!collapsed && (
            <span className="min-w-0">
              <span className="block text-small font-semibold">Plan with confidence</span>
              <span className="mt-0.5 block text-caption text-white/50">Set up a monthly budget</span>
            </span>
          )}
        </Link>
      </Tooltip>

      {/* Utility navigation */}
      <nav aria-label="Support and settings" className="flex flex-col gap-1">
        {footerNav.map((item) => <NavItem key={item.to} item={item} collapsed={collapsed} onNavigate={onNavigate} />)}
      </nav>

      <div className="my-3 h-px bg-white/10" />

      {/* Profile */}
      <div className={cx('flex items-center gap-3', collapsed ? 'flex-col' : 'px-1')}>
        <Tooltip content={`${profile.name}`} side="right" disabled={!collapsed}>
          <NavLink to="/profile" onClick={onNavigate} aria-label="Your profile"
            className="flex min-w-0 flex-1 items-center gap-3 rounded-md p-1 transition-colors hover:bg-white/[0.05]">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-caption font-bold">{profile.initials}</span>
            {!collapsed && (
              <span className="min-w-0 text-left">
                <span className="block truncate text-small font-semibold leading-4">{profile.name}</span>
                <span className="block truncate text-caption text-white/50">{profile.email}</span>
              </span>
            )}
          </NavLink>
        </Tooltip>
        <Tooltip content="Log out" side={collapsed ? 'right' : 'top'}>
          <Link to="/logout" aria-label="Log out"
            className="grid h-9 w-9 place-items-center rounded-md text-white/60 transition-colors hover:bg-white/10 hover:text-white">
            <LogOut size={17} />
          </Link>
        </Tooltip>
      </div>
    </div>
  )
}

/** Fixed desktop / tablet rail. */
export default function Sidebar({ collapsed, onToggle, expandedOverlay, profile = user }) {
  const Toggle = collapsed ? PanelLeftOpen : PanelLeftClose
  return (
    <aside
      aria-label="Sidebar"
      className={cx(
        'fixed inset-y-0 left-0 z-40 hidden md:block',
        'transition-[width] duration-300 ease-out',
        collapsed ? 'w-sidebar-collapsed' : 'w-sidebar',
        expandedOverlay && 'shadow-pop',
      )}
    >
      <SidebarContent collapsed={collapsed} profile={profile} />
      <Tooltip content={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} side="right" className="absolute -right-3.5 top-[1.6rem]">
        <button type="button" onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed}
          className="grid h-7 w-7 place-items-center rounded-full border border-line bg-surface text-muted shadow-xs transition hover:text-primary">
          <Toggle size={14} />
        </button>
      </Tooltip>
    </aside>
  )
}
