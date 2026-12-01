import apiClient from "./apiClient";

export async function getStudents(termName, includeArchived = false) {
  const { data } = await apiClient.get("/api/students", {
    params: { termName, includeArchived },
  });
  return data.students;
}

export async function getTerms() {
  const { data } = await apiClient.get("/api/students/terms");
  return data;
}

export async function startTerm(termName) {
  const { data } = await apiClient.post("/api/students/terms", { termName });
  return data;
}

export async function createStudent(student) {
  const { data } = await apiClient.post("/api/students", student);
  return data.student;
}

export async function importStudents(rows) {
  const { data } = await apiClient.post("/api/students/import", { rows });
  return data;
}

export async function updateStudent(studentId, updates) {
  const { data } = await apiClient.patch(`/api/students/${studentId}`, updates);
  return data.student;
}

export async function archiveStudent(studentId) {
  const { data } = await apiClient.post(`/api/students/${studentId}/archive`);
  return data.student;
}

export async function restoreStudent(studentId) {
  const { data } = await apiClient.post(`/api/students/${studentId}/restore`);
  return data.student;
}

export async function recordStudentPayment(studentId, payment) {
  const { data } = await apiClient.post(
    `/api/students/${studentId}/payments`,
    payment,
  );
  return data.student;
}

export async function reverseStudentPayment(studentId, paymentId, reason) {
  const { data } = await apiClient.post(
    `/api/students/${studentId}/payments/${paymentId}/reverse`,
    { reason },
  );
  return data.student;
}
