import type { User } from '@supabase/supabase-js'
import type { UserProfile } from '../context/authContextDef'
import { supabase } from '../lib/supabase'
import type { AccentTone } from '../types/dashboard'
import type {
  CalendarEvent,
  CalendarEventInput,
  EventCategory,
} from '../types/event'
import type { Habit, HabitCategory, HabitInput } from '../types/habit'
import type { Task, TaskCategory, TaskInput, TaskPriority } from '../types/task'

interface ProfileRow {
  id: string
  email: string
  full_name: string | null
  daily_available_minutes: number
}

interface TaskRow {
  id: string
  user_id: string
  client_id: string | null
  title: string
  description: string
  priority: TaskPriority
  category: TaskCategory
  due_date: string
  due_time: string | null
  estimated_minutes: number | null
  completed: boolean
  created_at: string
}

interface HabitRow {
  id: string
  user_id: string
  client_id: string | null
  name: string
  description: string
  category: HabitCategory
  target_days_per_week: number
  goal_target: string | null
  accent: AccentTone
  created_at: string
}

interface HabitCompletionRow {
  id: string
  habit_id: string
  completed_date: string
}

interface CalendarEventRow {
  id: string
  user_id: string
  client_id: string | null
  title: string
  description: string
  event_date: string
  start_time: string | null
  end_time: string | null
  category: EventCategory
  location: string | null
  accent: AccentTone
  created_at: string
}

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase client is not configured.')
  }
  return supabase
}

function mapTaskRow(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    priority: row.priority,
    category: row.category,
    dueDate: row.due_date,
    dueTime: row.due_time ?? undefined,
    estimatedMinutes: row.estimated_minutes ?? 30,
    completed: row.completed,
    createdAt: row.created_at,
  }
}

function mapEventRow(row: CalendarEventRow): CalendarEvent {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    date: row.event_date,
    startTime: row.start_time ?? undefined,
    endTime: row.end_time ?? undefined,
    category: row.category,
    location: row.location ?? undefined,
    accent: row.accent,
    createdAt: row.created_at,
  }
}

// ---------------------------------------------------------------------------
// Profiles
// ---------------------------------------------------------------------------

export async function fetchOrCreateUserProfile(
  activeUser: User,
): Promise<UserProfile> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('profiles')
    .select('id, email, full_name, daily_available_minutes')
    .eq('id', activeUser.id)
    .maybeSingle<ProfileRow>()

  if (error) throw new Error(error.message)

  if (data) {
    return {
      id: data.id,
      email: data.email || activeUser.email || '',
      fullName: data.full_name,
      dailyAvailableMinutes: data.daily_available_minutes ?? 240,
    }
  }

  const fallbackName =
    typeof activeUser.user_metadata?.full_name === 'string'
      ? activeUser.user_metadata.full_name
      : null

  const { data: inserted, error: insertError } = await client
    .from('profiles')
    .upsert(
      {
        id: activeUser.id,
        email: activeUser.email ?? '',
        full_name: fallbackName,
        daily_available_minutes: 240,
      },
      { onConflict: 'id' },
    )
    .select('id, email, full_name, daily_available_minutes')
    .single<ProfileRow>()

  if (insertError) throw new Error(insertError.message)

  return {
    id: inserted.id,
    email: inserted.email,
    fullName: inserted.full_name,
    dailyAvailableMinutes: inserted.daily_available_minutes,
  }
}

export async function updateUserProfileRemote(
  userId: string,
  updates: {
    email: string
    fullName?: string
    dailyAvailableMinutes?: number
  },
): Promise<UserProfile> {
  const client = requireSupabase()
  const payload: Record<string, unknown> = {
    id: userId,
    email: updates.email,
  }
  if (updates.fullName !== undefined) {
    payload.full_name = updates.fullName.trim() || null
  }
  if (updates.dailyAvailableMinutes !== undefined) {
    payload.daily_available_minutes = updates.dailyAvailableMinutes
  }

  const { data, error } = await client
    .from('profiles')
    .upsert(payload, { onConflict: 'id' })
    .select('id, email, full_name, daily_available_minutes')
    .single<ProfileRow>()

  if (error) throw new Error(error.message)

  return {
    id: data.id,
    email: data.email,
    fullName: data.full_name,
    dailyAvailableMinutes: data.daily_available_minutes,
  }
}

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------

