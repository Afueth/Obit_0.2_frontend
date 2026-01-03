/*
 Created on 06-02-2025
 Project: frontend
 Author: Afueth Thomas
 Enhanced with space requirements detection and neighbor stories integration
*/
import { Button } from "@/components/ui/button.jsx";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator.jsx";
import { useEffect, useState } from "react";
import getDayMonth from "@/utils/get_mal_day_month.jsx";
import "@/assets/styles/font.css";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.jsx";
import { 
  BlocksIcon, 
  CircleCheckBigIcon, 
  DownloadCloudIcon, 
  Flower, 
  SendIcon, 
  Sparkles, 
  FileTextIcon, 
  FileIcon, 
  DatabaseIcon,
  ClockIcon,
  SaveIcon,
  ServerIcon,
  AlertTriangleIcon,
  UserPlusIcon,
  CheckCircleIcon
} from "lucide-react";
import { Input } from "@/components/ui/input.jsx";
import oddpages from "@/assets/pages/oddPage.svg";
import evenpages from "@/assets/pages/evenPage.svg";
import ImageViewer from "@/components/pageViewer.jsx";
import ExtraPageSVG from "@/api/page_flow/extraPageSVG.jsx";
import GenerateDelimitedCommonApi from "@/api/GenerateDelimited/generate_delimited";
import sendToFlow from "@/api/page_flow/send_to_flow";
import { ScrollArea } from "../ui/scroll-area";
import { toast } from "@/hooks/use-toast.jsx";
import { savePageFlowFiles } from "@/api/page_flow/save_file.jsx";


// **Browser storage keys**
const STORAGE_KEYS = {
  GENERATED_FILES: 'pageflow_generated_files',
  UNIT_SESSION_DATA: 'pageflow_unit_session',
  PREVIEW_DATA: 'pageflow_preview_data'
};



