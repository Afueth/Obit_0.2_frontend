/*
  Advertisement.jsx
  Left:
    (1) Global daily schedule time (ALL units) — shows saved time, supports Edit with confirmation
    (2) Manual run for ONE unit using sendToAdvt helper
  Right:
    Local status table (no external status API calls)
*/

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button.jsx";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select.jsx";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table.jsx";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog.jsx";
import { Input } from "@/components/ui/input.jsx";
import { toast } from "@/hooks/use-toast.jsx";
import { EyeIcon, DownloadIcon, Loader2, CheckCircle2, XCircle, Clock, Trash2 } from "lucide-react";

// data helpers
import fetchAllUnits from "@/api/common/fetchAllUnit.jsx";
import { loadAdvtSchedule, saveAdvtSchedule, deleteAdvtSchedule } from "@/api/AdvertisementFlow/advertisement.jsx";
import sendToAdvt from "@/api/page_flow/send_to_advt.jsx"; // Using the correct helper

function pct(success, total) {
  if (!total) return "—";
  return `${Math.round((success / total) * 100)}%`;
}

function formatDuration(secOrStr) {
  if (!secOrStr) return "—";
  if (typeof secOrStr === "string") return secOrStr;
  const s = Number(secOrStr);
  if (Number.isNaN(s)) return "—";
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r ? `${m}m ${r}s` : `${m}m`;
}

