const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Retourne les headers communs, avec le token JWT si disponible.
 */
function getHeaders(includeAuth = true) {
  const headers = { 'Content-Type': 'application/json' };
  if (includeAuth) {
    const token = localStorage.getItem('eduqr_token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Wrapper fetch générique avec gestion des erreurs.
 */
async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Erreur ${res.status}`);
  }
  return data;
}

// ============================================================
// AUTH
// ============================================================

export async function login(username, password) {
  const data = await apiFetch('/api/auth/login', {
    method: 'POST',
    headers: getHeaders(false),
    body: JSON.stringify({ username, password }),
  });
  localStorage.setItem('eduqr_token', data.token);
  return data;
}

export function logout() {
  localStorage.removeItem('eduqr_token');
}

export function isAuthenticated() {
  return !!localStorage.getItem('eduqr_token');
}

// ============================================================
// STUDENTS
// ============================================================

export async function getStudents() {
  return apiFetch('/api/students', { headers: getHeaders() });
}

export async function createStudent(student) {
  return apiFetch('/api/students', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(student),
  });
}

export async function updateStudent(id, student) {
  return apiFetch(`/api/students/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(student),
  });
}

export async function deleteStudent(id) {
  return apiFetch(`/api/students/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
}

export function getQrDownloadUrl(id, format = 'png') {
  const token = localStorage.getItem('eduqr_token');
  return `${BASE_URL}/api/students/${id}/qr?format=${format}&token=${token}`;
}

// ============================================================
// DOCUMENTS
// ============================================================

export async function getDocuments(studentId) {
  return apiFetch(`/api/documents/${studentId}`, { headers: getHeaders() });
}

export async function uploadDocument(studentId, file, type, description) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('type', type);
  formData.append('description', description);

  const token = localStorage.getItem('eduqr_token');
  const res = await fetch(`${BASE_URL}/api/documents/${studentId}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Erreur upload');
  return data;
}

export async function deleteDocument(id) {
  return apiFetch(`/api/documents/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
}

// ============================================================
// PUBLIC (sans auth)
// ============================================================

export async function getPublicStudent(token) {
  return apiFetch(`/api/public/student/${token}`, {
    headers: { 'Content-Type': 'application/json' },
  });
}
