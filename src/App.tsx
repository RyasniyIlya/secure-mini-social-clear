import { useEffect, useState } from "react";
import {
  ApiError,
  getCurrentUser,
  getErrorMessage,
  logout,
} from "./api/socialApi";
import { AuthPanel } from "./components/AuthPanel";
import { Feed } from "./components/Feed";
import type { User } from "./types";

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isBooting, setIsBooting] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  useEffect(() => {
    void bootApp();
  }, []);

  async function bootApp() {
    const minimumDelay = new Promise((resolve) => setTimeout(resolve, 300));

    try {
      setIsBooting(true);
      setBootError(null);
      setAuthNotice(null);

      const [result] = await Promise.all([getCurrentUser(), minimumDelay]);
      setCurrentUser(result.user);
    } catch (error) {
      await minimumDelay;
      setCurrentUser(null);

      if (error instanceof ApiError && error.status === 401) {
        setAuthNotice("Please register or log in to continue.");
        return;
      }

      setBootError(getErrorMessage(error));
    } finally {
      setIsBooting(false);
    }
  }

  async function handleLogout() {
    await logout().catch(() => undefined);
    setCurrentUser(null);
    setAuthNotice("You have been logged out.");
  }

  return (
    <main className="min-h-screen bg-slate-950 px-3 py-5 text-white sm:px-4 sm:py-8 lg:px-6">
      {isBooting ? (
        <section className="mx-auto flex min-h-[70vh] max-w-md items-center">
          <div className="w-full rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center shadow-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-slate-500">
              Secure MiniSocial
            </p>

            <div className="mx-auto mt-6 h-10 w-10 animate-spin rounded-full border-2 border-slate-700 border-t-white" />

            <p className="mt-5 text-sm text-slate-400">Loading secure session...</p>
          </div>
        </section>
      ) : bootError ? (
        <section className="mx-auto flex min-h-[70vh] max-w-md items-center">
          <div className="w-full rounded-2xl border border-red-900/60 bg-red-950/30 p-6 text-center shadow-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-red-300">
              Connection issue
            </p>

            <h1 className="mt-3 text-2xl font-bold text-white">
              We could not load your session
            </h1>

            <p className="mt-3 text-sm leading-6 text-red-100/80">
              {bootError}
            </p>

            <button
              type="button"
              onClick={bootApp}
              className="mt-5 rounded-xl bg-white px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-slate-200"
            >
              Try again
            </button>
          </div>
        </section>
      ) : !currentUser ? (
        <AuthPanel notice={authNotice} onAuthenticated={setCurrentUser} />
      ) : (
        <>
              <div className="mx-auto mb-6 max-w-5xl sm:mb-8">
                <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5 shadow-2xl shadow-slate-950/40 sm:p-7">
                  <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.25em] text-cyan-300 sm:text-sm sm:tracking-[0.3em]">
                        Secure MiniSocial
                      </p>

                      <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                        Type-safe social feed
                      </h1>

                      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
                        React + TypeScript pet project with typed posts,
                        comments, reactions, protected API routes and backend
                        security checks.
                      </p>
                    </div>

                    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
                      <p className="text-xs text-slate-500">Signed in as</p>
                      <p className="mt-1 font-semibold text-white">
                        @{currentUser.username}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2 text-xs text-slate-400">
                    {[
                      "React",
                      "TypeScript",
                      "Express API",
                      "Zod",
                      "CSRF",
                      "Prisma",
                    ].map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-slate-800 bg-slate-950 px-3 py-1"
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-5 rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-slate-500 hover:bg-slate-950"
                  >
                    Logout
                  </button>
                </div>
              </div>

              <Feed
                currentUser={currentUser}
                onLogout={(message) => {
                  setCurrentUser(null);
                  setAuthNotice(message ?? "Please log in again.");
                }}
              />
        </>
      )}
    </main>
  );
}

export default App;
