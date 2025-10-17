/*
 Created on 03-02-2025
 Project: frontend
 Author: Donis Abraham
 FIXED: Corrected response.data access + PDF conversion logging
*/

import {ScrollArea} from "@/components/ui/scroll-area.jsx";
import {Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger} from "@/components/ui/sheet.jsx";
import PageCard from "@/components/page_flow/cards.jsx";
import {Button} from "@/components/ui/button.jsx";
import {Separator} from "@/components/ui/separator.jsx";
import {SparkleIcon, FileIcon, DownloadIcon, EyeIcon, XIcon} from "lucide-react";
import {Switch} from "@/components/ui/switch.jsx";
import {
    Tabs, TabsContent, TabsList, TabsTrigger,
} from "@/components/ui/tabs"
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {useEffect, useState} from "react";
import fetchDistrict from "@/api/common/fetchDistrict.jsx"
import fetchPlacewithDID from "@/api/common/fetchPlacewithDID.jsx";
import fetchAllUnits from "@/api/common/fetchAllUnit.jsx";
import PageFlowAPI from "@/api/page_flow/page_flow.jsx";
import {toast} from "@/hooks/use-toast.jsx";

// ✅ Enhanced PDF Preview with console logs + download option
const PDFPreview = ({ pdfBase64, onClose }) => {
    const [pdfUrl, setPdfUrl] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!pdfBase64) {
            console.warn("⚠️ No PDF base64 provided to PDFPreview");
            return;
        }

        try {
            console.log("🔄 Starting PDF conversion...");

            // Decode base64 → bytes
            const pdfBytes = Uint8Array.from(atob(pdfBase64), c => c.charCodeAt(0));

            // Create Blob
            const pdfBlob = new Blob([pdfBytes], { type: "application/pdf" });

            // Create Object URL
            const url = URL.createObjectURL(pdfBlob);
            setPdfUrl(url);

            console.log("✅ PDF conversion successful!");
            console.log(`📊 PDF size: ${(pdfBlob.size / 1024 / 1024).toFixed(2)} MB`);
        } catch (err) {
            console.error("❌ PDF conversion failed:", err);
            setError(err.message);
        }
    }, [pdfBase64]);

    if (error) {
        return (
            <div className="text-red-500 p-4">
                ❌ Error converting PDF: {error}
            </div>
        );
    }

    if (!pdfUrl) {
        return (
            <div className="text-gray-500 p-4">
                Waiting for PDF data...
            </div>
        );
    }

    return (
        <div className="w-full h-full flex flex-col">
            <div className="flex justify-between items-center p-2 border-b bg-gray-50">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                    <FileIcon className="h-5 w-5" />
                    PDF Preview
                </h3>
                <div className="flex gap-2">
                    {/* Download button */}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            const link = document.createElement("a");
                            link.href = pdfUrl;
                            link.download = `PageFlow_${Date.now()}.pdf`;
                            link.click();
                            console.log("⬇️ PDF download started");
                        }}
                    >
                        <DownloadIcon className="h-4 w-4 mr-1" />
                        Download
                    </Button>

                    {/* Open in new tab */}
                    <Button variant="outline" size="sm" onClick={() => window.open(pdfUrl, "_blank")}>
                        <EyeIcon className="h-4 w-4 mr-1" />
                        Open
                    </Button>

                    <Button variant="outline" size="sm" onClick={onClose}>
                        <XIcon className="h-4 w-4" />
                    </Button>
                </div>
            </div>
            <div className="flex-1 p-2">
                <iframe src={pdfUrl} width="100%" height="100%" style={{ border: "none" }} />
            </div>
        </div>
    );
};