export async function fetchTasksRemote(userId: string): Promise<Task[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('tasks')
    .select(
      'id, user_id, client_id, title, description, priority, category, due_date, due_time, estimated_minutes, completed, created_at',
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .returns<TaskRow[]>()

  if (error) throw new Error(error.message)
  return (data ?? []).map(mapTaskRow)
}

export async function createTaskRemote(
  userId: string,
  input: TaskInput,
  clientId?: string,
): Promise<Task> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('tasks')
    .insert({
      user_id: userId,
      client_id: clientId ?? null,
      title: input.title.trim(),
      description: input.description.trim(),
      priority: input.priority,
      category: input.category,
      due_date: input.dueDate,
      due_time: input.dueTime || null,
      estimated_minutes: input.estimatedMinutes ?? 30,
      completed: false,
    })
    .select(
      'id, user_id, client_id, title, description, priority, category, due_date, due_time, estimated_minutes, completed, created_at',
    )
    .single<TaskRow>()

  if (error) throw new Error(error.message)
  return mapTaskRow(data)
}

export async function updateTaskRemote(
  userId: string,
  taskId: string,
  input: TaskInput,
): Promise<Task> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('tasks')
    .update({
      title: input.title.trim(),
      description: input.description.trim(),
      priority: input.priority,
      category: input.category,
      due_date: input.dueDate,
      due_time: input.dueTime || null,
      estimated_minutes: input.estimatedMinutes ?? 30,
    })
    .eq('id', taskId)
    .eq('user_id', userId)
    .select(
      'id, user_id, client_id, title, description, priority, category, due_date, due_time, estimated_minutes, completed, created_at',
    )
    .single<TaskRow>()

  if (error) throw new Error(error.message)
  return mapTaskRow(data)
}

export async function toggleTaskRemote(
  userId: string,
  taskId: string,
  nextCompleted: boolean,
): Promise<Task> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('tasks')
    .update({ completed: nextCompleted })
    .eq('id', taskId)
    .eq('user_id', userId)
    .select(
      'id, user_id, client_id, title, description, priority, category, due_date, due_time, estimated_minutes, completed, created_at',
    )
    .single<TaskRow>()

  if (error) throw new Error(error.message)
  return mapTaskRow(data)
}

export async function deleteTaskRemote(
  userId: string,
  taskId: string,
): Promise<void> {
  const client = requireSupabase()
  const { error } = await client
    .from('tasks')
    .delete()
    .eq('id', taskId)
    .eq('user_id', userId)

  if (error) throw new Error(error.message)
}

// ---------------------------------------------------------------------------
// Habits & Completion Records
// ---------------------------------------------------------------------------

export async function fetchHabitsRemote(userId: string): Promise<Habit[]> {
  const client = requireSupabase()
  const [habitsRes, completionsRes] = await Promise.all([
    client
      .from('habits')
      .select(
        'id, user_id, client_id, name, description, category, target_days_per_week, goal_target, accent, created_at',
      )
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .returns<HabitRow[]>(),
    client
      .from('habit_completions')
      .select('id, habit_id, completed_date')
      .eq('user_id', userId)
      .returns<HabitCompletionRow[]>(),
  ])

  if (habitsRes.error) throw new Error(habitsRes.error.message)
  if (completionsRes.error) throw new Error(completionsRes.error.message)

  const datesByHabit = new Map<string, string[]>()
  for (const record of completionsRes.data ?? []) {
    const existing = datesByHabit.get(record.habit_id) ?? []
    if (!existing.includes(record.completed_date)) {
      existing.push(record.completed_date)
    }
    datesByHabit.set(record.habit_id, existing)
  }

  return (habitsRes.data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description ?? '',
    category: row.category,
    targetDaysPerWeek: row.target_days_per_week,
    goalTarget: row.goal_target ?? undefined,
    accent: row.accent,
    completedDates: (datesByHabit.get(row.id) ?? []).sort(),
    createdAt: row.created_at,
  }))
}

export async function createHabitRemote(
  userId: string,
  input: HabitInput,
  clientId?: string,
): Promise<Habit> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('habits')
    .insert({
      user_id: userId,
      client_id: clientId ?? null,
      name: input.name.trim(),
      description: input.description.trim(),
      category: input.category,
      target_days_per_week: input.targetDaysPerWeek,
      goal_target: input.goalTarget?.trim() || null,
      accent: input.accent,
    })
    .select(
      'id, user_id, client_id, name, description, category, target_days_per_week, goal_target, accent, created_at',
    )
    .single<HabitRow>()

  if (error) throw new Error(error.message)

  return {
    id: data.id,
    name: data.name,
    description: data.description ?? '',
    category: data.category,
    targetDaysPerWeek: data.target_days_per_week,
    goalTarget: data.goal_target ?? undefined,
    accent: data.accent,
    completedDates: [],
    createdAt: data.created_at,
  }
}

