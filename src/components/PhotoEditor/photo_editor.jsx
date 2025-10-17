import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useRef, useState, useCallback, useEffect, useMemo } from "react";
import {
    ImageIcon,
    CropIcon,
    FlipHorizontal2,
    FlipVertical2,
    RotateCw,
    ScissorsLineDashedIcon,
    Sparkles,
    Magnet,
    UploadIcon,
    RotateCcw,
    GalleryHorizontal,
    GalleryVertical,
    RotateCwSquare,
    RotateCcwSquare,
    ImageUp,
} from "lucide-react";
import Cropper from "react-easy-crop";
import { useSelector, useDispatch } from "react-redux";
import { toggleCrop } from "@/redux_context/cropToggle";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.jsx";
import { setUploadedImage } from "@/redux_context/imageSlice";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area.jsx";
import { Slider } from "@/components/ui/slider";
import FetchAppSettings from "@/api/app_settings/fetchAppSettings.jsx";
import Loader from "@/utils/LazyLoader/LazyLoader";
import FetchAiSettings from "@/api/common/fetchAiSettings";
import { toast } from "@/hooks/use-toast.jsx";
import axios from "axios";

// Utility for debouncing
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

class ImageState {
    constructor(image, baseImage, adjustments, prev = null, next = null) {
        this.image = image;
        this.baseImage = baseImage;
        this.adjustments = adjustments;
        this.prev = prev;
        this.next = next;
    }
}

class History {
    constructor() {
        this.current = null;
    }

    addState(image, baseImage, adjustments) {
        const newState = new ImageState(image, baseImage, adjustments, this.current, null);
        if (this.current) {
            this.current.next = newState;
        }
        this.current = newState;
    }

    undo() {
        if (this.current && this.current.prev) {
            this.current = this.current.prev;
            return {
                image: this.current.image,
                baseImage: this.current.baseImage,
                adjustments: this.current.adjustments,
            };
        }
        return null;
    }

    redo() {
        if (this.current && this.current.next) {
            this.current = this.current.next;
            return {
                image: this.current.image,
                baseImage: this.current.baseImage,
                adjustments: this.current.adjustments,
            };
        }
        return null;
    }

    clearHistory() {
        let node = this.current;
        while (node) {
            let prevNode = node.prev;
            node.prev = null;
            node.next = null;
            node = prevNode;
        }
        this.current = null;
    }
}

