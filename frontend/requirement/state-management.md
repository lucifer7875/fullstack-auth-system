# Global State Management (Zustand)

**Priority:** Mandatory
**PDF reference:** Technical → "Global State Management with Zustand"; Evaluation → "no sensitive data in localStorage"

---

## 1. Overview
A single Zustand store, `store/auth-store.ts`, holds **who the user is** and **the auth status** — never tokens.

## 2. Store shape
```ts
type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  user: PublicUser | null;        // { id, name, email, role, emailVerified, createdAt }
  status: AuthStatus;
  setUser: (user: PublicUser) => void;   // → status 'authenticated'
  clear: () => void;                     // → user null, status 'unauthenticated'
  bootstrap: () => Promise<void>;        // GET /api/users/me once; sets status
}
```

## 3. Rules
1. **No `persist` middleware** — nothing written to localStorage/sessionStorage. The session survives reloads because the httpOnly cookies survive; `bootstrap()` re-hydrates from the backend.
2. Store holds no access token, refresh token or password.
3. `bootstrap()` is idempotent (concurrent calls share one in-flight promise).
4. Components select narrow slices (`useAuthStore(s => s.user)`) to avoid unnecessary re-renders.
5. Only server-derived auth state lives here; form state stays in React Hook Form; page data (e.g. admin user list) is fetched locally in the page.
6. The API client (`lib/api-client.ts`) uses `useAuthStore.getState()` (outside React) to update/clear the store on refresh success/failure.

## 4. Acceptance criteria
- [ ] After login, DevTools → Application → Local/Session Storage contains nothing auth-related.
- [ ] Reloading `/profile` keeps the user logged in (re-hydrated via `/users/me`).
- [ ] Logout resets the store.
- [ ] Unit test for `setUser` / `clear` transitions.
