// The ONLY network module on the frontend. Every component imports from here.

const TOKEN_KEY = "trueshelf_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(t) {
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  const text = await res.text();
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { error: text };
  }
  if (!res.ok) {
    const err = new Error((data && data.error) || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// ---- Auth ----
export function register(payload) {
  return request("/auth/register", { method: "POST", body: payload, auth: false });
}
export function login(payload) {
  return request("/auth/login", { method: "POST", body: payload, auth: false });
}
export function me() {
  return request("/auth/me");
}

// ---- Sales ----
export function getSales(params = {}) {
  const q = new URLSearchParams(params).toString();
  return request(`/sales${q ? `?${q}` : ""}`);
}
export function getSkus() {
  return request("/sales/skus");
}

// ---- Demand ----
export function getDemand(sku, store) {
  const q = store ? `?store=${encodeURIComponent(store)}` : "";
  return request(`/demand/${encodeURIComponent(sku)}${q}`);
}

// ---- Accuracy ----
export function getAccuracy(status) {
  const q = status ? `?status=${status}` : "";
  return request(`/accuracy${q}`);
}
export function recomputeAccuracy() {
  return request("/accuracy/recompute", { method: "POST" });
}

// ---- Buy recommendations ----
export function getBuyRecommendations(params = {}) {
  const q = new URLSearchParams(params).toString();
  return request(`/buy-recommendations${q ? `?${q}` : ""}`);
}
export function recomputeBuy() {
  return request("/buy-recommendations/recompute", { method: "POST" });
}
export function updateRecommendation(id, payload) {
  return request(`/buy-recommendations/${id}`, { method: "PUT", body: payload });
}

// ---- Overrides ----
export function getOverrides() {
  return request("/overrides");
}
export function createOverride(payload) {
  return request("/overrides", { method: "POST", body: payload });
}
export function updateOverride(id, payload) {
  return request(`/overrides/${id}`, { method: "PUT", body: payload });
}

// ---- Promos ----
export function getPromos(params = {}) {
  const q = new URLSearchParams(params).toString();
  return request(`/promos${q ? `?${q}` : ""}`);
}