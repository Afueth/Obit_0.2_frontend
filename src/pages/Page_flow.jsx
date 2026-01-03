/*
  Page_flow.jsx
  - Runs PageFlow using the SAME pipeline as cards.jsx:
    GenerateDelimitedCommonApi -> sendToFlow -> (auto) RequestNeighborStories -> reflow-with-neighbors
  - Shows PDF preview
  - Manual JSON upload (flows same pipeline)
  - UI cleaned to use "primary" theme accents
*/

import { useEffect, useMemo, useState } from "react";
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

import GenerateDelimitedCommonApi from "@/api/GenerateDelimited/generate_delimited";
import sendToFlow from "@/api/page_flow/send_to_flow";
import getDayMonth from "@/utils/get_mal_day_month.jsx";

import { savePageFlowFiles } from "@/api/page_flow/save_file.jsx";
import { toast } from "@/hooks/use-toast.jsx";

import {
  FileIcon,
  DownloadIcon,
  EyeIcon,
  XIcon,
  UserPlusIcon,
  AlertTriangleIcon,
  UploadIcon,
  Sparkles,
} from "lucide-react";

/* ---------------------------------- utils ---------------------------------- */

const toText = (v) => {
  if (v == null) return "";
  if (typeof v === "string") return v;
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
};

// Same extraction logic used in cards.jsx
const extractEditionUnitList = (raw) => {
  const isEditionTuples = (arr) =>
    Array.isArray(arr) &&
    arr.every(
      (e) =>
        Array.isArray(e) &&
        e.length >= 2 &&
        !Number.isNaN(parseInt(e[0], 10)) &&
        Array.isArray(e[1])
    );
  if (Array.isArray(raw) && isEditionTuples(raw)) return raw;
  if (raw && Array.isArray(raw.result) && isEditionTuples(raw.result)) return raw.result;
  if (raw && Array.isArray(raw.data) && isEditionTuples(raw.data)) return raw.data;
  return null;
};

const buildDelimitedPayload = ({ unitCode, edition, filename, dayMonth, pageNumber, email }) => {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const formattedDate = tomorrow.toISOString().split("T")[0];

  return {
    unit: unitCode || "",
    Edition: edition ? parseInt(edition, 10) : null,
    type: "Common",
    fileName: filename || "",
    delimited: ",",
    Year: dayMonth?.year || "",
    Month: dayMonth?.month || "",
    Day: dayMonth?.date || "",
    A: dayMonth?.day || "A",
    PageType: pageNumber ? (parseInt(pageNumber, 10) % 2 === 0 ? "even" : "odd") : null,
    pageNo: pageNumber || "",
    email: email || "",
    date: formattedDate || "",
  };
};

const editionLabel = (unitCode, editionNum) => {
  if (unitCode === "OK") {
    if (Number(editionNum) === 1) return "DK";
    if (Number(editionNum) === 2) return "DM";
  }
  return String(editionNum);
};

/* ------------------------------- PDF Preview ------------------------------- */

const PDFPreview = ({ pdfBase64, previewData, onClose }) => {
  const [pdfUrl, setPdfUrl] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!pdfBase64) return;
    try {
      const bytes = Uint8Array.from(atob(pdfBase64), (c) => c.charCodeAt(0));
      const blob = new Blob([bytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
    } catch (e) {
      setError(e.message);
    }
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdfBase64]);

  if (error) return <div className="text-red-500 p-4">❌ Error converting PDF: {error}</div>;
  if (!pdfUrl) return <div className="text-gray-500 p-4">Waiting for PDF data…</div>;

  const hasNeighbor = previewData?.space_requirements?.requires_neighbor_stories;
  const info = previewData?.space_requirements;

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex justify-between items-center p-2 border-b bg-gray-50">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <FileIcon className="h-5 w-5" />
          PDF Preview
          {previewData?.isManualUpload && (
            <span className="bg-primary text-primary-foreground px-2 py-0.5 rounded text-xs">Manual Upload</span>
          )}
          {hasNeighbor && (
            <span className="text-orange-600 text-sm flex items-center gap-1">
              <AlertTriangleIcon className="h-4 w-4" />
              Empty Space Detected
            </span>
          )}
        </h3>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="border-primary text-primary"
            onClick={() => {
              const a = document.createElement("a");
              a.href = pdfUrl;
              a.download = `PageFlow_${Date.now()}.pdf`;
              a.click();
            }}
          >
            <DownloadIcon className="h-4 w-4 mr-1" />
            Download
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-primary text-primary"
            onClick={() => window.open(pdfUrl, "_blank")}
          >
            <EyeIcon className="h-4 w-4 mr-1" />
            Open
          </Button>
          <Button variant="outline" size="sm" onClick={onClose}>
            <XIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {hasNeighbor && (
        <div className="p-3 bg-yellow-50 border-b border-yellow-200">
          <div className="flex items-center gap-2 text-yellow-800 mb-2">
            <UserPlusIcon className="h-4 w-4" />
            <span className="font-medium">Space Requirements Detected</span>
          </div>
          <div className="text-sm text-yellow-700 space-y-1">
            <div>• {info?.empty_positions || 0} empty positions</div>
            <div>• {(info?.free_height_cm ?? 0).toFixed(1)} cm free height</div>
            <div>
              • Need: {info?.photoless_needed || 0} photoless + {info?.with_photo_needed || 0} with-photo stories
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 p-2">
        <iframe src={pdfUrl} width="100%" height="100%" style={{ border: "none" }} />
      </div>
    </div>
  );
};

