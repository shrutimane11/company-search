export function readParams(search) {
  const params = new URLSearchParams(search);
  return {
    q: params.get("q") || "",
    state: params.get("state") || "",
    status: params.get("status") || "",
  };
}

export function buildQuery({ q = "", state = "", status = "" } = {}) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (state) params.set("state", state);
  if (status) params.set("status", status);
  const text = params.toString();
  return text ? `?${text}` : "";
}
