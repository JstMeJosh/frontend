import { useState } from "react";
import FormField from "../../components/FormField";
import { loginSchool, registerSchool } from "../../services/authService";
import { getErrorMessage } from "../../utils/errors";

function AuthScreen({ onSuccess }) {
  const [mode, setMode] = useState("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    schoolName: "",
    ownerName: "",
    email: "",
    password: "",
    currentTerm: "",
  });

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result =
        mode === "login"
          ? await loginSchool({ email: form.email, password: form.password })
          : await registerSchool(form);
      onSuccess(result);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "We couldn’t complete that request."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-[#f5f7f5] lg:grid-cols-[1fr_0.9fr]">
      <section className="hidden flex-col justify-between bg-emerald-950 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-sm font-bold">
            SL
          </span>
          <span className="text-lg font-bold">SchoolLedger</span>
        </div>
        <div className="max-w-xl pb-16">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-300">
            Less paper. Clearer records.
          </p>
          <h1 className="text-5xl font-bold leading-tight tracking-tight">
            A calmer way to manage school fees.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-8 text-emerald-100/75">
            Keep this term’s student balances and payment history together, then
            follow up with parents using the channels your school already knows.
          </p>
        </div>
        <p className="text-xs text-emerald-100/50">
          Built for school teams, one clear record at a time.
        </p>
      </section>

      <section className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <p className="text-lg font-bold text-emerald-900">SchoolLedger</p>
            <p className="mt-1 text-sm text-slate-500">Fees, made easier.</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm font-semibold text-emerald-700">
              {mode === "login" ? "Welcome back" : "Start a school account"}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">
              {mode === "login" ? "Sign in to your dashboard" : "Create your account"}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {mode === "login"
                ? "Use the email and password for your school account."
                : "Set up a private workspace for your school."}
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
              >
                {error}
              </div>
            )}

            <form onSubmit={submit} className="mt-6 space-y-4">
              {mode === "register" && (
                <>
                  <FormField label="School name">
                    <input
                      required
                      minLength={2}
                      maxLength={120}
                      name="schoolName"
                      value={form.schoolName}
                      onChange={update}
                      autoComplete="organization"
                      className="field"
                      placeholder="e.g. Greenfield Secondary School"
                    />
                  </FormField>
                  <FormField label="Your name">
                    <input
                      required
                      minLength={2}
                      maxLength={60}
                      name="ownerName"
                      value={form.ownerName}
                      onChange={update}
                      autoComplete="name"
                      className="field"
                      placeholder="School owner or administrator"
                    />
                  </FormField>
                  <FormField label="Current term">
                    <input
                      required
                      minLength={2}
                      maxLength={60}
                      name="currentTerm"
                      value={form.currentTerm}
                      onChange={update}
                      className="field"
                      placeholder="e.g. 2026/2027 - First Term"
                    />
                  </FormField>
                </>
              )}
              <FormField label="Email address">
                <input
                  required
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={update}
                  autoComplete="email"
                  className="field"
                  placeholder="you@school.com"
                />
              </FormField>
              <FormField label="Password">
                <input
                  required
                  minLength={10}
                  maxLength={72}
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={update}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  className="field"
                  placeholder={mode === "register" ? "10+ characters, no more than 72 bytes" : "Enter your password"}
                />
              </FormField>
              <button
                disabled={busy}
                type="submit"
                className="w-full rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy
                  ? "Please wait…"
                  : mode === "login"
                    ? "Sign in"
                    : "Create school account"}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-500">
              {mode === "login" ? "New to SchoolLedger?" : "Already have an account?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "login" ? "register" : "login");
                  setError("");
                }}
                className="font-semibold text-emerald-800 hover:underline"
              >
                {mode === "login" ? "Create an account" : "Sign in"}
              </button>
            </p>
          </div>
          <p className="mt-4 text-center text-xs leading-5 text-slate-400">
            Only add the student and guardian information your school needs for
            fee follow-up.
          </p>
        </div>
      </section>
    </main>
  );
}

export default AuthScreen;
