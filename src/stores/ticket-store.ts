import { create } from 'zustand'
import type { TicketFilters } from '@/types'

interface TicketState {
  filters: TicketFilters
  refreshKey: number

  setFilters: (filters: Partial<TicketFilters>) => void
  resetFilters: () => void
  triggerRefresh: () => void
}

const defaultFilters: TicketFilters = {
  status: '',
  priority: '',
  search: '',
  page: 1,
}

export const useTicketStore = create<TicketState>((set) => ({
  filters: { ...defaultFilters },
  refreshKey: 0,

  setFilters: (newFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...newFilters, page: newFilters.page ?? 1 },
    })),

  resetFilters: () => set({ filters: { ...defaultFilters } }),

  triggerRefresh: () => set((state) => ({ refreshKey: state.refreshKey + 1 })),
}))
