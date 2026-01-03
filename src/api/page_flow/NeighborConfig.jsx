import { API_BASE_URL } from "@/configs/config.jsx";

const BASE = `${API_BASE_URL}/api/neighbor-config`;

async function readJson(res) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return { detail: text };
  }
}

export async function listUnits() {
  const res = await fetch(`${BASE}/units`);
  const data = await readJson(res);
  if (!res.ok) throw new Error(data?.detail || "Failed to load units");
  return Array.isArray(data) ? data : [];
}

export async function listNeighborConfigs() {
  const res = await fetch(`${BASE}/list`);
  const data = await readJson(res);
  if (!res.ok) throw new Error(data?.detail || "Failed to load neighbor configs");
  return Array.isArray(data) ? data : [];
}

export async function createNeighborConfig(payload) {
  const res = await fetch(`${BASE}/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      unit_id: Number(payload.unit_id),
      neighbor_unit_id: Number(payload.neighbor_unit_id),
      priority_order: Number(payload.priority_order),
      max_stories_from_unit: Number(payload.max_stories_from_unit),
      is_active: Boolean(payload.is_active),
    }),
  });

  const data = await readJson(res);
  if (!res.ok) throw new Error(data?.detail || "Failed to create neighbor config");
  return data;
}

export async function updateNeighborConfig(configId, payload) {
  const res = await fetch(`${BASE}/${configId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      unit_id: payload.unit_id !== undefined ? Number(payload.unit_id) : undefined,
      neighbor_unit_id: payload.neighbor_unit_id !== undefined ? Number(payload.neighbor_unit_id) : undefined,
      priority_order: payload.priority_order !== undefined ? Number(payload.priority_order) : undefined,
      max_stories_from_unit: payload.max_stories_from_unit !== undefined ? Number(payload.max_stories_from_unit) : undefined,
      is_active: payload.is_active !== undefined ? Boolean(payload.is_active) : undefined,
    }),
  });

  const data = await readJson(res);
  if (!res.ok) throw new Error(data?.detail || "Failed to update neighbor config");
  return data;
}

export async function deleteNeighborConfig(configId) {
  const res = await fetch(`${BASE}/${configId}`, { method: "DELETE" });
  const data = await readJson(res);
  if (!res.ok) throw new Error(data?.detail || "Failed to delete neighbor config");
  return data;
}