export async function updateHabitRemote(
  userId: string,
  habitId: string,
  input: HabitInput,
): Promise<void> {
  const client = requireSupabase()
  const { error } = await client
    .from('habits')
    .update({
      name: input.name.trim(),
      description: input.description.trim(),
      category: input.category,
      target_days_per_week: input.targetDaysPerWeek,
      goal_target: input.goalTarget?.trim() || null,
      accent: input.accent,
    })
    .eq('id', habitId)
    .eq('user_id', userId)

  if (error) throw new Error(error.message)
}

export async function deleteHabitRemote(
  userId: string,
  habitId: string,
): Promise<void> {
  const client = requireSupabase()
  const { error } = await client
    .from('habits')
    .delete()
    .eq('id', habitId)
    .eq('user_id', userId)

  if (error) throw new Error(error.message)
}

export async function setHabitDateCompletionRemote(
  userId: string,
  habitId: string,
  dateKey: string,
  completed: boolean,
): Promise<void> {
  const client = requireSupabase()

  if (completed) {
    const { error } = await client.from('habit_completions').upsert(
      {
        user_id: userId,
        habit_id: habitId,
        completed_date: dateKey,
      },
      { onConflict: 'habit_id,completed_date', ignoreDuplicates: true },
    )
    if (error) throw new Error(error.message)
    return
  }

  const { error } = await client
    .from('habit_completions')
    .delete()
    .eq('user_id', userId)
    .eq('habit_id', habitId)
    .eq('completed_date', dateKey)

  if (error) throw new Error(error.message)
}

// ---------------------------------------------------------------------------
// Calendar Events
// ---------------------------------------------------------------------------

export async function fetchEventsRemote(
  userId: string,
): Promise<CalendarEvent[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('calendar_events')
    .select(
      'id, user_id, client_id, title, description, event_date, start_time, end_time, category, location, accent, created_at',
    )
    .eq('user_id', userId)
    .order('event_date', { ascending: true })
    .returns<CalendarEventRow[]>()

  if (error) throw new Error(error.message)
  return (data ?? []).map(mapEventRow)
}

export async function createEventRemote(
  userId: string,
  input: CalendarEventInput,
  clientId?: string,
): Promise<CalendarEvent> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('calendar_events')
    .insert({
      user_id: userId,
      client_id: clientId ?? null,
      title: input.title.trim(),
      description: input.description.trim(),
      event_date: input.date,
      start_time: input.startTime || null,
      end_time: input.endTime || null,
      category: input.category,
      location: input.location?.trim() || null,
      accent: input.accent,
    })
    .select(
      'id, user_id, client_id, title, description, event_date, start_time, end_time, category, location, accent, created_at',
    )
    .single<CalendarEventRow>()

  if (error) throw new Error(error.message)
  return mapEventRow(data)
}

export async function updateEventRemote(
  userId: string,
  eventId: string,
  input: CalendarEventInput,
): Promise<CalendarEvent> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('calendar_events')
    .update({
      title: input.title.trim(),
      description: input.description.trim(),
      event_date: input.date,
      start_time: input.startTime || null,
      end_time: input.endTime || null,
      category: input.category,
      location: input.location?.trim() || null,
      accent: input.accent,
    })
    .eq('id', eventId)
    .eq('user_id', userId)
    .select(
      'id, user_id, client_id, title, description, event_date, start_time, end_time, category, location, accent, created_at',
    )
    .single<CalendarEventRow>()

  if (error) throw new Error(error.message)
  return mapEventRow(data)
}

export async function deleteEventRemote(
  userId: string,
  eventId: string,
): Promise<void> {
  const client = requireSupabase()
  const { error } = await client
    .from('calendar_events')
    .delete()
    .eq('id', eventId)
    .eq('user_id', userId)

  if (error) throw new Error(error.message)
}

// ---------------------------------------------------------------------------
// Safe First-Login LocalStorage -> Cloud Migration
// ---------------------------------------------------------------------------

