import { useState, type ReactNode } from 'react'
import type { NavSectionId } from '../../types/dashboard'
import { Sidebar } from './Sidebar'

export interface DashboardLayoutProps {
  activeNav: NavSectionId
  onSelectNav: (id: NavSectionId) => void
  isCloudSynced?: boolean
  children: (controls: { openMobileMenu: () => void }) => ReactNode
}

/**
 * Top-level responsive application shell combining the Sidebar and main workspace area.
 */
export function DashboardLayout({
  activeNav,
  onSelectNav,
  isCloudSynced = false,
  children,
}: DashboardLayoutProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={onSelectNav}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        isCloudSynced={isCloudSynced}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children({ openMobileMenu: () => setIsMobileOpen(true) })}
        </div>
      </div>
    </div>
  )
}
