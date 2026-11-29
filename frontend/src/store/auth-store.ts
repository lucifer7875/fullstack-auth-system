import { create } from 'zustand';
import { registerSessionHooks } from '@/lib/api-client';
import { getCurrentUser } from '@/features/auth/api';
import type { PublicUser } from '@/types/api';

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  /** Server-derived identity only — never a token or password. */
  user: PublicUser | null;
  status: AuthStatus;
  setUser: (user: PublicUser) => void;
  clear: () => void;
  /** Loads the session once via `GET /users/me`; concurrent calls share one request. */
  bootstrap: () => Promise<void>;
}

let bootstrapInFlight: Promise<void> | null = null;

// Deliberately no `persist`: nothing auth-related is written to web storage. The session
// survives reloads because the httpOnly cookies do; `bootstrap()` re-hydrates from the API.
export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  status: 'idle',
  setUser: (user) => set({ user, status: 'authenticated' }),
  clear: () => set({ user: null, status: 'unauthenticated' }),
  bootstrap: () => {
    if (get().status === 'authenticated') return Promise.resolve();
    bootstrapInFlight ??= (async () => {
      set({ status: 'loading' });
      try {
        get().setUser(await getCurrentUser());
      } catch {
        get().clear();
      } finally {
        bootstrapInFlight = null;
      }
    })();
    return bootstrapInFlight;
  },
}));

registerSessionHooks({
  onRefreshed: (user) => useAuthStore.getState().setUser(user),
  onSessionLost: () => useAuthStore.getState().clear(),
});