export interface LocalMigrationInput {
  tasks: Task[]
  habits: Habit[]
  events: CalendarEvent[]
}

export interface LocalMigrationResult {
  importedTasks: number
  importedHabits: number
  importedCompletions: number
  importedEvents: number
}

/**
 * Safely imports local tasks, habits (including completion dates), and events into Supabase
 * using unique (user_id, client_id) upserts so retries never create duplicates.
 * Never deletes localStorage data.
 */
export async function migrateLocalDataToCloud(
  userId: string,
  localData: LocalMigrationInput,
): Promise<LocalMigrationResult> {
  const client = requireSupabase()
  let importedTasks = 0
  let importedHabits = 0
  let importedCompletions = 0
  let importedEvents = 0

  if (localData.tasks.length > 0) {
    const taskRows = localData.tasks.map((task) => ({
      user_id: userId,
      client_id: task.id,
      title: task.title,
      description: task.description ?? '',
      priority: task.priority,
      category: task.category,
      due_date: task.dueDate,
      due_time: task.dueTime ?? null,
      estimated_minutes: task.estimatedMinutes ?? 30,
      completed: task.completed,
    }))

    const { data, error } = await client
      .from('tasks')
      .upsert(taskRows, {
        onConflict: 'user_id,client_id',
        ignoreDuplicates: true,
      })
      .select('id')

    if (error) throw new Error(`Task migration failed: ${error.message}`)
    importedTasks = data?.length ?? 0
  }

  if (localData.habits.length > 0) {
    const habitRows = localData.habits.map((habit) => ({
      user_id: userId,
      client_id: habit.id,
      name: habit.name,
      description: habit.description ?? '',
      category: habit.category,
      target_days_per_week: habit.targetDaysPerWeek,
      goal_target: habit.goalTarget ?? null,
      accent: habit.accent,
    }))

    const { error: habitUpsertErr } = await client.from('habits').upsert(habitRows, {
      onConflict: 'user_id,client_id',
      ignoreDuplicates: true,
    })

    if (habitUpsertErr) {
      throw new Error(`Habit migration failed: ${habitUpsertErr.message}`)
    }

    const { data: allUserHabits, error: fetchHabitsErr } = await client
      .from('habits')
      .select('id, client_id')
      .eq('user_id', userId)
      .returns<Array<{ id: string; client_id: string | null }>>()

    if (fetchHabitsErr) {
      throw new Error(`Habit lookup failed: ${fetchHabitsErr.message}`)
    }

    const cloudHabitIdByClientId = new Map<string, string>()
    for (const row of allUserHabits ?? []) {
      if (row.client_id) cloudHabitIdByClientId.set(row.client_id, row.id)
    }
    importedHabits = localData.habits.length

    const completionRows: Array<{
      user_id: string
      habit_id: string
      completed_date: string
    }> = []

    for (const habit of localData.habits) {
      const cloudHabitId = cloudHabitIdByClientId.get(habit.id)
      if (!cloudHabitId) continue
      for (const dateKey of new Set(habit.completedDates)) {
        completionRows.push({
          user_id: userId,
          habit_id: cloudHabitId,
          completed_date: dateKey,
        })
      }
    }

    if (completionRows.length > 0) {
      const { data: compData, error: compErr } = await client
        .from('habit_completions')
        .upsert(completionRows, {
          onConflict: 'habit_id,completed_date',
          ignoreDuplicates: true,
        })
        .select('id')

      if (compErr) {
        throw new Error(`Habit completion migration failed: ${compErr.message}`)
      }
      importedCompletions = compData?.length ?? 0
    }
  }

  if (localData.events.length > 0) {
    const eventRows = localData.events.map((event) => ({
      user_id: userId,
      client_id: event.id,
      title: event.title,
      description: event.description ?? '',
      event_date: event.date,
      start_time: event.startTime ?? null,
      end_time: event.endTime ?? null,
      category: event.category,
      location: event.location ?? null,
      accent: event.accent,
    }))

    const { data, error } = await client
      .from('calendar_events')
      .upsert(eventRows, {
        onConflict: 'user_id,client_id',
        ignoreDuplicates: true,
      })
      .select('id')

    if (error) throw new Error(`Event migration failed: ${error.message}`)
    importedEvents = data?.length ?? 0
  }

  return {
    importedTasks,
    importedHabits,
    importedCompletions,
    importedEvents,
  }
}
