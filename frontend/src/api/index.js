const BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

function getToken() {
  return localStorage.getItem("token");
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || "Request failed");
  }
  if (res.status === 204) return null;
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data) => request("/auth/register", { method: "POST", body: JSON.stringify(data) }),
  login: (data) => request("/auth/login", { method: "POST", body: JSON.stringify(data) }),
};

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminApi = {
  getPendingUsers: () => request("/admin/pending-users"),
  getAllUsers: () => request("/admin/all-users"),
  approveUser: (id) => request(`/admin/approve/${id}`, { method: "POST" }),
  rejectUser: (id) => request(`/admin/reject/${id}`, { method: "POST" }),
  getAllStudyHours: () => request("/admin/all-study-hours"),
};

// ── Subjects ──────────────────────────────────────────────────────────────────
export const subjectsApi = {
  getAll: () => request("/subjects"),
  add: (name, password) => request("/subjects", { method: "POST", body: JSON.stringify({ name, password }) }),
  edit: (id, name, password) => request(`/subjects/${id}`, { method: "PATCH", body: JSON.stringify({ name, password }) }),
  toggleComplete: (id, password) => request(`/subjects/${id}/complete`, { method: "PATCH", body: JSON.stringify({ password }) }),
  remove: (id, password) => request(`/subjects/${id}`, { method: "DELETE", body: JSON.stringify({ password }) }),

  startStudy: (id) => request(`/subjects/${id}/study/start`, { method: "POST" }),
  endStudy: (id) => request(`/subjects/${id}/study/end`, { method: "POST" }),
  getHours: (id, dateFilter = "all", customDate = null) => {
    const params = new URLSearchParams({ date_filter: dateFilter });
    if (customDate) params.set("custom_date", customDate);
    return request(`/subjects/${id}/study/hours?${params.toString()}`);
  },
  getSessions: (id) => request(`/subjects/${id}/study/sessions`),
};

// ── Sessions (global) ─────────────────────────────────────────────────────────
export const sessionsApi = {
  list: () => request("/sessions"),
  remove: (id, password) => request(`/sessions/${id}`, { method: "DELETE", body: JSON.stringify({ password }) }),
  getActive: () => request("/sessions/active/current"),
};

// ── Profile ───────────────────────────────────────────────────────────────────
export const profileApi = {
  get: (revealMemberSince = false, password = null) => {
    const params = new URLSearchParams();
    if (revealMemberSince) params.set("reveal_member_since", "true");
    if (password) params.set("password", password);
    const qs = params.toString();
    return request(`/profile${qs ? `?${qs}` : ""}`);
  },
  update: (data) => request("/profile", { method: "PATCH", body: JSON.stringify(data) }),
};

// ── Category Passwords ────────────────────────────────────────────────────────
export const passwordsApi = {
  listCategories: () => request("/passwords/categories"),
  set: (category, new_password, account_password) =>
    request("/passwords/set", { method: "POST", body: JSON.stringify({ category, new_password, account_password }) }),
  change: (category, current_category_password, new_password) =>
    request("/passwords/change", { method: "POST", body: JSON.stringify({ category, current_category_password, new_password }) }),
  remove: (category, account_password, category_password) =>
    request("/passwords/delete", { method: "POST", body: JSON.stringify({ category, account_password, category_password }) }),
};

// ── Motivations ───────────────────────────────────────────────────────────────
export const motivationsApi = {
  list: () => request("/motivations"),
  add: (text) => request("/motivations", { method: "POST", body: JSON.stringify({ text }) }),
  edit: (id, text) => request(`/motivations/${id}`, { method: "PATCH", body: JSON.stringify({ text }) }),
  remove: (id) => request(`/motivations/${id}`, { method: "DELETE" }),
};

// ── Todos ─────────────────────────────────────────────────────────────────────
export const todosApi = {
  list: () => request("/todos"),
  add: (text) => request("/todos", { method: "POST", body: JSON.stringify({ text }) }),
  edit: (id, text) => request(`/todos/${id}`, { method: "PATCH", body: JSON.stringify({ text }) }),
  toggle: (id) => request(`/todos/${id}/toggle`, { method: "PATCH" }),
  remove: (id) => request(`/todos/${id}`, { method: "DELETE" }),
};

// ── Settings ──────────────────────────────────────────────────────────────────
export const settingsApi = {
  get: () => request("/settings"),
  update: (data) => request("/settings", { method: "PATCH", body: JSON.stringify(data) }),
};
