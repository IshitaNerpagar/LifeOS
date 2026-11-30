import { ArrowUpDown, RotateCcw, Search } from 'lucide-react'
import type {
  TaskCategoryFilter,
  TaskSortOption,
  TaskStatusFilter,
} from '../../types/task'
import { cn } from '../../utils/cn'
import { TASK_CATEGORIES } from '../../utils/taskUtils'
import { Button, Card, Input } from '../ui'

const STATUS_FILTER_OPTIONS: Array<{ value: TaskStatusFilter; label: string }> = [
  { value: 'all', label: 'All Tasks' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
  { value: 'high', label: 'High Priority' },
  { value: 'medium', label: 'Medium Priority' },
  { value: 'low', label: 'Low Priority' },
]

export interface TaskFiltersProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  statusFilter: TaskStatusFilter
  onStatusFilterChange: (value: TaskStatusFilter) => void
  categoryFilter: TaskCategoryFilter
  onCategoryFilterChange: (value: TaskCategoryFilter) => void
  sortBy: TaskSortOption
  onSortChange: (value: TaskSortOption) => void
  onResetFilters: () => void
  hasActiveFilters: boolean
  resultCount: number
  totalCount: number
}

/**
 * Search, status/priority filter pills, category filters, and sorting controls.
 */
export function TaskFilters({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  sortBy,
  onSortChange,
  onResetFilters,
  hasActiveFilters,
  resultCount,
  totalCount,
}: TaskFiltersProps) {
  return (
    <Card padding="md">
      <div className="space-y-4">
        {/* Search & Sort Row */}
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="w-full md:max-w-md">
            <Input
              aria-label="Search tasks by title"
              placeholder="Search tasks by title..."
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
              <ArrowUpDown className="h-3.5 w-3.5 text-purple" aria-hidden="true" />
              <span>Sort by</span>
              <select
                aria-label="Sort tasks"
                value={sortBy}
                onChange={(event) => onSortChange(event.target.value as TaskSortOption)}
                className="rounded-xl border border-[var(--border-default)] bg-white px-3 py-2 text-sm font-medium text-ink transition focus:border-purple focus:outline-none focus:ring-3 focus:ring-purple/15 cursor-pointer"
              >
                <option value="dueDate">Due date</option>
                <option value="priority">Priority</option>
                <option value="recent">Recently created</option>
              </select>
            </label>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={onResetFilters}
              >
                Clear filters
              </Button>
            )}
          </div>
        </div>

        {/* Status & Priority Filter Pills */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by status or priority">
          {STATUS_FILTER_OPTIONS.map((option) => {
            const isActive = statusFilter === option.value
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onStatusFilterChange(option.value)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple/40',
                  isActive
                    ? 'border-purple bg-purple text-white shadow-2xs'
                    : 'border-[var(--border-default)] bg-white text-[var(--text-secondary)] hover:border-lavender hover:bg-[var(--color-lavender-soft)]/60 hover:text-ink',
                )}
              >
                {option.label}
              </button>
            )
          })}
        </div>

        {/* Category Filter Pills & Count */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
            <span className="mr-1 text-xs font-medium text-[var(--text-muted)]">
              Category:
            </span>
            <button
              type="button"
              aria-pressed={categoryFilter === 'all'}
              onClick={() => onCategoryFilterChange('all')}
              className={cn(
                'rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer',
                categoryFilter === 'all'
                  ? 'border-lavender bg-[var(--color-lavender-soft)] text-[#5B3FD9]'
                  : 'border-transparent bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:text-ink',
              )}
            >
              All
            </button>
            {TASK_CATEGORIES.map((category) => {
              const isActive = categoryFilter === category
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onCategoryFilterChange(category)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer',
                    isActive
                      ? 'border-lavender bg-[var(--color-lavender-soft)] text-[#5B3FD9]'
                      : 'border-transparent bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:text-ink',
                  )}
                >
                  {category}
                </button>
              )
            })}
          </div>

          <p className="text-xs text-[var(--text-muted)] tabular-nums">
            Showing <strong className="font-semibold text-ink">{resultCount}</strong> of{' '}
            {totalCount} tasks
          </p>
        </div>
      </div>
    </Card>
  )
}
