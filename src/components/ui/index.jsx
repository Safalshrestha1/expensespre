import { forwardRef, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { Search, X, ChevronDown, Check } from 'lucide-react'
import { useClickOutside, useEscape } from '../../hooks'

const cx = (...a) => a.filter(Boolean).join(' ')

/* ───────── Button ───────── */
const btnVariants = {
  primary: 'bg-primary text-white hover:brightness-110 active:brightness-95 shadow-xs',
  secondary: 'bg-surface text-ink border border-line hover:bg-sunken',
  ghost: 'text-muted hover:bg-sunken hover:text-ink',
  danger: 'bg-danger-soft text-danger hover:brightness-95',
}
const btnSizes = {
  sm: 'h-8 px-3 text-small gap-1.5',
  md: 'h-10 px-4 text-small gap-2',
  lg: 'h-11 px-5 text-body gap-2',
}
export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', icon: Icon, iconOnly = false, className, children, ...props }, ref) {
  return (
    <button
      ref={ref}
      className={cx(
        'inline-flex shrink-0 select-none items-center justify-center rounded-md font-semibold',
        'transition duration-150 disabled:pointer-events-none disabled:opacity-50',
        btnVariants[variant], btnSizes[size],
        iconOnly && (size === 'sm' ? '!w-8 !px-0' : size === 'lg' ? '!w-11 !px-0' : '!w-10 !px-0'),
        className,
      )}
      {...props}
    >
      {Icon && <Icon size={size === 'sm' ? 15 : 17} strokeWidth={2} aria-hidden />}
      {children}
    </button>
  )
})

