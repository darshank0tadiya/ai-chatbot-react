export function authFetch(url, options = {}) {
  const token = localStorage.getItem("BOTFLOW_TOKEN");
  const headers = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  return fetch(url, { ...options, headers });
}
