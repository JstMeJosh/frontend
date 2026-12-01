import { useState } from "react";
import ModalShell from "../../components/ModalShell";
import { getErrorMessage } from "../../utils/errors";
import { parseStudentCsv } from "../../utils/studentCsv";

function ImportStudentsModal({ onClose, onImport }) {
  const [csvText, setCsvText] = useState("");
  const [previewRows, setPreviewRows] = useState([]);
  const [inputError, setInputError] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const preview = () => {
    setInputError("");
    setResult(null);
    try {
      const rows = parseStudentCsv(csvText);
      setPreviewRows(rows);
      if (rows.length === 0) setInputError("The CSV has headers but no student rows.");
    } catch (error) {
      setPreviewRows([]);
      setInputError(error.message);
    }
  };

  const selectFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setInputError("Choose a .csv file.");
      return;
    }
    if (file.size > 1_000_000) {
      setInputError("CSV file must be smaller than 1 MB.");
      return;
    }
    try {
      setCsvText(await file.text());
      setPreviewRows([]);
      setInputError("");
      setResult(null);
    } catch (error) {
      setInputError(
        getErrorMessage(error, "Could not read the selected CSV file."),
      );
    }
  };

  const submit = async () => {
    const validRows = previewRows.filter((row) => row.errors.length === 0);
    if (!validRows.length) return;
    setBusy(true);
    setInputError("");
    try {
      const response = await onImport(
        previewRows.map(({ errors: _errors, ...row }) => row),
      );
      setResult(response);
    } catch (error) {
      setInputError(getErrorMessage(error, "Could not import student rows."));
    } finally {
      setBusy(false);
    }
  };

  const validCount = previewRows.filter((row) => row.errors.length === 0).length;
  const invalidCount = previewRows.length - validCount;

  return (
    <ModalShell
      title="Import students"
      description="Paste a CSV or upload a file. New records are added to the current term."
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm leading-6 text-blue-900">
          Required columns: <code>name,class,fee</code>. Optional columns:
          <code> guardian name,guardian phone</code>. Use a header row; do not
          include a term name. Maximum 500 rows.
        </div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Upload a .csv file
          </span>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={selectFile}
            className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-emerald-800 hover:file:bg-emerald-100"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Or paste CSV text
          </span>
          <textarea
            rows={5}
            value={csvText}
            onChange={(event) => {
              setCsvText(event.target.value);
              setPreviewRows([]);
              setInputError("");
              setResult(null);
            }}
            className="field min-h-32 resize-y font-mono text-xs leading-5"
            placeholder={"name,class,guardian name,guardian phone,fee\nAmaka Okafor,JSS 2,Mrs Okafor,08012345678,85000"}
          />
        </label>
        {inputError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
            {inputError}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={preview}
            disabled={!csvText.trim() || busy}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Preview rows
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={validCount === 0 || busy || Boolean(result)}
            className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Importing…" : `Import ${validCount} valid rows`}
          </button>
        </div>

        {previewRows.length > 0 && (
          <section aria-label="CSV preview" className="overflow-hidden rounded-xl border border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2.5">
              <p className="text-sm font-semibold text-slate-800">
                Preview · {previewRows.length} row{previewRows.length === 1 ? "" : "s"}
              </p>
              <p className="text-xs text-slate-600">
                {validCount} valid{invalidCount ? ` · ${invalidCount} with errors` : ""}
              </p>
            </div>
            <div className="max-h-64 overflow-auto">
              <table className="w-full min-w-[690px] text-left text-xs">
                <thead className="sticky top-0 bg-white text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Row</th>
                    <th className="px-3 py-2">Student</th>
                    <th className="px-3 py-2">Class</th>
                    <th className="px-3 py-2">Guardian</th>
                    <th className="px-3 py-2">Fee</th>
                    <th className="px-3 py-2">Validation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {previewRows.map((row) => (
                    <tr key={row.rowNumber} className={row.errors.length ? "bg-red-50/60" : ""}>
                      <td className="px-3 py-2">{row.rowNumber}</td>
                      <td className="px-3 py-2">{row.name || "—"}</td>
                      <td className="px-3 py-2">{row.className || "—"}</td>
                      <td className="px-3 py-2">{row.guardianName || "—"}</td>
                      <td className="px-3 py-2">{row.fee || "—"}</td>
                      <td className={`max-w-56 whitespace-normal px-3 py-2 ${row.errors.length ? "text-red-800" : "font-medium text-emerald-800"}`}>
                        {row.errors.length ? row.errors.join(" ") : "Ready"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {result && (
          <section role={result.failed.length ? "alert" : "status"} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="font-semibold text-slate-900">
              {result.imported} imported, {result.failed.length} failed
            </h3>
            {result.failed.length > 0 && (
              <ul className="mt-2 max-h-36 list-inside list-disc space-y-1 overflow-y-auto text-sm text-red-800">
                {result.failed.map((failure, index) => (
                  <li key={`${failure.rowNumber}-${index}`}>
                    Row {failure.rowNumber}: {failure.reason}
                  </li>
                ))}
              </ul>
            )}
            {result.failed.length === 0 && (
              <p className="mt-1 text-sm text-emerald-800">
                All valid rows were added to the current term.
              </p>
            )}
          </section>
        )}

        {result && (
          <div className="flex justify-end">
            <button type="button" onClick={onClose} className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">
              Done
            </button>
          </div>
        )}
      </div>
    </ModalShell>
  );
}

export default ImportStudentsModal;
