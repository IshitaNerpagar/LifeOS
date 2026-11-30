import {
  BarChart3,
  CalendarDays,
  CheckSquare,
  Flame,
  LayoutDashboard,
  Settings,
  Sparkles,
  X,
  type LucideIcon,
} from 'lucide-react'
import type { NavSectionId } from '../../types/dashboard'
import { cn } from '../../utils/cn'
import { Badge } from '../ui'

interface NavConfigItem {
  id: NavSectionId
  label: string
  icon: LucideIcon
  soon?: boolean
}

const PRIMARY_NAV_ITEMS: NavConfigItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
  { id: 'habits', label: 'Habits', icon: Flame },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'ai-planner', label: 'AI Planner', icon: Sparkles },
]

const SECONDARY_NAV_ITEMS: NavConfigItem[] = [
  { id: 'settings', label: 'Settings', icon: Settings },
]

export interface SidebarProps {
  activeNav: NavSectionId
  onSelectNav: (id: NavSectionId) => void
  isMobileOpen: boolean
  onCloseMobile: () => void
  isCloudSynced?: boolean
}

/**
 * Responsive application sidebar with LifeOS branding and section navigation.
 */
export function Sidebar({
  activeNav,
  onSelectNav,
  isMobileOpen,
  onCloseMobile,
  isCloudSynced = false,
}: SidebarProps) {
  const handleItemClick = (id: NavSectionId) => {
    onSelectNav(id)
    onCloseMobile()
  }

  const renderNavButton = (item: NavConfigItem) => {
    const Icon = item.icon
    const isActive = activeNav === item.id

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleItemClick(item.id)}
        aria-current={isActive ? 'page' : undefined}
        className={cn(
          'group flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-150 cursor-pointer',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple/40',
          isActive
            ? 'bg-[var(--color-purple-soft)] text-[#5B3FD9] font-semibold shadow-2xs'
            : 'text-[var(--text-secondary)] font-medium hover:bg-[var(--color-lavender-soft)]/70 hover:text-ink',
        )}
      >
        <span className="flex items-center gap-3 min-w-0">
          <span
            className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
              isActive
                ? 'bg-purple text-white shadow-xs'
                : 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] group-hover:bg-white group-hover:text-purple',
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="truncate">{item.label}</span>
        </span>

        {item.soon && (
          <Badge variant="lavender" size="sm">
            Soon
          </Badge>
        )}
      </button>
    )
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white px-4 py-6">
      {/* Brand Header */}
      <div className="mb-7 flex items-start justify-between gap-2 px-1">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple text-white shadow-sm">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="block font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-ink leading-none">
              LifeOS
            </span>
            <span className="mt-1 block text-[11px] leading-tight text-[var(--text-muted)]">
              Your life, organized intelligently.
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-ink lg:hidden cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Primary navigation" className="flex-1 space-y-1.5">
        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Workspace
        </p>
        {PRIMARY_NAV_ITEMS.map(renderNavButton)}
      </nav>

      {/* Bottom Utility Navigation */}
      <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-4">
        <nav aria-label="Workspace settings" className="space-y-1">
          {SECONDARY_NAV_ITEMS.map(renderNavButton)}
        </nav>

        <div className="rounded-xl border border-mint/50 bg-[var(--color-mint-soft)]/70 p-3">
          <p className="text-xs font-semibold text-[#0E6B4B]">
            {isCloudSynced ? 'Cloud Sync Active' : 'Local Mode Ready'}
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
            {isCloudSynced
              ? 'Synced securely with Supabase.'
              : 'Saved locally in your browser.'}
          </p>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block lg:w-68 lg:shrink-0 lg:border-r lg:border-[var(--border-subtle)] lg:bg-white">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Collapsible Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-ink/30 backdrop-blur-[2px] transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-[var(--border-subtle)] bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  )
}
