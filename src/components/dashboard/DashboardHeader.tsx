import { useState } from 'react'
import { Bell, Calendar, Cloud, HardDrive, Menu } from 'lucide-react'
import type { NotificationItem } from '../../types/dashboard'

export interface DashboardHeaderProps {
  onOpenMobileMenu: () => void
  completedCount: number
  totalCount: number
  notifications?: NotificationItem[]
  userEmail?: string | null
  userName?: string | null
  isCloudSynced?: boolean
  onOpenAccount?: () => void
}

function formatTodayDate(): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date())
}

function getInitials(name?: string | null, email?: string | null): string {
  if (name && name.trim().length > 0) {
    const parts = name.trim().split(/\s+/)
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('')
  }
  if (email && email.length > 0) {
    return email.slice(0, 2).toUpperCase()
  }
  return 'LO'
}

/**
 * Top dashboard header with greeting, real-time notifications, sync badge, date, and profile avatar.
 */
export function DashboardHeader({
  onOpenMobileMenu,
  completedCount,
  totalCount,
  notifications = [],
  userEmail,
  userName,
  isCloudSynced = false,
  onOpenAccount,
}: DashboardHeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false)
  const todayFormatted = formatTodayDate()
  const initials = getInitials(userName, userEmail)

  return (
    <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white text-ink shadow-2xs transition hover:bg-[var(--color-lavender-soft)] lg:hidden cursor-pointer"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {userName ? `Good morning, ${userName.split(' ')[0]}!` : 'Good morning!'}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {completedCount} of {totalCount} tasks completed today — stay steady and intentional.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
        {/* Sync / Storage Status Pill */}
        {onOpenAccount && (
          <button
            type="button"
            onClick={onOpenAccount}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-xs font-medium text-[var(--text-secondary)] shadow-2xs transition hover:border-lavender hover:text-ink cursor-pointer"
            title={
              isCloudSynced
                ? `Synced to ${userEmail ?? 'Supabase'}`
                : 'Local browser storage mode — click to configure cloud sync'
            }
          >
            {isCloudSynced ? (
              <Cloud className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
            ) : (
              <HardDrive className="h-3.5 w-3.5 text-purple" aria-hidden="true" />
            )}
            <span>{isCloudSynced ? 'Cloud Synced' : 'Local Mode'}</span>
          </button>
        )}

        {/* Formatted Date Pill */}
        <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] shadow-2xs">
          <Calendar className="h-4 w-4 text-purple" aria-hidden="true" />
          <span className="tabular-nums">{todayFormatted}</span>
        </div>

        {/* Notifications Toggle */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications((prev) => !prev)}
            aria-label="Toggle notifications"
            aria-expanded={showNotifications}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] shadow-2xs transition hover:border-lavender hover:text-ink cursor-pointer"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {notifications.length > 0 && (
              <span
                className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-peach ring-2 ring-white"
                aria-hidden="true"
              />
            )}
          </button>

          {showNotifications && (
            <div
              role="region"
              aria-label="Recent notifications"
              className="absolute right-0 z-20 mt-2 w-72 rounded-2xl border border-[var(--border-subtle)] bg-white p-3 shadow-[var(--shadow-elevated)]"
            >
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-ink">Notifications</span>
                <span className="text-[11px] font-medium text-purple">
                  {notifications.length}{' '}
                  {notifications.length === 1 ? 'update' : 'updates'}
                </span>
              </div>
              {notifications.length === 0 ? (
                <p className="rounded-xl bg-[var(--bg-surface-subtle)]/70 px-3 py-3 text-center text-xs text-[var(--text-muted)]">
                  All caught up — no urgent reminders.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {notifications.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-xl bg-[var(--bg-surface-subtle)]/80 px-3 py-2 text-xs"
                    >
                      <p className="font-medium text-ink">{item.title}</p>
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                        {item.timeAgo}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Initials Avatar */}
        <button
          type="button"
          onClick={onOpenAccount}
          aria-label={`Account profile ${initials}`}
          title={userEmail ?? 'Account & Settings'}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-lavender/50 bg-[var(--color-purple-soft)] text-xs font-bold text-[#5B3FD9] shadow-2xs select-none transition hover:border-purple cursor-pointer"
        >
          {initials}
        </button>
      </div>
    </header>
  )
}
