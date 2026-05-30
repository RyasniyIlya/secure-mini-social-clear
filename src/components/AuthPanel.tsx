import { useState, type FormEvent } from "react";
import { login, register } from "../api/socialApi";
import type { User } from "../types";

type AuthPanelProps = {
  notice?: string | null;
  onAuthenticated: (user: User) => void;
};

type AuthMode = "register" | "login";

export function AuthPanel({ notice, onAuthenticated }: AuthPanelProps) {
  const [mode, setMode] = useState<AuthMode>("register");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result =
        mode === "register"
          ? await register({
              name,
              username,
              password,
              ...(avatarUrl.trim() ? { avatarUrl: avatarUrl.trim() } : {}),
            })
          : await login({
              username,
              password,
            });

      onAuthenticated(result.user);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Authentication failed."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError(null);
  }

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md items-center">
      <form
        onSubmit={handleSubmit}
        className="w-full rounded-3xl border border-slate-800 bg-slate-900/90 p-4 shadow-2xl shadow-slate-950/50 sm:p-6"
      >
        <div className="mb-5">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-cyan-300">
            Secure MiniSocial
          </p>

          <h1 className="mt-3 text-2xl font-bold text-white">
            {mode === "register" ? "Create account" : "Welcome back"}
          </h1>

          {notice && (
            <p className="mt-3 rounded-xl border border-cyan-900/60 bg-cyan-950/30 px-4 py-2 text-sm text-cyan-100">
              {notice}
            </p>
          )}
        </div>

        <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={
              mode === "register"
                ? "rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-950"
                : "rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition hover:text-slate-200"
            }
          >
            Register
          </button>

          <button
            type="button"
            onClick={() => switchMode("login")}
            className={
              mode === "login"
                ? "rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-950"
                : "rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition hover:text-slate-200"
            }
          >
            Login
          </button>
        </div>

        <div className="space-y-3">
          {mode === "register" && (
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Name"
              required
              minLength={2}
              maxLength={60}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-slate-500"
            />
          )}

          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Username"
            required
            minLength={3}
            maxLength={24}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-slate-500"
          />

          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            type="password"
            required
            minLength={mode === "register" ? 8 : 1}
            maxLength={72}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-slate-500"
          />

          {mode === "register" && (
            <input
              value={avatarUrl}
              onChange={(event) => setAvatarUrl(event.target.value)}
              placeholder="Avatar URL, optional"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-slate-500"
            />
          )}
        </div>

        {error && (
          <p className="mt-4 rounded-xl border border-red-900/60 bg-red-950/40 px-4 py-2 text-sm text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-5 w-full rounded-xl bg-white px-4 py-3 text-sm font-medium text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting
            ? "Please wait..."
            : mode === "register"
            ? "Create account"
            : "Login"}
        </button>
      </form>
    </section>
  );
}
