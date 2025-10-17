/*
 Created on 10-03-2025
 Project: frontend
 Author: Donis Abraham
*/

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator.jsx";
import { ScrollArea } from "@/components/ui/scroll-area.jsx";
import { useSelector } from "react-redux";
import CreateStory from "@/api/new_story/createStory.jsx";
import { toast } from "@/hooks/use-toast.jsx";
import * as d3 from "d3";
import "@/assets/styles/font.css"
import { css } from "@emotion/css";

export default function DuplicationDetectionDialog({ hasDuplicate, onClose, data,fulldata, duplication }) {
    const [isOpen, setIsOpen] = useState(false)
    const uploadedImage = useSelector((state) => state.image.uploadedImage);
    const [photo, setPhoto] = useState([]);
    const [story, setStory] = useState([]);


    useEffect(() => {
        if (hasDuplicate) {
            setIsOpen(true)
        }
    }, []);

    useEffect(() => {
        if (duplication) {
            const { photoList = [], storyList = [] } = duplication;
            setPhoto(photoList);
            setStory(storyList);
        }
    }, []);

    const handleCopy = (filename) => {
        navigator.clipboard.writeText(filename);
        toast({
            title: "Copied!", description: `Filename "${filename}" copied to clipboard.`,
        });
    };

    const handleResubmit = async () => {
        const resubmitData = {
            ...fulldata, duplicated: false
        };
        const response = await CreateStory(resubmitData);
        if (response?.status_code === 200) {
            toast({
                title: "Success",
                description: response?.detail || "New story updated successfully!",
                status: "success",
                duration: 3000,
                isClosable: true,
            });

            setTimeout(() => {
                window.location.reload();
            }, 500);
            setIsOpen(false);
        } else {
            toast({
                title: "Error",
                description: response?.detail || "Unknown error occurred.!",
                status: "error",
                duration: 3000,
                isClosable: true,
            });

            setTimeout(() => {
                window.location.reload();
            }, 500);
        }
    };
    const storyStyle = css({
        fontFamily: "PanchariUN", wordSpacing: "0.45pt", letterSpacing: "-0.6pt", fontSize: "15pt", color: "black"
    });

    const cleanInvisibleChars = (text) => {
        return text.replace(/[\u200C\u200D\u200B]/g, '');
    };

    const wordToUnicode = (word) => {
        if (!word || typeof word !== 'string') return '';
        word = cleanInvisibleChars(word);
        return word.split('').map(char => {
            const code = char.charCodeAt(0).toString(16).padStart(4, '0');
            return '\\u' + code;
        }).join('');
    };

    const unicodeToWord = (unicodeStr) => {
        if (!unicodeStr || typeof unicodeStr !== 'string') return '';
        return unicodeStr.replace(/\\u([0-9a-fA-F]{4})/g, (_, code) => {
            return String.fromCharCode(parseInt(code, 16));
        });
    };

    const extractMalayalamWords = (text) => {
        if (!text || typeof text !== 'string') return [];
        const words = text.split(/\s+/);
        const malayalamRegex = /[\u0D00-\u0D7F]/;

        return words
            .map(word => cleanInvisibleChars(word)) // Clean before checking
            .filter(word => malayalamRegex.test(word))
            .map(word => wordToUnicode(word));
    };

    const getCommonWords = (originalText, duplicateStories) => {
        const originalWords = extractMalayalamWords(originalText);
        const commonWords = new Set();

        originalWords.forEach((word) => {
            for (const dup of duplicateStories) {
                const dupWords = extractMalayalamWords(dup.story);
                if (dupWords.includes(word)) {
                    commonWords.add(unicodeToWord(word));
                    break;
                }
            }
        });

        return Array.from(commonWords);
    };

    const escapeRegExp = (string) => {
        return string.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    };

    const highlightWords = (text, highlights) => {
        if (!text) return '';
        const cleanText = cleanInvisibleChars(text);
        let result = cleanText;

        highlights.forEach(word => {
            if (!word) return;
            const cleanedWord = cleanInvisibleChars(word);
            const escapedWord = escapeRegExp(cleanedWord);

            const regex = new RegExp(`(${escapedWord})`, 'gu');
            result = result.replace(regex, '<span class="highlight">$1</span>');
        });

        return result;
    };


    const originalStory = data?.story;
    const highlightList = getCommonWords(originalStory, story);

    useEffect(() => {
        if (highlightList.length > 0) {
            d3.selectAll(".highlight")
                .transition()
                .duration(500);
        }
    }, [highlightList]);

    return (<Dialog open={isOpen} onOpenChange={(open) => open && setIsOpen(true)}>
        <DialogContent className="min-w-[1100px] h-[550px]">
            <DialogHeader>
                <DialogTitle>Duplicate Found</DialogTitle>
                <DialogDescription>
                    A duplicated photo or story has been detected. Please review the details below.
                </DialogDescription>
            </DialogHeader>
            <div className="w-full h-[400px] flex flex-row gap-2">
                <div
                    className="w-[300px] h-[400px] flex flex-col  border-2 border-secondary-background bg-secondary">
                    <span className="font-medium text-primary text-sm p-2">Current Story</span>
                    <Separator className="bg-primary w-full my-2" />
                    <ScrollArea className="w-full justify-center flex h-[350px]">
                        <div className="w-full bg-white h-full">
                            <img className="w-[217px] h-[189px]" src={uploadedImage} />
                            <span
                                className="text-black font-bold">{data?.name}</span>
                            <br />
                            <span
                                className="text-red-900 font-bold">{data?.place}:</span>
                            <p className={storyStyle}
                                dangerouslySetInnerHTML={{
                                    __html: highlightWords(originalStory, highlightList)
                                }} />
                        </div>
                    </ScrollArea>
                </div>
                <div className="w-full h-[400px] flex gap-2 flex-row">
                        <div
                            className="w-full h-full flex flex-col border-2 border-secondary-background bg-secondary">
                            <span
                                className="font-medium text-primary text-sm p-2">{story.length} Duplicated Stories</span>
                            <Separator className="bg-primary w-full my-2" />
                            <ScrollArea className="w-full h-[340px]">
                                <div className="w-full h-full flex flex-col gap-2 p-2">
                                    {story.map((s, index) => (<div
                                        key={index}
                                        className="flex flex-row gap-4 bg-primary-background shadow-lg h-[230px] p-4 rounded-lg w-full"
                                    >
                                        <div className="flex flex-col  gap-2 justify-center">
                                            <span
                                                className="font-bold text-secondary-foreground">{s.name}</span>
                                            <span className="font-bold text-primary">{s.story_id}</span>
                                        </div>
                                        <ScrollArea
                                            className="w-full h-[180px] overflow-y-auto bg-primary-foreground  p-4 rounded-lg text-secondary-foreground">
                                            <p className={storyStyle}
                                                dangerouslySetInnerHTML={{
                                                    __html: highlightWords(s.story, highlightList)
                                                }} />
                                        </ScrollArea>
                                    </div>))}
                                </div>
                            </ScrollArea>
                        </div>
                        <div
                            className="w-[200px] h-full flex flex-col border-2 border-secondary-background bg-secondary">
                            <span className="font-medium text-primary text-sm p-2">{photo.length} Duplicated Photos</span>
                            <Separator className="bg-primary w-full my-2" />
                            <ScrollArea className="w-[200px] h-[240px] overflow-auto p-2">
                                <div className="flex w-full h-full flex-col gap-2">
                                    {photo.map((photo, index) => (<div
                                        key={index}
                                        className="relative w-[160px] h-[129px] bg-secondary-background shadow-lg p-2 rounded-lg overflow-hidden group cursor-pointer"
                                        onClick={() => handleCopy(photo.filename)}
                                    >
                                        <img
                                            src={photo.thumbnail}
                                            alt={photo.filename}
                                            className="w-full h-full object-cover rounded-lg"
                                        />
                                        <div
                                            className="absolute bottom-0 left-0 w-full bg-black bg-opacity-60 text-white text-xs p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-b-lg">
                                            {photo.filename}
                                        </div>
                                    </div>))}
                                </div>
                            </ScrollArea>
                        </div>
                </div>

            </div>

            <DialogFooter>
                <Button type="button" onClick={() => {
                    setIsOpen(false);
                    onClose();
                }}>
                    Cancel
                </Button>
                <Button type="button" onClick={handleResubmit}>
                    Proceed
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>);
}
