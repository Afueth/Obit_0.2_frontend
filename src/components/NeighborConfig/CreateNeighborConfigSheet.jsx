import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button.jsx";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetTrigger,
} from "@/components/ui/sheet.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { API_BASE_URL } from "@/configs/config.jsx";
import { createNeighborConfig } from "@/api/page_flow/NeighborConfig.jsx";

// OPTIONAL: if you store token in localStorage like many apps do
function getToken() {
  return localStorage.getItem("token") || "";
}

export default function CreateNeighborConfigSheet({ onSaved }) {
  const [open, setOpen] = useState(false);
  const [units, setUnits] = useState([]);
  const [loadingUnits, setLoadingUnits] = useState(true);

  const [unitCode, setUnitCode] = useState("");
  const [neighborCodesText, setNeighborCodesText] = useState("");
  const [maxStoriesPerUnit, setMaxStoriesPerUnit] = useState(10);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const neighborCodes = useMemo(() => {
    return neighborCodesText
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
  }, [neighborCodesText]);

  const fetchUnits = async () => {
    try {
      setLoadingUnits(true);
      const res = await fetch(`${API_BASE_URL}/api/units/`);
      if (!res.ok) throw new Error("Failed to fetch units");
      const data = await res.json();
      setUnits(data || []);
    } catch (e) {
      // silently fail; user can still type unit codes manually if you want
      setUnits([]);
    } finally {
      setLoadingUnits(false);
    }
  };

  useEffect(() => {
    if (open) fetchUnits();
  }, [open]);

  const handleSave = async () => {
    setError(null);

    if (!unitCode?.trim()) {
      setError("Unit Code is required");
      return;
    }
    if (neighborCodes.length === 0) {
      setError("Please add at least one neighbor unit code");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        unit_code: unitCode.trim(),
        neighbor_codes: neighborCodes,
        max_stories_per_unit: Number(maxStoriesPerUnit) || 0,
      };

      await createNeighborConfig(payload, getToken());
      setOpen(false);
      setUnitCode("");
      setNeighborCodesText("");
      setMaxStoriesPerUnit(10);

      onSaved?.();
    } catch (e) {
      setError(e.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>Add Neighbor Config</Button>
      </SheetTrigger>

      <SheetContent className="w-[420px] sm:w-[480px]">
        <SheetHeader>
          <SheetTitle>Configure Neighbor Units</SheetTitle>
        </SheetHeader>

        <div className="mt-4 space-y-4">
          <div className="space-y-2">
            <Label>Unit Code</Label>

            {/* If units are available, show a datalist experience */}
            <Input
              placeholder={loadingUnits ? "Loading units..." : "Type Unit Code (e.g. ALP)"}
              value={unitCode}
              onChange={(e) => setUnitCode(e.target.value)}
              list="unitCodesList"
            />
            <datalist id="unitCodesList">
              {units?.map((u) => (
                <option key={u.id} value={u.unit_code}>
                  {u.unit_name} ({u.unit_code})
                </option>
              ))}
            </datalist>
          </div>

          <div className="space-y-2">
            <Label>Neighbor Unit Codes (priority order)</Label>
            <Input
              placeholder="KTM, PTA, ..."
              value={neighborCodesText}
              onChange={(e) => setNeighborCodesText(e.target.value)}
            />
            <div className="text-xs text-muted-foreground">
              Comma-separated. Order matters: first = highest priority.
            </div>
          </div>

          <div className="space-y-2">
            <Label>Max Stories Per Neighbor Unit</Label>
            <Input
              type="number"
              min={0}
              value={maxStoriesPerUnit}
              onChange={(e) => setMaxStoriesPerUnit(e.target.value)}
            />
          </div>

          {error && <div className="text-sm text-red-500">{error}</div>}
        </div>

        <SheetFooter className="mt-6">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