/* ------------------------------- Main Screen ------------------------------- */

export default function Page_flow() {
  // Data
  const [districts, setDistricts] = useState([]); // (kept for future use)
  const [places, setPlaces] = useState([]); // (kept for future use)
  const [allunits, setAllunits] = useState([]);

  // Selection
  const [finalSelectedDistrict, setFinalSelectedDistrict] = useState(null); // (kept for future use)
  const [selectedPlaces, setSelectedPlaces] = useState([]); // (kept for future use)
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [selectedEdition, setSelectedEdition] = useState(null);

  // Preview / state
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [isSavingToDb, setIsSavingToDb] = useState(false);

  // Manual JSON upload
  const [manualJsonFile, setManualJsonFile] = useState(null);
  const [isManualUpload, setIsManualUpload] = useState(false);

  // Date helpers
  const dayMonth = useMemo(() => getDayMonth(), []);

  useEffect(() => {
    fetchDistrict().then((d) => setDistricts(d?.data || []));
    fetchAllUnits().then((d) => setAllunits(d?.data || []));
  }, []);

  useEffect(() => {
    if (finalSelectedDistrict) {
      fetchPlacewithDID(finalSelectedDistrict).then((r) => setPlaces(r?.data || []));
    } else {
      setPlaces([]);
    }
  }, [finalSelectedDistrict]);

  // Build default filename like cards.jsx (simplified)
  const computedFilename = useMemo(() => {
    if (!selectedUnit || !selectedEdition) return "";
    const version = "A";
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const formattedDate = tomorrow.toISOString().split("T")[0];
    return `${selectedUnit?.unit_code || "UNIT"}-Obit-${selectedUnit?.unit_name || ""}-Manorama-${selectedEdition}-${formattedDate}-${version}`;
  }, [selectedUnit, selectedEdition]);

  /* ------------------------------ DB Save Helper ------------------------------ */

  const saveFilesToDatabase = async ({ base, unitCode, edition, filename, unitObj, dayMonthObj, obitsCount }) => {
    try {
      setIsSavingToDb(true);

      // Similar to cards.jsx session id style
      const sessionId = `session_${Date.now()}`;

      const fileData = {
        pdf_base64: base?.pdf_base64 || "",
        sla_base64: base?.sla_base64 || "",
        unit_name: unitObj?.unit_name || "",
        unit_code: unitCode,
        edition,
        rule_id: base?.rule_id || "",
        generated_at: new Date().toISOString(),
        processing_time: base?.processing_time || 0,
        obituaries_processed: base?.obituaries_processed ?? obitsCount,
        obituaries_placed: base?.obituaries_placed ?? obitsCount,
        neighbor_stories_integrated: !!base?.neighbor_reflow,
        neighbor_stories_added: base?.placed_count || 0,
        space_requirements: base?.space_requirements,
        file_paths: {
          pdf: base?.output_pdf_path || "",
          sla: base?.output_sla_path || "",
        },
      };

      const result = await savePageFlowFiles(
        fileData,
        unitCode,
        edition,
        filename,
        sessionId,
        unitObj,
        dayMonthObj
      );

      if (result?.success) {
        return result.file_id;
      }

      throw new Error(result?.message || "Failed to save files");
    } catch (e) {
      toast({
        title: "⚠️ Database Save Failed",
        description: String(e?.message || e),
        variant: "destructive",
      });
      return null;
    } finally {
      setIsSavingToDb(false);
    }
  };

  /* ------------------------------ Form Handlers ------------------------------ */

  const handleSubmit = async () => {
    try {
      if (!selectedUnit?.unit_code || !selectedEdition) {
        toast({
          title: "Missing selection",
          description: "Please select a Unit and an Edition before submitting.",
          variant: "destructive",
        });
        return;
      }

      setProcessing(true);
      setIsManualUpload(false);

      // 1) Generate delimited (same as cards.jsx)
      const genPayload = buildDelimitedPayload({
        unitCode: selectedUnit?.unit_code,
        edition: selectedEdition,
        filename: computedFilename,
        dayMonth,
        pageNumber: null,
        email: selectedUnit?.unit_mail,
      });

      const genRes = await GenerateDelimitedCommonApi(genPayload);
      if (!genRes?.ok || !genRes?.data) {
        toast({
          title: "Failed",
          description: toText(genRes?.message || "GenerateDelimited failed."),
          variant: "destructive",
        });
        return;
      }

      // 2) Extract obits
      const list = extractEditionUnitList(genRes.data);
      const editionNum = parseInt(String(selectedEdition), 10);
      const unitCode = selectedUnit?.unit_code;
      let obits = [];

      if (list) {
        const editionBlock = list.find((e) => Number(e[0]) === editionNum);
        const unitsArray = editionBlock ? editionBlock[1] : null;
        const unitBlock = Array.isArray(unitsArray)
          ? unitsArray.find((u) => String(u[0]) === unitCode)
          : null;
        obits = unitBlock ? unitBlock[1] : [];
      }

      if (!Array.isArray(obits) || obits.length === 0) {
        toast({ title: "Generated", description: "nothing is for flow" });
        return;
      }

      // Ensure Location + Edition
      const obitsForFlow = obits.map((o) => ({
        ...o,
        Location: unitCode,
        Edition: editionNum,
      }));

      // 3) Send to flow
      toast({
        title: "Processing started",
        description: `Sending ${obitsForFlow.length} obituaries to PageFlow…`,
      });

      const flowResult = await sendToFlow(obitsForFlow, {
        unit_code: unitCode,
        edition: editionNum,
      });

      if (!flowResult?.ok) {
        const msg = toText(flowResult?.data?.detail || flowResult?.message || "Flow failed");
        toast({ title: "❌ Flow error", description: msg, variant: "destructive" });
        return;
      }

      const base = flowResult.data || {};
      const hasValidPdf = base?.pdf_base64 && base.pdf_base64.length > 100;
      const hasValidSla = base?.sla_base64 && base.sla_base64.length > 100;

      // ✅ Save to DB (same behavior as cards.jsx)
      let dbFileId = null;
      if (hasValidPdf || hasValidSla) {
        dbFileId = await saveFilesToDatabase({
          base,
          unitCode,
          edition: selectedEdition, // keep as string like cards.jsx
          filename: computedFilename,
          unitObj: selectedUnit,
          dayMonthObj: dayMonth,
          obitsCount: obitsForFlow.length,
        });
      }

      const previewDataToStore = {
        pdf_base64: base?.pdf_base64 || "",
        sla_base64: base?.sla_base64 || "",
        unit_name: selectedUnit?.unit_name || "PageFlow",
        edition: selectedEdition,
        rule_id: base?.rule_id,
        obituaries_placed: base?.obituaries_placed ?? obitsForFlow.length,
        obituaries_processed: base?.obituaries_processed ?? obitsForFlow.length,
        backend_paths: {
          output_pdf_path: base?.output_pdf_path || "",
          output_sla_path: base?.output_sla_path || "",
        },
        space_requirements: base?.space_requirements,
        isManualUpload: false,
        neighbor_stories_integrated: !!base?.neighbor_reflow,
        neighbor_stories_added: base?.placed_count || 0,
        database_id: dbFileId,
      };

      setPreviewData(previewDataToStore);
      setShowPreview(true);

      const msgTail = base?.neighbor_reflow
        ? ` + ${base?.placed_count || 0} neighbor stories`
        : base?.space_requirements?.requires_neighbor_stories
        ? " — space detected"
        : "";

      toast({
        title: "✅ Success",
        description: `${previewDataToStore.obituaries_placed || 0} obituaries placed${msgTail}${
          dbFileId ? ` (DB ID: ${dbFileId})` : ""
        }`,
      });
    } catch (err) {
      console.error("[PageFlow] Error:", err);
      toast({ title: "❌ Error", description: toText(err?.message || err), variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  };

  const handleJsonFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type === "application/json" || file.name.endsWith(".json")) {
        setManualJsonFile(file);
        toast({
          title: "📄 File Selected",
          description: `${file.name} (${(file.size / 1024).toFixed(1)} KB)`,
          duration: 2000,
        });
      } else {
        toast({
          title: "⚠️ Invalid File Type",
          description: "Please select a JSON file (.json)",
          variant: "destructive",
        });
      }
    }
  };

  // Manual JSON upload -> flow -> ✅ save to DB (NEW)
  const handleManualJsonUpload = async () => {
    if (!manualJsonFile) {
      toast({
        title: "⚠️ No File Selected",
        description: "Please select a JSON file to upload",
        variant: "destructive",
      });
      return;
    }

    try {
      setProcessing(true);
      setIsManualUpload(true);

      const fileContent = await manualJsonFile.text();
      let jsonData;
      try {
        jsonData = JSON.parse(fileContent);
      } catch {
        toast({
          title: "❌ Invalid JSON",
          description: "The uploaded file is not valid JSON format",
          variant: "destructive",
        });
        return;
      }

      if (!selectedUnit?.unit_code || !selectedEdition) {
        toast({
          title: "Missing selection",
          description: "Please select a Unit and an Edition before uploading.",
          variant: "destructive",
        });
        return;
      }

      const editionNum = parseInt(String(selectedEdition), 10);
      const unitCode = selectedUnit?.unit_code;

      let payloadForFlow = null;
      let countForUI = 0;

      // CASE A: { obituaries:[...], ... }
      if (jsonData && typeof jsonData === "object" && Array.isArray(jsonData?.obituaries)) {
        const enriched = jsonData.obituaries.map((obit) => ({
          ...obit,
          Location: unitCode || obit.Location || "",
          Edition: editionNum ?? obit.Edition ?? 1,
        }));
        payloadForFlow = enriched;
        countForUI = enriched.length;
      } else {
        // CASE B: array / {obits} / grouped / tuple-list
        let obits = [];

        if (Array.isArray(jsonData)) {
          obits = jsonData;
        } else if (Array.isArray(jsonData?.obits)) {
          obits = jsonData.obits;
        } else {
          const groupedFlatten =
            jsonData && typeof jsonData === "object"
              ? Object.values(jsonData).filter(Array.isArray).flat()
              : [];

          if (groupedFlatten.length) {
            obits = groupedFlatten;
          } else {
            const list = extractEditionUnitList(jsonData);
            if (list) {
              const ed = list.find((e) => Number(e[0]) === editionNum);
              const unitsArray = ed ? ed[1] : null;
              const unitBlock = Array.isArray(unitsArray)
                ? unitsArray.find((u) => String(u[0]) === unitCode)
                : null;
              obits = unitBlock ? unitBlock[1] : [];
            }
          }
        }

        if (!Array.isArray(obits) || obits.length === 0) {
          toast({
            title: "⚠️ No obits found",
            description: "Manual JSON did not contain any obituaries for flow.",
          });
          return;
        }

        const updatedObits = obits.map((obit) => ({
          ...obit,
          Location: unitCode || obit.Location || "",
          Edition: editionNum ?? obit.Edition ?? 1,
        }));

        payloadForFlow = updatedObits;
        countForUI = updatedObits.length;
      }

      toast({
        title: "Processing manual JSON",
        description: `Sending ${countForUI} obituaries to Edition ${selectedEdition}…`,
      });

      const flowResult = await sendToFlow(payloadForFlow, {
        timeout: 300000,
        unit_code: unitCode,
        edition: editionNum,
      });

      if (!flowResult?.ok) {
        const msg = toText(flowResult?.data?.detail || flowResult?.message || "Flow failed");
        toast({ title: "❌ Flow error", description: msg, variant: "destructive" });
        return;
      }

      const base = flowResult.data || {};
      const hasValidPdf = base?.pdf_base64 && base.pdf_base64.length > 100;
      const hasValidSla = base?.sla_base64 && base.sla_base64.length > 100;

      // ✅ NEW: Save to DB for manual upload too
      let dbFileId = null;
      if (hasValidPdf || hasValidSla) {
        dbFileId = await saveFilesToDatabase({
          base,
          unitCode,
          edition: selectedEdition, // keep same type as cards.jsx
          filename: computedFilename,
          unitObj: selectedUnit,
          dayMonthObj: dayMonth,
          obitsCount: countForUI,
        });
      }

      const previewDataToStore = {
        pdf_base64: base?.pdf_base64 || "",
        sla_base64: base?.sla_base64 || "",
        unit_name: selectedUnit?.unit_name || jsonData?.unit_name || "Manual Upload",
        edition: selectedEdition || jsonData?.edition || "N/A",
        rule_id: base?.rule_id,
        obituaries_placed: base?.obituaries_placed ?? countForUI,
        obituaries_processed: base?.obituaries_processed ?? countForUI,
        backend_paths: {
          output_pdf_path: base?.output_pdf_path || "",
          output_sla_path: base?.output_sla_path || "",
        },
        space_requirements: base?.space_requirements,
        isManualUpload: true,
        neighbor_stories_integrated: !!base?.neighbor_reflow,
        neighbor_stories_added: base?.placed_count || 0,
        database_id: dbFileId,
      };

      setPreviewData(previewDataToStore);
      setShowPreview(true);
      setManualJsonFile(null);

      const tail = base?.neighbor_reflow
        ? ` + ${base?.placed_count || 0} neighbor stories`
        : base?.space_requirements?.requires_neighbor_stories
        ? " — space detected"
        : "";

      toast({
        title: "✅ Manual Upload Success",
        description: `${previewDataToStore.obituaries_placed || 0} placed${tail}${dbFileId ? ` (DB ID: ${dbFileId})` : ""}`,
      });
    } catch (err) {
      console.error("[Manual Upload] Error:", err);
      toast({
        title: "❌ Error",
        description: toText(err?.message || err),
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
      setIsManualUpload(false);
    }
  };

  /* --------------------------------- Render --------------------------------- */

  const editionsArray = useMemo(() => {
    const count = parseInt(selectedUnit?.editions || "0", 10);
    if (!count || Number.isNaN(count)) return [];
    return Array.from({ length: count }, (_, i) => String(i + 1));
  }, [selectedUnit]);

  return (
    <div className="w-full h-full flex flex-col rounded-lg border p-2">
      <div className="flex flex-col gap-2 p-2">
        <div className="flex flex-col md:flex-row gap-3 md:items-end md:justify-between">
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <div className="min-w-[260px]">
              <label className="text-xs font-medium text-gray-600">Unit</label>
              <Select
                value={selectedUnit ? String(selectedUnit.id) : ""}
                onValueChange={(val) => {
                  const unit = allunits.find((u) => String(u.id) === String(val));
                  setSelectedUnit(unit || null);
                  setSelectedEdition(null);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a unit" />
                </SelectTrigger>
                <SelectContent>
                  {allunits.map((u) => (
                    <SelectItem key={u.id} value={String(u.id)}>
                      {u.unit_code} — {u.unit_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="min-w-[200px]">
              <label className="text-xs font-medium text-gray-600">Edition</label>
              <Select
                value={selectedEdition || ""}
                onValueChange={(v) => setSelectedEdition(v)}
                disabled={!selectedUnit}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={selectedUnit ? "Choose edition" : "Select unit first"} />
                </SelectTrigger>
                <SelectContent>
                  {editionsArray.map((num) => (
                    <SelectItem key={num} value={num}>
                      {editionLabel(selectedUnit?.unit_code, num)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1">
              <label className="text-xs font-medium text-gray-600">Manual JSON Upload</label>
              <div className="flex gap-2">
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleJsonFileChange}
                  disabled={processing || isSavingToDb}
                  className="text-sm file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 disabled:opacity-50 w-full"
                />
                <Button
                  onClick={handleManualJsonUpload}
                  disabled={processing || isSavingToDb || !manualJsonFile}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {processing && isManualUpload ? (
                    <>
                      <Sparkles className="animate-spin mr-1 h-4 w-4" />
                      Processing...
                    </>
                  ) : isSavingToDb ? (
                    <>
                      <Sparkles className="animate-spin mr-1 h-4 w-4" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <UploadIcon className="mr-1 h-4 w-4" />
                      Upload & Process
                    </>
                  )}
                </Button>
              </div>
              {manualJsonFile && (
                <span className="text-xs text-green-600 flex items-center gap-1 mt-1">
                  ✓ {manualJsonFile.name}
                </span>
              )}
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            {previewData && (
              <Sheet open={showPreview} onOpenChange={setShowPreview}>
                <SheetTrigger asChild>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2">
                    <EyeIcon className="mr-1" />
                    View Results
                    {previewData.isManualUpload && (
                      <span className="bg-primary/20 text-primary px-1 py-0.5 rounded text-xs border border-primary/30">
                        Manual
                      </span>
                    )}
                    {previewData.space_requirements?.requires_neighbor_stories && (
                      <span className="bg-orange-500 text-white px-1 py-0.5 rounded text-xs">Space Available</span>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent className="p-0 min-w-[90vw] max-w-[95vw]">
                  <SheetHeader className="p-4 border-b">
                    <SheetTitle className="flex items-center justify-between">
                      <span>
                        Results — {previewData.unit_name} / Edition {previewData.edition}
                        {previewData.isManualUpload && (
                          <span className="ml-2 text-sm text-primary">(Manual Upload)</span>
                        )}
                        {previewData.database_id && (
                          <span className="ml-2 text-sm text-green-700">(DB: {previewData.database_id})</span>
                        )}
                      </span>
                      {previewData.space_requirements?.requires_neighbor_stories && (
                        <span className="flex items-center gap-1 text-orange-600 text-sm">
                          <AlertTriangleIcon className="h-4 w-4" />
                          Empty Space Available
                        </span>
                      )}
                    </SheetTitle>
                  </SheetHeader>
                  <Tabs defaultValue="pdf" className="w-full h-[calc(100vh-100px)]">
                    <TabsList className="grid grid-cols-2">
                      <TabsTrigger value="pdf">🖼️ PDF</TabsTrigger>
                      <TabsTrigger value="details">📋 Details</TabsTrigger>
                    </TabsList>
                    <TabsContent value="pdf" className="h-full">
                      {previewData.pdf_base64 ? (
                        <PDFPreview
                          pdfBase64={previewData.pdf_base64}
                          previewData={previewData}
                          onClose={() => setShowPreview(false)}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-gray-500">No PDF</div>
                      )}
                    </TabsContent>
                    <TabsContent value="details" className="p-4">
                      <div className="space-y-4">
                        <div>
                          <strong>Rule ID:</strong> {previewData.rule_id}
                        </div>
                        <div>
                          <strong>Obituaries:</strong> {previewData.obituaries_placed}/{previewData.obituaries_processed}
                        </div>
                        <div>
                          <strong>PDF Path:</strong> {previewData.backend_paths?.output_pdf_path}
                        </div>
                        {previewData.database_id && (
                          <div>
                            <strong>DB ID:</strong> {previewData.database_id}
                          </div>
                        )}

                        {previewData.isManualUpload && (
                          <div className="p-3 bg-primary/10 border border-primary/30 rounded">
                            <strong className="text-primary">📤 Manual Upload</strong>
                            <p className="text-sm text-primary mt-1">
                              This file was generated from a manually uploaded JSON file.
                            </p>
                          </div>
                        )}

                        {previewData.space_requirements?.requires_neighbor_stories && (
                          <div className="mt-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                            <h3 className="font-bold text-orange-800 flex items-center gap-2 mb-3">
                              <UserPlusIcon className="h-5 w-5" />
                              Space Requirements Detected
                            </h3>
                            <div className="space-y-2 text-sm">
                              <div>
                                <strong>Empty Positions:</strong> {previewData.space_requirements.empty_positions}
                              </div>
                              <div>
                                <strong>Free Space:</strong>{" "}
                                {(previewData.space_requirements.free_height_cm ?? 0).toFixed(1)} cm
                              </div>
                              <div>
                                <strong>Stories Needed:</strong>
                              </div>
                              <ul className="ml-4 space-y-1">
                                <li>• {previewData.space_requirements.photoless_needed} photoless</li>
                                <li>• {previewData.space_requirements.with_photo_needed} with-photo</li>
                              </ul>
                              <div>
                                <strong>Total Unplaced:</strong> {previewData.space_requirements.unplaced_count}
                              </div>
                            </div>
                            <div className="mt-3 p-3 bg-yellow-100 border border-yellow-300 rounded text-sm text-yellow-800">
                              💡 <strong>Tip:</strong> Neighbor stories are auto-handled in this screen using the same logic as cards.jsx.
                            </div>
                          </div>
                        )}
                      </div>
                    </TabsContent>
                  </Tabs>
                </SheetContent>
              </Sheet>
            )}
            <Button
              onClick={handleSubmit}
              disabled={processing || isSavingToDb}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {processing && !isManualUpload ? "Processing..." : isSavingToDb ? "Saving..." : "Submit"}
            </Button>
          </div>
        </div>

        <Separator className="my-2" />

        <ScrollArea className="w-full h-[80vh]">
          <div className="grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {allunits.map((unit) => (
              <PageCard key={unit.id} unit={unit} />
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
