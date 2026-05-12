import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setAuth: (user, token) =>
        set({ user, token, isAuthenticated: true }),

      updateUser: (user) =>
        set((state) => ({ ...state, user })),

      logout: () =>
        set({ user: null, token: null, isAuthenticated: false }),

      hasRole: (role) => {
        const state = useAuthStore.getState();
        return state.user?.roles?.includes(role) || false;
      },

      hasPermission: (permission) => {
        const state = useAuthStore.getState();
        return state.user?.permissions?.includes(permission) || false;
      },

      isAdmin: () => {
        const state = useAuthStore.getState();
        return state.user?.roles?.some((r) =>
          ['super_admin', 'city_admin'].includes(r)
        ) || false;
      },
    }),
    { name: 'trafficguard-auth' }
  )
);
