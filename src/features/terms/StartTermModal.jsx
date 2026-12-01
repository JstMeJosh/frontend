import { useState } from "react";
import FormField from "../../components/FormField";
import ModalShell from "../../components/ModalShell";
import { getErrorMessage } from "../../utils/errors";

function StartTermModal({ currentTerm, onClose, onSubmit }) {
  const [termName, setTermName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSubmit(termName.trim());
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not start the new term."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell
      title="Start a new term"
      description="Your previous term and its payment history will stay available."
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-900">
          Active students from <strong>{currentTerm}</strong> will be copied into
          the new term with their fee amounts. Their new balances start at zero
          paid; previous payments remain in the old term.
        </div>
        <FormField label="New term name">
          <input
            required
            minLength={2}
            maxLength={60}
            autoFocus
            value={termName}
            onChange={(event) => setTermName(event.target.value)}
            className="field"
            placeholder="e.g. 2026/2027 - Second Term"
          />
        </FormField>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            disabled={busy}
            type="submit"
            className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {busy ? "Starting…" : "Start term"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export default StartTermModal;
