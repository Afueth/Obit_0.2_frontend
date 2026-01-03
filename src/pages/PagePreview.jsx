import { useEffect, useRef, useState } from "react";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import fetchAllUnits from "@/api/common/fetchAllUnit.jsx";
import FetchPagePreviewPDF from "@/api/pagePreview/fetchPagePreview.jsx";
import { toast } from "@/hooks/use-toast.jsx";
import { ScrollArea } from "@/components/ui/scroll-area.jsx";
import { 
  DownloadIcon, 
  EyeIcon, 
  FileIcon, 
  RefreshCwIcon, 
  TrashIcon, 
  AlertCircleIcon, 
  BellIcon,
  FileTextIcon,
  DatabaseIcon,
  ClockIcon,
  SaveIcon,
  SearchIcon,
  InfoIcon
} from "lucide-react";

// Enhanced PDF Preview Component - FIXED HEIGHT
const PDFPreview = ({ pdfBase64, slaBase64, onDownloadPdf, onDownloadSla }) => {
    const [pdfUrl, setPdfUrl] = useState(null);

    useEffect(() => {
        if (pdfBase64) {
            try {
                console.log("🔄 Creating PDF preview from base64 data...");
                console.log(`📊 Base64 length: ${pdfBase64.length} characters`);
                
                const pdfBytes = Uint8Array.from(atob(pdfBase64), c => c.charCodeAt(0));
                const pdfBlob = new Blob([pdfBytes], { type: "application/pdf" });
                const url = URL.createObjectURL(pdfBlob);
                
                setPdfUrl(url);
                console.log("✅ PDF URL created successfully");
                
                return () => {
                    URL.revokeObjectURL(url);
                    console.log("🗑️ PDF URL cleaned up");
                };
            } catch (error) {
                console.error("❌ Error creating PDF preview:", error);
                toast({
                    title: "Preview Error", 
                    description: `Could not create PDF preview: ${error.message}`,
                    status: "error",
                    duration: 5000,
                });
            }
        }
    }, [pdfBase64]);

    const handleOpenNewTab = () => {
        if (pdfUrl) {
            window.open(pdfUrl, '_blank');
        }
    };

    if (!pdfUrl) {
        return (
            <div className="w-full h-full flex items-center justify-center">
                <div className="text-center">
                    <FileIcon className="mx-auto h-12 w-12 text-muted-foreground" />
                    <p className="mt-2 text-sm text-muted-foreground">
                        {pdfBase64 ? "Loading PDF preview..." : "No PDF data available"}
                    </p>
                    {pdfBase64 && (
                        <p className="mt-1 text-xs text-muted-foreground">
                            Processing {pdfBase64.length.toLocaleString()} characters...
                        </p>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="w-full h-full flex flex-col">
            {/* Header - Fixed height */}
            <div className="flex justify-between items-center p-3 border-b bg-muted/30 flex-shrink-0" style={{ height: '52px' }}>
                <h3 className="text-base font-semibold flex items-center gap-2 text-foreground">
                    <FileIcon className="h-5 w-5 text-primary" />
                    PDF Preview
                </h3>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={onDownloadPdf}>
                        <DownloadIcon className="h-4 w-4 mr-1" />
                        PDF
                    </Button>
                    {slaBase64 && (
                        <Button variant="outline" size="sm" onClick={onDownloadSla}>
                            <FileTextIcon className="h-4 w-4 mr-1" />
                            SLA
                        </Button>
                    )}
                    <Button variant="outline" size="sm" onClick={handleOpenNewTab}>
                        <EyeIcon className="h-4 w-4 mr-1" />
                        New Tab
                    </Button>
                </div>
            </div>
            {/* PDF Container - Takes full remaining height */}
            <div className="flex-1 w-full overflow-hidden">
                <iframe
                    src={pdfUrl}
                    title="PDF Preview"
                    className="w-full h-full border-0"
                />
            </div>
        </div>
    );
};

// Enhanced Empty State Component - Matching Design
const EmptyPreviewState = ({ 
    selectedUnit, 
    selectedEdition, 
    storedSessions, 
    onLoadStored, 
    loading 
}) => {
    return (
        <div className="w-full h-full flex items-center justify-center bg-background">
            <div className="max-w-3xl mx-auto p-8 text-center">
                {/* Main Icon and Title */}
                <div className="mb-10">
                    <div className="mx-auto w-28 h-28 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                        <FileTextIcon className="w-14 h-14 text-primary" />
                    </div>
                    <h2 className="text-3xl font-bold text-foreground mb-3">
                        PDF Preview Center
                    </h2>
                    <p className="text-muted-foreground text-base">
                        Generate and preview newspaper page layouts
                    </p>
                </div>

                {/* Status Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    {/* Unit Selection Status */}
                    <div className={`p-6 rounded-xl border-2 transition-all ${
                        selectedUnit 
                            ? 'border-primary/20 bg-primary/5 shadow-sm' 
                            : 'border-border bg-card'
                    }`}>
                        <div className="flex items-center justify-center mb-3">
                            {selectedUnit ? (
                                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-md">
                                    <span className="text-primary-foreground text-lg font-bold">✓</span>
                                </div>
                            ) : (
                                <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                                    <span className="text-muted-foreground text-lg font-semibold">1</span>
                                </div>
                            )}
                        </div>
                        <h3 className="font-semibold text-base mb-2 text-foreground">Select Unit</h3>
                        <p className="text-sm text-muted-foreground">
                            {selectedUnit ? (
                                <span className="text-primary font-medium">
                                    {selectedUnit.unit_name}<br/>({selectedUnit.unit_code})
                                </span>
                            ) : (
                                "Choose a newspaper unit"
                            )}
                        </p>
                    </div>

                    {/* Edition Selection Status */}
                    <div className={`p-6 rounded-xl border-2 transition-all ${
                        selectedEdition 
                            ? 'border-primary/20 bg-primary/5 shadow-sm' 
                            : selectedUnit 
                                ? 'border-primary/30 bg-primary/5' 
                                : 'border-border bg-card'
                    }`}>
                        <div className="flex items-center justify-center mb-3">
                            {selectedEdition ? (
                                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-md">
                                    <span className="text-primary-foreground text-lg font-bold">✓</span>
                                </div>
                            ) : selectedUnit ? (
                                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-md">
                                    <span className="text-primary-foreground text-lg font-semibold">2</span>
                                </div>
                            ) : (
                                <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                                    <span className="text-muted-foreground text-lg font-semibold">2</span>
                                </div>
                            )}
                        </div>
                        <h3 className="font-semibold text-base mb-2 text-foreground">Select Edition</h3>
                        <p className="text-sm text-muted-foreground">
                            {selectedEdition ? (
                                <span className="text-primary font-medium">Edition {selectedEdition}</span>
                            ) : selectedUnit ? (
                                "Select unit first"
                            ) : (
                                "Select unit first"
                            )}
                        </p>
                    </div>

                    {/* Preview Status */}
                    <div className={`p-6 rounded-xl border-2 transition-all ${
                        selectedUnit && selectedEdition 
                            ? 'border-primary/30 bg-primary/5' 
                            : 'border-border bg-card'
                    }`}>
                        <div className="flex items-center justify-center mb-3">
                            {loading ? (
                                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center animate-spin shadow-md">
                                    <RefreshCwIcon className="w-6 h-6 text-primary-foreground" />
                                </div>
                            ) : selectedUnit && selectedEdition ? (
                                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-md">
                                    <span className="text-primary-foreground text-lg font-semibold">3</span>
                                </div>
                            ) : (
                                <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                                    <span className="text-muted-foreground text-lg font-semibold">3</span>
                                </div>
                            )}
                        </div>
                        <h3 className="font-semibold text-base mb-2 text-foreground">Generate Preview</h3>
                        <p className="text-sm text-muted-foreground">
                            {loading ? (
                                <span className="text-primary font-medium">Loading...</span>
                            ) : selectedUnit && selectedEdition ? (
                                "Complete steps 1 & 2"
                            ) : (
                                "Complete steps 1 & 2"
                            )}
                        </p>
                    </div>
                </div>

                {/* Get Started Section */}
                {!selectedUnit || !selectedEdition ? (
                    <div className="bg-card rounded-xl p-8 border border-border shadow-sm mb-8">
                        <div className="flex items-center justify-center mb-6">
                            <InfoIcon className="w-7 h-7 text-primary mr-3" />
                            <h3 className="text-xl font-semibold text-foreground">Get Started</h3>
                        </div>
                        <div className="space-y-4 text-left max-w-xl mx-auto">
                            <div className="flex items-start gap-4">
                                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                    <span className="text-primary text-sm font-bold">1</span>
                                </div>
                                <span className="text-muted-foreground">Select a newspaper unit from the dropdown above</span>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                    <span className="text-primary text-sm font-bold">2</span>
                                </div>
                                <span className="text-muted-foreground">Choose an edition number for the selected unit</span>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                    <span className="text-primary text-sm font-bold">3</span>
                                </div>
                                <span className="text-muted-foreground">Click "Load Preview" to generate or fetch the PDF</span>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-primary/5 rounded-xl p-8 border border-primary/20 shadow-sm mb-8">
                        <div className="flex items-center justify-center mb-6">
                            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center mr-3 shadow-md">
                                <span className="text-primary-foreground text-lg font-bold">✓</span>
                            </div>
                            <h3 className="text-xl font-semibold text-foreground">Ready to Generate</h3>
                        </div>
                        <p className="text-foreground mb-6 font-medium">
                            {selectedUnit.unit_name} ({selectedUnit.unit_code}) - Edition {selectedEdition}
                        </p>
                        <Button 
                            size="lg"
                            disabled={loading}
                            className="px-8"
                        >
                            {loading ? (
                                <>
                                    <RefreshCwIcon className="w-5 h-5 mr-2 animate-spin" />
                                    Loading Preview...
                                </>
                            ) : (
                                <>
                                    <SearchIcon className="w-5 h-5 mr-2" />
                                    Load Preview
                                </>
                            )}
                        </Button>
                    </div>
                )}

                {/* Browser Memory Section */}
                {storedSessions.length > 0 && (
                    <div className="bg-primary/5 rounded-xl p-8 border border-primary/20 shadow-sm">
                        <div className="flex items-center justify-center mb-4">
                            <DatabaseIcon className="w-7 h-7 text-primary mr-3" />
                            <h3 className="text-xl font-semibold text-foreground">Browser Memory</h3>
                        </div>
                        <p className="text-primary mb-6 font-medium">
                            You have {storedSessions.length} saved preview{storedSessions.length !== 1 ? 's' : ''} in browser memory
                        </p>
                        <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={onLoadStored}
                            className="border-primary/30"
                        >
                            <RefreshCwIcon className="w-4 h-4 mr-2" />
                            Load Stored
                        </Button>
                    </div>
                )}

                {/* Features Footer */}
                <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex flex-col items-center text-muted-foreground">
                        <SaveIcon className="w-5 h-5 mb-2" />
                        <span className="text-sm">Auto-saves to browser</span>
                    </div>
                    <div className="flex flex-col items-center text-muted-foreground">
                        <ClockIcon className="w-5 h-5 mb-2" />
                        <span className="text-sm">Persistent across sessions</span>
                    </div>
                    <div className="flex flex-col items-center text-muted-foreground">
                        <FileIcon className="w-5 h-5 mb-2" />
                        <span className="text-sm">PDF & SLA support</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function PagePreview() {
    const [units, setUnits] = useState([]);
    const [selectedUnit, setSelectedUnit] = useState(null);
    const [selectedEdition, setSelectedEdition] = useState(null);
    const [zoom, setZoom] = useState(1.6);
    const [loading, setLoading] = useState(false);
    
    const [storedPreviewData, setStoredPreviewData] = useState(null);
    const [apiPreviewData, setApiPreviewData] = useState(null);
    const [hasNewData, setHasNewData] = useState(false);
    const [storedSessions, setStoredSessions] = useState([]);
    
    const canvasRef = useRef(null);

    const CANVAS_WIDTH = 935.433070866142;
    const CANVAS_HEIGHT = 1474.0157480315;

    const STORAGE_KEYS = {
        GENERATED_FILES: 'pageflow_generated_files',
        PREVIEW_DATA: 'pageflow_preview_data',
        LATEST_PREVIEW: 'pageflow_latest_preview'
    };

    useEffect(() => {
        const fetchUnits = async () => {
            try {
                const data = await fetchAllUnits();
                console.log("🔍 Units fetched:", data?.data);
                setUnits(data?.data || []);
            } catch (error) {
                console.error("Error fetching units:", error);
                toast({
                    title: "❌ Error",
                    description: "Failed to fetch units. Please refresh the page.",
                    status: "error",
                    duration: 5000,
                });
            }
        };
        fetchUnits();
        
        loadStoredPreviewData();
        loadStoredSessions();
        
        const handlePageFlowUpdate = (event) => {
            console.log("🔄 PageFlow data update detected:", event.detail);
            setStoredPreviewData(event.detail);
            setHasNewData(true);
            
            toast({
                title: "🎉 New Preview Available!",
                description: `Fresh data from ${event.detail.unit_name} Edition ${event.detail.edition}`,
                status: "success",
                duration: 4000,
            });
            
            setTimeout(() => setHasNewData(false), 10000);
        };
        
        window.addEventListener('pageflow-data-updated', handlePageFlowUpdate);
        
        const intervalId = setInterval(() => {
            const sessionData = sessionStorage.getItem(STORAGE_KEYS.PREVIEW_DATA);
            if (sessionData && !storedPreviewData) {
                loadStoredPreviewData();
            }
        }, 5000);
        
        return () => {
            window.removeEventListener('pageflow-data-updated', handlePageFlowUpdate);
            clearInterval(intervalId);
        };
    }, [storedPreviewData]);

    const loadStoredSessions = () => {
        try {
            const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.GENERATED_FILES) || '[]');
            setStoredSessions(stored.slice(-5));
        } catch (error) {
            console.error('❌ Failed to load stored sessions:', error);
        }
    };

    const loadStoredPreviewData = () => {
        try {
            let storedData = sessionStorage.getItem(STORAGE_KEYS.PREVIEW_DATA);
            
            if (!storedData) {
                storedData = localStorage.getItem(STORAGE_KEYS.LATEST_PREVIEW);
            }
            
            if (storedData) {
                const parsedData = JSON.parse(storedData);
                console.log("💾 Loaded stored preview data:", parsedData);
                setStoredPreviewData(parsedData);
                
                if (!hasNewData) {
                    toast({
                        title: "💾 Stored Preview Loaded",
                        description: `Found preview for ${parsedData.unit_name} Edition ${parsedData.edition}`,
                        status: "info",
                        duration: 3000,
                    });
                }
            } else {
                console.log("🔍 No stored preview data found");
            }
        } catch (error) {
            console.error("❌ Error loading stored preview data:", error);
            toast({
                title: "❌ Storage Error",
                description: "Failed to load stored preview data",
                status: "error",
                duration: 3000,
            });
        }
    };

    const clearStoredData = () => {
        try {
            sessionStorage.removeItem(STORAGE_KEYS.PREVIEW_DATA);
            localStorage.removeItem(STORAGE_KEYS.LATEST_PREVIEW);
            localStorage.removeItem(STORAGE_KEYS.GENERATED_FILES);
            setStoredPreviewData(null);
            setApiPreviewData(null);
            setHasNewData(false);
            setStoredSessions([]);
            
            toast({
                title: "🗑️ Preview Data Cleared",
                description: "All stored preview data has been cleared",
                status: "info",
                duration: 3000,
            });
        } catch (error) {
            console.error("❌ Error clearing storage:", error);
            toast({
                title: "❌ Clear Error",
                description: "Failed to clear stored data",
                status: "error",
                duration: 3000,
            });
        }
    };

    const downloadFile = (type, base64Data, filename) => {
        try {
            if (!base64Data) {
                toast({
                    title: `⚠️ No ${type.toUpperCase()} Data`,
                    description: `${type.toUpperCase()} file not available for download`,
                    status: "warning",
                    duration: 3000,
                });
                return;
            }

            console.log(`🔽 Downloading ${type.toUpperCase()} file:`, filename);
            
            const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
            const mimeType = type === 'pdf' ? 'application/pdf' : 'application/octet-stream';
            const blob = new Blob([binaryData], { type: mimeType });
            
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);
            
            toast({
                title: `✅ ${type.toUpperCase()} Download Started`,
                description: `${filename} download initiated (${(binaryData.length / 1024).toFixed(1)} KB)`,
                status: "success",
                duration: 3000,
            });
        } catch (error) {
            console.error(`❌ ${type.toUpperCase()} download error:`, error);
            toast({
                title: `❌ Download Failed`,
                description: `Could not download ${type.toUpperCase()} file: ${error.message}`,
                status: "error",
                duration: 4000,
            });
        }
    };

    const handleSubmit = async () => {
        if (selectedUnit && selectedEdition) {
            try {
                setLoading(true);
                
                const unitCode = selectedUnit.unit_code;
                if (!unitCode) {
                    throw new Error('Selected unit is missing unit_code field. Please check your units data.');
                }
                
                const jsondata = {
                    unit_code: unitCode,
                    edition: parseInt(selectedEdition),
                };
                
                console.log("🔄 Fetching preview data from backend:", jsondata);
                console.log("🔍 Selected Unit object:", selectedUnit);
                
                const response = await FetchPagePreviewPDF(jsondata);
                console.log("📊 Backend Response:", response);

                if (response?.status_code === 200 && response?.data) {
                    const responseData = response.data;
                    
                    if (responseData.has_pdf || responseData.has_sla) {
                        console.log("🔄 File data received from backend");
                        
                        const newPreviewData = {
                            pdf_base64: responseData.pdf_base64 || "",
                            sla_base64: responseData.sla_base64 || "",
                            unit_name: responseData.unit_name || selectedUnit.unit_name,
                            unit_code: responseData.unit_code || selectedUnit.unit_code,
                            edition: responseData.edition,
                            created_at: responseData.created_at,
                            source: 'backend_database',
                            obituaries_processed: responseData.obituaries_processed || 0,
                            obituaries_placed: responseData.obituaries_placed || 0,
                            processing_time: responseData.processing_time || 0,
                            file_id: responseData.id,
                            file_name: responseData.file_name,
                            session_id: responseData.session_id,
                        };
                        
                        try {
                            sessionStorage.setItem(STORAGE_KEYS.PREVIEW_DATA, JSON.stringify(newPreviewData));
                            localStorage.setItem(STORAGE_KEYS.LATEST_PREVIEW, JSON.stringify(newPreviewData));
                            console.log("💾 Backend response stored to browser storage");
                        } catch (storageError) {
                            console.warn("⚠️ Storage failed:", storageError);
                        }
                        
                        setApiPreviewData(newPreviewData);
                        
                        toast({
                            title: "✅ Success",
                            description: `Files loaded from database for ${unitCode} Edition ${selectedEdition}! ${responseData.has_pdf ? 'PDF' : ''} ${responseData.has_sla ? 'SLA' : ''}`,
                            status: "success",
                            duration: 4000,
                        });
                    } else {
                        console.log("⚠️ No file data in response:", responseData);
                        toast({
                            title: "⚠️ No Files Found",
                            description: `No PDF or SLA files found for ${unitCode} Edition ${selectedEdition}`,
                            status: "warning",
                            duration: 3000,
                        });
                    }
                } else {
                    console.error("❌ Unexpected backend response:", response);
                    toast({
                        title: "❌ Backend Error",
                        description: response?.message || `Backend returned status: ${response?.status_code || 'unknown'}`,
                        status: "error",
                        duration: 3000,
                    });
                }
            } catch (err) {
                console.error("❌ Failed to fetch from backend:", err);
                toast({
                    title: "❌ Connection Error",
                    description: `Failed to load files from database: ${err.message}`,
                    status: "error",
                    duration: 5000,
                });
            } finally {
                setLoading(false);
            }
        } else {
            toast({
                title: "⚠️ Missing Selection",
                description: "Please select both unit and edition.",
                status: "warning",
                duration: 3000,
            });
        }
    };

    const currentPreviewData = apiPreviewData || storedPreviewData;

    return (
        <div className="flex flex-col h-full w-full gap-3">
            {/* Top Controls - Fixed height */}
            <div className="flex flex-row justify-between w-full h-[80px] gap-3 flex-shrink-0">
                <div className="flex flex-col w-[350px] h-full gap-2">
                    <span className="text-sm font-medium text-foreground">Select Units</span>
                    <Select onValueChange={(value) => {
                        const selected = units.find((unit) => unit.id === parseInt(value));
                        console.log("Selected unit with unit_code:", selected);
                        setSelectedUnit(selected);
                        setSelectedEdition(null);
                        setApiPreviewData(null);
                    }}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a unit" />
                        </SelectTrigger>
                        <SelectContent>
                            {units.map((unit) => (
                                <SelectItem key={unit.id} value={unit.id.toString()}>
                                    {unit.unit_name} ({unit.unit_code})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex flex-col w-[350px] h-full gap-2">
                    <span className="text-sm font-medium text-foreground">Select Editions</span>
                    <Select onValueChange={(value) => {
                        setSelectedEdition(value);
                        setApiPreviewData(null);
                    }}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Choose an edition" />
                        </SelectTrigger>
                        <SelectContent>
                            {Array.from({ length: parseInt(selectedUnit?.editions, 10) || 0 }, (_, i) => i + 1).map((num) => (
                                <SelectItem key={num} value={num.toString()}>
                                    {num}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                
                <div className="flex w-full h-full justify-end items-center gap-2">
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={loadStoredPreviewData}
                        title="Refresh stored preview data"
                        className={hasNewData ? "border-primary" : ""}
                    >
                        <RefreshCwIcon className="h-4 w-4" />
                        {hasNewData && <BellIcon className="h-3 w-3 ml-1 text-primary" />}
                    </Button>
                    
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={clearStoredData}
                        title="Clear all stored preview data"
                    >
                        <TrashIcon className="h-4 w-4" />
                    </Button>
                    
                    {currentPreviewData?.pdf_base64 && (
                        <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => downloadFile(
                                'pdf', 
                                currentPreviewData.pdf_base64, 
                                `${currentPreviewData.unit_code}_${currentPreviewData.edition}_${Date.now()}.pdf`
                            )}
                            title="Download PDF file"
                        >
                            <DownloadIcon className="h-4 w-4 mr-1" />
                            PDF
                        </Button>
                    )}

                    {currentPreviewData?.sla_base64 && (
                        <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => downloadFile(
                                'sla', 
                                currentPreviewData.sla_base64, 
                                `${currentPreviewData.unit_code}_${currentPreviewData.edition}_${Date.now()}.sla`
                            )}
                            title="Download SLA file"
                        >
                            <FileTextIcon className="h-4 w-4 mr-1" />
                            SLA
                        </Button>
                    )}

                    {storedSessions.length > 0 && (
                        <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => {
                                toast({
                                    title: "💾 Stored Sessions",
                                    description: `You have ${storedSessions.length} saved sessions in browser memory`,
                                    duration: 3000,
                                });
                            }}
                        >
                            <DatabaseIcon className="h-4 w-4 mr-1" />
                            {storedSessions.length}
                        </Button>
                    )}
                    
                    <Button 
                        onClick={handleSubmit} 
                        disabled={loading || !selectedUnit || !selectedEdition}
                    >
                        {loading ? "Loading..." : "Load Preview"}
                    </Button>
                </div>
            </div>

            {/* Storage Status Banner - Fixed height */}
            {currentPreviewData && (
                <div className={`flex items-center gap-2 px-4 py-2 border-l-4 rounded-lg flex-shrink-0 ${
                    currentPreviewData.source === 'backend_database'
                        ? "bg-primary/5 border-primary" 
                        : hasNewData 
                            ? "bg-primary/5 border-primary" 
                            : "bg-muted/50 border-border"
                }`}>
                    <AlertCircleIcon className={`h-4 w-4 ${
                        currentPreviewData.source === 'backend_database' || hasNewData
                            ? "text-primary" 
                            : "text-muted-foreground"
                    }`} />
                    <span className={`text-sm ${
                        currentPreviewData.source === 'backend_database' || hasNewData
                            ? "text-primary font-medium" 
                            : "text-muted-foreground"
                    }`}>
                        {currentPreviewData.source === 'backend_database' ? "🔰 Database: " : "💾 "}
                        {currentPreviewData.unit_name} ({currentPreviewData.unit_code}) Edition {currentPreviewData.edition}
                        {currentPreviewData.source === 'backend_database' ? 
                            ` (File ID: ${currentPreviewData.file_id})` : 
                            currentPreviewData.source === 'pageflow' ? ' (from PageFlow)' : ' (from API)'
                        }
                        <span className="ml-2 text-xs">
                            🕒 {new Date(currentPreviewData.created_at).toLocaleString()}
                        </span>
                    </span>
                </div>
            )}

            {/* FIXED: Main content container with proper height */}
            <div className="flex-1 w-full overflow-hidden border border-border rounded-lg">
                {currentPreviewData?.pdf_base64 ? (
                    // PDF Preview Mode
                    <div className="w-full h-full">
                        <Tabs defaultValue="pdf" className="w-full h-full flex flex-col">
                            {/* Tabs List - Fixed height */}
                            <TabsList className="grid w-full grid-cols-2 flex-shrink-0 rounded-none border-b">
                                <TabsTrigger value="pdf" className="rounded-none">
                                    🔄 PDF Preview
                                </TabsTrigger>
                                <TabsTrigger value="details" className="rounded-none">
                                    📊 Details & Downloads
                                </TabsTrigger>
                            </TabsList>
                            
                            {/* PDF Tab - Takes remaining height */}
                            <TabsContent value="pdf" className="flex-1 m-0 overflow-hidden">
                                <PDFPreview 
                                    pdfBase64={currentPreviewData.pdf_base64} 
                                    slaBase64={currentPreviewData.sla_base64}
                                    onDownloadPdf={() => downloadFile(
                                        'pdf', 
                                        currentPreviewData.pdf_base64, 
                                        `${currentPreviewData.unit_code}_${currentPreviewData.edition}_${Date.now()}.pdf`
                                    )}
                                    onDownloadSla={() => downloadFile(
                                        'sla', 
                                        currentPreviewData.sla_base64, 
                                        `${currentPreviewData.unit_code}_${currentPreviewData.edition}_${Date.now()}.sla`
                                    )}
                                />
                            </TabsContent>
                            
                            {/* Details Tab - WITH ScrollArea */}
                            <TabsContent value="details" className="flex-1 m-0 overflow-hidden">
                                <ScrollArea className="h-full w-full p-6">
                                    <div className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="p-4 border border-border rounded-lg bg-card">
                                                <h4 className="font-semibold mb-3 flex items-center gap-2 text-foreground">
                                                    <FileIcon className="h-4 w-4 text-primary" />
                                                    Preview Information
                                                </h4>
                                                <div className="space-y-2 text-sm">
                                                    <div className="flex justify-between">
                                                        <span className="text-muted-foreground">Unit:</span>
                                                        <span className="font-medium">{currentPreviewData.unit_name} ({currentPreviewData.unit_code})</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-muted-foreground">Edition:</span>
                                                        <span className="font-medium">{currentPreviewData.edition}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-muted-foreground">Source:</span>
                                                        <span className="font-medium">{
                                                            currentPreviewData.source === 'backend_database' 
                                                                ? '🔰 Database' 
                                                                : currentPreviewData.source === 'pageflow' 
                                                                    ? '⚡ PageFlow' 
                                                                    : '💾 Browser'
                                                        }</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-muted-foreground">Created:</span>
                                                        <span className="font-medium">{new Date(currentPreviewData.created_at).toLocaleString()}</span>
                                                    </div>
                                                    {currentPreviewData.file_id && (
                                                        <div className="flex justify-between">
                                                            <span className="text-muted-foreground">File ID:</span>
                                                            <span className="font-medium">{currentPreviewData.file_id}</span>
                                                        </div>
                                                    )}
                                                    <div className="flex justify-between">
                                                        <span className="text-muted-foreground">PDF Size:</span>
                                                        <span className="font-medium">{(currentPreviewData.pdf_base64.length * 0.75 / 1024 / 1024).toFixed(1)} MB</span>
                                                    </div>
                                                    {currentPreviewData.sla_base64 && (
                                                        <div className="flex justify-between">
                                                            <span className="text-muted-foreground">SLA Size:</span>
                                                            <span className="font-medium">{(currentPreviewData.sla_base64.length * 0.75 / 1024).toFixed(1)} KB</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            
                                            <div className="p-4 border border-border rounded-lg bg-card">
                                                <h4 className="font-semibold mb-3 flex items-center gap-2 text-foreground">
                                                    <DownloadIcon className="h-4 w-4 text-primary" />
                                                    Downloads & Actions
                                                </h4>
                                                <div className="space-y-2">
                                                    <Button 
                                                        variant="outline" 
                                                        className="w-full justify-start"
                                                        onClick={() => downloadFile(
                                                            'pdf', 
                                                            currentPreviewData.pdf_base64, 
                                                            `${currentPreviewData.unit_code}_${currentPreviewData.edition}_${Date.now()}.pdf`
                                                        )}
                                                    >
                                                        <DownloadIcon className="h-4 w-4 mr-2" />
                                                        Download PDF
                                                    </Button>
                                                    
                                                    {currentPreviewData.sla_base64 && (
                                                        <Button 
                                                            variant="outline" 
                                                            className="w-full justify-start"
                                                            onClick={() => downloadFile(
                                                                'sla', 
                                                                currentPreviewData.sla_base64, 
                                                                `${currentPreviewData.unit_code}_${currentPreviewData.edition}_${Date.now()}.sla`
                                                            )}
                                                        >
                                                            <FileTextIcon className="h-4 w-4 mr-2" />
                                                            Download SLA
                                                        </Button>
                                                    )}
                                                    
                                                    <Button 
                                                        variant="outline" 
                                                        className="w-full justify-start"
                                                        onClick={() => {
                                                            const pdfBytes = Uint8Array.from(atob(currentPreviewData.pdf_base64), c => c.charCodeAt(0));
                                                            const pdfBlob = new Blob([pdfBytes], { type: "application/pdf" });
                                                            const url = URL.createObjectURL(pdfBlob);
                                                            window.open(url, '_blank');
                                                        }}
                                                    >
                                                        <EyeIcon className="h-4 w-4 mr-2" />
                                                        Open in New Tab
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {(currentPreviewData.obituaries_processed || currentPreviewData.obituaries_placed) && (
                                            <div className="p-4 border border-primary/20 rounded-lg bg-primary/5">
                                                <h4 className="font-semibold mb-3 text-foreground">Processing Statistics</h4>
                                                <div className="grid grid-cols-3 gap-4">
                                                    <div className="text-center">
                                                        <div className="text-sm text-muted-foreground mb-1">Processed</div>
                                                        <div className="text-2xl font-bold text-primary">{currentPreviewData.obituaries_processed || 0}</div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="text-sm text-muted-foreground mb-1">Placed</div>
                                                        <div className="text-2xl font-bold text-primary">{currentPreviewData.obituaries_placed || 0}</div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="text-sm text-muted-foreground mb-1">Success Rate</div>
                                                        <div className="text-2xl font-bold text-primary">{
                                                            (currentPreviewData.obituaries_processed || 0) > 0 
                                                                ? (((currentPreviewData.obituaries_placed || 0) / currentPreviewData.obituaries_processed) * 100).toFixed(1)
                                                                : 0
                                                        }%</div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                        
                                        <div className="p-4 border border-primary/20 rounded-lg bg-primary/5">
                                            <h4 className="font-semibold mb-3 flex items-center gap-2 text-foreground">
                                                <DatabaseIcon className="h-4 w-4 text-primary" />
                                                Browser Memory & Storage
                                            </h4>
                                            <div className="grid grid-cols-2 gap-3 text-sm">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-muted-foreground">Session Storage:</span>
                                                    <span className="font-medium">{sessionStorage.getItem(STORAGE_KEYS.PREVIEW_DATA) ? '✅ Active' : '❌ Empty'}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-muted-foreground">Local Storage:</span>
                                                    <span className="font-medium">{localStorage.getItem(STORAGE_KEYS.LATEST_PREVIEW) ? '✅ Stored' : '❌ Empty'}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-muted-foreground">Saved Sessions:</span>
                                                    <span className="font-medium">{storedSessions.length}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-muted-foreground">Display Priority:</span>
                                                    <span className="font-medium">{apiPreviewData ? 'API' : 'Browser'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </ScrollArea>
                            </TabsContent>
                        </Tabs>
                    </div>
                ) : (
                    // Empty State - WITH ScrollArea
                    <ScrollArea className="h-full w-full">
                        <EmptyPreviewState 
                            selectedUnit={selectedUnit}
                            selectedEdition={selectedEdition}
                            storedSessions={storedSessions}
                            onLoadStored={loadStoredPreviewData}
                            loading={loading}
                        />
                    </ScrollArea>
                )}
            </div>
        </div>
    );
}
