import { createContext, useContext, useState, ReactNode } from 'react'

export type DateFilterOption =
  | 'all_time'
  | 'this_week'
  | 'last_7_days'
  | 'last_week'
  | 'this_month'
  | 'last_30_days'
  | 'last_month'
  | 'last_3_months'
  | 'last_6_months'
  | 'this_year'
  | 'last_365_days'
  | 'last_year'

interface DateRange {
  start_date?: string
  end_date?: string
}

interface DateFilterContextType {
  dateFilter: DateFilterOption
  setDateFilter: (filter: DateFilterOption) => void
  getDateRange: () => DateRange
}

const DateFilterContext = createContext<DateFilterContextType | undefined>(undefined)

export function DateFilterProvider({ children }: { children: ReactNode }) {
  const [dateFilter, setDateFilter] = useState<DateFilterOption>('all_time')

  const getDateRange = (): DateRange => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

    switch (dateFilter) {
      case 'all_time':
        return {}

      case 'this_week': {
        // Start of this week (Sunday)
        const startOfWeek = new Date(today)
        startOfWeek.setDate(today.getDate() - today.getDay())
        return {
          start_date: startOfWeek.toISOString(),
          end_date: now.toISOString(),
        }
      }

      case 'last_7_days': {
        const sevenDaysAgo = new Date(today)
        sevenDaysAgo.setDate(today.getDate() - 7)
        return {
          start_date: sevenDaysAgo.toISOString(),
          end_date: now.toISOString(),
        }
      }

      case 'last_week': {
        // Last week (Sunday to Saturday)
        const lastWeekEnd = new Date(today)
        lastWeekEnd.setDate(today.getDate() - today.getDay())
        const lastWeekStart = new Date(lastWeekEnd)
        lastWeekStart.setDate(lastWeekEnd.getDate() - 7)
        return {
          start_date: lastWeekStart.toISOString(),
          end_date: lastWeekEnd.toISOString(),
        }
      }

      case 'this_month': {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        return {
          start_date: startOfMonth.toISOString(),
          end_date: now.toISOString(),
        }
      }

      case 'last_30_days': {
        const thirtyDaysAgo = new Date(today)
        thirtyDaysAgo.setDate(today.getDate() - 30)
        return {
          start_date: thirtyDaysAgo.toISOString(),
          end_date: now.toISOString(),
        }
      }

      case 'last_month': {
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59)
        return {
          start_date: startOfLastMonth.toISOString(),
          end_date: endOfLastMonth.toISOString(),
        }
      }

      case 'last_3_months': {
        const threeMonthsAgo = new Date(today)
        threeMonthsAgo.setMonth(today.getMonth() - 3)
        return {
          start_date: threeMonthsAgo.toISOString(),
          end_date: now.toISOString(),
        }
      }

      case 'last_6_months': {
        const sixMonthsAgo = new Date(today)
        sixMonthsAgo.setMonth(today.getMonth() - 6)
        return {
          start_date: sixMonthsAgo.toISOString(),
          end_date: now.toISOString(),
        }
      }

      case 'this_year': {
        const startOfYear = new Date(now.getFullYear(), 0, 1)
        return {
          start_date: startOfYear.toISOString(),
          end_date: now.toISOString(),
        }
      }

      case 'last_365_days': {
        const oneYearAgo = new Date(today)
        oneYearAgo.setDate(today.getDate() - 365)
        return {
          start_date: oneYearAgo.toISOString(),
          end_date: now.toISOString(),
        }
      }

      case 'last_year': {
        const startOfLastYear = new Date(now.getFullYear() - 1, 0, 1)
        const endOfLastYear = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59)
        return {
          start_date: startOfLastYear.toISOString(),
          end_date: endOfLastYear.toISOString(),
        }
      }

      default:
        return {}
    }
  }

  return (
    <DateFilterContext.Provider value={{ dateFilter, setDateFilter, getDateRange }}>
      {children}
    </DateFilterContext.Provider>
  )
}

export function useDateFilter() {
  const context = useContext(DateFilterContext)
  if (context === undefined) {
    throw new Error('useDateFilter must be used within a DateFilterProvider')
  }
  return context
}