/* ───────── Input ───────── */
export const Input = forwardRef(function Input(
  { label, hint, error, icon: Icon, className, id, ...props }, ref) {
  const auto = useId()
  const inputId = id || auto
  return (
    <div className={className}>
      {label && <label htmlFor={inputId} className="mb-1.5 block text-small font-semibold">{label}</label>}
      <div className="relative">
        {Icon && <Icon size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={!!error}
          className={cx(
            'h-10 w-full rounded-md border bg-surface text-small text-ink placeholder:text-muted/80',
            'transition duration-150 hover:border-muted/50 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15',
            Icon ? 'pl-9 pr-3' : 'px-3',
            error ? 'border-danger' : 'border-line',
          )}
          {...props}
        />
      </div>
      {(error || hint) && (
        <p className={cx('mt-1.5 text-caption', error ? 'text-danger' : 'text-muted')}>{error || hint}</p>
      )}
    </div>
  )
})

/* ───────── Search field ───────── */
export const SearchField = forwardRef(function SearchField(
  { value, onChange, onClear, shortcut, className, inputClassName, ...props }, ref) {
  return (
    <div className={cx('relative', className)}>
      <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
      <input
        ref={ref}
        type="search"
        value={value}
        onChange={onChange}
        className={cx(
          'h-10 w-full rounded-md border border-line bg-surface pl-10 pr-10 text-small placeholder:text-muted/80',
          'transition duration-150 hover:border-muted/50 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15',
          '[&::-webkit-search-cancel-button]:hidden',
          inputClassName,
        )}
        {...props}
      />
      {value ? (
        <button type="button" onClick={onClear} aria-label="Clear search"
          className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-muted hover:bg-sunken hover:text-ink">
          <X size={14} />
        </button>
      ) : shortcut ? (
        <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-line bg-sunken px-1.5 py-0.5 font-sans text-caption text-muted sm:block">{shortcut}</kbd>
      ) : null}
    </div>
  )
})

/* ───────── Dropdown (popover menu) ───────── */
export function Dropdown({ trigger, children, align = 'right', width = 'w-60', className }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = () => setOpen(false)
  useClickOutside(ref, close, open)
  useEscape(close, open)
  return (
    <div ref={ref} className={cx('relative', className)}>
      {trigger({ open, toggle: () => setOpen((o) => !o), close })}
      {open && (
        <div role="menu"
          className={cx(
            'absolute top-full z-50 mt-2 origin-top animate-pop rounded-lg border border-line bg-surface p-1.5 shadow-pop',
            align === 'right' ? 'right-0' : 'left-0', width,
          )}>
          {typeof children === 'function' ? children({ close }) : children}
        </div>
      )}
    </div>
  )
}

export function DropdownItem({ icon: Icon, to, danger, selected, onClick, children }) {
  const cls = cx(
    'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-small font-medium transition-colors',
    danger ? 'text-danger hover:bg-danger-soft' : 'text-ink hover:bg-sunken',
  )
  const inner = (
    <>
      {Icon && <Icon size={16} className={danger ? '' : 'text-muted'} aria-hidden />}
      <span className="flex-1">{children}</span>
      {selected && <Check size={15} className="text-primary" aria-hidden />}
    </>
  )
  return to
    ? <Link role="menuitem" to={to} onClick={onClick} className={cls}>{inner}</Link>
    : <button role="menuitem" type="button" onClick={onClick} className={cls}>{inner}</button>
}

/* ───────── Select (built on Dropdown) ───────── */
export function Select({ label, value, options, onChange, className }) {
  const current = options.find((o) => o.id === value)
  return (
    <div className={className}>
      {label && <span className="mb-1.5 block text-small font-semibold">{label}</span>}
      <Dropdown align="left" width="w-full min-w-[12rem]" className="w-full"
        trigger={({ open, toggle }) => (
          <button type="button" onClick={toggle} aria-expanded={open}
            className="flex h-10 w-full items-center justify-between rounded-md border border-line bg-surface px-3 text-small transition hover:border-muted/50">
            {current?.label}
            <ChevronDown size={16} className={cx('text-muted transition-transform', open && 'rotate-180')} />
          </button>
        )}>
        {({ close }) => options.map((o) => (
          <DropdownItem key={o.id} selected={o.id === value} onClick={() => { onChange(o.id); close() }}>{o.label}</DropdownItem>
        ))}
      </Dropdown>
    </div>
  )
}

/* ───────── Badge ───────── */
const badgeTones = {
  neutral: 'bg-sunken text-muted',
  primary: 'bg-primary-soft text-primary-ink',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
}
export function Badge({ tone = 'neutral', dot, children, className }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-caption font-semibold', badgeTones[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  )
}

/* ───────── Card ───────── */
export function Card({ className, children, ...p }) {
  return <section className={cx('rounded-lg border border-line bg-surface shadow-card', className)} {...p}>{children}</section>
}
export function CardHeader({ title, description, action, className }) {
  return (
    <div className={cx('flex items-start justify-between gap-4 p-5 pb-0', className)}>
      <div>
        <h3 className="text-h4">{title}</h3>
        {description && <p className="mt-0.5 text-small text-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}

/* ───────── Tooltip (CSS-driven; shows on hover and keyboard focus) ───────── */
const tipSides = {
  right: 'left-full top-1/2 ml-3 -translate-y-1/2',
  left: 'right-full top-1/2 mr-3 -translate-y-1/2',
  top: 'bottom-full left-1/2 mb-2 -translate-x-1/2',
  bottom: 'top-full left-1/2 mt-2 -translate-x-1/2',
}
export function Tooltip({ content, side = 'top', disabled, className, children }) {
  if (disabled) return children
  return (
    <span className={cx('group/tip relative inline-flex', className)}>
      {children}
      <span role="tooltip"
        className={cx(
          'pointer-events-none absolute z-[60] whitespace-nowrap rounded-md bg-ink px-2.5 py-1.5 text-caption font-semibold text-canvas opacity-0 shadow-pop',
          'transition-opacity delay-100 duration-150 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100',
          tipSides[side],
        )}>
        {content}
      </span>
    </span>
  )
}

/* ───────── Divider ───────── */
export function Divider({ vertical, className }) {
  return vertical
    ? <span role="separator" aria-orientation="vertical" className={cx('inline-block h-5 w-px bg-line', className)} />
    : <hr className={cx('border-0 border-t border-line', className)} />
}

/* ───────── Modal ───────── */
export function Modal({ open, onClose, title, description, footer, size = 'md', children }) {
  useEscape(onClose, open)
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])
  if (!open) return null
  const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }
  return createPortal(
    <div className="fixed inset-0 z-[100] grid place-items-center p-4">
      <div className="absolute inset-0 animate-fade bg-sidebar/60 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div role="dialog" aria-modal="true" aria-label={title}
        className={cx('relative w-full animate-rise rounded-lg border border-line bg-surface shadow-pop', widths[size])}>
        <div className="flex items-start justify-between gap-4 p-6 pb-0">
          <div>
            <h2 className="text-h3">{title}</h2>
            {description && <p className="mt-1 text-small text-muted">{description}</p>}
          </div>
          <Button variant="ghost" size="sm" iconOnly icon={X} onClick={onClose} aria-label="Close" />
        </div>
        <div className="p-6">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
