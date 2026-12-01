import { useState } from "react";
import FormField from "../../components/FormField";
import ModalShell from "../../components/ModalShell";
import { getErrorMessage } from "../../utils/errors";
import { formatMoney, parseNaira } from "../../utils/money";

function PaymentModal({ student, onClose, onSubmit }) {
  const [form, setForm] = useState({
    amount: "",
    method: "bank_transfer",
    reference: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const amountKobo = parseNaira(form.amount);
    if (!amountKobo) {
      setError("Enter a valid payment amount greater than zero.");
      return;
    }

    setBusy(true);
    try {
      await onSubmit({
        amountKobo,
        method: form.method,
        reference: form.reference,
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not record payment."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell
      title="Record a payment"
      description={`${student.name} · Outstanding balance ${formatMoney(student.balanceKobo)}`}
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        <FormField label="Amount received (₦)">
          <input
            required
            autoFocus
            inputMode="decimal"
            pattern="[0-9]+([.][0-9]{1,2})?"
            name="amount"
            value={form.amount}
            onChange={update}
            className="field"
            placeholder="e.g. 25000"
          />
        </FormField>
        <FormField label="Payment method">
          <select name="method" value={form.method} onChange={update} className="field">
            <option value="bank_transfer">Bank transfer</option>
            <option value="cash">Cash</option>
            <option value="pos">POS</option>
          </select>
        </FormField>
        <FormField label="Reference or note (optional)">
          <input
            maxLength={100}
            name="reference"
            value={form.reference}
            onChange={update}
            className="field"
            placeholder="Receipt number or short note"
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
            {busy ? "Saving…" : "Save payment"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export default PaymentModal;
