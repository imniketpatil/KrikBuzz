import { create } from 'zustand'

export const useUiStore = create((set) => ({
  ready: true,
  toggleReady: () => set((state) => ({ ready: !state.ready })),
}))
