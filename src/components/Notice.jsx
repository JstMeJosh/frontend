function Notice({ children, onDismiss, tone = "success" }) {
  const styles =
    tone === "error"
      ? "border-red-200 bg-red-50 text-red-900"
      : "border-emerald-200 bg-emerald-50 text-emerald-900";

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`mb-5 flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${styles}`}
    >
      {children}
      <button type="button" onClick={onDismiss} aria-label="Dismiss message">
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}

export default Notice;
