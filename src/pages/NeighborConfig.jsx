import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.jsx";

import {
  listUnits,
  listNeighborConfigs,
  createNeighborConfig,
  updateNeighborConfig,
  deleteNeighborConfig,
} from "@/api/page_flow/NeighborConfig.jsx";

export default function NeighborConfigPage() {
  const [units, setUnits] = useState([]);
  const [configs, setConfigs] = useState([]);

  // form
  const [editingId, setEditingId] = useState(null);
  const [unitId, setUnitId] = useState("");
  const [neighborUnitId, setNeighborUnitId] = useState("");
  const [priorityOrder, setPriorityOrder] = useState(1);
  const [maxStories, setMaxStories] = useState(25);
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);

  const unitMap = useMemo(() => {
    const m = new Map();
    units.forEach((u) => m.set(u.id, u));
    return m;
  }, [units]);

  const loadAll = async () => {
    setError(null);
    setInfo(null);
    try {
      setLoading(true);
      const [u, c] = await Promise.all([listUnits(), listNeighborConfigs()]);
      setUnits(u);
      setConfigs(c);
    } catch (e) {
      setError(e.message || "Load failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setUnitId("");
    setNeighborUnitId("");
    setPriorityOrder(1);
    setMaxStories(25);
    setIsActive(true);
  };

  const onSave = async () => {
    setError(null);
    setInfo(null);

    if (!unitId) return setError("Select Unit");
    if (!neighborUnitId) return setError("Select Neighbor Unit");

    // backend validation: unit != neighbor
    if (String(unitId) === String(neighborUnitId)) {
      return setError("Unit and Neighbor Unit cannot be the same");
    }

    try {
      setSaving(true);

      const payload = {
        unit_id: unitId,
        neighbor_unit_id: neighborUnitId,
        priority_order: priorityOrder,
        max_stories_from_unit: maxStories,
        is_active: isActive,
      };

      if (editingId) {
        await updateNeighborConfig(editingId, payload);
        setInfo("Updated successfully");
      } else {
        await createNeighborConfig(payload);
        setInfo("Created successfully");
      }

      resetForm();
      await loadAll();
    } catch (e) {
      setError(e.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const onEditRow = (row) => {
    setEditingId(row.id);
    setUnitId(String(row.unit_id));
    setNeighborUnitId(String(row.neighbor_unit_id));
    setPriorityOrder(Number(row.priority_order));
    setMaxStories(Number(row.max_stories_from_unit));
    setIsActive(Boolean(row.is_active));
    setInfo(null);
    setError(null);
  };

  const onDeleteRow = async (id) => {
    setError(null);
    setInfo(null);
    try {
      setDeletingId(id);
      await deleteNeighborConfig(id);
      setInfo("Deleted");
      await loadAll();
    } catch (e) {
      setError(e.message || "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="w-full h-full bg-background rounded-lg p-2 flex flex-col">
      {/* top-right like Units page (just refresh) */}
      <div className="w-full h-[60px] flex justify-end p-2">
        <Button onClick={loadAll} variant="outline" disabled={loading}>
          Refresh
        </Button>
      </div>

      {/* form block */}
      <div className="w-full p-4 bg-datatable rounded-lg mb-3">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
          <div className="space-y-2">
            <Label>Unit</Label>
            <select
              className="h-10 rounded-md border bg-background px-3 text-sm w-full"
              value={unitId}
              onChange={(e) => setUnitId(e.target.value)}
            >
              <option value="">Select Unit</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.unit_code} - {u.unit_name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>Neighbor Unit</Label>
            <select
              className="h-10 rounded-md border bg-background px-3 text-sm w-full"
              value={neighborUnitId}
              onChange={(e) => setNeighborUnitId(e.target.value)}
            >
              <option value="">Select Neighbor</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.unit_code} - {u.unit_name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>Priority</Label>
            <Input
              type="number"
              min={1}
              value={priorityOrder}
              onChange={(e) => setPriorityOrder(Number(e.target.value))}
            />
          </div>

          <div className="space-y-2">
            <Label>Max Stories</Label>
            <Input
              type="number"
              min={0}
              value={maxStories}
              onChange={(e) => setMaxStories(Number(e.target.value))}
            />
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <select
              className="h-10 rounded-md border bg-background px-3 text-sm w-full"
              value={isActive ? "1" : "0"}
              onChange={(e) => setIsActive(e.target.value === "1")}
            >
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <Button onClick={onSave} disabled={saving}>
            {saving ? "Saving..." : editingId ? "Update" : "Create"}
          </Button>
          <Button variant="secondary" onClick={resetForm}>
            Clear
          </Button>
        </div>

        {error && <div className="text-red-500 mt-3">Error: {error}</div>}
        {info && <div className="text-green-600 mt-3">{info}</div>}
      </div>

      {/* table block (Units style) */}
      <div className="w-full h-full p-4 bg-datatable rounded-lg">
        {loading ? (
          <div className="text-center py-4">Loading...</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-bold">Id</TableHead>
                <TableHead className="font-bold">Unit</TableHead>
                <TableHead className="font-bold">Neighbor Unit</TableHead>
                <TableHead className="font-bold">Priority</TableHead>
                <TableHead className="font-bold">Max Stories</TableHead>
                <TableHead className="font-bold">Status</TableHead>
                <TableHead className="font-bold text-center">Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {configs.length > 0 ? (
                configs.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>{c.id}</TableCell>
                    <TableCell>
                      {c.unit_code} - {c.unit_name}
                    </TableCell>
                    <TableCell>
                      {c.neighbor_unit_code} - {c.neighbor_unit_name}
                    </TableCell>
                    <TableCell>{c.priority_order}</TableCell>
                    <TableCell>{c.max_stories_from_unit}</TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 rounded text-white text-sm font-semibold ${
                          c.is_active ? "bg-green-500" : "bg-red-500"
                        }`}
                      >
                        {c.is_active ? "Active" : "Inactive"}
                      </span>
                    </TableCell>
                    <TableCell className="items-center justify-center flex space-x-2">
                      <Button variant="secondary" onClick={() => onEditRow(c)}>
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => onDeleteRow(c.id)}
                        disabled={deletingId === c.id}
                      >
                        {deletingId === c.id ? "Deleting..." : "Delete"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                    No records found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
