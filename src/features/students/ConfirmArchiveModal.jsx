import ModalShell from "../../components/ModalShell";

function ConfirmArchiveModal({ student, onClose, onConfirm, busy }) {
  return (
    <ModalShell
      title={`Archive ${student.name}?`}
      description="This removes the student from the active list without deleting their payment history. You can restore them later."
      onClose={onClose}
    >
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
        >
          Keep student
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onConfirm}
          className="rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
        >
          {busy ? "Archiving…" : "Archive student"}
        </button>
      </div>
    </ModalShell>
  );
}

export default ConfirmArchiveModal;