function PdfPreviewDialog({ open, onOpenChange, pdfUrl, title }) {
  const filename = useMemo(() => {
    try {
      const u = new URL(pdfUrl);
      return decodeURIComponent(u.pathname.split("/").pop() || "output.pdf");
    } catch {
      return "output.pdf";
    }
  }, [pdfUrl]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl w-[96vw] h-[85vh] p-0 overflow-hidden">
        <DialogHeader className="p-4 border-b">
          <DialogTitle className="text-lg">{title || "Preview"}</DialogTitle>
          <DialogDescription className="sr-only">Generated PDF preview</DialogDescription>
        </DialogHeader>

        <div className="flex-1 h-[calc(85vh-64px)] relative bg-neutral-50">
          {pdfUrl ? (
            <object data={pdfUrl} type="application/pdf" className="w-full h-full">
              <iframe src={pdfUrl} title="PDF" className="w-full h-full" />
            </object>
          ) : (
            <div className="w-full h-full grid place-items-center text-neutral-500">No PDF available</div>
          )}

          {pdfUrl && (
            <div className="absolute bottom-3 right-3 flex gap-2">
              <a
                href={pdfUrl}
                download={filename}
                className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium bg-white hover:bg-neutral-50"
              >
                <DownloadIcon size={16} />
                Download
              </a>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Advertisement() {
  // units
  const [units, setUnits] = useState([]);
  const [selectedUnit, setSelectedUnit] = useState(null);

  // Simplified schedule state - single source of truth
  const [scheduleData, setScheduleData] = useState({
    daily_time: null,
    timezone: "Asia/Kolkata",
    scope: "all_units"
  });
  const [isEditing, setIsEditing] = useState(false);
  const [tempTime, setTempTime] = useState(""); // For editing only
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [deletingSchedule, setDeletingSchedule] = useState(false);

  // local status rows (no external status API)
  const [rows, setRows] = useState([]);

  // manual run spinner
  const [isRunningManual, setIsRunningManual] = useState(false);

  // PDF preview
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewTitle, setPreviewTitle] = useState("");

  // optimistic id map
  const tempIdMap = useRef(new Map());

  useEffect(() => {
    (async () => {
      try {
        const u = await fetchAllUnits();
        setUnits(u?.data || []);
      } catch (error) {
        console.error('Failed to load units:', error);
        toast({
          title: "Error",
          description: "Failed to load units",
          status: "error",
          duration: 3000,
        });
      }

      try {
        const sched = await loadAdvtSchedule();
        console.log('Loaded schedule:', sched); // Debug log
        setScheduleData(sched);
        
        // Simple logic: if time exists, show it and allow editing; if not, go to edit mode
        if (sched?.daily_time) {
          setIsEditing(false); // Time exists, show "Edit" button
          setTempTime(sched.daily_time); // Initialize temp with current value
        } else {
          setIsEditing(true); // No time set, show "Save" button
          setTempTime(""); // Start with empty
        }
      } catch (error) {
        console.error('Failed to load schedule:', error);
        // If loading fails, default to editing mode
        setIsEditing(true);
        setScheduleData({ daily_time: null, timezone: "Asia/Kolkata", scope: "all_units" });
      }
    })();
  }, []);

  // optimistic rows
  const appendOptimisticRow = (unit) => {
    const tempId = `tmp_${unit.unit_code || unit.code || unit.id}_${Date.now()}`;
    const row = {
      _optimistic: true,
      _tempId: tempId,
      unit_id: unit.id ?? unit.unit_id,
      unit_name: unit.unit_name,
      unit_code: unit.unit_code || unit.code || unit.id,
      success_count: 0,
      total_count: 0,
      processing_time: "—",
      updated_at: new Date().toISOString(),
      started_at: new Date().toISOString(),
      pdf_url: null,
      state: "running",
    };
    setRows((prev) => [row, ...prev]);
    return tempId;
  };

  const settleOptimisticRow = ({ tempId, result }) => {
    if (result?.request_id) tempIdMap.current.set(tempId, result.request_id);
    setRows((prev) =>
      prev.map((r) => {
        if (r._optimistic && r._tempId === tempId) {
          const success = result?.ok || !!result?.success;
          return {
            ...r,
            _optimistic: false,
            success_count: result?.data?.successful_editions ?? result?.successful_editions ?? (success ? 1 : 0),
            total_count: result?.data?.total_editions ?? result?.total_editions ?? 1,
            processing_time: result?.data?.summary?.total_processing_time || result?.processing_time || "—",
            updated_at: new Date().toISOString(),
            pdf_url: result?.data?.pdf_url || result?.pdf_url || null,
            state: success ? "ok" : "fail",
          };
        }
        return r;
      })
    );
  };

  // schedule save / edit / delete
  const onClickSchedule = async () => {
    if (!isEditing) {
      // Switch to edit mode
      const confirmed = window.confirm(
        "You are changing the advertisement flow time.\nRe-think — this affects the entire system."
      );
      if (!confirmed) return;
      
      setTempTime(scheduleData.daily_time || ""); // Initialize with current value
      setIsEditing(true);
      return;
    }

    // Save mode
    if (!tempTime) {
      toast({ 
        title: "Time required", 
        description: "Select a daily time (HH:mm)", 
        status: "error", 
        duration: 2000 
      });
      return;
    }

    setSavingSchedule(true);
    try {
      const body = { 
        daily_time: tempTime, 
        timezone: scheduleData.timezone, 
        scope: "all_units" 
      };
      const saved = await saveAdvtSchedule(body);
      
      setScheduleData(saved); // Update the main state
      setIsEditing(false); // Switch back to display mode
      
      toast({
        title: "Saved",
        description: `All units will run daily at ${saved.daily_time} (${saved.timezone})`,
        status: "success",
        duration: 2500,
      });
    } catch (e) {
      console.error('Save error:', e);
      toast({
        title: "Schedule save failed",
        description: e.message || "Backend /api/advt-schedule/save returned an error.",
        status: "error",
        duration: 3000,
      });
    } finally {
      setSavingSchedule(false);
    }
  };

  const onDeleteSchedule = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete the daily schedule?\nThis will stop all automated advertisement generation."
    );
    if (!confirmed) return;

    setDeletingSchedule(true);
    try {
      await deleteAdvtSchedule();
      setScheduleData({ daily_time: null, timezone: "Asia/Kolkata", scope: "all_units" });
      setTempTime("");
      setIsEditing(true); // Switch to editing mode since no schedule exists
      
      toast({
        title: "Deleted",
        description: "Daily schedule has been removed",
        status: "success",
        duration: 2500,
      });
    } catch (e) {
      toast({
        title: "Delete failed",
        description: e.message || "Failed to delete schedule",
        status: "error",
        duration: 3000,
      });
    } finally {
      setDeletingSchedule(false);
    }
  };

  // manual run using sendToAdvt helper
  const runManual = async () => {
    if (!selectedUnit) {
      toast({ 
        title: "Select unit", 
        description: "Pick a unit to run manually.", 
        status: "error", 
        duration: 2000 
      });
      return;
    }
    
    setIsRunningManual(true);
    const tempId = appendOptimisticRow(selectedUnit);
    
    try {
      const payload = {
        unit_id: selectedUnit.id,
        unit_code: selectedUnit.unit_code || selectedUnit.code || selectedUnit.id,
        unit_name: selectedUnit.unit_name,
        process_all_editions: true,
        schedule_type: "immediate",
        timestamp: new Date().toISOString(),
      };

      // Use the correct sendToAdvt helper
      const result = await sendToAdvt(payload);
      
      settleOptimisticRow({ tempId, result });
      
      toast({
        title: result?.ok ? "Started" : "Failed",
        description: result?.data?.message || result?.message || "",
        status: result?.ok ? "success" : "error",
        duration: 2500,
      });
    } catch (e) {
      console.error('Manual run error:', e);
      settleOptimisticRow({ tempId, result: { ok: false, success: false } });
      toast({ 
        title: "Error", 
        description: e.message || "Manual run failed", 
        status: "error", 
        duration: 2500 
      });
    } finally {
      setIsRunningManual(false);
    }
  };

  // preview
  const onOpenPreview = (row) => {
    if (!row?.pdf_url) {
      toast({ 
        title: "No PDF", 
        description: "This unit does not have a generated PDF yet.", 
        status: "warning", 
        duration: 2000 
      });
      return;
    }
    setPreviewUrl(row.pdf_url);
    setPreviewTitle(`${row.unit_name} ${row.unit_code ? `(${row.unit_code})` : ""}`);
    setPreviewOpen(true);
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="grid grid-cols-1 lg:grid-cols-[420px,1fr] gap-4">
        {/* LEFT */}
        <div className="space-y-4">
          {/* Global schedule */}
          <div className="bg-card rounded-xl shadow-sm border p-4">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="text-primary" size={18} />
              <h3 className="text-base font-semibold">Automation (All Units)</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Daily time (Asia/Kolkata)</label>
                <Input
                  type="time"
                  value={isEditing ? tempTime : (scheduleData.daily_time || "")}
                  onChange={(e) => setTempTime(e.target.value)}
                  disabled={!isEditing}
                  className="mt-1"
                />
                <div className="mt-2 text-xs text-muted-foreground">
                  {scheduleData.daily_time ? (
                    <>Currently scheduled for <strong>{scheduleData.daily_time}</strong> daily</>
                  ) : (
                    <>No schedule set. Please set a time for daily automation.</>
                  )}
                </div>
              </div>

              {/* Units chips */}
              <div className="pt-2">
                <div className="text-xs font-medium text-muted-foreground mb-2">Units</div>
                <div className="flex flex-wrap gap-2">
                  {units.length === 0 ? (
                    <span className="text-xs text-muted-foreground">Loading…</span>
                  ) : (
                    units.map((u) => (
                      <span
                        key={u.id}
                        className="text-xs px-2 py-1 rounded-full border bg-muted/40"
                        title={u.unit_code ? `${u.unit_name} (${u.unit_code})` : u.unit_name}
                      >
                        {u.unit_code || u.unit_name}
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-2 space-y-2">
                <Button className="w-full" onClick={onClickSchedule} disabled={savingSchedule}>
                  {savingSchedule ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="animate-spin" size={16} />
                      Saving…
                    </span>
                  ) : isEditing ? (
                    "Save Daily Schedule"
                  ) : (
                    "Edit Daily Schedule"
                  )}
                </Button>

                {scheduleData.daily_time && !isEditing && (
                  <Button 
                    variant="destructive" 
                    className="w-full" 
                    onClick={onDeleteSchedule} 
                    disabled={deletingSchedule}
                  >
                    {deletingSchedule ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="animate-spin" size={16} />
                        Deleting…
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2">
                        <Trash2 size={16} />
                        Delete Schedule
                      </span>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Manual run */}
          <div className="bg-card rounded-xl shadow-sm border p-4">
            <h3 className="text-base font-semibold mb-4">Manual Run (Single Unit)</h3>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Select Unit</label>
                <Select
                  onValueChange={(value) => {
                    const selected = units.find((u) => String(u.id) === String(value));
                    setSelectedUnit(selected || null);
                  }}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Choose a unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {units.map((u) => (
                      <SelectItem key={u.id} value={String(u.id)}>
                        {u.unit_name} {u.unit_code ? `(${u.unit_code})` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-2">
                <Button className="w-full" disabled={!selectedUnit || isRunningManual} onClick={runManual}>
                  {isRunningManual ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="animate-spin" size={16} />
                      Running…
                    </span>
                  ) : (
                    "Run Now"
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Local status table */}
        <div className="bg-card rounded-xl shadow-sm border p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold">Generation Status</h3>
          </div>

          <div className="w-full overflow-auto rounded-md bg-datatable">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-bold">Unit</TableHead>
                  <TableHead className="font-bold">Code</TableHead>
                  <TableHead className="font-bold">Started</TableHead>
                  <TableHead className="font-bold">Updated</TableHead>
                  <TableHead className="font-bold">Success</TableHead>
                  <TableHead className="font-bold">Total</TableHead>
                  <TableHead className="font-bold">Success %</TableHead>
                  <TableHead className="font-bold">Time</TableHead>
                  <TableHead className="font-bold text-center">Status</TableHead>
                  <TableHead className="font-bold text-center">View</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-10 text-muted-foreground">
                      No runs yet. Save a schedule or run a unit manually.
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => {
                    const ok =
                      (row.state === "ok") ||
                      ((row.success_count || 0) >= (row.total_count || 0) && (row.total_count || 0) > 0);
                    const running = row._optimistic || row.state === "running";
                    const startedAt = row.started_at || row.updated_at;

                    return (
                      <TableRow key={row._tempId || row.unit_id || `${row.unit_code}_${row.updated_at}`}>
                        <TableCell>{row.unit_name}</TableCell>
                        <TableCell>{row.unit_code || "—"}</TableCell>
                        <TableCell>{startedAt ? new Date(startedAt).toLocaleString() : "—"}</TableCell>
                        <TableCell>{row.updated_at ? new Date(row.updated_at).toLocaleString() : "—"}</TableCell>
                        <TableCell>{row.success_count ?? 0}</TableCell>
                        <TableCell>{row.total_count ?? 0}</TableCell>
                        <TableCell>{pct(row.success_count ?? 0, row.total_count ?? 0)}</TableCell>
                        <TableCell>{formatDuration(row.processing_time)}</TableCell>

                        <TableCell className="text-center">
                          {running ? (
                            <span className="inline-flex items-center gap-1 text-blue-600 font-medium">
                              <Loader2 className="animate-spin" size={16} /> Running…
                            </span>
                          ) : ok ? (
                            <span className="inline-flex items-center gap-1 text-green-600 font-medium">
                              <CheckCircle2 size={16} /> OK
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-orange-600 font-medium">
                              <XCircle size={16} /> Partial/Fail
                            </span>
                          )}
                        </TableCell>

                        <TableCell className="text-center">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onOpenPreview(row)}
                            disabled={!row.pdf_url}
                            title={row.pdf_url ? "Preview PDF" : "No PDF available"}
                          >
                            <EyeIcon size={18} />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      <PdfPreviewDialog open={previewOpen} onOpenChange={setPreviewOpen} pdfUrl={previewUrl} title={previewTitle} />
    </div>
  );
}
