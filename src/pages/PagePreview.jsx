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
  FolderIcon,
  UploadIcon,
  InfoIcon
} from "lucide-react";

// Enhanced PDF Preview Component with SLA support
const PDFPreview = ({ pdfBase64, slaBase64, onDownloadPdf, onDownloadSla }) => {
    const [pdfUrl, setPdfUrl] = useState(null);

    useEffect(() => {
        if (pdfBase64) {
            try {
                console.log("🔄 Creating PDF preview from base64 data...");
                console.log(`📊 Base64 length: ${pdfBase64.length} characters`);
                
                // Convert base64 to binary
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
                    <FileIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500">
                        {pdfBase64 ? "Loading PDF preview..." : "No PDF data available"}
                    </p>
                    {pdfBase64 && (
                        <p className="mt-1 text-xs text-gray-400">
                            Processing {pdfBase64.length.toLocaleString()} characters...
                        </p>
                    )}
                </div>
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
                    <Button variant="outline" size="sm" onClick={onDownloadPdf}>
                        <DownloadIcon className="h-4 w-4 mr-1" />
                        PDF
                    </Button>
                    {slaBase64 && (
                        <Button variant="outline" size="sm" onClick={onDownloadSla} className="bg-blue-50">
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
            <div className="flex-1">
                <iframe
                    src={pdfUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 'none' }}
                    title="PDF Preview"
                />
            </div>
        </div>
    );
};

// NEW: Enhanced Empty State Component
const EmptyPreviewState = ({ 
    selectedUnit, 
    selectedEdition, 
    storedSessions, 
    onLoadStored, 
    onSelectUnit,
    onSelectEdition,
    loading 
}) => {
    return (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
            <div className="max-w-2xl mx-auto p-8 text-center">
                {/* Main Icon and Title */}
                <div className="mb-8">
                    <div className="mx-auto w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                        <FileTextIcon className="w-12 h-12 text-blue-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        PDF Preview Center
                    </h2>
                    <p className="text-gray-600 text-lg">
                        Generate and preview newspaper page layouts
                    </p>
                </div>

                {/* Status Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    {/* Unit Selection Status */}
                    <div className={`p-4 rounded-lg border-2 ${
                        selectedUnit 
                            ? 'border-green-200 bg-green-50' 
                            : 'border-gray-200 bg-white'
                    }`}>
                        <div className="flex items-center justify-center mb-2">
                            {selectedUnit ? (
                                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                                    <span className="text-white text-sm">✓</span>
                                </div>
                            ) : (
                                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                                    <span className="text-gray-600 text-sm">1</span>
                                </div>
                            )}
                        </div>
                        <h3 className="font-semibold text-sm mb-1">Select Unit</h3>
                        <p className="text-xs text-gray-600">
                            {selectedUnit ? (
                                <span className="text-green-700">
                                    {selectedUnit.unit_name} ({selectedUnit.unit_code})
                                </span>
                            ) : (
                                "Choose a newspaper unit"
                            )}
                        </p>
                    </div>

                    {/* Edition Selection Status */}
                    <div className={`p-4 rounded-lg border-2 ${
                        selectedEdition 
                            ? 'border-green-200 bg-green-50' 
                            : selectedUnit 
                                ? 'border-blue-200 bg-blue-50' 
                                : 'border-gray-200 bg-white'
                    }`}>
                        <div className="flex items-center justify-center mb-2">
                            {selectedEdition ? (
                                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                                    <span className="text-white text-sm">✓</span>
                                </div>
                            ) : selectedUnit ? (
                                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                                    <span className="text-white text-sm">2</span>
                                </div>
                            ) : (
                                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                                    <span className="text-gray-600 text-sm">2</span>
                                </div>
                            )}
                        </div>
                        <h3 className="font-semibold text-sm mb-1">Select Edition</h3>
                        <p className="text-xs text-gray-600">
                            {selectedEdition ? (
                                <span className="text-green-700">Edition {selectedEdition}</span>
                            ) : selectedUnit ? (
                                "Choose an edition number"
                            ) : (
                                "Select unit first"
                            )}
                        </p>
                    </div>

                    {/* Preview Status */}
                    <div className={`p-4 rounded-lg border-2 ${
                        selectedUnit && selectedEdition 
                            ? 'border-blue-200 bg-blue-50' 
                            : 'border-gray-200 bg-white'
                    }`}>
                        <div className="flex items-center justify-center mb-2">
                            {loading ? (
                                <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center animate-spin">
                                    <RefreshCwIcon className="w-4 h-4 text-white" />
                                </div>
                            ) : selectedUnit && selectedEdition ? (
                                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                                    <span className="text-white text-sm">3</span>
                                </div>
                            ) : (
                                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                                    <span className="text-gray-600 text-sm">3</span>
                                </div>
                            )}
                        </div>
                        <h3 className="font-semibold text-sm mb-1">Generate Preview</h3>
                        <p className="text-xs text-gray-600">
                            {loading ? (
                                <span className="text-yellow-700">Loading...</span>
                            ) : selectedUnit && selectedEdition ? (
                                "Ready to generate"
                            ) : (
                                "Complete steps 1 & 2"
                            )}
                        </p>
                    </div>
                </div>

                {/* Action Buttons or Instructions */}
                {!selectedUnit || !selectedEdition ? (
                    <div className="bg-white rounded-lg p-6 border border-gray-200 mb-6">
                        <div className="flex items-center justify-center mb-4">
                            <InfoIcon className="w-6 h-6 text-blue-600 mr-2" />
                            <h3 className="text-lg font-semibold text-gray-900">Get Started</h3>
                        </div>
                        <div className="space-y-3 text-sm text-gray-600">
                            <div className="flex items-center">
                                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                                    <span className="text-blue-600 text-xs font-bold">1</span>
                                </div>
                                <span>Select a newspaper unit from the dropdown above</span>
                            </div>
                            <div className="flex items-center">
                                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                                    <span className="text-blue-600 text-xs font-bold">2</span>
                                </div>
                                <span>Choose an edition number for the selected unit</span>
                            </div>
                            <div className="flex items-center">
                                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                                    <span className="text-blue-600 text-xs font-bold">3</span>
                                </div>
                                <span>Click "Load Preview" to generate or fetch the PDF</span>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-green-50 rounded-lg p-6 border border-green-200 mb-6">
                        <div className="flex items-center justify-center mb-4">
                            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-2">
                                <span className="text-white text-sm">✓</span>
                            </div>
                            <h3 className="text-lg font-semibold text-green-900">Ready to Generate</h3>
                        </div>
                        <p className="text-green-700 mb-4">
                            {selectedUnit.unit_name} ({selectedUnit.unit_code}) - Edition {selectedEdition}
                        </p>
                        <Button 
                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <RefreshCwIcon className="w-4 h-4 mr-2 animate-spin" />
                                    Loading Preview...
                                </>
                            ) : (
                                <>
                                    <SearchIcon className="w-4 h-4 mr-2" />
                                    Load Preview
                                </>
                            )}
                        </Button>
                    </div>
                )}

                {/* Stored Sessions */}
                {storedSessions.length > 0 && (
                    <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                        <div className="flex items-center justify-center mb-4">
                            <DatabaseIcon className="w-6 h-6 text-blue-600 mr-2" />
                            <h3 className="text-lg font-semibold text-blue-900">Browser Memory</h3>
                        </div>
                        <p className="text-blue-700 mb-4">
                            You have {storedSessions.length} saved preview{storedSessions.length !== 1 ? 's' : ''} in browser memory
                        </p>
                        <div className="flex gap-2 justify-center">
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={onLoadStored}
                                className="border-blue-300 text-blue-700 hover:bg-blue-100"
                            >
                                <RefreshCwIcon className="w-4 h-4 mr-1" />
                                Load Stored
                            </Button>
                        </div>
                    </div>
                )}

                {/* Additional Features */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center justify-center text-gray-500">
                        <SaveIcon className="w-4 h-4 mr-2" />
                        Auto-saves to browser
                    </div>
                    <div className="flex items-center justify-center text-gray-500">
                        <ClockIcon className="w-4 h-4 mr-2" />
                        Persistent across sessions
                    </div>
                    <div className="flex items-center justify-center text-gray-500">
                        <FileIcon className="w-4 h-4 mr-2" />
                        PDF & SLA support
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
    
    // Enhanced preview data states with browser memory
    const [storedPreviewData, setStoredPreviewData] = useState(null);
    const [apiPreviewData, setApiPreviewData] = useState(null);
    const [hasNewData, setHasNewData] = useState(false);
    const [storedSessions, setStoredSessions] = useState([]);
    
    const canvasRef = useRef(null);

    const CANVAS_WIDTH = 935.433070866142;
    const CANVAS_HEIGHT = 1474.0157480315;

    // Storage keys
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
        
        // Load stored preview data on component mount
        loadStoredPreviewData();
        loadStoredSessions();
        
        // Listen for PageFlow data updates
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
            
            // Auto-clear the "new data" indicator after 10 seconds
            setTimeout(() => setHasNewData(false), 10000);
        };
        
        window.addEventListener('pageflow-data-updated', handlePageFlowUpdate);
        
        // Periodic refresh check
        const intervalId = setInterval(() => {
            const sessionData = sessionStorage.getItem(STORAGE_KEYS.PREVIEW_DATA);
            if (sessionData && !storedPreviewData) {
                loadStoredPreviewData();
            }
        }, 5000); // Check every 5 seconds
        
        return () => {
            window.removeEventListener('pageflow-data-updated', handlePageFlowUpdate);
            clearInterval(intervalId);
        };
    }, [storedPreviewData]);

    // Load stored sessions
    const loadStoredSessions = () => {
        try {
            const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.GENERATED_FILES) || '[]');
            setStoredSessions(stored.slice(-5)); // Show last 5 sessions
        } catch (error) {
            console.error('❌ Failed to load stored sessions:', error);
        }
    };

    // Enhanced: Load stored preview data
    const loadStoredPreviewData = () => {
        try {
            // Try sessionStorage first (most recent)
            let storedData = sessionStorage.getItem(STORAGE_KEYS.PREVIEW_DATA);
            
            // Fall back to localStorage if sessionStorage is empty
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

    // Function to clear stored data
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

    // Enhanced download functions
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

    // FIXED: Enhanced handleSubmit using unit_code and axios
    const handleSubmit = async () => {
        if (selectedUnit && selectedEdition) {
            try {
                setLoading(true);
                
                // Get unit_code from selectedUnit (use unit_code field from database)
                const unitCode = selectedUnit.unit_code;
                if (!unitCode) {
                    throw new Error('Selected unit is missing unit_code field. Please check your units data.');
                }
                
                // Prepare the data with unit_code (like "CLT", "KTM", etc.)
                const jsondata = {
                    unit_code: unitCode, // This will be "CLT", "KTM", etc.
                    edition: parseInt(selectedEdition),
                };
                
                console.log("🔄 Fetching preview data from backend:", jsondata);
                console.log("🔍 Selected Unit object:", selectedUnit);
                
                const response = await FetchPagePreviewPDF(jsondata);
                console.log("📊 Backend Response:", response);

                if (response?.status_code === 200 && response?.data) {
                    const responseData = response.data;
                    
                    // Check if we have file data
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
                        
                        // Store the data for persistence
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

    const handleWheel = (e) => {
        if (e.shiftKey) {
            e.preventDefault();
            const zoomChange = e.deltaY < 0 ? 0.1 : -0.1;
            setZoom((prevZoom) => Math.min(Math.max(prevZoom + zoomChange, 0.1), 3));
        }
    };

    // Get the preview data to display (API data takes priority over stored data)
    const currentPreviewData = apiPreviewData || storedPreviewData;

    return (
        <div className="flex flex-col h-full w-full gap-2">
            <div className="flex flex-row justify-between w-full h-[80px] gap-3">
                <div className="flex flex-col w-[350px] h-full gap-2">
                    <span className="text-primary">Select Units</span>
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
                    <span className="text-primary">Select Editions</span>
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
                        className={hasNewData ? "border-green-500 bg-green-50" : ""}
                    >
                        <RefreshCwIcon className="h-4 w-4" />
                        {hasNewData && <BellIcon className="h-3 w-3 ml-1 text-green-600" />}
                    </Button>
                    
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={clearStoredData}
                        title="Clear all stored preview data"
                    >
                        <TrashIcon className="h-4 w-4" />
                    </Button>
                    
                    {/* Enhanced: PDF Download Button */}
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
                            className="bg-red-50 hover:bg-red-100"
                        >
                            <DownloadIcon className="h-4 w-4" />
                            PDF
                        </Button>
                    )}

                    {/* Enhanced: SLA Download Button */}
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
                            className="bg-blue-50 hover:bg-blue-100"
                        >
                            <FileTextIcon className="h-4 w-4" />
                            SLA
                        </Button>
                    )}

                    {/* Sessions indicator */}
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
                            className="bg-blue-50"
                        >
                            <DatabaseIcon className="h-4 w-4" />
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

            {/* Enhanced Storage Status Banner */}
            {currentPreviewData && (
                <div className={`flex items-center gap-2 px-3 py-2 border-l-4 rounded ${
                    currentPreviewData.source === 'backend_database'
                        ? "bg-green-50 border-green-400" 
                        : hasNewData 
                            ? "bg-blue-50 border-blue-400" 
                            : "bg-gray-50 border-gray-400"
                }`}>
                    <AlertCircleIcon className={`h-4 w-4 ${
                        currentPreviewData.source === 'backend_database'
                            ? "text-green-600" 
                            : hasNewData 
                                ? "text-blue-600" 
                                : "text-gray-600"
                    }`} />
                    <span className={`text-sm ${
                        currentPreviewData.source === 'backend_database'
                            ? "text-green-800" 
                            : hasNewData 
                                ? "text-blue-800" 
                                : "text-gray-800"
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

            <div className="flex flex-col h-[80vh] w-full overflow-hidden">
                <ScrollArea className="flex flex-col h-[80vh] w-full border-2 border-muted/90 p-4 overflow-auto">
                    
                    {/* CONDITIONAL RENDERING: Show PDF or Enhanced Empty State */}
                    {currentPreviewData?.pdf_base64 ? (
                        // Enhanced PDF Preview Mode
                        <div className="w-full h-full">
                            <Tabs defaultValue="pdf" className="w-full h-full">
                                <TabsList className="grid w-full grid-cols-2 mb-4">
                                    <TabsTrigger value="pdf">
                                        🔄 PDF Preview
                                    </TabsTrigger>
                                    <TabsTrigger value="details">
                                        📊 Details & Downloads
                                    </TabsTrigger>
                                </TabsList>
                                
                                <TabsContent value="pdf" className="h-[calc(100%-60px)]">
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
                                
                                <TabsContent value="details" className="h-[calc(100%-60px)]">
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-4 border rounded-lg">
                                                <h4 className="font-semibold mb-2 flex items-center gap-2">
                                                    <FileIcon className="h-4 w-4" />
                                                    Preview Information
                                                </h4>
                                                <div className="space-y-1 text-sm">
                                                    <div><strong>Unit:</strong> {currentPreviewData.unit_name} ({currentPreviewData.unit_code})</div>
                                                    <div><strong>Edition:</strong> {currentPreviewData.edition}</div>
                                                    <div><strong>Source:</strong> {
                                                        currentPreviewData.source === 'backend_database' 
                                                            ? '🔰 Database' 
                                                            : currentPreviewData.source === 'pageflow' 
                                                                ? '⚡ PageFlow Processing' 
                                                                : '💾 Browser Storage'
                                                    }</div>
                                                    <div><strong>Created:</strong> {new Date(currentPreviewData.created_at).toLocaleString()}</div>
                                                    {currentPreviewData.file_id && (
                                                        <div><strong>File ID:</strong> {currentPreviewData.file_id}</div>
                                                    )}
                                                    {currentPreviewData.file_name && (
                                                        <div><strong>Filename:</strong> {currentPreviewData.file_name}</div>
                                                    )}
                                                    <div><strong>PDF Size:</strong> {(currentPreviewData.pdf_base64.length * 0.75 / 1024 / 1024).toFixed(1)} MB</div>
                                                    {currentPreviewData.sla_base64 && (
                                                        <div><strong>SLA Size:</strong> {(currentPreviewData.sla_base64.length * 0.75 / 1024).toFixed(1)} KB</div>
                                                    )}
                                                    {currentPreviewData.processing_time && (
                                                        <div><strong>Processing Time:</strong> {currentPreviewData.processing_time}s</div>
                                                    )}
                                                </div>
                                            </div>
                                            
                                            <div className="p-4 border rounded-lg">
                                                <h4 className="font-semibold mb-2 flex items-center gap-2">
                                                    <DownloadIcon className="h-4 w-4" />
                                                    Downloads & Actions
                                                </h4>
                                                <div className="space-y-3">
                                                    {/* PDF Download */}
                                                    <Button 
                                                        variant="outline" 
                                                        className="w-full justify-start bg-red-50 hover:bg-red-100"
                                                        onClick={() => downloadFile(
                                                            'pdf', 
                                                            currentPreviewData.pdf_base64, 
                                                            `${currentPreviewData.unit_code}_${currentPreviewData.edition}_${Date.now()}.pdf`
                                                        )}
                                                    >
                                                        <DownloadIcon className="h-4 w-4 mr-2" />
                                                        Download PDF ({(currentPreviewData.pdf_base64.length * 0.75 / 1024 / 1024).toFixed(1)} MB)
                                                    </Button>
                                                    
                                                    {/* SLA Download */}
                                                    {currentPreviewData.sla_base64 && (
                                                        <Button 
                                                            variant="outline" 
                                                            className="w-full justify-start bg-blue-50 hover:bg-blue-100"
                                                            onClick={() => downloadFile(
                                                                'sla', 
                                                                currentPreviewData.sla_base64, 
                                                                `${currentPreviewData.unit_code}_${currentPreviewData.edition}_${Date.now()}.sla`
                                                            )}
                                                        >
                                                            <FileTextIcon className="h-4 w-4 mr-2" />
                                                            Download SLA ({(currentPreviewData.sla_base64.length * 0.75 / 1024).toFixed(1)} KB)
                                                        </Button>
                                                    )}
                                                    
                                                    {/* Open PDF in New Tab */}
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
                                                        Open PDF in New Tab
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {/* Statistics (if available from PageFlow) */}
                                        {(currentPreviewData.obituaries_processed || currentPreviewData.obituaries_placed) && (
                                            <div className="p-4 border rounded-lg bg-green-50">
                                                <h4 className="font-semibold mb-2">Processing Statistics</h4>
                                                <div className="grid grid-cols-3 gap-4 text-sm">
                                                    <div>
                                                        <div className="font-medium">Processed</div>
                                                        <div className="text-lg">{currentPreviewData.obituaries_processed || 0}</div>
                                                    </div>
                                                    <div>
                                                        <div className="font-medium">Placed</div>
                                                        <div className="text-lg">{currentPreviewData.obituaries_placed || 0}</div>
                                                    </div>
                                                    <div>
                                                        <div className="font-medium">Success Rate</div>
                                                        <div className="text-lg">{
                                                            (currentPreviewData.obituaries_processed || 0) > 0 
                                                                ? (((currentPreviewData.obituaries_placed || 0) / currentPreviewData.obituaries_processed) * 100).toFixed(1)
                                                                : 0
                                                        }%</div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                        
                                        {/* Enhanced Storage Information */}
                                        <div className="p-4 border rounded-lg bg-blue-50">
                                            <h4 className="font-semibold mb-2 flex items-center gap-2">
                                                <DatabaseIcon className="h-4 w-4" />
                                                Browser Memory & Storage
                                            </h4>
                                            <div className="space-y-1 text-sm">
                                                <div>Session Storage: {sessionStorage.getItem(STORAGE_KEYS.PREVIEW_DATA) ? '✅ Active' : '❌ Empty'}</div>
                                                <div>Local Storage: {localStorage.getItem(STORAGE_KEYS.LATEST_PREVIEW) ? '✅ Stored' : '❌ Empty'}</div>
                                                <div>Saved Sessions: {storedSessions.length} sessions in memory</div>
                                                <div>Display Priority: {apiPreviewData ? 'API Response' : 'Browser Memory'}</div>
                                                <div>Auto-refresh: Enabled (checks every 5s)</div>
                                                <div>Persistence: Data survives page refresh & browser close</div>
                                            </div>
                                        </div>
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </div>
                    ) : (
                        // NEW: Enhanced Empty State instead of Canvas
                        <EmptyPreviewState 
                            selectedUnit={selectedUnit}
                            selectedEdition={selectedEdition}
                            storedSessions={storedSessions}
                            onLoadStored={loadStoredPreviewData}
                            onSelectUnit={setSelectedUnit}
                            onSelectEdition={setSelectedEdition}
                            loading={loading}
                        />
                    )}
                </ScrollArea>
            </div>
        </div>
    );
}
