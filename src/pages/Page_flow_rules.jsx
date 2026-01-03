/*
  Page_flow_rules.jsx
*/

import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/configs/config.jsx";
import { Card, CardContent } from "@/components/ui/card.jsx";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Separator } from "@/components/ui/separator.jsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area.jsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.jsx";
import PageCard from "@/components/page_flow/cards.jsx";
import fetchDistrict from "@/api/common/fetchDistrict.jsx";
import fetchPlacewithDID from "@/api/common/fetchPlacewithDID.jsx";
import fetchAllUnits from "@/api/common/fetchAllUnit.jsx";
import PageFlowAPI from "@/api/page_flow/page_flow.jsx";
import RequestNeighborStoriesAPI from "@/api/page_flow/requestNeighbor.jsx";
import { toast } from "@/hooks/use-toast.jsx";
import { Input } from "@/components/ui/input.jsx";
import { loadPageFlowSchedule, savePageFlowSchedule, deletePageFlowSchedule, savePageFlowPriority } from "@/api/page_flow/page_flow_rules.jsx";

import { FileIcon, DownloadIcon, EyeIcon, XIcon, UserPlusIcon, Loader2, CheckCircle2, Clock, Trash2, AlertTriangleIcon } from "lucide-react";
// DND-KIT IMPORTS
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";


// COMPONENT FOR EACH DRAGGABLE ROW
function SortableUnitRow({ unit }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: unit.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="w-full border border-muted shadow-sm hover:shadow-md transition rounded-xl cursor-grab active:cursor-grabbing"
    >
      <CardContent className="p-4 flex justify-between items-center" style={{ padding: "0.5rem 2rem" }}>

        <div className="flex flex-col">
          <span className="text-sm text-muted-foreground">
            {unit.unit_name}
          </span>
          <span className="text-l font-bold">
            {unit.unit_code}
          </span>
        </div>

        <div className="text-right">
          <span
            className={`
                            px-3 py-1 rounded text-white text-sm font-semibold
                            ${unit.status === 1 ? "bg-green-500" : "bg-red-500"}
                        `}
          >
            {unit.status === 1 ? "Active" : "Inactive"}
          </span>
          <p className="text-xs mt-1 text-gray-500">
            {unit.editions} Editions
          </p>
        </div>

      </CardContent>
    </Card>
  );
}




export default function Page_flow_rules() {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  // Simplified schedule state - single source of truth
  const [scheduleData, setScheduleData] = useState({
    time: null,
    type: "page_flow"
  });
  const [isEditing, setIsEditing] = useState(false);
  const [tempTime, setTempTime] = useState(""); // For editing only
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [deletingSchedule, setDeletingSchedule] = useState(false);


  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 3 },
    })
  );


  const fetchUnits = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/page-flow-rules/page-flow-priority/load`);
      if (!res.ok) throw new Error("Failed to fetch units");
      const data = await res.json();
      setUnits(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnits();

    // Load schedule
    (async () => {
      try {
        const sched = await loadPageFlowSchedule();
        setScheduleData(sched);
        if (sched?.time) {
          setIsEditing(false);
          setTempTime(sched.time);
        } else {
          setIsEditing(true);
          setTempTime("");
        }
      } catch (error) {
        console.error('Failed to load schedule:', error);
        setIsEditing(true);
      }
    })();
  }, []);

  // schedule save / edit / delete
  const onClickSchedule = async () => {
    if (!isEditing) {
      // Switch to edit mode
      const confirmed = window.confirm(
        "You are changing the page flow time.\nAre you sure you want to continue?"
      );
      if (!confirmed) return;

      setTempTime(scheduleData.time || ""); // Initialize with current value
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
        time: tempTime,
        type: 'page_flow'
      };
      const saved = await savePageFlowSchedule(body);

      setScheduleData(saved); // Update the main state
      setIsEditing(false); // Switch back to display mode

      toast({
        title: "Saved",
        description: `All units will run daily at ${saved.time}`,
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
      await deletePageFlowSchedule();
      setScheduleData({ time: null, type: "page_flow" });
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


  // When the user drags and drops a unit row
  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = units.findIndex((u) => u.id === active.id);
    const newIndex = units.findIndex((u) => u.id === over.id);

    setUnits((items) => arrayMove(items, oldIndex, newIndex));
  };

  // Submit reordered list
  const handleSubmit = () => {
    const priorityDict = {};

    units.forEach((u, index) => {
      priorityDict[u.unit_code] = index + 1;   // first item → 1, second → 2
    });
    var data = savePageFlowPriority({ priorities: priorityDict });
    alert("New priority submitted");
    console.log("New priority submitted: ", data);
  };


  return (
    <div className="w-full h-full p-4 bg-background rounded-lg">
      <div className="flex w-full h-full gap-4">

        {/* LEFT PANEL */}
        <div className="w-[35%] bg-datatable rounded-lg p-4 overflow-auto">
          <h2 className="text-xl font-bold mb-4">Unit priority order</h2>

          {loading ? (
            <div>Loading...</div>
          ) : (
            <DndContext
              sensors={sensors}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={units.map((u) => u.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-4">
                  {units.map((unit) => (
                    <SortableUnitRow key={unit.id} unit={unit} />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}

          {/* SUBMIT BUTTON */}
          <div className="w-full flex justify-center mt-6">
            <Button className="px-6 py-2" onClick={handleSubmit}>
              Submit Order
            </Button>
          </div>
        </div>

        {/* RIGHT EMPTY PANEL */}
        <div className="w-[65%] bg-datatable rounded-lg p-4">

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
                  value={isEditing ? tempTime : (scheduleData.time || "")}
                  onChange={(e) => setTempTime(e.target.value)}
                  disabled={!isEditing}
                  className="mt-1"
                />
                <div className="mt-2 text-xs text-muted-foreground">
                  {scheduleData.time ? (
                    <>Currently scheduled for <strong>{scheduleData.time}</strong> daily</>
                  ) : (
                    <>No schedule set. Please set a time for daily automation.</>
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

                {scheduleData.time && !isEditing && (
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
        </div>

      </div>
    </div>
  );
}