function csvCell(value) {
  let text = String(value ?? "");
  if (/^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function downloadFeeReport(students, termName) {
  const columns = [
    "Student",
    "Class",
    "Guardian",
    "Guardian phone",
    "Term",
    "Fee due (NGN)",
    "Paid (NGN)",
    "Balance (NGN)",
    "Status",
  ];
  const rows = students.map((student) => [
    student.name,
    student.className,
    student.guardianName,
    student.guardianPhone,
    student.termName,
    (student.termFeeKobo / 100).toFixed(2),
    (student.paidKobo / 100).toFixed(2),
    (student.balanceKobo / 100).toFixed(2),
    student.archivedAt ? "Archived" : "Active",
  ]);
  const content = [columns, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
  const blob = new Blob(["\uFEFF", content], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `schoolledger-${termName.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-fees.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
