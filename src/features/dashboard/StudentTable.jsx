import { formatMoney } from "../../utils/money";

function StudentTable({
  students,
  search,
  onSearch,
  loading,
  isCurrentTerm,
  onEdit,
  onArchive,
  onRestore,
  onPayment,
  onHistory,
}) {
  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="font-bold text-slate-900">Student fee records</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {isCurrentTerm
              ? "Manage this term’s students and payment history."
              : "Past term records are read-only; payment corrections remain available."}
          </p>
        </div>
        <label className="relative block sm:w-72">
          <span className="sr-only">Search students</span>
          <span aria-hidden="true" className="pointer-events-none absolute left-3 top-2.5 text-slate-400">
            ⌕
          </span>
          <input
            type="search"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search name, class or phone"
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
          />
        </label>
      </div>

      {loading ? (
        <div className="px-6 py-16 text-center text-sm text-slate-500">
          Loading student records…
        </div>
      ) : students.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-xl text-emerald-700">
            ₦
          </div>
          <h3 className="font-semibold">
            {search ? "No matching students" : "No student records for this view"}
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            {search
              ? "Try another name or class."
              : "Add a student or change the selected term."}
          </p>
        </div>
      ) : (
        <>
          <div className="divide-y divide-slate-100 lg:hidden">
            {students.map((student) => (
              <StudentCard
                key={student._id}
                student={student}
                isCurrentTerm={isCurrentTerm}
                onEdit={onEdit}
                onArchive={onArchive}
                onRestore={onRestore}
                onPayment={onPayment}
                onHistory={onHistory}
              />
            ))}
          </div>
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-3 font-semibold">Student</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Class</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Fee</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Paid</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Balance</th>
                  <th scope="col" className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student) => (
                  <StudentRow
                    key={student._id}
                    student={student}
                    isCurrentTerm={isCurrentTerm}
                    onEdit={onEdit}
                    onArchive={onArchive}
                    onRestore={onRestore}
                    onPayment={onPayment}
                    onHistory={onHistory}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

function StudentActions({ student, isCurrentTerm, onEdit, onArchive, onRestore, onPayment, onHistory }) {
  const isArchived = Boolean(student.archivedAt);
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => onHistory(student)} className="action-button">
        Payments
      </button>
      {isCurrentTerm && !isArchived && (
        <>
          <button type="button" onClick={() => onEdit(student)} className="action-button">
            Edit
          </button>
          {student.balanceKobo > 0 && (
            <button type="button" onClick={() => onPayment(student)} className="action-button action-primary">
              Record payment
            </button>
          )}
          <button type="button" onClick={() => onArchive(student)} className="action-button action-danger">
            Archive
          </button>
        </>
      )}
      {isCurrentTerm && isArchived && (
        <button type="button" onClick={() => onRestore(student)} className="action-button action-primary">
          Restore
        </button>
      )}
    </div>
  );
}

function StudentCard(props) {
  const { student } = props;
  return (
    <article className={`p-4 sm:p-5 ${student.archivedAt ? "bg-slate-50/80" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-slate-900">{student.name}</h3>
          <p className="mt-0.5 text-sm text-slate-500">{student.className}</p>
        </div>
        {student.archivedAt && (
          <span className="shrink-0 rounded-full bg-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
            Archived
          </span>
        )}
      </div>
      <GuardianContact student={student} className="mt-2 text-xs" />
      <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3">
        <MoneyCell label="Fee" amount={student.termFeeKobo} />
        <MoneyCell label="Paid" amount={student.paidKobo} />
        <MoneyCell label="Balance" amount={student.balanceKobo} emphasis />
      </div>
      <div className="mt-4">
        <StudentActions {...props} />
      </div>
    </article>
  );
}

function StudentRow(props) {
  const { student } = props;
  return (
    <tr className={`hover:bg-slate-50/70 ${student.archivedAt ? "bg-slate-50/80" : ""}`}>
      <td className="px-6 py-4">
        <p className="font-semibold text-slate-900">{student.name}</p>
        <GuardianContact
          student={student}
          className="mt-1 text-xs"
          showGuardianLabel
        />
        {student.archivedAt && (
          <span className="mt-1 inline-block text-xs font-semibold text-slate-500">
            Archived
          </span>
        )}
      </td>
      <td className="px-4 py-4 text-slate-600">{student.className}</td>
      <td className="px-4 py-4 font-medium">{formatMoney(student.termFeeKobo)}</td>
      <td className="px-4 py-4 font-medium text-emerald-800">{formatMoney(student.paidKobo)}</td>
      <td className="px-4 py-4">
        <span className={`font-semibold ${student.balanceKobo > 0 ? "text-amber-800" : "text-emerald-800"}`}>
          {formatMoney(student.balanceKobo)}
        </span>
      </td>
      <td className="px-6 py-4">
        <StudentActions {...props} />
      </td>
    </tr>
  );
}

function GuardianContact({ student, className = "", showGuardianLabel = false }) {
  if (!student.guardianName && !student.guardianPhone) return null;

  const phone = student.guardianPhone?.trim();
  const telHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "";
  const guardianLabel = student.guardianName
    ? `${showGuardianLabel ? "Guardian: " : ""}${student.guardianName}`
    : phone && showGuardianLabel
      ? "Guardian"
      : "";

  return (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${className}`}>
      {guardianLabel && (
        <span className="font-semibold text-slate-700">{guardianLabel}</span>
      )}
      {phone && (
        <a
          href={telHref}
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 font-extrabold text-emerald-900 ring-1 ring-emerald-300 transition hover:bg-emerald-200 hover:text-emerald-950"
          aria-label={`Call guardian ${phone}`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-3.5 w-3.5 shrink-0 text-emerald-700"
          >
            <path d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24c1.1.37 2.27.57 3.48.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A18 18 0 0 1 3 3a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.21.2 2.38.57 3.48a1 1 0 0 1-.24 1l-2.23 2.32Z" />
          </svg>
          <span className="uppercase tracking-wide text-emerald-700">Call</span>
          <span className="text-emerald-950">{phone}</span>
        </a>
      )}
    </div>
  );
}

function MoneyCell({ label, amount, emphasis = false }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-1 truncate text-xs font-bold sm:text-sm ${emphasis ? "text-amber-800" : "text-slate-900"}`}>
        {formatMoney(amount)}
      </p>
    </div>
  );
}

export default StudentTable;
