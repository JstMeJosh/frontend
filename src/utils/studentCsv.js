import { parseNaira } from "./money";

function parseRecords(source) {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const records = [];
  let fields = [];
  let field = "";
  let quoted = false;
  let line = 1;
  let recordLine = 1;

  const finishRecord = () => {
    fields.push(field);
    if (fields.some((value) => value.trim())) {
      records.push({ line: recordLine, fields });
    }
    fields = [];
    field = "";
  };

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
        if (character === "\n") line += 1;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === ",") {
      fields.push(field);
      field = "";
    } else if (character === "\n") {
      finishRecord();
      line += 1;
      recordLine = line;
    } else {
      field += character;
    }
  }

  if (quoted) throw new Error(`CSV has an unclosed quote near line ${recordLine}.`);
  if (field.length > 0 || fields.length > 0) finishRecord();
  return records;
}

function normalizeHeader(value) {
  return value.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
}

export function parseStudentCsv(source) {
  const records = parseRecords(source);
  if (records.length === 0) throw new Error("Paste CSV text or choose a CSV file first.");

  const headers = records[0].fields.map(normalizeHeader);
  const requiredHeaders = ["name", "class", "fee"];
  const missingHeaders = requiredHeaders.filter((header) => !headers.includes(header));
  if (missingHeaders.length) {
    throw new Error(`CSV is missing required column${missingHeaders.length > 1 ? "s" : ""}: ${missingHeaders.join(", ")}.`);
  }

  const duplicateHeaders = headers.filter(
    (header, index) => header && headers.indexOf(header) !== index,
  );
  if (duplicateHeaders.length) {
    throw new Error(`CSV contains a duplicate column: ${duplicateHeaders[0]}.`);
  }

  const indexes = Object.fromEntries(headers.map((header, index) => [header, index]));
  const read = (cells, header) =>
    indexes[header] === undefined ? "" : (cells[indexes[header]] || "").trim();

  const rows = records.slice(1).map(({ line, fields }) => {
    const row = {
      rowNumber: line,
      name: read(fields, "name"),
      className: read(fields, "class"),
      guardianName: read(fields, "guardian name"),
      guardianPhone: read(fields, "guardian phone"),
      fee: read(fields, "fee"),
    };
    const errors = [];
    if (fields.length > headers.length) errors.push("Row has more values than the header.");
    if (row.name.length < 2) errors.push("Student name is required.");
    if (row.name.length > 100) errors.push("Student name must be 100 characters or fewer.");
    if (!row.className) errors.push("Class is required.");
    if (row.className.length > 50) errors.push("Class must be 50 characters or fewer.");
    if (row.guardianName.length > 80) errors.push("Guardian name must be 80 characters or fewer.");
    if (row.guardianPhone.length > 24 || !/^[+\d\s().-]*$/.test(row.guardianPhone)) {
      errors.push("Enter a valid guardian phone number.");
    }
    const feeKobo = parseNaira(row.fee);
    if (!feeKobo || feeKobo > 2_000_000_000) {
      errors.push("Fee must be a positive amount with up to two decimal places.");
    }
    return { ...row, errors };
  });
  if (rows.length > 500) {
    throw new Error("CSV can contain no more than 500 student rows.");
  }
  return rows;
}
