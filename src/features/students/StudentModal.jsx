import { useState } from "react";
import FormField from "../../components/FormField";
import ModalShell from "../../components/ModalShell";
import { getErrorMessage } from "../../utils/errors";
import { parseNaira } from "../../utils/money";

const initialForm = {
  name: "",
  className: "",
  guardianName: "",
  guardianPhone: "",
  feeDue: "",
};

function StudentModal({ student, onClose, onSubmit }) {
  const [form, setForm] = useState(() =>
    student
      ? {
          name: student.name,
          className: student.className,
          guardianName: student.guardianName || "",
          guardianPhone: student.guardianPhone || "",
          feeDue: (student.termFeeKobo / 100).toFixed(2).replace(/\.00$/, ""),
        }
      : initialForm,
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const feeDueKobo = parseNaira(form.feeDue);
    if (!feeDueKobo) {
      setError("Enter a valid fee amount greater than zero.");
      return;
    }

    setBusy(true);
    try {
      await onSubmit({
        name: form.name,
        className: form.className,
        guardianName: form.guardianName,
        guardianPhone: form.guardianPhone,
        feeDueKobo,
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not add student."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell
      title={student ? "Edit student" : "Add student"}
      description={
        student
          ? "Update this student’s details and current-term fee."
          : "Add only the details needed for this term’s fee record."
      }
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        <FormField label="Student name">
          <input
            required
            minLength={2}
            maxLength={100}
            name="name"
            value={form.name}
            onChange={update}
            className="field"
            autoFocus
          />
        </FormField>
        <FormField label="Class or year group">
          <input
            required
            maxLength={50}
            name="className"
            value={form.className}
            onChange={update}
            className="field"
            placeholder="e.g. JSS 2"
          />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Guardian name (optional)">
            <input
              maxLength={80}
              name="guardianName"
              value={form.guardianName}
              onChange={update}
              className="field"
            />
          </FormField>
          <FormField label="Guardian phone (optional)">
            <input
              type="tel"
              maxLength={24}
              name="guardianPhone"
              value={form.guardianPhone}
              onChange={update}
              className="field"
              placeholder="e.g. 080..."
            />
          </FormField>
        </div>
        <FormField label="Fee due this term (₦)">
          <input
            required
            inputMode="decimal"
            pattern="[0-9]+([.][0-9]{1,2})?"
            name="feeDue"
            value={form.feeDue}
            onChange={update}
            className="field"
            placeholder="e.g. 85000"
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
            {busy ? "Saving…" : student ? "Save changes" : "Add student"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export default StudentModal;