export default function PageCard({ unit }) {
  const [selected, setSelected] = useState();
  const [selectedEdition, setSelectedEdition] = useState();
  const [day_month, setDayMonth] = useState(null);
  const [pageNumber, setPageNumber] = useState(null);
  const [filename, setFilename] = useState(null);
  const today = new Date();
  const tomorrow = new Date(today);
  const [xmlFile, setXmlFile] = useState(null);
  const [extraOddPages, setExtraOddPages] = useState();
  const [extraEvenPages, setExtraEvenPages] = useState();
  
  // State variables for Common tab generated PDFs
  const [commonOddPages, setCommonOddPages] = useState(null);
  const [commonEvenPages, setCommonEvenPages] = useState(null);
  
  // **Enhanced state for file management and storage**
  const [generatedFiles, setGeneratedFiles] = useState(null);
  const [storedSessions, setStoredSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [databaseFileId, setDatabaseFileId] = useState(null);
  

  const [isProcessingNeighbor, setIsProcessingNeighbor] = useState(false);
  
  const [selectedPosition, setSelectedPosition] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");

  // Delimited panel state
  const [commonDelimitedText, setCommonDelimitedText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasObits, setHasObits] = useState(false);
  const [isFlowing, setIsFlowing] = useState(false);
  const [isSavingToDb, setIsSavingToDb] = useState(false);
  

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === "text/xml") setXmlFile(file);
  };

  const editionLabel = (unitCode, editionNum) => {
    if (unitCode === "OK") {
      if (Number(editionNum) === 1) return "DK";
      if (Number(editionNum) === 2) return "DM";
    }
    return String(editionNum);
  };
  

  useEffect(() => {
    if (!xmlFile) return;
    const reader = new FileReader();
    reader.onload = () => console.log("XML file contents:", reader.result);
    reader.readAsText(xmlFile);
  }, [xmlFile]);

  const version = "A";
  tomorrow.setDate(tomorrow.getDate() + 1);
  const formattedDate = tomorrow.toISOString().split("T")[0];
  const ordinalMap = {
    1: "first", 2: "second", 3: "third", 4: "fourth", 5: "fifth",
    6: "sixth", 7: "seventh", 8: "eighth", 9: "ninth", 10: "tenth",
  };

  useEffect(() => {
    if (day_month === null) setDayMonth(getDayMonth());
  }, [day_month]);

  useEffect(() => {
    if (selectedEdition) {
      const file = `${selected?.unit_code}-Obit-${selected?.unit_name}-Manorama-${ordinalMap[selectedEdition]}-${formattedDate}-${version}`;
      setFilename(file);
    } else {
      setFilename(null);
    }
  }, [selectedEdition, selected?.unit_code, selected?.unit_name, formattedDate]);

  useEffect(() => {
    loadStoredSessions();
  }, []);
  

  // **Auto-save session data when key fields change**
  useEffect(() => {
    if (selected && selectedEdition) {
      saveSessionData();
    }
  }, [selected, selectedEdition, pageNumber, filename, generatedFiles, databaseFileId]);

  useEffect(() => {
    let blobURL;
    const generateModifiedSVG = async () => {
      const page = parseInt(pageNumber, 10);
      if (!page || !selectedPosition || !width || !height) return;

      try {
        const targetFilePath = page % 2 === 0 ? evenpages : oddpages;
        const response = await fetch(targetFilePath);
        const blob = await response.blob();
        const file = new File([blob], "page.svg", { type: "image/svg+xml" });

        const responseBlob = await ExtraPageSVG({
          file,
          TB: selectedPosition,
          width,
          height,
        });

        blobURL = URL.createObjectURL(responseBlob);
        if (page % 2 === 0) setExtraEvenPages(blobURL);
        else setExtraOddPages(blobURL);
      } catch (err) {
        console.error("Error processing SVG:", err);
      }
    };

    generateModifiedSVG();
    return () => {
      if (blobURL) URL.revokeObjectURL(blobURL);
    };
  }, [pageNumber, selectedPosition, width, height]);

  // **Enhanced browser storage functions**
  const saveSessionData = () => {
    if (!selected || !selectedEdition) return;
    
    const sessionData = {
      id: currentSessionId || `session_${Date.now()}`,
      unit: selected,
      selectedEdition,
      pageNumber,
      filename,
      generatedFiles,
      databaseFileId,
      timestamp: new Date().toISOString(),
      day_month
    };
    
    try {
      localStorage.setItem(STORAGE_KEYS.UNIT_SESSION_DATA, JSON.stringify(sessionData));
      
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.GENERATED_FILES) || '[]');
      const existingIndex = stored.findIndex(s => s.id === sessionData.id);
      
      if (existingIndex >= 0) {
        stored[existingIndex] = sessionData;
      } else {
        stored.push(sessionData);
        if (stored.length > 10) {
          stored.splice(0, stored.length - 10);
        }
      }
      
      localStorage.setItem(STORAGE_KEYS.GENERATED_FILES, JSON.stringify(stored));
      setCurrentSessionId(sessionData.id);
      
      console.log('💾 Session data saved:', sessionData.id);
    } catch (error) {
      console.error('❌ Failed to save session data:', error);
    }
  };

  const loadStoredData = (unitCode) => {
    try {
      const sessionData = localStorage.getItem(STORAGE_KEYS.UNIT_SESSION_DATA);
      if (!sessionData) return;
  
      const parsed = JSON.parse(sessionData);
  
      // ✅ Only restore if it matches the unit we just clicked
      if (unitCode && parsed?.unit?.unit_code !== unitCode) {
        // Do NOT override selected unit, editions, etc.
        return;
      }
  
      console.log("💾 Loading stored session:", parsed.id);
  
      setSelected(parsed.unit);
      setSelectedEdition(parsed.selectedEdition);
      setPageNumber(parsed.pageNumber);
      setFilename(parsed.filename);
      setGeneratedFiles(parsed.generatedFiles);
      setCurrentSessionId(parsed.id);
      setDatabaseFileId(parsed.databaseFileId);
  
      if (parsed.day_month) setDayMonth(parsed.day_month);
  
      toast({
        title: "💾 Session Restored",
        description: `Loaded data for ${parsed.unit?.unit_name} Edition ${parsed.selectedEdition}`,
        duration: 3000,
      });
    } catch (error) {
      console.error("❌ Failed to load stored data:", error);
    }
  };
  

  const loadStoredSessions = () => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.GENERATED_FILES) || '[]');
      setStoredSessions(stored.slice(-5));
    } catch (error) {
      console.error('❌ Failed to load stored sessions:', error);
    }
  };

  const clearStoredData = () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.UNIT_SESSION_DATA);
      localStorage.removeItem(STORAGE_KEYS.GENERATED_FILES);
      localStorage.removeItem(STORAGE_KEYS.PREVIEW_DATA);
      setStoredSessions([]);
      setCurrentSessionId(null);
      setDatabaseFileId(null);
      
      toast({
        title: "🗑️ Storage Cleared",
        description: "All stored session data has been cleared",
        duration: 3000,
      });
    } catch (error) {
      console.error('❌ Failed to clear storage:', error);
    }
  };

  const clearAllStates = () => {
    setSelected(null);
    setSelectedEdition(null);
    setDayMonth(null);
    setPageNumber(null);
    setFilename(null);
    setXmlFile(null);
    setExtraOddPages(null);
    setExtraEvenPages(null);
    setCommonOddPages(null);
    setCommonEvenPages(null);
    setGeneratedFiles(null);
    setDatabaseFileId(null);
    setSelectedPosition("");
    setWidth("");
    setHeight("");
    setCommonDelimitedText("");
    setHasObits(false);
    setIsFlowing(false);
    setCurrentSessionId(null);
    setCurrentSpaceRequirements(null);
    setShowSpaceDialog(false);
    setIsProcessingNeighbor(false);
  };

  const saveFilesToDatabase = async (fileData, unitCode, edition) => {
    try {
      setIsSavingToDb(true);
      
      const result = await savePageFlowFiles(
        fileData, 
        unitCode, 
        edition, 
        filename, 
        currentSessionId, 
        unit, 
        day_month
      );
      
      if (result.success) {
        console.log('✅ Files saved to database:', result.file_id);
        setDatabaseFileId(result.file_id);
        
        toast({
          title: "💾 Files Saved to Database",
          description: `Files saved with ID: ${result.file_id} (PDF: ${result.data?.pdf_size || 0} chars, SLA: ${result.data?.sla_size || 0} chars)`,
          duration: 3000,
        });
        return result.file_id;
      } else {
        throw new Error(result.message || 'Failed to save files');
      }
      
    } catch (error) {
      console.error('❌ Error saving files to database:', error);
      toast({
        title: "⚠️ Database Save Failed",
        description: `Could not save files to database: ${error.message}`,
        status: "warning",
        duration: 4000,
      });
      return null;
    } finally {
      setIsSavingToDb(false);
    }
  };

  // **Enhanced download function**
  const downloadFile = async (type, base64Data, filename) => {
    try {
      if (!base64Data) {
        toast({
          title: `❌ No ${type.toUpperCase()} Data`,
          description: `${type.toUpperCase()} file not available for download`,
          status: "warning",
          duration: 3000,
        });
        return;
      }

      console.log(`📥 Downloading ${type.toUpperCase()} file:`, filename);
      
      const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
      const mimeType = type === 'pdf' ? 'application/pdf' : 'application/octet-stream';
      const blob = new Blob([binaryData], { type: mimeType });
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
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

  const extractEditionUnitList = (raw) => {
    const isEditionTuples = (arr) =>
      Array.isArray(arr) &&
      arr.every(
        (e) => Array.isArray(e) && e.length >= 2 && !Number.isNaN(parseInt(e[0], 10)) && Array.isArray(e[1])
      );
    if (Array.isArray(raw) && isEditionTuples(raw)) return raw;
    if (raw && Array.isArray(raw.result) && isEditionTuples(raw.result)) return raw.result;
    if (raw && Array.isArray(raw.data) && isEditionTuples(raw.data)) return raw.data;
    return null;
  };

// **ENHANCED Generate & Flow function with AUTOMATIC neighbor request**
// **ENHANCED Generate & Flow function with AUTOMATIC neighbor request**
const handleGenerateAndFlow = async () => {
  try {
    setIsLoading(true);
    
    const editionNum = selectedEdition ? parseInt(selectedEdition, 10) : null;
    const unitCode = unit?.unit_code || "";

    if (!editionNum || !unitCode) {
      toast({
        title: "Missing selection",
        description: "Please select both Unit and Edition.",
        status: "error",
        duration: 3000,
      });
      setIsLoading(false);
      return;
    }

    const payload = {
      unit: unitCode,
      Edition: editionNum,
      type: "Common",
      fileName: filename || "",
      delimited: ",",
      Year: day_month?.year || "",
      Month: day_month?.month || "",
      Day: day_month?.date || "",
      A: day_month?.day || "A",
      PageType: pageNumber ? (parseInt(pageNumber, 10) % 2 === 0 ? "even" : "odd") : null,
      pageNo: pageNumber || "",
      email: selected?.unit_mail || "",
      date: formattedDate || "",
    };

    console.log('🔄 Generating delimited data with payload:', payload);
    const res = await GenerateDelimitedCommonApi(payload);
    
    if (!res.ok || !res.data) {
      toast({
        title: "Warning",
        description: res?.message || "Failed to fetch common delimited data.",
        status: "error",
        duration: 3000,
      });
      setCommonDelimitedText("");
      setHasObits(false);
      setIsLoading(false);
      return;
    }

    const list = extractEditionUnitList(res.data);
    if (!list) {
      setCommonDelimitedText("nothing is for flow");
      setHasObits(false);
      toast({ title: "Generated", description: "nothing is for flow", duration: 2000 });
      setIsLoading(false);
      return;
    }

    const editionBlock = list.find((e) => Number(e[0]) === editionNum);
    const unitsArray = editionBlock ? editionBlock[1] : null;
    const unitBlock = Array.isArray(unitsArray)
      ? unitsArray.find((u) => String(u[0]) === unitCode)
      : null;

    const obits = unitBlock ? unitBlock[1] : [];
    const hasAny = Array.isArray(obits) && obits.length > 0;

    if (!hasAny) {
      setHasObits(false);
      setCommonDelimitedText("nothing is for flow");
      toast({ title: "Generated", description: "nothing is for flow", duration: 2000 });
      setIsLoading(false);
      return;
    }

    const filtered = {
      edition: editionNum,
      unit: unitCode,
      count: obits.length,
      obits,
      filename: filename || "",
      pageType: pageNumber ? (parseInt(pageNumber, 10) % 2 === 0 ? "even" : "odd") : null,
      date: formattedDate || "",
    };

    setHasObits(true);
    setCommonDelimitedText(JSON.stringify(filtered, null, 2));
    console.log('✅ Generated obituaries data:', filtered);
    
    // Now immediately flow the data
    setIsLoading(false);
    setIsFlowing(true);
    
    // Show processing animation
    const pageNum = parseInt(pageNumber, 10);
    if (isNaN(pageNum)) {
      setCommonOddPages("PROCESSING");
    } else if (pageNum % 2 === 0) {
      setCommonEvenPages("PROCESSING");
    } else {
      setCommonOddPages("PROCESSING");
    }

    toast({ 
      title: "🔄 Processing Started", 
      description: `Sending ${filtered.count} obituaries to PageFlow...`, 
      duration: 3000 
    });
    
    console.log('🔄 Sending obituaries to flow:', obits.length);
    const result = await sendToFlow(obits, { unit_code: unitCode, edition: editionNum });
    setIsFlowing(false);
    console.log('📄 Flow result:', result);
    
    if (result.ok) {
      const base = result.data || {};
    
      const hasValidPdf = base?.pdf_base64 && base.pdf_base64.length > 100;
      const hasValidSla = base?.sla_base64 && base.sla_base64.length > 100;
      
      console.log('📊 Response validation:');
      console.log(`   PDF: ${hasValidPdf ? '✅ VALID' : '❌ INVALID'} (${result.data?.pdf_base64?.length || 0} chars)`);
      console.log(`   SLA: ${hasValidSla ? '✅ VALID' : '❌ INVALID'} (${result.data?.sla_base64?.length || 0} chars)`);
      
      // **NEW: Initialize variables to track final files to use**
      let finalFilesToUse = result.data; // Default to initial files
      let neighborStoriesAdded = 0;
      let neighborStoriesIntegrated = false;



      // **FIXED: Use finalFilesToUse instead of result.data for all file operations**
      const hasValidFinalPdf = finalFilesToUse?.pdf_base64 && finalFilesToUse.pdf_base64.length > 100;
      const hasValidFinalSla = finalFilesToUse?.sla_base64 && finalFilesToUse.sla_base64.length > 100;
      
      if (hasValidFinalPdf || hasValidFinalSla) {
        const fileData = {
          pdf_base64: finalFilesToUse?.pdf_base64 || "",
          sla_base64: finalFilesToUse?.sla_base64 || "",
          unit_name: unit.unit_name,
          unit_code: unitCode,
          edition: selectedEdition,
          rule_id: finalFilesToUse?.rule_id || "",
          generated_at: new Date().toISOString(),
          processing_time: finalFilesToUse.processing_time || 0,
          obituaries_processed: (result.data.obituaries_processed || obits.length) + neighborStoriesAdded,
          obituaries_placed: finalFilesToUse.obituaries_placed || obits.length,
          neighbor_stories_added: neighborStoriesAdded,
          neighbor_stories_integrated: neighborStoriesIntegrated,
          file_paths: {
            sla: finalFilesToUse?.output_sla_path || "",
            pdf: finalFilesToUse?.output_pdf_path || ""
          },
          space_requirements: result.data?.space_requirements
        };
        
        setGeneratedFiles(fileData);

        // Save to database with final files
        const dbFileId = await saveFilesToDatabase(fileData, unitCode, selectedEdition);

        if (dbFileId) {
          setGeneratedFiles(prev => ({
            ...prev,
            database_id: dbFileId
          }));
          setDatabaseFileId(dbFileId);
        }
        
        // Create PDF preview using final files
        if (hasValidFinalPdf) {
          const pdfUrl = `data:application/pdf;base64,${finalFilesToUse.pdf_base64}`;
          
          if (isNaN(pageNum)) {
            setCommonOddPages(pdfUrl);
          } else if (pageNum % 2 === 0) {
            setCommonEvenPages(pdfUrl);
          } else {
            setCommonOddPages(pdfUrl);
          }
        }
        
        // Store enhanced preview data with final files
        const previewData = {
          pdf_base64: finalFilesToUse.pdf_base64 || "",
          sla_base64: finalFilesToUse.sla_base64 || "",
          unit_name: unit.unit_name,
          edition: selectedEdition,
          created_at: new Date().toISOString(),
          source: 'pageflow',
          obituaries_processed: (result.data.obituaries_processed || obits.length) + neighborStoriesAdded,
          obituaries_placed: finalFilesToUse.obituaries_placed || obits.length,
          processing_time: finalFilesToUse.processing_time || 0,
          generated_at: fileData.generated_at,
          database_id: dbFileId,
          space_requirements: result.data?.space_requirements,
          neighbor_stories_integrated: neighborStoriesIntegrated,
          neighbor_stories_added: neighborStoriesAdded
        };

        try {
          sessionStorage.setItem(STORAGE_KEYS.PREVIEW_DATA, JSON.stringify(previewData));
          localStorage.setItem('pageflow_latest_preview', JSON.stringify(previewData));
          
          saveSessionData();
          
          const event = new CustomEvent('pageflow-data-updated', { 
            detail: previewData 
          });
          window.dispatchEvent(event);
          
          console.log('💾 Preview data stored and session saved');
        } catch (storageError) {
          console.warn('⚠️ Storage failed:', storageError);
        }
        
        let toastMessage = `${hasValidFinalPdf ? 'PDF' : ''}${hasValidFinalPdf && hasValidFinalSla ? ' & ' : ''}${hasValidFinalSla ? 'SLA' : ''} generated with ${finalFilesToUse.obituaries_placed || obits.length} obituaries${dbFileId ? ` (DB ID: ${dbFileId})` : ''}`;
        
        if (neighborStoriesIntegrated) {
          toastMessage += ` + ${neighborStoriesAdded} neighbor stories (REFLOWED)`;
        } else if (result.data?.space_requirements && result.data.space_requirements.requires_neighbor_stories) {
          toastMessage += ` - Neighbor stories requested but not integrated`;
        }
        
        toast({ 
          title: "🎉 Flow completed successfully!", 
          description: toastMessage, 
          duration: 5000 
        });
      } else {
        console.log('❌ No valid files in final response');
        if (isNaN(pageNum)) {
          setCommonOddPages(null);
        } else if (pageNum % 2 === 0) {
          setCommonEvenPages(null);
        } else {
          setCommonOddPages(null);
        }
        toast({ 
          title: "⚠️ Processing completed", 
          description: "Files were processed but PDF/SLA generation failed. Check server logs.", 
          status: "warning",
          duration: 4000 
        });
      }
    } else {
      console.log('❌ Flow failed:', result);
      if (isNaN(pageNum)) {
        setCommonOddPages(null);
      } else if (pageNum % 2 === 0) {
        setCommonEvenPages(null);
      } else {
        setCommonOddPages(null);
      }
      const msg = result?.data?.detail || result?.message || "Failed to generate page";
      toast({ 
        title: "❌ Flow error", 
        description: msg, 
        status: "error", 
        duration: 4000, 
      });
    }
  } catch (error) {
    console.error("❌ Error in Generate & Flow:", error);
    const pageNum = parseInt(pageNumber, 10);
    if (isNaN(pageNum)) {
      setCommonOddPages(null);
    } else if (pageNum % 2 === 0) {
      setCommonEvenPages(null);
    } else {
      setCommonOddPages(null);
    }
    toast({ 
      title: "❌ Processing Error", 
      description: `Failed to process obituaries: ${error.message}`, 
      status: "error",
      duration: 5000 
    });
    setIsLoading(false);
    setIsFlowing(false);
  }
};




  

  const handleSpaceRequirementsCancel = () => {
    setShowSpaceDialog(false);
    setCurrentSpaceRequirements(null);
    
    toast({
      title: "📄 Layout Kept",
      description: "Current layout maintained without neighbor stories",
      duration: 3000,
    });
  };

  function generateExtraDelimited() {
    const details = {
      unit: unit?.unit_code || "",
      Edition: selectedEdition || 1,
      type: "Extra",
      fileName: filename || "",
      delimited: ",",
      Year: day_month?.year || "",
      Month: day_month?.month || "",
      Day: day_month?.date || "",
      A: day_month?.day || "A",
      pageType: pageNumber % 2 === 0 ? "even" : "odd",
      pageNo: pageNumber || "",
      email: selected?.unit_mail || "",
      date: formattedDate || "",
      pageWidth: width || "",
      pageHeight: height || "",
      pagePosition: selectedPosition || "",
    };

    console.log("Delimited Details:", details);
    return details;
  }

  return (
    <>

      
      <div className="w-full h-full p-2 flex flex-col gap-1 border-secondary-background border-2 rounded-xl bg-secondary">
        <div className="w-full flex flex-col justify-between">
          <div className="w-full h-full flex flex-col gap-2 overflow-hidden text-sm">
            <div className="w-full flex flex-row justify-between">
              <strong className="text-secondary-background break-words">{unit.unit_code}</strong>
              <div className="flex items-center gap-1">
                {generatedFiles && (
                  <div className="flex items-center gap-1 text-xs text-green-600">
                    <SaveIcon className="h-3 w-3" />
                    Saved
                    {generatedFiles.neighbor_stories_integrated && (
                      <UserPlusIcon className="h-3 w-3 ml-1" title="Includes neighbor stories" />
                    )}
                  </div>
                )}
                {databaseFileId && (
                  <div className="flex items-center gap-1 text-xs text-blue-600">
                    <ServerIcon className="h-3 w-3" />
                    DB:{databaseFileId}
                  </div>
                )}
                <span className="text-primary break-words">
                  <CircleCheckBigIcon />
                </span>
              </div>
            </div>
            <div className="w-full flex flex-row">
              <strong className="font-semibold text-primary">Editions:</strong>
              <span className="break-words">&nbsp; {unit.editions}</span>
            </div>
          </div>

          <div className="w-full flex sm:flex-row p-1 gap-2 items-center justify-between">
            <Sheet>
              <SheetTrigger>
                <Button
                  variant="outline"
                  className="bg-secondary-background hover:bg-primary shadow-lg hover:scale-105 hover:text-primary-foreground text-primary-background rounded-lg"
                  onClick={() => {
                    setSelected(unit);
                    loadStoredData(unit?.unit_code);
                  }}
                  
                >
                  <BlocksIcon />
                </Button>
              </SheetTrigger>
              <SheetContent className="p-2 w-full h-[85vh]" side="bottom" trapFocus={false}>
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    Let&#39;s build pages for{" "}
                    <span className="font-aarchaun">
                      {day_month?.date} : {day_month?.day} : {day_month?.month}
                    </span>
                    {currentSessionId && (
                      <div className="flex items-center gap-1 text-sm text-blue-600">
                        <DatabaseIcon className="h-3 w-3" />
                        Session: {currentSessionId.split('_')[1]}
                      </div>
                    )}
                    {databaseFileId && (
                      <div className="flex items-center gap-1 text-sm text-green-600">
                        <ServerIcon className="h-3 w-3" />
                        DB: {databaseFileId}
                      </div>
                    )}
                  </SheetTitle>
                  <SheetDescription className="flex items-center justify-between">
                    <span>
                      <span className="text-primary">NB: </span>
                      Please wait for 5 minutes after submitting your build. 
                      Data is automatically saved to browser memory and database.
                      {generatedFiles?.space_requirements && (
                        <span className="ml-2 text-orange-600 font-medium">
                          <AlertTriangleIcon className="h-4 w-4 inline mr-1" />
                          Empty space detected - neighbor stories available
                        </span>
                      )}
                    </span>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={clearStoredData}>
                        🗑️ Clear Storage
                      </Button>
                      {storedSessions.length > 0 && (
                        <span className="text-xs text-gray-500">
                          {storedSessions.length} saved sessions
                        </span>
                      )}
                    </div>
                  </SheetDescription>
                </SheetHeader>
                <Separator className="bg-primary mt-1" />
                
                {/* **Enhanced generated files status bar** */}
                {generatedFiles && (
                  <div className="mb-2 p-2 bg-green-50 border border-green-200 rounded">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-green-800">
                        <ClockIcon className="h-4 w-4" />
                        Generated: {new Date(generatedFiles.generated_at).toLocaleString()}
                        {generatedFiles.neighbor_stories_integrated && (
                          <span className="flex items-center gap-1 ml-2 text-purple-600 font-medium">
                            <UserPlusIcon className="h-3 w-3" />
                            Neighbor Stories
                          </span>
                        )}
                        {databaseFileId && (
                          <span className="flex items-center gap-1 ml-2 text-blue-600">
                            <ServerIcon className="h-3 w-3" />
                            DB ID: {databaseFileId}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {generatedFiles.pdf_base64 && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => downloadFile(
                              'pdf', 
                              generatedFiles.pdf_base64, 
                              `${generatedFiles.unit_name}_${generatedFiles.edition}_${Date.now()}.pdf`
                            )}
                            className="bg-red-50"
                          >
                            <FileIcon className="h-3 w-3 mr-1" />
                            PDF
                          </Button>
                        )}
                        {generatedFiles.sla_base64 && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => downloadFile(
                              'sla', 
                              generatedFiles.sla_base64, 
                              `${generatedFiles.unit_name}_${generatedFiles.edition}_${Date.now()}.sla`
                            )}
                            className="bg-blue-50"
                          >
                            <FileTextIcon className="h-3 w-3 mr-1" />
                            SLA
                          </Button>
                        )}
                      </div>
                    </div>
                    <div className="text-xs text-green-600 mt-1">
                      📄 {generatedFiles.obituaries_placed}/{generatedFiles.obituaries_processed} obituaries placed 
                      in {generatedFiles.processing_time}s
                      {isSavingToDb && <span className="ml-2 text-blue-600">💾 Saving to database...</span>}
                    </div>
                  </div>
                )}

                <div className="w-full h-[83vh] flex flex-row mt-1 gap-2 p-2">
                  <Tabs defaultValue="Common" className="w-full">
                    <TabsList className="grid grid-cols-2 w-[400px]">
                      <TabsTrigger value="Common">Main Obit Pages</TabsTrigger>
                      <TabsTrigger value="Extra">Extra Pages</TabsTrigger>
                    </TabsList>

                    {/* COMMON TAB */}
                    <TabsContent value="Common" className="w-full h-[65vh]">
                      <div className="flex flex-row gap-2 h-[65vh]">
                        <div className="w-full h-full flex flex-row gap-2 rounded-lg p-2">
                          <div className="w-full h-full flex flex-col gap-2 ">
                            <div className="w-full h-[220px] flex flex-row gap-2">
                              <div className="w-[280px] h-full grid grid-cols-2 gap-x-2 gap-y-1 border-2 border-primary rounded-lg p-2 overflow-hidden break-words text-sm">
                                <span className="font-semibold text-primary">Unit:</span>
                                <span className="break-words">{selected?.unit_code || ""}</span>
                                <span className="font-semibold text-primary">Editions:</span>
                                <span className="break-words">{selected?.editions || ""}</span>
                                <span className="font-semibold text-primary">Place:</span>
                                <span className="break-words">{selected?.unit_name || ""}</span>
                                <span className="font-semibold text-primary">Email:</span>
                                <span className="break-words">{selected?.unit_mail || ""}</span>
                                <span className="font-semibold text-primary">Date:</span>
                                <strong className="break-words font-aarchaun">
                                  {day_month?.year || ""} {day_month?.month || ""} {day_month?.date || ""} {day_month?.day || ""}{" "}
                                </strong>
                              </div>

                              <div className="w-full h-[220px] flex flex-col gap-2">
                                <div className="w-full flex flex-row gap-2 justify-between items-center">
                                  <div className="flex flex-col w-full h-full gap-2">
                                    <span className="text-primary">Select Edition</span>
                                    {selected && (
                                      <Select onValueChange={(value) => setSelectedEdition(value)} value={selectedEdition || ""}>
                                        <SelectTrigger className="w-full" tabIndex={0} autoFocus={false}>
                                          <SelectValue placeholder="Choose an edition" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {Array.from({ length: parseInt(selected?.editions, 10) || 0 }, (_, i) => i + 1).map((num) => (
                                            <SelectItem key={num} value={num.toString()}>
                                              {editionLabel(selected?.unit_code, num)}
                                            </SelectItem>

                                          ))}
                                        </SelectContent>
                                      </Select>
                                    )}
                                  </div>

                                  <div className="flex flex-col w-full h-full gap-2">
                                    <span className="text-primary">Page Number</span>
                                    <Input 
                                      value={pageNumber || ""}
                                      onChange={(e) => setPageNumber(e.target.value)} 
                                      placeholder="Enter Page Number" 
                                    />
                                  </div>
                                </div>

                                <div className="flex flex-col w-full h-full gap-2">
                                  <span className="text-primary">Filename: {filename}</span>
                                </div>

                                <div className="w-full flex flex-row gap-2 items-center">
                                  <div className="flex flex-col w-full h-full gap-2">
                                    <span className="text-primary">Ads XML</span>
                                    <Input type="file" accept=".xml" onChange={handleFileChange} />
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* **Enhanced Generate & Flow section** */}
                            <div className="w-[50vw] h-full border-2 p-2 gap-2 border-primary-background">
                              <div className="flex w-full flex-row justify-between items-center">
                                <span className="text-primary">Delimited & Files</span>
                                <div className="flex flex-row gap-2">
                                  <Button 
                                    onClick={handleGenerateAndFlow}
                                    disabled={isLoading || isFlowing || isSavingToDb || isProcessingNeighbor || !selectedEdition || !unit?.unit_code}
                                    className="min-w-[140px]"
                                  >
                                    {isLoading ? (
                                      <>
                                        <Sparkles className="animate-spin" />
                                        Generating...
                                      </>
                                    ) : isFlowing ? (
                                      <>
                                        <Flower className="animate-pulse" />
                                        Processing...
                                      </>
                                    ) : isProcessingNeighbor ? (
                                      <>
                                        <UserPlusIcon className="animate-pulse" />
                                        Neighbor Stories...
                                      </>
                                    ) : isSavingToDb ? (
                                      <>
                                        <DatabaseIcon className="animate-pulse" />
                                        Saving...
                                      </>
                                    ) : (
                                      <>
                                        <Sparkles />
                                        Generate & Flow
                                      </>
                                    )}
                                  </Button>

                                  {generatedFiles?.pdf_base64 && (
                                    <Button
                                      onClick={() => downloadFile(
                                        'pdf', 
                                        generatedFiles.pdf_base64, 
                                        `${generatedFiles.unit_name}_${generatedFiles.edition}_${Date.now()}.pdf`
                                      )}
                                      variant="outline"
                                      className="bg-red-50 hover:bg-red-100"
                                      title="Download PDF file"
                                    >
                                      <FileIcon className="h-4 w-4 mr-1" />
                                      PDF
                                    </Button>
                                  )}

                                  {generatedFiles?.sla_base64 && (
                                    <Button
                                      onClick={() => downloadFile(
                                        'sla', 
                                        generatedFiles.sla_base64, 
                                        `${generatedFiles.unit_name}_${generatedFiles.edition}_${Date.now()}.sla`
                                      )}
                                      variant="outline"
                                      className="bg-blue-50 hover:bg-blue-100"
                                      title="Download SLA file"
                                    >
                                      <FileTextIcon className="h-4 w-4 mr-1" />
                                      SLA
                                    </Button>
                                  )}

                                  <Button
                                    onClick={() => {
                                      if (!commonDelimitedText || !hasObits) return;
                                      const blob = new Blob([commonDelimitedText], { type: "application/json" });
                                      const url = URL.createObjectURL(blob);
                                      const a = document.createElement("a");
                                      a.href = url;
                                      a.download = `${filename || "delimited"}.json`;
                                      document.body.appendChild(a);
                                      a.click();
                                      document.body.removeChild(a);
                                      URL.revokeObjectURL(url);
                                    }}
                                    disabled={!hasObits}
                                  >
                                    <DownloadCloudIcon />
                                    Download JSON
                                  </Button>
                                </div>
                              </div>

                              <Separator className="bg-primary h-[2px] mt-2" />
                              <ScrollArea className="h-[35vh] rounded-md border p-4">
                                <pre className="text-sm font-mono whitespace-pre-wrap break-words">
                                  {commonDelimitedText || "No data yet. Select Unit & Edition, then click Generate & Flow."}
                                </pre>
                              </ScrollArea>
                            </div>
                          </div>

                          <ImageViewer 
                            oddpages={commonOddPages || oddpages} 
                            evenpages={commonEvenPages || evenpages} 
                            pageNumber={pageNumber} 
                          />
                        </div>
                      </div>
                    </TabsContent>

                    {/* EXTRA TAB */}
                    <TabsContent value="Extra" className="w-full h-[65vh] ">
                      <div className="flex flex-row gap-2 h-[65vh]">
                        <div className="w-full h-full flex flex-row gap-2 rounded-lg p-2">
                          <div className="w-full h-full flex flex-col gap-2 ">
                            <div className="w-full h-[220px] flex flex-row gap-2">
                              <div className="w-full text-center p-4">
                                <span className="text-primary">Extra Pages functionality will be implemented here</span>
                              </div>
                            </div>
                          </div>
                          <ImageViewer oddpages={extraOddPages || oddpages} evenpages={extraEvenPages || evenpages} pageNumber={pageNumber} />
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </>
  );
}