export default function Page_flow() {
    const [time, setTime] = useState();
    const [districts, setDistricts] = useState([]);
    const [finalSelectedDistrict, setFinalSelectedDistrict] = useState(null);
    const [places, setPlaces] = useState([]);
    const [selectedPlaces, setSelectedPlaces] = useState([]);
    const [allunits, setAllunits] = useState([]);
    const [selectedUnit, setSelectedUnit] = useState({});
    const [selectedEdition, setSelectedEdition] = useState(null);
    const [includePhoto, setIncludePhoto] = useState(false);
    const [extraStories, setExtraStories] = useState([]);

    // Preview state
    const [showPreview, setShowPreview] = useState(false);
    const [previewData, setPreviewData] = useState(null);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        fetchDistrict().then(d => setDistricts(d?.data || []));
        fetchAllUnits().then(d => setAllunits(d?.data || []));
    }, []);

    useEffect(() => {
        if (finalSelectedDistrict) {
            fetchPlacewithDID(finalSelectedDistrict).then(r => setPlaces(r?.data || []));
        }
    }, [finalSelectedDistrict]);

    // Submit handler
    const handleSubmit = async () => {
        try {
            setProcessing(true);

            const flow_rule = JSON.stringify({
                time, district: finalSelectedDistrict,
                places: selectedPlaces,
                extra: extraStories,
                add_photo: includePhoto
            });

            const jsonData = {
                unit_id: selectedUnit?.id,
                edition: parseInt(selectedEdition, 10),
                flow_rule,
                status: 1,
                created_by: localStorage.getItem("access_token"),
            };

            const response = await PageFlowAPI(jsonData);
            const res = response?.data; // ✅ unwrap response.data

            console.log("📥 Backend response wrapper:", response);
            console.log("📊 Unwrapped data:", res);

            if (res?.success) {
                if (res?.pdf_base64 || res?.sla_base64) {
                    const previewDataToStore = {
                        pdf_base64: res.pdf_base64,
                        sla_base64: res.sla_base64,
                        unit_name: selectedUnit?.unit_name || "PageFlow",
                        edition: selectedEdition,
                        rule_id: res.rule_id,
                        obituaries_placed: res.obituaries_placed,
                        obituaries_processed: res.obituaries_processed,
                        backend_paths: {
                            output_pdf_path: res.output_pdf_path,
                            output_sla_path: res.output_sla_path,
                        }
                    };

                    setPreviewData(previewDataToStore);
                    setShowPreview(true);

                    toast({
                        title: "✅ Success",
                        description: "PDF converted successfully, preview ready",
                        status: "success"
                    });
                } else {
                    toast({
                        title: "⚠️ No Files",
                        description: res?.message || "Flow completed but no files found",
                        status: "warning"
                    });
                }
            } else {
                toast({
                    title: "❌ Failed",
                    description: res?.message || "PageFlow processing failed",
                    status: "error"
                });
            }
        } catch (err) {
            toast({
                title: "💥 Error",
                description: err.message,
                status: "error"
            });
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="w-full h-full flex flex-col rounded-lg border p-2">
            <div className="flex gap-2 justify-end p-2">
                {previewData && (
                    <Sheet open={showPreview} onOpenChange={setShowPreview}>
                        <SheetTrigger asChild>
                            <Button variant="outline" className="bg-blue-600 text-white">
                                <EyeIcon className="mr-1" /> View Results
                            </Button>
                        </SheetTrigger>
                        <SheetContent className="p-0 min-w-[90vw] max-w-[95vw]">
                            <SheetHeader className="p-4 border-b">
                                <SheetTitle>
                                    Results - {previewData.unit_name} / Edition {previewData.edition}
                                </SheetTitle>
                            </SheetHeader>
                            <Tabs defaultValue="pdf" className="w-full h-[calc(100vh-100px)]">
                                <TabsList className="grid grid-cols-2">
                                    <TabsTrigger value="pdf">📄 PDF</TabsTrigger>
                                    <TabsTrigger value="details">📊 Details</TabsTrigger>
                                </TabsList>
                                <TabsContent value="pdf" className="h-full">
                                    {previewData.pdf_base64
                                        ? <PDFPreview pdfBase64={previewData.pdf_base64} onClose={() => setShowPreview(false)} />
                                        : <div className="flex h-full items-center justify-center text-gray-500">No PDF</div>}
                                </TabsContent>
                                <TabsContent value="details" className="p-4">
                                    <div><strong>Rule ID:</strong> {previewData.rule_id}</div>
                                    <div><strong>Obituaries:</strong> {previewData.obituaries_placed}/{previewData.obituaries_processed}</div>
                                    <div><strong>PDF Path:</strong> {previewData.backend_paths.output_pdf_path}</div>
                                </TabsContent>
                            </Tabs>
                        </SheetContent>
                    </Sheet>
                )}
                <Button onClick={handleSubmit} disabled={processing}>
                    {processing ? "Processing..." : "Submit"}
                </Button>
            </div>

            <ScrollArea className="w-full h-[80vh]">
                <div className="grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {allunits.map(unit => <PageCard key={unit.id} unit={unit} />)}
                </div>
            </ScrollArea>
        </div>
    );
}
