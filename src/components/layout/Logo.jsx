/** Three rising bars; the last is ghosted, a quiet nod to "predicted" spend. */
export default function Logo({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden>
      <rect width="36" height="36" rx="10" fill="rgb(var(--primary))" />
      <rect x="8" y="19" width="5" height="9" rx="1.5" fill="#fff" />
      <rect x="15.5" y="13" width="5" height="15" rx="1.5" fill="#fff" />
      <rect x="23" y="8" width="5" height="20" rx="1.5" fill="#fff" fillOpacity="0.38" />
    </svg>
  )
}