export default function PhotoEditor() {
    const [image, setImage] = useState(null);
    const [baseImage, setBaseImage] = useState(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [isPanning, setIsPanning] = useState(false);
    const [panStart, setPanStart] = useState({ x: 0, y: 0 });
    const [filename, setFilename] = useState(null);
    const [croppedImage, setCroppedImage] = useState(null);
    const [cropDimensions, setCropDimensions] = useState(null);
    const [isOpen, setIsOpen] = useState(false);
    const [photoHeight, setPhotoHeight] = useState();
    const [photoWidth, setPhotoWidth] = useState();
    const [adjustments, setAdjustments] = useState({
        brightness: 0,
        contrast: 0,
        saturation: 0,
        ambiance: 0,
        highlights: 0,
        shadows: 0,
        warmth: 0,
    });
    const [bgRemoverApi, setBgRemoverApi] = useState(null);
    const [imageEnhancerApi, setImageEnhancerApi] = useState(null);
    const [ResultImageBGA, setResultImageBGA] = useState(null);
    const [ResultImageBGB, setResultImageBGB] = useState(null);
    const [ResultImageEA, setResultImageEA] = useState(null);
    const [ResultImageEB, setResultImageEB] = useState(null);
    const [ResultImageEC, setResultImageEC] = useState(null);
    const [ResultImageED, setResultImageED] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isEnhance, setIsEnhance] = useState(true);

    const fileInputRef = useRef(null);
    const imgRef = useRef(new Image());
    const history = useRef(new History());

    const dispatch = useDispatch();
    const isCrop = useSelector((state) => state.cropToggle.isCrop);

    const addToHistory = useCallback((img, baseImg, adj) => {
        if (img) history.current.addState(img, baseImg, adj);
    }, []);

    const handleUndo = useCallback(() => {
        const prevState = history.current.undo();
        if (prevState) {
            setImage(prevState.image);
            setBaseImage(prevState.baseImage);
            setCroppedImage(null);
            setAdjustments(prevState.adjustments);
        }
    }, []);

    const handleRedo = useCallback(() => {
        const nextState = history.current.redo();
        if (nextState) {
            setImage(nextState.image);
            setBaseImage(nextState.baseImage);
            setCroppedImage(null);
            setAdjustments(nextState.adjustments);
        }
    }, []);

    const handleToggle = useCallback(() => dispatch(toggleCrop()), [dispatch]);

    const handleUpload = () => {
        if (croppedImage) {
            dispatch(setUploadedImage({ image: croppedImage, manual: false }));
            setIsOpen(false);
        }
    };

    const handleManual = () => {
        if (image) {
            dispatch(setUploadedImage({ image, manual: true }));
            setIsOpen(false);
        }
    };

    const flipImage = useCallback((flipX, flipY) => {
        if (!image) return;

        const img = imgRef.current;
        img.src = baseImage || image;
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");

            canvas.width = img.width;
            canvas.height = img.height;
            ctx.translate(flipX ? img.width : 0, flipY ? img.height : 0);
            ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
            ctx.drawImage(img, 0, 0);

            const flippedImage = canvas.toDataURL("image/png");
            setImage(flippedImage);
            setBaseImage(flippedImage);
            addToHistory(flippedImage, flippedImage, adjustments);
        };
    }, [image, baseImage, adjustments, addToHistory]);

    const handleRotate = useCallback((isLeftRotation, event) => {
        if (!image) return;

        const isShiftPressed = event?.shiftKey;
        const rotationAngle = isShiftPressed ? 5 : 90;
        const rotationInRadians = rotationAngle * (Math.PI / 180);

        const img = imgRef.current;
        img.src = baseImage || image;
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");

            const { width, height } = img;
            const newWidth = Math.abs(width * Math.cos(rotationInRadians)) + Math.abs(height * Math.sin(rotationInRadians));
            const newHeight = Math.abs(width * Math.sin(rotationInRadians)) + Math.abs(height * Math.cos(rotationInRadians));

            canvas.width = newWidth;
            canvas.height = newHeight;
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate(isLeftRotation ? -rotationInRadians : rotationInRadians);
            ctx.drawImage(img, -width / 2, -height / 2);

            const rotatedImage = canvas.toDataURL("image/png");
            setImage(rotatedImage);
            setBaseImage(rotatedImage);
            addToHistory(rotatedImage, rotatedImage, adjustments);
        };
    }, [image, baseImage, adjustments, addToHistory]);

    // const handleFlipHorizontal = useCallback(() => flipImage(true, false), [flipImage]);
    // const handleFlipVertical = useCallback(() => flipImage(false, true), [flipImage]);

    const handleWheel = useCallback((e) => {
        if (e.shiftKey) {
            e.preventDefault();
            setZoom((prev) => Math.min(Math.max(prev + e.deltaY * -0.001, 1), 5));
        }
    }, []);

    const handleMouseDown = useCallback((e) => {
        setIsPanning(true);
        setPanStart({ x: e.clientX - crop.x, y: e.clientY - crop.y });
    }, [crop]);

    const handleMouseMove = useCallback((e) => {
        if (isPanning) {
            setCrop({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
        }
    }, [isPanning, panStart]);

    const handleMouseUp = useCallback(() => setIsPanning(false), []);

    const handleImageUpload = useCallback((event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            const imageSrc = reader.result;
            imgRef.current.src = imageSrc;
            imgRef.current.onload = () => {
                setImage(imageSrc);
                setBaseImage(imageSrc);
                addToHistory(imageSrc, imageSrc, adjustments);
                setFilename(file.name);
                setIsOpen(true);
            };
        };
        reader.readAsDataURL(file);
    }, [adjustments, addToHistory]);

    const triggerFileInput = useCallback(() => {
        handleClear();
        fileInputRef.current?.click();
    }, []);

    const onCropComplete = useCallback((_, croppedAreaPixels) => {
        setCropDimensions(croppedAreaPixels);
    }, []);

    const handleCrop = useCallback(() => {
        if (!cropDimensions || !image) return;

        const { x, y, width, height } = cropDimensions;
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        canvas.width = width;
        canvas.height = height;
        imgRef.current.src = baseImage || image;
        imgRef.current.onload = () => {
            ctx.drawImage(imgRef.current, x, y, width, height, 0, 0, width, height);
            const croppedImageUrl = canvas.toDataURL("image/png");
            setCroppedImage(croppedImageUrl);
            setBaseImage(croppedImageUrl);
            setImage(croppedImageUrl);
            addToHistory(croppedImageUrl, croppedImageUrl, adjustments);
        };

    }, [cropDimensions, image, baseImage, adjustments, addToHistory]);
    useEffect(() => {
        if (isCrop && image) {
            setCrop({ x: 0, y: 0 });
            const img = new Image();
            img.src = image;
            img.onload = () => {

                const containerWidth = 500;
                const containerHeight = 500;
                const scaleX = containerWidth / photoWidth;
                const scaleY = containerHeight / photoHeight;
                const scale = Math.min(scaleX, scaleY);
                setZoom(scale);
            };
        }
    }, [isCrop, image]);
    const addCanvasPadding = useCallback((isHorizontal) => {
        if (!image) return;

        const img = new Image();
        img.src = baseImage || image;

        img.onload = () => {
            const padding = 50;
            const newWidth = isHorizontal ? img.width + 2 * padding : img.width;
            const newHeight = isHorizontal ? img.height : img.height + 2 * padding;
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            canvas.width = newWidth;
            canvas.height = newHeight;
            ctx.fillStyle = "gray";
            ctx.fillRect(0, 0, newWidth, newHeight);
            ctx.drawImage(img, isHorizontal ? padding : 0, isHorizontal ? 0 : padding);
            const newImage = canvas.toDataURL("image/png");
            setImage(newImage);
            setBaseImage(newImage);
            addToHistory(newImage, newImage, adjustments);
        };

        img.onerror = (error) => console.error("Error loading image:", error);
    }, [image, baseImage, adjustments, addToHistory]);

    const applyAdjustments = useCallback(() => {
        if (!baseImage) return;

        const img = new Image();
        img.src = baseImage;
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.filter = `brightness(${100 + adjustments.brightness}%) contrast(${100 + adjustments.contrast}%) saturate(${100 + adjustments.saturation}%)`;

            ctx.drawImage(img, 0, 0);


            let imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            let data = imageData.data;


            if (adjustments.warmth !== 0) {
                const warmthFactor = adjustments.warmth / 100;
                for (let i = 0; i < data.length; i += 4) {
                    data[i] += warmthFactor * 50;
                    data[i + 1] -= warmthFactor * 20;
                    data[i + 2] -= warmthFactor * 50;
                }
            }

            if (adjustments.highlights !== 0 || adjustments.shadows !== 0) {
                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];
                    const brightness = (r + g + b) / 3;


                    if (adjustments.highlights !== 0 && brightness > 127) {
                        const factor = 1 + adjustments.highlights / 100;
                        data[i] = Math.min(255, r * factor);
                        data[i + 1] = Math.min(255, g * factor);
                        data[i + 2] = Math.min(255, b * factor);
                    }


                    if (adjustments.shadows !== 0 && brightness <= 127) {
                        const factor = 1 + adjustments.shadows / 100;
                        data[i] = Math.min(255, r * factor);
                        data[i + 1] = Math.min(255, g * factor);
                        data[i + 2] = Math.min(255, b * factor);
                    }
                }
            }

            // Apply ambiance
            if (adjustments.ambiance !== 0) {
                const ambianceFactor = 1 + adjustments.ambiance / 100;
                for (let i = 0; i < data.length; i += 4) {
                    data[i] = Math.min(255, data[i] * ambianceFactor);
                    data[i + 1] = Math.min(255, data[i + 1] * ambianceFactor);
                    data[i + 2] = Math.min(255, data[i + 2] * ambianceFactor);
                }
            }

            ctx.putImageData(imageData, 0, 0);
            const adjustedImage = canvas.toDataURL("image/png");
            setImage(adjustedImage);
            setCroppedImage(adjustedImage);
        };
    }, [baseImage, adjustments]);
    const debouncedApplyAdjustments = useMemo(() => debounce(applyAdjustments, 300), [applyAdjustments]);

    const handleAdjustmentChange = useCallback((key, value) => {
        setAdjustments((prev) => ({
            ...prev,
            [key]: value[0],
        }));
    }, []);
    useEffect(() => {
        debouncedApplyAdjustments();
    }, [adjustments, debouncedApplyAdjustments]);

    const handleApplyAdjustments = useCallback(() => {
        if (!image || !baseImage) return;
        applyAdjustments();
        addToHistory(image, baseImage, { ...adjustments });
    }, [image, baseImage, adjustments, applyAdjustments, addToHistory]);

    const handleClear = () => {
        setImage(null);
        setBaseImage(null);
        setCroppedImage(null);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setCropDimensions(null);
        setAdjustments({
            brightness: 0,
            contrast: 0,
            saturation: 0,
            ambiance: 0,
            highlights: 0,
            shadows: 0,
            warmth: 0,
        });
        if (history.current) {
            history.current.clearHistory();
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            const response = await FetchAppSettings();
            if (response?.data) {
                setPhotoWidth(response?.data.photoWidth || 217);
                setPhotoHeight(response?.data.photoHeight || 189);
            }
        };
        fetchData();
    }, []);

    const formatPercentage = (value) => {
        if (value === 0) return "0%";
        return `${value > 0 ? "+" : ""}${value}%`;
    };


    useEffect(() => {
        const fetchAISettings = async () => {
            try {
                if (isOpen) {
                    const response = await FetchAiSettings();
                    if (response?.data) {
                        setImageEnhancerApi(response?.data?.enhancer);
                        setBgRemoverApi(response?.data?.bg_remover);
                    }
                }
            } catch (error) {
                console.error('Error fetching AI settings:', error);
            }
        };
        fetchAISettings();
        return () => {
            setResultImageBGA(null);
            setResultImageBGB(null);
            setResultImageEA(null);
            setResultImageEB(null);
            setResultImageEC(null);
            setResultImageED(null);
        };
    }, [isOpen]);

    const superResolution = async () => {
        if (!image) {
            return;
        }
        setIsEnhance(true);
        const base64Response = await fetch(image);
        const blob = await base64Response.blob();
        const bitmap = await createImageBitmap(blob);
        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff'; 
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0);
        const jpegBlob = await new Promise((resolve) => {
            canvas.toBlob(resolve, 'image/jpeg', 0.95); 
        });
    
        const imageFile = new File([jpegBlob], 'file.jpg', { type: 'image/jpeg' }); // Notice: using jpeg now
    
        const formdata = new FormData();
        formdata.append("file", imageFile);
        formdata.append("scale", 2);
        formdata.append("weight", 0.6);
        formdata.append("username", "commonuser");
    
        try {
            const response = await axios.post(imageEnhancerApi, formdata, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            setResultImageEA(`data:image/*;base64,${response.data.image1}`);
            setResultImageEB(`data:image/*;base64,${response.data.image2}`);
            setResultImageEC(`data:image/*;base64,${response.data.image3}`);
            setResultImageED(`data:image/*;base64,${response.data.image4}`);
            setIsEnhance(false);
        }
        catch (err) {
            toast({
                title: "Error",
                description: "An unknown error occurred while using aiphotos: " + err.message,
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }
    }
    

    const BgRemover = async () => {
        if (!image) {
            return;
        }
        setIsLoading(true);
        console.log(bgRemoverApi)
        const base64Response = await fetch(image);
        const blob = await base64Response.blob();
        const imageFile = new File([blob], 'file.png', { type: 'image/png' });
        const formdata = new FormData();
        formdata.append("image_file", imageFile);
        formdata.append("username", "commonuser");

        try {
            const response = await axios.post(bgRemoverApi, formdata, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            setResultImageBGA(`data:image/*;base64,${response.data.image1}`);
            setResultImageBGB(`data:image/*;base64,${response.data.image2}`);
        }
        catch (err) {
            toast({
                title: "Error",
                description: "An unknown error occurred while using aiphotos: " + err.message,
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }
        finally {
            setIsLoading(false);  
        }
    }

    return (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger>
                <Button variant="outline" className="bg-primary hover:bg-primary text-primary-foreground">
                    <ImageIcon /> Add Photo
                </Button>
            </SheetTrigger>
            <SheetContent className="w-[1020px] h-[550px] top-5 left-30" side="bottom">
                <SheetHeader>
                    <SheetTitle>Photo Editor</SheetTitle>
                </SheetHeader>
                <div className="w-[800px] max-h-[500px] gap-1 p-2 flex flex-row">
                    <div className="w-[555px] h-full flex flex-col gap-2">
                        <div className="flex flex-row gap-2">
                            <ToggleGroup
                                type="single"
                                className="w-[50px] h-[300px] flex flex-col gap-1 border-2 rounded-lg bg-secondary-background"
                            >
                                <Tippy content="Undo">
                                    <Button
                                        className="bg-primary-foreground w-[37px] text-primary hover:bg-primary hover:text-secondary-foreground"
                                        value="undo"
                                        onClick={handleUndo}
                                    >
                                        <RotateCcw />
                                    </Button>
                                </Tippy>
                                <Tippy content="Redo">
                                    <Button
                                        className="bg-primary-foreground w-[37px] text-primary hover:bg-primary hover:text-secondary-foreground"
                                        value="redo"
                                        onClick={handleRedo}
                                    >
                                        <RotateCw />
                                    </Button>
                                </Tippy>
                                <Tippy content="Rotate Left">
                                    <Button
                                        className="bg-primary-foreground w-[37px] text-primary hover:bg-primary hover:text-secondary-foreground"
                                        value="rotateL"
                                        onClick={(event) => handleRotate(true, event)}
                                    >
                                        <RotateCcwSquare />
                                    </Button>
                                </Tippy>
                                <Tippy content="Rotate Right">
                                    <Button
                                        className="bg-primary-foreground w-[37px] text-primary hover:bg-primary hover:text-secondary-foreground"
                                        value="rotateR"
                                        onClick={(event) => handleRotate(false, event)}
                                    >
                                        <RotateCwSquare />
                                    </Button>
                                </Tippy>

                                <Tippy content="Crop Tool">
                                    <ToggleGroupItem
                                        className="bg-primary-foreground w-[37px] text-primary hover:bg-primary hover:text-secondary-foreground data-[state=on]:bg-primary data-[state=on]:text-white"
                                        onClick={handleToggle}
                                        value="crop"
                                    >
                                        <CropIcon />
                                    </ToggleGroupItem>
                                </Tippy>
                                <Tippy content="Add Canvas Horizontally">
                                    <Button
                                        className="bg-primary-foreground w-[37px] text-primary hover:bg-primary hover:text-secondary-foreground"
                                        value="Canvas Horizontally"
                                        onClick={() => addCanvasPadding(true)}
                                    >
                                        <GalleryHorizontal />
                                    </Button>
                                </Tippy>
                                <Tippy content="Add Canvas Vertically">
                                    <Button
                                        className="bg-primary-foreground w-[37px] text-primary hover:bg-primary hover:text-secondary-foreground"
                                        value="Canvas Vertically"
                                        onClick={() => addCanvasPadding(false)}
                                    >
                                        <GalleryVertical />
                                    </Button>
                                </Tippy>
                            </ToggleGroup>
                            <div
                                className="relative w-[400px] h-[360px] border-2 rounded-lg overflow-hidden cursor-grab flex items-center justify-center p-2"
                                onWheel={handleWheel}
                                onMouseDown={handleMouseDown}
                                onMouseMove={handleMouseMove}
                                onMouseUp={handleMouseUp}
                                onMouseLeave={handleMouseUp}
                            >
                                {isCrop ? (
                                    <Cropper
                                        image={image}
                                        crop={crop}
                                        zoom={zoom}
                                        aspect={photoWidth / photoHeight}
                                        onCropChange={setCrop}
                                        onZoomChange={setZoom}
                                        onCropComplete={onCropComplete}
                                        zoomSpeed={0.2}
                                        zoomWithScroll={false}
                                    />
                                ) : (
                                    <img
                                        src={image}
                                        alt="Import Image"
                                        className="absolute"
                                    />
                                )}
                            </div>
                        </div>
                        <div className="w-full h-[100px] flex flex-row gap-1 justify-between mt-4">
                            <div className="w-full flex flex-row gap-2">
                                <div>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        style={{ display: "none" }}
                                        onChange={handleImageUpload}
                                    />
                                    <Button type="button" onClick={triggerFileInput}>
                                        <ImageUp /> Import
                                    </Button>
                                </div>
                                <Button onClick={handleCrop}>
                                    <CropIcon /> Crop
                                </Button>
                            </div>
                            <div className="flex flex-row gap-2">
                                <Button onClick={handleManual}>
                                    <Magnet /> Manual
                                </Button>
                                <Button onClick={handleUpload} type="button">
                                    <UploadIcon /> Submit
                                </Button>
                            </div>
                        </div>
                    </div>
                    <div className="w-full h-full mt-[-20px] p-2 border-2 rounded-lg flex flex-col gap-2 justify-center">
                        <div className="w-full h-full flex flex-col gap-2 items-center">
                            <div className="flex w-[217px] h-[189px] bg-gray-200">
                                {croppedImage && (
                                    <img
                                        className="w-[217px] h-[189px] object-cover"
                                        src={croppedImage}
                                        alt="Cropped Preview"
                                    />
                                )}
                            </div>
                            <Tabs defaultValue="adjustments" className="w-[500px]">
                                <TabsList className="grid w-full h-[45px] grid-cols-3">
                                    <TabsTrigger onClick={() => BgRemover()} value="bgrem">
                                        <ScissorsLineDashedIcon />
                                        BG Remover
                                    </TabsTrigger>
                                    <TabsTrigger onClick={() => superResolution()} value="enhancer">
                                        <Sparkles />
                                        Image Enhancer
                                    </TabsTrigger>
                                    <TabsTrigger value="adjustments">
                                        Adjustments
                                    </TabsTrigger>
                                </TabsList>
                                <TabsContent value="bgrem">
                                    <Card>
                                        <CardContent className="p-2 flex flex-row justify-center gap-2">

                                            <CardContent className="p-2 flex flex-row justify-center gap-2">
                                                {isLoading ? (
                                                    <Loader />
                                                ) : (
                                                    <>
                                                        <div
                                                            className="w-[200px] h-[180px] rounded-lg border-2 border-primary cursor-pointer overflow-hidden"
                                                            onClick={() => {
                                                                if (ResultImageBGA) {
                                                                    setImage(ResultImageBGA);
                                                                    setBaseImage(ResultImageBGA);
                                                                    addToHistory(ResultImageBGA, ResultImageBGA, adjustments);
                                                                }
                                                            }}
                                                        >
                                                            {ResultImageBGA && (
                                                                <img
                                                                    src={ResultImageBGA}
                                                                    alt="Result A"
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            )}
                                                        </div>
                                                        <div
                                                            className="w-[200px] h-[180px] rounded-lg border-2 border-primary cursor-pointer overflow-hidden"
                                                            onClick={() => {
                                                                if (ResultImageBGB) {
                                                                    setImage(ResultImageBGB);
                                                                    setBaseImage(ResultImageBGB);
                                                                    addToHistory(ResultImageBGB, ResultImageBGB, adjustments);
                                                                }
                                                            }}
                                                        >
                                                            {ResultImageBGB && (
                                                                <img
                                                                    src={ResultImageBGB}
                                                                    alt="Result B"
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            )}
                                                        </div>
                                                    </>
                                                )}
                                            </CardContent>

                                        </CardContent>

                                    </Card>
                                </TabsContent>
                                <TabsContent value="enhancer">
                                    <Card>
                                        <ScrollArea className="h-[180px]">
                                            <CardContent className="p-2 flex flex-col justify-center gap-2">
                                                {isEnhance ? (
                                                    <Loader />
                                                ) : (
                                                    <>
                                                        <div className="p-2 flex flex-row justify-center gap-2">
                                                            <div
                                                                className="w-[200px] h-[200px] rounded-lg border-2 border-primary cursor-pointer overflow-hidden"
                                                                onClick={() => {
                                                                    if (ResultImageEA) {
                                                                        setImage(ResultImageEA);
                                                                        setBaseImage(ResultImageEA);
                                                                        addToHistory(ResultImageEA, ResultImageEA, adjustments);
                                                                    }
                                                                }}
                                                            >
                                                                {ResultImageEA && (
                                                                    <img
                                                                        src={ResultImageEA}
                                                                        alt="Enhanced Result A"
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                )}
                                                            </div>
                                                            <div
                                                                className="w-[200px] h-[200px] border-2 rounded-lg border-primary cursor-pointer overflow-hidden"
                                                                onClick={() => {
                                                                    if (ResultImageEB) {
                                                                        setImage(ResultImageEB);
                                                                        setBaseImage(ResultImageEB);
                                                                        addToHistory(ResultImageEB, ResultImageEB, adjustments);
                                                                    }
                                                                }}
                                                            >
                                                                {ResultImageEB && (
                                                                    <img
                                                                        src={ResultImageEB}
                                                                        alt="Enhanced Result B"
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="p-2 flex flex-row justify-center gap-2">
                                                            <div
                                                                className="w-[200px] h-[200px] rounded-lg border-2 border-primary cursor-pointer overflow-hidden"
                                                                onClick={() => {
                                                                    if (ResultImageEC) {
                                                                        setImage(ResultImageEC);
                                                                        setBaseImage(ResultImageEC);
                                                                        addToHistory(ResultImageEC, ResultImageEC, adjustments);
                                                                    }
                                                                }}
                                                            >
                                                                {ResultImageEC && (
                                                                    <img
                                                                        src={ResultImageEC}
                                                                        alt="Enhanced Result C"
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                )}
                                                            </div>
                                                            <div
                                                                className="w-[200px] h-[200px] border-2 rounded-lg border-primary cursor-pointer overflow-hidden"
                                                                onClick={() => {
                                                                    if (ResultImageED) {
                                                                        setImage(ResultImageED);
                                                                        setBaseImage(ResultImageED);
                                                                        addToHistory(ResultImageED, ResultImageED, adjustments);
                                                                    }
                                                                }}
                                                            >
                                                                {ResultImageED && (
                                                                    <img
                                                                        src={ResultImageED}
                                                                        alt="Enhanced Result D"
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                )}
                                                            </div>
                                                        </div>
                                                    </>)}

                                            </CardContent>
                                        </ScrollArea>

                                    </Card>
                                </TabsContent>
                                <TabsContent value="adjustments">
                                    <Card>
                                        <ScrollArea className="h-[130px] flex gap-1 mt-2 border-primary">
                                            <CardContent className="space-y-4">
                                                <div>
                                                    <div className="flex justify-between mb-2">
                                                        <label className="block text-sm font-medium">Brightness</label>
                                                        <span className="text-sm text-muted-foreground">
                                                            {formatPercentage(adjustments.brightness)}
                                                        </span>
                                                    </div>
                                                    <Slider
                                                        value={[adjustments.brightness]}
                                                        onValueChange={(value) => handleAdjustmentChange('brightness', value)}
                                                        max={100}
                                                        min={-100}
                                                        step={1}
                                                    />
                                                </div>
                                                <div>
                                                    <div className="flex justify-between mb-2">
                                                        <label className="block text-sm font-medium">Contrast</label>
                                                        <span className="text-sm text-muted-foreground">
                                                            {formatPercentage(adjustments.contrast)}
                                                        </span>
                                                    </div>
                                                    <Slider
                                                        value={[adjustments.contrast]}
                                                        onValueChange={(value) => handleAdjustmentChange('contrast', value)}
                                                        max={100}
                                                        min={-100}
                                                        step={1}
                                                    />
                                                </div>
                                                <div>
                                                    <div className="flex justify-between mb-2">
                                                        <label className="block text-sm font-medium">Saturation</label>
                                                        <span className="text-sm text-muted-foreground">
                                                            {formatPercentage(adjustments.saturation)}
                                                        </span>
                                                    </div>
                                                    <Slider
                                                        value={[adjustments.saturation]}
                                                        onValueChange={(value) => handleAdjustmentChange('saturation', value)}
                                                        max={100}
                                                        min={-100}
                                                        step={1}
                                                    />
                                                </div>
                                                <div>
                                                    <div className="flex justify-between mb-2">
                                                        <label className="block text-sm font-medium">Ambiance</label>
                                                        <span className="text-sm text-muted-foreground">
                                                            {formatPercentage(adjustments.ambiance)}
                                                        </span>
                                                    </div>
                                                    <Slider
                                                        value={[adjustments.ambiance]}
                                                        onValueChange={(value) => handleAdjustmentChange('ambiance', value)}
                                                        max={100}
                                                        min={-100}
                                                        step={1}
                                                    />
                                                </div>
                                                <div>
                                                    <div className="flex justify-between mb-2">
                                                        <label className="block text-sm font-medium">Highlights</label>
                                                        <span className="text-sm text-muted-foreground">
                                                            {formatPercentage(adjustments.highlights)}
                                                        </span>
                                                    </div>
                                                    <Slider
                                                        value={[adjustments.highlights]}
                                                        onValueChange={(value) => handleAdjustmentChange('highlights', value)}
                                                        max={100}
                                                        min={-100}
                                                        step={1}
                                                    />
                                                </div>
                                                <div>
                                                    <div className="flex justify-between mb-2">
                                                        <label className="block text-sm font-medium">Shadows</label>
                                                        <span className="text-sm text-muted-foreground">
                                                            {formatPercentage(adjustments.shadows)}
                                                        </span>
                                                    </div>
                                                    <Slider
                                                        value={[adjustments.shadows]}
                                                        onValueChange={(value) => handleAdjustmentChange('shadows', value)}
                                                        max={100}
                                                        min={-100}
                                                        step={1}
                                                    />
                                                </div>
                                                <div>
                                                    <div className="flex justify-between mb-2">
                                                        <label className="block text-sm font-medium">Warm</label>
                                                        <span className="text-sm text-muted-foreground">
                                                            {formatPercentage(adjustments.warmth)}
                                                        </span>
                                                    </div>
                                                    <Slider
                                                        value={[adjustments.warmth]}
                                                        onValueChange={(value) => handleAdjustmentChange('warmth', value)}
                                                        max={100}
                                                        min={-100}
                                                        step={1}
                                                    />
                                                </div>
                                            </CardContent>
                                        </ScrollArea>
                                        <CardFooter className="justify-end gap-2">
                                            <Button onClick={handleApplyAdjustments}>
                                                Apply
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                </TabsContent>
                            </Tabs>
                        </div>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}