import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import MobileSidebar from './MobileSidebar'
import Navbar from './Navbar'
import { useLocalStorage, useMediaQuery } from '../../hooks'
import { useAuth } from '../../AuthContext'
import useApiResource from '../../hooks/useApiResource'

/**
 * Reusable app shell. Render any page through <Outlet />.
 * Pages can read the selected date range with `useOutletContext()`.
 */
export default function DashboardLayout() {
  const { pathname } = useLocation()
  const isTablet = useMediaQuery('(min-width: 768px) and (max-width: 1023px)')
  const isMobile = useMediaQuery('(max-width: 767px)')
  const [pinnedCollapsed, setPinnedCollapsed] = useLocalStorage('ef.sidebar.collapsed', false)
  const [tabletOpen, setTabletOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [range, setRange] = useState('month')
  const { profile, updateProfile } = useAuth()
  const { data: preferences, loading: preferencesLoading, error: preferencesError, save: savePreferences } = useApiResource('/preferences/')
  const updatePreferences = (changes) => savePreferences('PATCH', changes)

  // Close transient navigation on route change
  useEffect(() => { setDrawerOpen(false); setTabletOpen(false) }, [pathname])

  // Tablet: rail is always collapsed; toggle expands it as an overlay.
  const collapsed = isTablet ? !tabletOpen : pinnedCollapsed
  const railWidth = isTablet || pinnedCollapsed ? '4.75rem' : '16.5rem'
  const toggle = () => (isTablet ? setTabletOpen((o) => !o) : setPinnedCollapsed((c) => !c))

  return (
    <div className="min-h-screen" style={{ '--sbw': railWidth }}>
      <Sidebar collapsed={collapsed} onToggle={toggle} expandedOverlay={isTablet && tabletOpen} profile={profile} />
      {isTablet && tabletOpen && (
        <div className="fixed inset-0 z-30 animate-fade bg-sidebar/40" onClick={() => setTabletOpen(false)} aria-hidden />
      )}
      {isMobile && <MobileSidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} profile={profile} />}

      <div className="transition-[padding] duration-300 ease-out md:pl-[var(--sbw)]">
        <Navbar onMenu={() => setDrawerOpen(true)} range={range} setRange={setRange} profile={profile} preferences={preferences} />
        <main className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <Outlet context={{ range, profile, updateProfile, preferences, preferencesLoading, preferencesError, updatePreferences }} />
        </main>
      </div>
    </div>
  )
}
