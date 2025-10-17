import { useRef } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from "@/components/ui/button.jsx";
import { Flower2, Settings, Loader2, Download } from 'lucide-react';

// Processing Animation Component
const ProcessingAnimation = () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 border-2 border-dashed border-primary/30 rounded-lg">
        <div className="flex flex-col items-center space-y-6">
            <div className="relative">
                <Settings className="w-20 h-20 text-primary animate-spin" />
                <Loader2 className="absolute top-2 left-2 w-16 h-16 text-green-500 animate-spin" style={{ animationDirection: 'reverse' }} />
            </div>
            
            <div className="text-center">
                <h3 className="text-xl font-semibold text-gray-700 mb-3">🔍 Watching Output Folder</h3>
                <div className="flex space-x-1 justify-center mb-4">
                    <div className="w-3 h-3 bg-primary rounded-full animate-bounce"></div>
                    <div className="w-3 h-3 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-3 h-3 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                <div className="space-y-2 text-sm text-gray-600">
                    <p>• 📂 File watcher monitoring output folder...</p>
                    <p>• ⚙️ Running Scribus script...</p>
                    <p>• 📄 Generating PDF and SLA files...</p>
                    <p>• 🚀 Will auto-display when ready!</p>
                </div>
            </div>
            
            <div className="w-64 bg-gray-200 rounded-full h-3 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary to-green-500 rounded-full animate-pulse"></div>
            </div>
            
            <p className="text-xs text-gray-500 text-center">
                ✨ File watcher will automatically detect when PDF is created
            </p>
        </div>
    </div>
);

function ImageViewer({ oddpages, evenpages, pageNumber }) {
    const containerRef = useRef(null);

    const handleFullScreen = () => {
        if (containerRef.current) {
            if (containerRef.current.requestFullscreen) {
                containerRef.current.requestFullscreen();
            } else if (containerRef.current.webkitRequestFullscreen) {
                containerRef.current.webkitRequestFullscreen();
            } else if (containerRef.current.msRequestFullscreen) {
                containerRef.current.msRequestFullscreen();
            }
        }
    };

    // ✅ UPDATED: Check if we're in processing state for either odd or even
    const isProcessing = oddpages === "PROCESSING" || evenpages === "PROCESSING";
    
    // ✅ UPDATED: Helper function to check if content is PDF
    const isPDF = (content) => {
        return typeof content === 'string' && content.startsWith('data:application/pdf;base64,');
    };

    // ✅ NEW: Download PDF function
    const downloadPDF = (content) => {
        if (!isPDF(content)) return;
        
        try {
            const link = document.createElement('a');
            link.href = content;
            link.download = `obituary-page-${pageNumber || 'template'}-${Date.now()}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Error downloading PDF:', error);
        }
    };
    
    // Determine what to display
    let displayContent;
    let currentContent = null;
    
    if (isProcessing) {
        displayContent = <ProcessingAnimation />;
    } else {
        const pageNum = parseInt(pageNumber, 10);
        let selectedContent;
        
        if (!pageNumber || isNaN(pageNum)) {
            // No page number, show odd page template or generated odd page
            selectedContent = oddpages;
        } else if (pageNum % 2 === 0) {
            // Even page number
            selectedContent = evenpages;
        } else {
            // Odd page number  
            selectedContent = oddpages;
        }
        
        currentContent = selectedContent;
        
        if (!selectedContent) {
            displayContent = (
                <div className="flex items-center justify-center h-full text-gray-500">
                    <div className="text-center">
                        <p>No content available</p>
                        <p className="text-xs mt-2">Click "Generate & Flow" to create a PDF page</p>
                    </div>
                </div>
            );
        } else if (isPDF(selectedContent)) {
            // ✅ NEW: Display PDF content with better fallback
            console.log('🎯 Displaying PDF content');
            displayContent = (
                <div className="w-full h-full relative">
                    <div className="absolute top-2 right-2 z-10">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => downloadPDF(selectedContent)}
                            className="bg-white/90 hover:bg-white"
                        >
                            <Download className="w-4 h-4 mr-1" />
                            Download PDF
                        </Button>
                    </div>
                    <object 
                        data={selectedContent}
                        type="application/pdf"
                        className="w-full h-full"
                        style={{ minHeight: '500px' }}
                    >
                        <embed
                            src={selectedContent}
                            type="application/pdf"
                            className="w-full h-full"
                            style={{ minHeight: '500px' }}
                        />
                        <div className="flex items-center justify-center h-full bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg">
                            <div className="text-center p-6">
                                <div className="text-6xl mb-4">📄</div>
                                <h3 className="text-lg font-semibold mb-2">PDF Generated Successfully!</h3>
                                <p className="text-gray-600 mb-4">
                                    Your browser cannot display PDFs inline.
                                </p>
                                <Button onClick={() => downloadPDF(selectedContent)}>
                                    <Download className="w-4 h-4 mr-2" />
                                    Download PDF to View
                                </Button>
                                <p className="text-xs text-gray-500 mt-2">
                                    Or <a 
                                        href={selectedContent} 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="text-blue-500 underline"
                                    >
                                        open in new tab
                                    </a>
                                </p>
                            </div>
                        </div>
                    </object>
                </div>
            );
        } else {
            // Display image content (SVG templates or other images)
            console.log('🖼️ Displaying image content');
            displayContent = (
                <div className="w-full h-full flex items-center justify-center">
                    <img 
                        src={selectedContent} 
                        alt={`Page ${pageNumber || 'Template'}`} 
                        className="max-w-full max-h-full object-contain" 
                    />
                </div>
            );
        }
    }

    return (
        <div>
            <div
                ref={containerRef}
                className="w-[750px] h-[65vh] border-2 border-primary-background bg-white rounded overflow-hidden"
            >
                <ScrollArea className="w-full h-full">
                    <div className="w-full h-full flex items-center justify-center p-4">
                        {displayContent}
                    </div>
                </ScrollArea>
            </div>
            
            <div className="flex flex-row mt-1 justify-end w-full h-full gap-2">
                <Button onClick={handleFullScreen} disabled={isProcessing}>
                    View Full Screen
                </Button>
                {isPDF(currentContent) && !isProcessing && (
                    <Button onClick={() => downloadPDF(currentContent)}>
                        <Download className="w-4 h-4 mr-2" />
                        Download PDF
                    </Button>
                )}
                <Button disabled={isProcessing}>
                    <Flower2 />
                    Flow
                </Button>
            </div>
        </div>
    );
}

export default ImageViewer;
