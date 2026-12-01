import { useCallback, useEffect, useMemo, useState } from "react";
import Notice from "../components/Notice";
import SummaryCard from "../features/dashboard/SummaryCard";
import StudentTable from "../features/dashboard/StudentTable";
import ConfirmArchiveModal from "../features/students/ConfirmArchiveModal";
import ImportStudentsModal from "../features/students/ImportStudentsModal";
import PaymentHistoryModal from "../features/students/PaymentHistoryModal";
import PaymentModal from "../features/students/PaymentModal";
import StudentModal from "../features/students/StudentModal";
import StartTermModal from "../features/terms/StartTermModal";
import {
  archiveStudent,
  createStudent,
  getStudents,
  importStudents,
  getTerms,
  recordStudentPayment,
  restoreStudent,
  reverseStudentPayment,
  startTerm,
  updateStudent,
} from "../services/studentService";
import { getErrorMessage } from "../utils/errors";
import { downloadFeeReport } from "../utils/csv";
import { formatMoney } from "../utils/money";

function DashboardPage({ user, onSignOut, onTermChanged }) {
  const [students, setStudents] = useState([]);
  const [terms, setTerms] = useState([]);
  const [selectedTerm, setSelectedTerm] = useState(user.currentTerm);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const showNotice = useCallback(
    (message, tone = "success") => setNotice({ message, tone }),
    [],
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      getStudents(selectedTerm, showArchived),
      getTerms(),
    ])
      .then(([studentRows, termData]) => {
        if (!active) return;
        setStudents(studentRows);
        setTerms(termData.terms);
        if (termData.currentTerm !== user.currentTerm) {
          onTermChanged(termData.currentTerm);
        }
      })
      .catch((error) => {
        if (active) {
          showNotice(getErrorMessage(error, "Could not load school records."), "error");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedTerm, showArchived, onTermChanged, user.currentTerm, showNotice]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [studentRows, termData] = await Promise.all([
        getStudents(selectedTerm, showArchived),
        getTerms(),
      ]);
      setStudents(studentRows);
      setTerms(termData.terms);
      onTermChanged(termData.currentTerm);
      return true;
    } catch (error) {
      showNotice(getErrorMessage(error, "Could not refresh school records."), "error");
      return false;
    } finally {
      setLoading(false);
    }
  }, [onTermChanged, selectedTerm, showArchived, showNotice]);

  const totals = useMemo(
    () =>
      students.reduce(
        (sum, student) => ({
          learners: sum.learners + (student.archivedAt ? 0 : 1),
          due: sum.due + (student.archivedAt ? 0 : student.termFeeKobo),
          paid: sum.paid + (student.archivedAt ? 0 : student.paidKobo),
          balance: sum.balance + (student.archivedAt ? 0 : student.balanceKobo),
        }),
        { learners: 0, due: 0, paid: 0, balance: 0 },
      ),
    [students],
  );

  const visibleStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return students;
    return students.filter((student) =>
      [student.name, student.className, student.guardianName, student.guardianPhone]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query)),
    );
  }, [search, students]);

  const handleAddStudent = async (student) => {
    await createStudent(student);
    setModal("");
    showNotice("Student added to this term.");
    await refresh();
  };

  const handleUpdateStudent = async (updates) => {
    await updateStudent(selectedStudent._id, updates);
    setModal("");
    setSelectedStudent(null);
    showNotice("Student details updated.");
    await refresh();
  };

  const handleRecordPayment = async (payment) => {
    await recordStudentPayment(selectedStudent._id, payment);
    setModal("");
    setSelectedStudent(null);
    showNotice("Payment recorded.");
    await refresh();
  };

  const handleReversePayment = async (paymentId, reason) => {
    const updatedStudent = await reverseStudentPayment(
      selectedStudent._id,
      paymentId,
      reason,
    );
    setSelectedStudent(updatedStudent);
    showNotice("Payment reversed. The original entry remains in the audit history.");
    await refresh();
  };

  const handleArchiveStudent = async () => {
    setBusy(true);
    try {
      await archiveStudent(selectedStudent._id);
      setModal("");
      setSelectedStudent(null);
      showNotice("Student archived. Their payment history has been kept.");
      await refresh();
    } catch (error) {
      showNotice(getErrorMessage(error, "Could not archive this student."), "error");
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreStudent = async (student) => {
    try {
      await restoreStudent(student._id);
      showNotice("Student restored to the active list.");
      await refresh();
    } catch (error) {
      showNotice(getErrorMessage(error, "Could not restore this student."), "error");
    }
  };

  const handleStartTerm = async (termName) => {
    const result = await startTerm(termName);
    onTermChanged(result.currentTerm);
    setSelectedTerm(result.currentTerm);
    setShowArchived(false);
    setSearch("");
    setModal("");
    showNotice(
      `New term started. ${result.copiedStudents} active student${result.copiedStudents === 1 ? "" : "s"} copied with fresh balances.`,
    );
  };

  const handleImportStudents = async (rows) => {
    const result = await importStudents(rows);
    const refreshed = await refresh();
    if (refreshed) {
      showNotice(
        `${result.imported} imported, ${result.failed.length} failed.`,
        result.failed.length ? "error" : "success",
      );
    }
    return result;
  };

  const isCurrentTerm = selectedTerm === user.currentTerm;

  return (
    <div className="min-h-screen bg-[#f3f6f4] text-slate-900">
      <header className="sticky top-0 z-[5] border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <a href="/" className="flex min-w-0 items-center gap-2.5" aria-label="SchoolLedger home">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-800 text-sm font-bold text-white">
              SL
            </span>
            <span className="min-w-0">
              <span className="block truncate text-base font-bold tracking-tight sm:text-lg">
                SchoolLedger
              </span>
              <span className="hidden text-xs text-slate-500 sm:block">Fees, made easier</span>
            </span>
          </a>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden max-w-52 text-right md:block">
              <p className="truncate text-sm font-semibold">{user.schoolName}</p>
              <p className="text-xs text-slate-500">{user.currentTerm}</p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 sm:text-sm"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <section className="mb-6 rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800 p-5 text-white shadow-sm sm:p-7 lg:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-200 sm:text-sm">
                {user.schoolName}
              </p>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Fee overview
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-50/80 sm:text-base">
                Know what has come in, what is still due, and who needs a follow-up.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setSelectedStudent(null);
                  setModal("student");
                }}
                disabled={!isCurrentTerm}
                className="rounded-xl bg-white px-4 py-3 text-sm font-bold text-emerald-950 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                + Add student
              </button>
              <button
                type="button"
                onClick={() => setModal("import")}
                disabled={!isCurrentTerm}
                className="rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Import students
              </button>
              <button
                type="button"
                onClick={() => setModal("startTerm")}
                className="rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Start new term
              </button>
            </div>
          </div>
          <div className="mt-6 grid gap-3 border-t border-white/15 pt-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-emerald-100/80">
                Viewing term
              </span>
              <select
                value={selectedTerm}
                onChange={(event) => {
                  setLoading(true);
                  setSelectedTerm(event.target.value);
                  setShowArchived(false);
                  setSearch("");
                }}
                className="w-full rounded-lg border border-white/20 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:ring-2 focus:ring-white/50 sm:max-w-sm"
              >
                {terms.map((term) => (
                  <option key={term} value={term}>{term}{term === user.currentTerm ? " · Current" : ""}</option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <button
                type="button"
                onClick={() => downloadFeeReport(students, selectedTerm)}
                disabled={students.length === 0}
                className="rounded-lg border border-white/30 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
              >
                Export CSV
              </button>
              {isCurrentTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    setShowArchived((current) => !current);
                  }}
                  className="rounded-lg border border-white/30 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10 sm:text-sm"
                >
                  {showArchived ? "Hide archived" : "Show archived"}
                </button>
              )}
            </div>
          </div>
        </section>

        {notice && (
          <Notice tone={notice.tone} onDismiss={() => setNotice(null)}>
            {notice.message}
          </Notice>
        )}

        <section aria-label="Fee totals" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <SummaryCard
            label="Active students"
            value={totals.learners.toLocaleString("en-NG")}
            detail={selectedTerm}
            tone="slate"
          />
          <SummaryCard label="Total fees" value={formatMoney(totals.due)} detail="Expected" tone="blue" />
          <SummaryCard label="Collected" value={formatMoney(totals.paid)} detail="Recorded" tone="green" />
          <SummaryCard label="Outstanding" value={formatMoney(totals.balance)} detail="To follow up" tone="amber" />
        </section>

        <StudentTable
          students={visibleStudents}
          search={search}
          onSearch={setSearch}
          loading={loading}
          isCurrentTerm={isCurrentTerm}
          onEdit={(student) => {
            setSelectedStudent(student);
            setModal("edit");
          }}
          onArchive={(student) => {
            setSelectedStudent(student);
            setModal("archive");
          }}
          onRestore={handleRestoreStudent}
          onPayment={(student) => {
            setSelectedStudent(student);
            setModal("payment");
          }}
          onHistory={(student) => {
            setSelectedStudent(student);
            setModal("history");
          }}
        />
        <p className="mt-5 text-center text-xs leading-5 text-slate-400">
          Payment records are stored for your school account. SchoolLedger does not process payments.
        </p>
      </main>

      {modal === "student" && (
        <StudentModal onClose={() => setModal("")} onSubmit={handleAddStudent} />
      )}
      {modal === "import" && (
        <ImportStudentsModal
          onClose={() => setModal("")}
          onImport={handleImportStudents}
        />
      )}
      {modal === "edit" && selectedStudent && (
        <StudentModal
          student={selectedStudent}
          onClose={() => {
            setModal("");
            setSelectedStudent(null);
          }}
          onSubmit={handleUpdateStudent}
        />
      )}
      {modal === "payment" && selectedStudent && (
        <PaymentModal
          student={selectedStudent}
          onClose={() => {
            setModal("");
            setSelectedStudent(null);
          }}
          onSubmit={handleRecordPayment}
        />
      )}
      {modal === "history" && selectedStudent && (
        <PaymentHistoryModal
          student={selectedStudent}
          onClose={() => {
            setModal("");
            setSelectedStudent(null);
          }}
          onReverse={handleReversePayment}
        />
      )}
      {modal === "archive" && selectedStudent && (
        <ConfirmArchiveModal
          student={selectedStudent}
          busy={busy}
          onClose={() => {
            setModal("");
            setSelectedStudent(null);
          }}
          onConfirm={handleArchiveStudent}
        />
      )}
      {modal === "startTerm" && (
        <StartTermModal
          currentTerm={user.currentTerm}
          onClose={() => setModal("")}
          onSubmit={handleStartTerm}
        />
      )}
    </div>
  );
}

export default DashboardPage;
