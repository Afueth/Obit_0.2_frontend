import { useEffect, useState } from "react";
import { Separator } from "@/components/ui/separator";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import fetchAllUnits from "@/api/common/fetchAllUnit.jsx";
import FetchPositionUnit from "@/api/positions/fetchPosition.jsx";
import Getallstoryid from "@/api/positions/getallstoryid.jsx";
import UpdatePosition from "@/api/positions/updatePosition.jsx";
import { toast } from "@/hooks/use-toast.jsx";
import "../assets/styles/font.css";
import {
    Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import {
    CustomPopover, CustomPopoverTrigger, CustomPopoverContent, CustomPopoverClose,
} from "@/components/customPopover.jsx";
import {
    Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from "@/components/ui/tooltip";
import { EyeIcon, WorkflowIcon } from "lucide-react";
import {
    ToggleGroup, ToggleGroupItem
} from "@/components/ui/toggle-group";
import icon from "@/assets/images/userIcon.png";
import { css } from "@emotion/css";
import { Hyphenated } from "@/assets/js/Typography.jsx";
import fetchWebConfigData from "@/api/common/fetchWebConfigData.jsx";
import { ScrollArea } from "@/components/ui/scroll-area.jsx";

const positions = Array.from({ length: 22 }, (_, index) => `pos_${index + 1}`);

export default function ManagePosition() {
    const [allunits, setAllunits] = useState([]);
    const [selectedEdition, setSelectedEdition] = useState(null);
    const [previous_positions, setPreviousPositions] = useState({});
    const [selectedPositions, setSelectedPositions] = useState({});
    const [selectedUnit, setSelectedUnit] = useState(null);
    const [allStories, setAllStory] = useState([]); // contains all stories (always including image)
    const [filteredPositions, setFilterPositions] = useState({});
    const [StoryDataList_with_pos, setStoryDataList_with_pos] = useState([]); // assigned to positions
    const [selectedStoryId, setSelectedStoryId] = useState(null);
    const [selectedStoryData, setSelectedStoryData] = useState(null);
    const [webConfig, setWebConfig] = useState({});
    const [photoWidth, setPhotoWidth] = useState(null);
    const [photoHeight, setPhotoHeight] = useState(null);

    // 1. Fetch all units
    useEffect(() => {
        const fetchUnits = async () => {
            try {
                const data = await fetchAllUnits();
                setAllunits(data?.data || []);
            } catch (error) {
                console.error("Error fetching units:", error);
            }
        };
        fetchUnits();
    }, []);

    // 2. Fetch web config (for image/card dimensions etc)
    useEffect(() => {
        const fetchWebConfig = async () => {
            try {
                const data = await fetchWebConfigData();
                setWebConfig(JSON.parse(data?.data?.webPreviewFormdata || "{}"));
                setPhotoWidth(data?.data?.photoWidth || 120);
                setPhotoHeight(data?.data?.photoHeight || 120);
            } catch (error) {
                console.error("Error fetching web config:", error);
            }
        };
        fetchWebConfig();
    }, []);

    // 3. Build filteredPositions object for UI
    useEffect(() => {
        if (!StoryDataList_with_pos || !Object.keys(selectedPositions).length) return;
        const filteredData = {};
        for (let key in selectedPositions) {
            if (selectedPositions[key]) {
                const matchedStory = StoryDataList_with_pos.find(
                    (story) => String(story.story_id) === String(selectedPositions[key])
                );
                filteredData[key] = matchedStory || null;
            } else {
                filteredData[key] = null;
            }
        }
        setFilterPositions(filteredData);
    }, [StoryDataList_with_pos, selectedPositions]);

    // 4. Fetch current assignments for this Unit/Edition
    useEffect(() => {
        const fetchPositions = async () => {
            if (!selectedUnit || !selectedEdition) return;
            try {
                const jsonData = {
                    unit: selectedUnit.id,
                    edition: parseInt(selectedEdition),
                };
                const response = await FetchPositionUnit(jsonData);
                if (response?.status_code === 200 && response?.data) {
                    const positionMapping = {};
                    response.data.forEach((item) => {
                        const positionKey = `pos_${item.position}`;
                        positionMapping[positionKey] = item.story_idx;
                    });
                    for (let i = 1; i <= 22; i++) {
                        const key = `pos_${i}`;
                        if (!(key in positionMapping)) {
                            positionMapping[key] = null;
                        }
                    }
                    setSelectedPositions(positionMapping);
                    setPreviousPositions(positionMapping);

                    // important: ensure image from the API!
                    const storyDataList = response.data.map((item) => ({
                        story_id: item.story_idx,
                        formdata: {
                            name: item.name,
                            place: item.place,
                            story: `${item.place}: ${item.name} അന്തരിച്ചു.`,
                        },
                        image: item.image || null,
                    }));

                    setStoryDataList_with_pos(storyDataList);
                }
            } catch (error) {
                console.error("Error fetching positions:", error);
            }
        };
        fetchPositions();
    }, [selectedUnit, selectedEdition]);

    // 5. Fetch all stories for this unit
    useEffect(() => {
        const fetchAllStoryID = async () => {
            if (!selectedUnit) return;
            try {
                const jsonData = { unit: selectedUnit.unit_code };
                const response = await Getallstoryid(jsonData);
                if (response?.status_code === 200 && response?.data) {
                    const processedStories = response.data.map((story) => ({
                        ...story,
                        formdata: typeof story.formdata === "string"
                            ? JSON.parse(story.formdata)
                            : story.formdata,
                        image: story.image || null,
                    }));
                    // Remove already assigned
                    const assignedStoryIds = Object.values(selectedPositions).filter(Boolean);
                    const filteredOptions = processedStories.filter(story => {
                        // If a story is not currently assigned to any position (i.e., not in assignedStoryIds),
                        // it should appear as assignable.
                        // Also, if it's already picked for this slot (editing scenario), let it appear.
                        return (
                            !assignedStoryIds.includes(story.story_id) ||
                            selectedPositions[positionKey] === story.story_id
                        );
                    });

                    setAllStory(filteredOptions);
                }
            } catch (error) {
                console.error("Error fetching story id assigned to the units:", error);
            }
        };
        fetchAllStoryID();
    }, [selectedUnit, selectedPositions]);

    // CSS styles
    const cardDiv = css({
        width: `${webConfig.width || 320}px`,
        height: "fit-content",
        border: "none",
        backgroundColor: "white",
        margin: "18px",
    });
    const imageStyle = css({
        width: photoWidth ? `${photoWidth}px` : "120px",
        height: photoHeight ? `${photoHeight}px` : "120px",
        border: "none",
        objectFit: "cover",
    });
    const heading = css({
        width: `${webConfig.cardWidth || 320}px`,
        height: "fit-content",
        whiteSpace: "pre-wrap",
        lineHeight: 1.2,
        border: "none",
        fontSize: `${webConfig.headlineFontSize || 20}px`,
        textAlign: `${webConfig.alignment || "left"}`,
        color: `${webConfig.headlineColor || "#222"}`,
        fontWeight: "normal",
        fontFamily: `${webConfig.headlineFont || "inherit"}`,
    });
    const placeStyle = css({
        textAlign: `${webConfig.alignment || "left"}`,
        fontSize: `${webConfig.placeFontSize || 16}px`,
        fontWeight: "normal",
        color: `${webConfig.placeColor || "#222"}`,
        fontFamily: `${webConfig.placeFont || "inherit"}`,
    });
    const storyStyle = css({
        position: "relative",
        width: `${webConfig.cardWidth || 320}px`,
        height: "fit-content",
        lineHeight: 1,
        border: "none",
        resize: "none",
        textAlign: `${webConfig.alignment || "left"}`,
        fontSize: `${webConfig.storyFontSize || 16}px`,
        color: `${webConfig.storyColor || "#222"}`,
        hyphens: "auto",
        fontFamily: `${webConfig.storyFont || "inherit"}`,
        wordSpacing: "0.45pt",
        letterSpacing: "-0.6pt",
    });

    // Form submit
    const handleSubmit = async () => {
        let updatedPositions = {};
        positions.forEach((position) => {
            updatedPositions[position] = selectedPositions[position] || null;
        });

        updatedPositions = {
            ...updatedPositions,
            unit_id: selectedUnit.id,
            edition: parseInt(selectedEdition),
            previous_positions: JSON.stringify(previous_positions),
        };

        try {
            const response = await UpdatePosition(updatedPositions);
            if (response?.status_code === 200) {
                toast({
                    title: "Success",
                    description: response?.details || "Positions updated successfully",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            }
        } catch (error) {
            console.error("Error updating positions:", error);
            toast({
                title: "Error",
                description: "Failed to update positions.",
                status: "error",
            });
        }
    };

    // When user picks a story to assign (in Re-Assign popup)
    useEffect(() => {
        if (selectedStoryId) {
            const story = allStories.find((s) => s.story_id === selectedStoryId);
            setSelectedStoryData(story);
        }
    }, [selectedStoryId, allStories]);

    // MAIN FIX: Always push the *full* story object from allStories for correct image!
    const handlePositionSubmit = (positionKey) => {
        if (!selectedStoryData) {
            toast({
                title: "Error",
                description: "Please select a story before submitting.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            return;
        }
// Only treat as "already assigned" if the found position is not null (i.e., not unassigned)
        const alreadyAssignedPosition = Object.entries(filteredPositions).find(
            ([key, value]) =>
                value?.story_id === selectedStoryData.story_id &&
                key !== positionKey &&
                key !== "pos_null" // In case you literally have a "pos_null" key
        );

// Only block if NOT in an unassigned/null position
        if (alreadyAssignedPosition && alreadyAssignedPosition[1] !== null) {
            toast({
                title: "Already Assigned",
                description: `This story is already assigned to ${alreadyAssignedPosition[0]}.`,
                status: "warning",
                duration: 3000,
                isClosable: true,
            });
            return;

        }
        // Always use canonical storyData from allStories
        const canonicalStory = allStories.find(s => s.story_id === selectedStoryData.story_id);
        setSelectedPositions((prev) => ({
            ...prev,
            [positionKey]: selectedStoryData.story_id,
        }));
        setStoryDataList_with_pos((prev) => {
            const exists = prev.find((story) => story.story_id === selectedStoryData.story_id);
            if (!exists) {
                return [...prev, canonicalStory || selectedStoryData];
            }
            return prev;
        });
        setSelectedStoryId(null);
        setSelectedStoryData(null);
        toast({
            title: "Success",
            description: `Story assigned to ${positionKey}`,
            status: "success",
            duration: 2000,
        });
    };

    // Defensive: in cardDiv, resolve missing image using allStories if needed
    const getCardDivStory = (story) => {
        if (story?.image) return story;
        if (story?.story_id) {
            const s = allStories.find(s => s.story_id === story.story_id);
            if (s && s.image) return s;
        }
        return story;
    };

    return (
        <div className="flex flex-col gap-4 w-full h-full p-4">
            <div className="flex flex-row gap-4">
                <div className="flex flex-col gap-2 w-full">
                    <Label htmlFor="unit" className="font-bold md:text-sm">
                        Unit <span className="text-red-500">*</span>
                    </Label>
                    <Select
                        onValueChange={(value) => {
                            const selected = allunits.find((unit) => unit.id === value);
                            setSelectedUnit(selected);
                            setSelectedEdition(null);
                            setSelectedPositions({});
                            setPreviousPositions({});
                            setStoryDataList_with_pos([]);
                        }}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a unit" />
                        </SelectTrigger>
                        <SelectContent>
                            {allunits.map((unit) => (
                                <SelectItem key={unit.id} value={unit.id}>
                                    {unit.unit_name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col gap-2 w-full">
                    <Label htmlFor="edition" className="font-bold md:text-sm">
                        Edition <span className="text-red-500">*</span>
                    </Label>
                    <Select onValueChange={setSelectedEdition} disabled={!selectedUnit}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Choose an edition" />
                        </SelectTrigger>
                        <SelectContent>
                            {selectedUnit &&
                                Array.from(
                                    { length: parseInt(selectedUnit?.editions, 10) || 0 },
                                    (_, i) => i + 1
                                ).map((num) => (
                                    <SelectItem key={num} value={num.toString()}>
                                        {num}
                                    </SelectItem>
                                ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {selectedUnit && selectedEdition && (
                <div className="w-full h-full flex flex-col gap-4">
                    <Separator className="bg-primary h-[3px]" />
                    <ScrollArea className="w-full h-[70vh] border-2 border-primary-background rounded-2xl bg-secondary-background p-2 justify-center">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                            {positions.map((position) => {
                                const story = filteredPositions[position];
                                const cardStory = getCardDivStory(story);
                                return (
                                    <div
                                        key={position}
                                        className="w-[260px] flex flex-col items-center justify-center bg-secondary shadow-md border-secondary-background border-2 gap-3 rounded-lg p-3"
                                    >
                                        <div className="w-full h-full flex flex-row justify-between gap-2">
                                            <span className="text-primary font-semibold">{position}</span>
                                            <div className="flex gap-2">
                                                {/* View Details Popover */}
                                                <Popover>
                                                    <PopoverTrigger>
                                                        <TooltipProvider>
                                                            <Tooltip>
                                                                <TooltipTrigger>
                                                                    <Button>
                                                                        <EyeIcon />
                                                                    </Button>
                                                                </TooltipTrigger>
                                                                <TooltipContent side="bottom" className="mt-1 ml-10">
                                                                    <p>View</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        </TooltipProvider>
                                                    </PopoverTrigger>
                                                    <PopoverContent side="right" align="start" className="w-[280px] h-full text-secondary-foreground">
                                                        <div className={cardDiv}>
                                                            {cardStory?.image ? (
                                                                <img
                                                                    className={imageStyle}
                                                                    src={cardStory.image ? cardStory.image : icon}
                                                                    alt={cardStory?.formdata?.name ?? "N/A"}
                                                                    onError={(e) => {
                                                                        e.currentTarget.onerror = null;
                                                                        e.currentTarget.src = icon;
                                                                    }}
                                                                />
                                                            ) : (
                                                                <p className="text-center text-gray-500">No image available</p>
                                                            )}
                                                            <div className={heading}>{cardStory?.formdata?.name || "N/A"}</div>
                                                            <div className={storyStyle}>
                                <span className={placeStyle}>
                                  {cardStory?.formdata?.place
                                      ? `${cardStory.formdata.place}: `
                                      : "N/A: "}
                                </span>
                                                                <Hyphenated>
                                                                    {cardStory?.formdata?.story || "N/A"}
                                                                </Hyphenated>
                                                            </div>
                                                        </div>
                                                    </PopoverContent>
                                                </Popover>
                                                {/* Re-Assign Popover */}
                                                <CustomPopover>
                                                    <CustomPopoverTrigger>
                                                        <TooltipProvider>
                                                            <Tooltip>
                                                                <TooltipTrigger>
                                                                    <Button>
                                                                        <WorkflowIcon />
                                                                    </Button>
                                                                </TooltipTrigger>
                                                                <TooltipContent side="bottom" className="mt-1 ml-10">
                                                                    <p>Re-Assign</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        </TooltipProvider>
                                                    </CustomPopoverTrigger>
                                                    <CustomPopoverContent
                                                        side="right"
                                                        align="start"
                                                        className="w-[700px] h-[500px] flex flex-col gap-1 border-2 border-secondary-background shadow-accent ml-2"
                                                    >
                            <span className="font-bold text-primary flex flex-row gap-3">
                              Position: <p className="text-secondary-foreground">{position}</p>
                            </span>
                                                        <Separator className="bg-primary h-[2px] shadow-md shadow-primary" />
                                                        <ScrollArea className="w-full h-[400px] p-2">
                                                            <ToggleGroup
                                                                type="single"
                                                                size="sm"
                                                                value={selectedStoryId}
                                                                onValueChange={(label) => {
                                                                    if (label) { setSelectedStoryId(label); }
                                                                }}
                                                                className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                                                            >
                                                                {allStories.map((storyOption) => (
                                                                    <ToggleGroupItem
                                                                        key={storyOption.story_id}
                                                                        value={storyOption.story_id}
                                                                        aria-label={`Toggle ${storyOption.story_id}`}
                                                                        className="min-w-[140px] h-[180px] border-2 border-primary-background flex flex-col rounded-lg"
                                                                    >
                                                                        <div className="w-full">{storyOption.story_id}</div>
                                                                        <Separator className="bg-primary-foreground h-[2px] shadow-md shadow-primary" />
                                                                        <div className="w-[65px] h-full flex flex-col-reverse gap-2">
                                                                            <img
                                                                                className="w-[60px] h-[60px] flex justify-center border-primary-background border-2 object-cover"
                                                                                src={storyOption.image ? storyOption.image : icon}
                                                                                alt={storyOption.formdata?.name || "N/A"}
                                                                                onError={(e) => {
                                                                                    e.currentTarget.onerror = null;
                                                                                    e.currentTarget.src = icon;
                                                                                }}
                                                                            />
                                                                        </div>
                                                                        <div className="w-full flex flex-col h-[80px]">
                                      <span className="text-primary-background">
                                        Name: {storyOption.formdata?.name ?? "N/A"}
                                      </span>
                                                                            <span className="text-primary-background">
                                        Place: {storyOption.formdata?.place ?? "N/A"}
                                      </span>
                                                                        </div>
                                                                    </ToggleGroupItem>
                                                                ))}
                                                            </ToggleGroup>
                                                        </ScrollArea>
                                                        <div className="w-full flex flex-row-reverse">
                                                            <CustomPopoverClose>
                                                                <Button onClick={() => handlePositionSubmit(position)}>
                                                                    Submit
                                                                </Button>
                                                            </CustomPopoverClose>
                                                        </div>
                                                    </CustomPopoverContent>
                                                </CustomPopover>
                                            </div>
                                        </div>
                                        <div className="w-full h-full flex flex-row justify-between">
                                            <div className="w-full h-full flex flex-col">
                        <span>
                          <p className="text-primary">ID:</p>
                            {cardStory?.story_id || "N/A"}
                        </span>
                                                <span>
                          <p className="text-primary">Name:</p>{" "}
                                                    {cardStory?.formdata?.name
                                                        ? `${cardStory.formdata.name.slice(0, 20)}${cardStory.formdata.name.length > 20 ? "..." : ""}`
                                                        : "N/A"}
                        </span>
                                                <span>
                          <p className="text-primary">Place: </p>
                                                    {cardStory?.formdata?.place
                                                        ? `${cardStory.formdata.place.slice(0, 20)}${cardStory.formdata.place.length > 20 ? "..." : ""}`
                                                        : "N/A"}
                        </span>
                                            </div>
                                            <div className="w-[65px] h-full flex flex-col-reverse gap-2">
                                                <img
                                                    className="w-[60px] h-[60px] flex justify-center border-primary-background border-2 object-cover"
                                                    src={cardStory?.image ? cardStory.image : icon}
                                                    alt="N/A"
                                                    onError={(e) => {
                                                        e.currentTarget.onerror = null;
                                                        e.currentTarget.src = icon;
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </ScrollArea>
                </div>
            )}
            <div className="w-full flex flex-row-reverse">
                <Button
                    className="mt-4 w-[150px]"
                    onClick={handleSubmit}
                    disabled={!selectedUnit || !selectedEdition}
                >
                    Submit
                </Button>
            </div>
        </div>
    );
}
