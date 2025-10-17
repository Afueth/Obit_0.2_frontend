/*
 Created on 03-02-2025
 Project: frontend
 Author: Donis Abraham
*/
import {ZipWriter, BlobWriter} from "@zip.js/zip.js";
import PhotoCard from "@/components/pending_photos/PhotoCard.jsx";
import {useEffect, useRef, useState} from "react";
import axios from "axios";
import {API_BASE_URL} from "@/configs/config.jsx";
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import {Button} from "@/components/ui/button.jsx";
import {Input} from "@/components/ui/input.jsx";
import PhotosUpload from "@/api/photo/photos.jsx";
import {toast} from "@/hooks/use-toast.jsx";
import {ScrollArea} from "@/components/ui/scroll-area.jsx";
import { Search } from "lucide-react";


export default function Pending_photos() {
    const [images, setImages] = useState([]);
    const [offset, setOffset] = useState(0);
    const limit = 10;
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const observer = useRef(null);
    const [zipBlob, setZipBlob] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        fetchImages();
    }, []);

    const fetchImages = async () => {
        if (loading || !hasMore) return;

        setLoading(true);
        try {
            const response = await axios.get(`${API_BASE_URL}/api/images/`, {
                params: {offset, limit},
            });
            if (response.data.total) {
                setImages((prevImages) => {
                    const existingFilenames = new Set(prevImages.map((img) => img.filename));
                    const newImages = response.data.images.filter((img) => !existingFilenames.has(img.filename));

                    return [...prevImages, ...newImages];
                });

                setOffset((prevOffset) => prevOffset + limit);
                setHasMore(response.data.images.length > 0);
            }

        } catch (error) {
            console.error("Error fetching images:", error);
        }
        setLoading(false);
    };


    const lastImageRef = (node) => {
        if (loading || !hasMore) return;

        if (observer.current) observer.current.disconnect();

        observer.current = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                console.log("Last image is in view. Fetching more...");
                fetchImages();
            }
        });

        if (node) {
            console.log("Observing new last image:", node);
            observer.current.observe(node);
        }
    };
    const handleFileZipUpload = async (event) => {
        const files = Array.from(event.target.files);
        if (!files.length) return;

        const zipWriter = new ZipWriter(new BlobWriter("application/zip"));
        for (const file of files) {
            await zipWriter.add(file.name, file.stream());
        }

        const blob = await zipWriter.close();
        setZipBlob(blob);
    };

    const UploadPhotos = async () => {
        if (!zipBlob) {
            alert("Please select and zip some images first.");
            return;
        }

        const formData = new FormData();
        formData.append("file", zipBlob, "photos.zip");

        try {
            const response = await PhotosUpload(formData);
            if (response?.status_code === 200) {
                toast({
                    title: "Success",
                    description: response?.details || "New story updated successfully!",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
            } else {
                toast({
                    title: "Success",
                    description: response?.details || "New story updated successfully!",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
            }
        } catch (error) {

            console.error("Error uploading zip:", error);
            alert("Upload failed.");
        }
    };


    return (
        <div className="flex flex-col h-full w-full">
            <div className="flex flex-col h-[90vh] w-full border-2 border-muted/90 rounded-lg p-4 overflow-auto">
                <div className="flex flex-row h-[50px] w-full justify-end items-center">
                    <div className="relative w-[350px] mr-4">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="w-5 h-5 text-muted-foreground"/>
        </span>
                        <Input
                            type="text"
                            placeholder="Search images..."
                            aria-label="Search images"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 pr-4 py-3 border border-border bg-background text-sm text-secondary-foreground rounded-full shadow-sm focus:ring-2 focus:ring-primary focus:outline-none w-full"
                        />
                    </div>
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button className="bg-primary hover:bg-primary hover:scale-105" variant="outline">
                                Upload
                            </Button>
                        </SheetTrigger>
                        <SheetContent>
                            <SheetHeader>
                                <SheetTitle>Upload All Photos</SheetTitle>
                                <SheetDescription>
                                    Upload all photos through here...
                                </SheetDescription>
                            </SheetHeader>
                            <div className="grid gap-4 py-4">
                                <Input type="file" accept="image/jpeg" multiple onChange={handleFileZipUpload}/>
                            </div>
                            <SheetFooter>
                                <SheetClose asChild>
                                    <Button onClick={UploadPhotos}>Upload All</Button>
                                </SheetClose>
                            </SheetFooter>
                        </SheetContent>
                    </Sheet>
                    aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa

                </div>
                <div className="w-full h-full flex justify-center">
                    <div className="w-full flex justify-center items-center">
                        <ScrollArea className="h-[80vh] p-3 justify-center">

                            <div
                                className="grid grid-cols-1  gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 justify-center">
                                {images
                                    .filter((img) =>
                                        img.filename.toLowerCase().includes(searchQuery.toLowerCase())
                                    )
                                    .map((img, index, arr) => (
                                        <PhotoCard
                                            key={`${img.filename}-${index}`}
                                            img={img}
                                            ref={index === arr.length - 1 ? lastImageRef : null}
                                        />
                                    ))}
                            </div>
                        </ScrollArea>
                    </div>
                </div>

            </div>
            {loading && <p className="text-center text-gray-600 mt-2">Loading more images...</p>}
        </div>
    );
}
