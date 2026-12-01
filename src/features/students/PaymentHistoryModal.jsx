import { useState } from "react";
import FormField from "../../components/FormField";
import ModalShell from "../../components/ModalShell";
import { getErrorMessage } from "../../utils/errors";
import { formatMoney } from "../../utils/money";

const dateFormatter = new Intl.DateTimeFormat("en-NG", {
  dateStyle: "medium",
  timeStyle: "short",
});

function PaymentHistoryModal({ student, onClose, onReverse }) {
  const [reversingId, setReversingId] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const payments = [...student.payments].sort(
    (a, b) => new Date(b.recordedAt) - new Date(a.recordedAt),
  );

  const reverse = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onReverse(reversingId, reason);
      setReversingId("");
      setReason("");
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not reverse this payment."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell
      title="Payment history"
      description={`${student.name} · ${student.termName}`}
      onClose={onClose}
    >
      {payments.length === 0 ? (
        <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
          No payments recorded for this term.
        </p>
      ) : (
        <ul className="max-h-[55vh] space-y-3 overflow-y-auto pr-1">
          {payments.map((payment) => {
            const reversed = payment.status === "reversed";
            return (
              <li
                key={payment._id}
                className={`rounded-xl border p-4 ${reversed ? "border-red-100 bg-red-50/60" : "border-slate-200 bg-white"}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className={`font-semibold ${reversed ? "text-slate-500 line-through" : "text-slate-900"}`}>
                      {formatMoney(payment.amountKobo)}
                    </p>
                    <p className="mt-1 text-xs capitalize text-slate-500">
                      {payment.method?.replace("_", " ")} ·{" "}
                      {dateFormatter.format(new Date(payment.recordedAt))}
                    </p>
                    {payment.reference && (
                      <p className="mt-1 break-all text-xs text-slate-500">
                        Ref: {payment.reference}
                      </p>
                    )}
                    {reversed && (
                      <p className="mt-2 text-xs text-red-800">
                        Reversed{payment.reversalReason ? `: ${payment.reversalReason}` : ""}
                      </p>
                    )}
                  </div>
                  {reversed ? (
                    <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800">
                      Reversed
                    </span>
                  ) : reversingId === payment._id ? null : (
                    <button
                      type="button"
                      onClick={() => {
                        setReversingId(payment._id);
                        setReason("");
                        setError("");
                      }}
                      className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-800 hover:bg-red-50"
                    >
                      Reverse payment
                    </button>
                  )}
                </div>
                {reversingId === payment._id && (
                  <form onSubmit={reverse} className="mt-4 space-y-3 border-t border-red-100 pt-4">
                    <p className="text-sm font-medium text-slate-700">
                      This keeps the entry for your records but removes it from the paid total.
                    </p>
                    <FormField label="Reason for reversal">
                      <input
                        required
                        minLength={3}
                        maxLength={200}
                        autoFocus
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        className="field"
                        placeholder="e.g. Entered against the wrong student"
                      />
                    </FormField>
                    {error && (
                      <p role="alert" className="text-sm text-red-800">{error}</p>
                    )}
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReversingId("")}
                        className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={busy}
                        className="rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
                      >
                        {busy ? "Reversing…" : "Confirm reversal"}
                      </button>
                    </div>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Done
        </button>
      </div>
    </ModalShell>
  );
}

export default PaymentHistoryModal;
