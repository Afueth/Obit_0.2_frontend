/*
 Created on 03-02-2025
 Project: frontend
 Author: Donis Abraham | Afueth Thomas
*/

import { Button } from "@/components/ui/button.jsx";
import { Textarea } from "@/components/ui/textarea.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Input } from "@/components/ui/input.jsx";
import { useRef, useState, useEffect } from "react";
import { fileToBase64 } from "@/utils/image_base.jsx";


import AssignStorySheet from "../components/NewStory/AssignStorySheet.jsx";
import {
    Sheet,
    SheetTrigger,
} from "@/components/ui/sheet";
import PhotoEditor from "@/components/PhotoEditor/photo_editor.jsx";
import { useSelector, useDispatch } from "react-redux";
import { setUploadedImage, clearUploadedImage } from "@/redux_context/imageSlice.jsx";
import { toast } from "@/hooks/use-toast.jsx";
import CreateStoryID from "@/api/new_story/createStoryID.jsx";
import CreateStory from "@/api/new_story/createStory.jsx";
import fetchPlaces from "@/api/common/fetchPlace.jsx";
import fetchDistrict from "@/api/common/fetchDistrict.jsx";
import DuplicationDetectionDialog from "@/components/NewStory/duplicationDetection.jsx";
import fetchLockedPositions from "@/api/positions/fetchLockedPositions";
import fetchAllUnitsEdition from "@/api/assign_story/fetch_unit_edition.jsx";
import { useNavigate } from "react-router-dom";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area.jsx";
import { SparklesIcon } from "lucide-react";
import FetchAppSettings from "@/api/app_settings/fetchAppSettings.jsx";

export default function NewStory() {
    const [story_id, setstory_id] = useState("");
    const [story_idx, setstory] = useState("");
    const [isSheetOpen, setSheetOpen] = useState(false);
    const fileInputRef = useRef(null);
    const [base64String, setBase64String] = useState('');
    const [name, setName] = useState("");
    const [age, setAge] = useState("");
    const [address, setAddress] = useState("");
    const [phone, setPhone] = useState("");
    const [district, setDistrict] = useState("");
    const [panchayat, setPanchayat] = useState("");
    const [place, setPlace] = useState("");
    const [email, setEmail] = useState("");
    const [agentid, setAgentid] = useState("");
    const [story, setStory] = useState("");
    const [loading, setLoading] = useState(false);
    const [districts, setDistricts] = useState([]);
    const [allPlaces, setAllPlaces] = useState([]);
    const [filteredPlaces, setFilteredPlaces] = useState([]);
    const uploadedImage = useSelector((state) => state.image.uploadedImage);
    const manualPhotoStatus = useSelector((state) => state.image.manualPhoto);
    const assignments = useSelector((state) => state.storyAssignments.assignments[story_id] || {});
    const dispatch = useDispatch();
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(true);
    const hasRun = useRef(false);
    const [hasDuplicate, setHasDuplicate] = useState(false);
    const [lockedPositions, setLockedPositions] = useState({});
    const [FormBackup, setFormBackup] = useState({});
    const [Duplication, setDuplication] = useState({});
    const [warning, setWarning] = useState('');
    const [phoneWarning, setPhoneWarning] = useState('');
    const [duplicationStatus, setDuplicationStatus] = useState({});
    const navigate = useNavigate();
    const handleClick = () => {
        navigate("/my_stories");
    }
    const [finaldata, setFinaldata] = useState({});

    useEffect(() => {
        const fetchData = async () => {
            const response = await FetchAppSettings();
            console.log(response)
            if (response?.data) {
                setDuplicationStatus(
                    response?.data.webPreviewFormdata
                        ? JSON.parse(response.data.webPreviewFormdata)
                        : sampleWebJsonData
                );
            }
        }
        fetchData()
    }, [])



    const handlePhoneChange = (e) => {
        const value = e.target.value;
        const phoneRegex = /^\d*$/;

        if (phoneRegex.test(value)) {
            if (value.length > 10) {
                setPhoneWarning('Phone number should be 10 digits');
            } else {
                setPhoneWarning('');
            }
            setPhone(value);
        } else {
            setPhoneWarning('Please enter only numbers');
        }
    };
    const handleAgeChange = (e) => {
        const value = e.target.value;
        const integerRegex = /^-?\d*$/;

        if (integerRegex.test(value)) {
            setAge(value);
            setWarning('');
        } else {
            setWarning('Please enter a valid integer');
        }
    };

    useEffect(() => {
        if (hasRun.current) return;
        hasRun.current = true;

        const createStoryID = async () => {
            try {
                const jsonData = {
                    unit: localStorage.getItem("unit"),
                    bureau: localStorage.getItem("bureau"),
                    created_by: localStorage.getItem("access_token"),
                };
                const response = await CreateStoryID(jsonData);
                setstory_id(response?.story_id)
                setstory(response?.id)

            } catch (error) {
                console.error("Error creating story:", error);
            }
        };

        createStoryID();
    }, []);

    const onClose = () => setHasDuplicate(false);
    useEffect(() => {
        const fetchData = async () => {
            try {
                const districtsData = await fetchDistrict();
                const placesData = await fetchPlaces();

                if (districtsData && districtsData.data) {
                    setDistricts(districtsData.data.map(d => ({
                        value: String(d.id),
                        label: `${d.district_name_mal}`
                    })));
                } else {
                    console.error("Invalid data format received for districts", districtsData);
                }

                if (Array.isArray(placesData)) {
                    setAllPlaces(placesData.map(p => ({
                        value: String(p.id),
                        label: `${p.panchayat_name}`,
                        d_id: p.d_id || p.id
                    })));
                } else {
                    console.error("Invalid data format received for places", placesData);
                }
            } catch (err) {
                console.error("Error fetching data:", err.message, err.response?.data);
            }
        };

        fetchData();
    }, []);

    useEffect(() => {
        if (!district) {
            setFilteredPlaces([]);
        } else {
            const selectedDistrictId = parseInt(district);
            const filtered = allPlaces.filter(place => place.d_id === selectedDistrictId);
            setFilteredPlaces(filtered);
        }
    }, [district, allPlaces]);



    const handleFileChange = async (event) => {
        const file = event.target.files[0];
        try {
            const base64 = await fileToBase64(file);
            setBase64String(base64);
            dispatch(setUploadedImage(base64));
        } catch (error) {
            console.error('Error converting file to base64:', error);
        }
    };

    const [showImageAlert, setShowImageAlert] = useState(false);
    const [pendingSubmission, setPendingSubmission] = useState(null);
    const GenerateStory = async () => {
        try {
            const generated_story = address + " " + name + " (" + age + ") " + "അന്തരിച്ചു."
            setStory(generated_story);
        }
        catch (err) {
            console.error("Story Fetch Error:", err.message);
        }
    }

    const handleSubmit = async () => {
        try {
            // Basic validation checks
            if (!name.trim()) {
                toast({
                    title: "Error",
                    description: "Name is required",
                    status: "error",
                    duration: 3000,
                    isClosable: true,
                });
                return;
            }

            if (!age) {
                toast({
                    title: "Error",
                    description: "Age is required",
                    status: "error",
                    duration: 3000,
                    isClosable: true,
                });
                return;
            }

            if (!address.trim()) {
                toast({
                    title: "Error",
                    description: "House name is required",
                    status: "error",
                    duration: 3000,
                    isClosable: true,
                });
                return;
            }

            if (!phone.trim()) {
                toast({
                    title: "Error",
                    description: "Phone number is required",
                    status: "error",
                    duration: 3000,
                    isClosable: true,
                });
                return;
            }

            if (!district) {
                toast({
                    title: "Error",
                    description: "District is required",
                    status: "error",
                    duration: 3000,
                    isClosable: true,
                });
                return;
            }

            if (!place.trim()) {
                toast({
                    title: "Error",
                    description: "Place is required",
                    status: "error",
                    duration: 3000,
                    isClosable: true,
                });
                return;
            }

            if (!story.trim()) {
                toast({
                    title: "Error",
                    description: "Story content is required",
                    status: "error",
                    duration: 3000,
                    isClosable: true,
                });
                return;
            }

            const formData = {
                name: name,
                age: parseInt(age, 10),
                address: address,
                phone: phone,
                district: parseInt(district, 10),
                panchayat: parseInt(panchayat, 10),
                place: place,
                email: email,
                agentid: agentid,
                story: story
            }

            setFormBackup(formData);
            const assignmentList = Object.entries(assignments).flatMap(
                ([unit, editions]) => Object.entries(editions).map(
                    ([edition, pos]) => [unit, parseInt(edition), pos]
                )
            );

            const jsondata = {
                story_id: story_idx,
                formdata: formData,
                assignment: assignmentList,                   // ✅ Convert to list of [unit, edition, pos]
                imageBase: uploadedImage,
                manualPhoto: manualPhotoStatus,
                duplicated: duplicationStatus["duplication"] !== "0"
            };

            setFinaldata(jsondata);
            if (!uploadedImage && !base64String) {
                setPendingSubmission(jsondata);
                setShowImageAlert(true);
                return;
            }

            await submitStory(jsondata);

        } catch (err) {
            toast({
                title: "Error",
                description: err.response?.data?.detail || "Failed to create story",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            console.error("Submission failed:", err);
        } finally {
            setLoading(false);
        }
    };

    const submitStory = async (jsondata) => {
        const response = await CreateStory(jsondata);
        if (response?.status_code === 200) {
            toast({
                title: "Success",
                description: response?.detail || "New story updated successfully!",
                status: "success",
                duration: 3000,
                isClosable: true,
            });
            handleClear();
            navigate("/my_stories");
        } else if (response?.status_code === 409) {
            setDuplication(response?.data)
            toast({
                title: "Success",
                description: "Duplication Detected!",
                status: "success",
                duration: 3000,
                isClosable: true,
            });
            setHasDuplicate(true);
        } else {
            handleClear();
            toast({
                title: "Error",
                description: response?.detail || "Failed to create story",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }
    };
    const handleClear = () => {
        setName("");
        setAge("");
        setAddress("");
        setPhone("");
        setDistrict("");
        setPanchayat("");
        setPlace("");
        setEmail("");
        setAgentid("");
        setStory("");
        setBase64String("");
        dispatch(clearUploadedImage());
    };

    return (
        <ScrollArea className="flex flex-row gap-2 justify-center bg-background items-center h-full w-full rounded-lg p-2">
            <div className="w-full flex flex-col gap-2">
                <div className="w-full flex gap-2 justify-end h-[30px] p-2">
                    Story ID: {story_id}
                </div>
                {hasDuplicate &&
                    <DuplicationDetectionDialog hasDuplicate={hasDuplicate} onClose={onClose} data={FormBackup} fulldata={finaldata}
                                                duplication={Duplication} />}

                <div
                    className="flex flex-col gap-2 h-[70vh] w-full  rounded-lg p-1">
                    <div className="w-full h-[235px] flex flex-row p-1">
                        <div className="w-[225px] h-[235px] flex flex-col gap-2 p-1">
                            <div className="w-[217px] h-[189px] border-2 rounded-lg p-2">
                                {uploadedImage || base64String ? (
                                    <img src={uploadedImage || base64String} alt="Story photo"
                                         className="w-full h-full object-cover" />
                                ) : (
                                    <p className="text-center text-gray-500">No image uploaded</p>
                                )}
                            </div>
                            <div className="flex justify-end flex-col gap-2">
                                <Input
                                    type="file"
                                    style={{ display: 'none' }}
                                    ref={fileInputRef}
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />
                                <PhotoEditor base64String={base64String} setBase64String={setBase64String} />
                            </div>
                        </div>
                        <div
                            className="w-full h-[235px] flex flex-col gap-2 p-2 border-2 justify-center rounded-lg">
                            <div className="flex flex-col w-full h-full">
                                <div className="flex flex-row gap-2 w-full h-full">
                                    <div className="flex flex-col w-full ">
                                        <Label htmlFor="Person" className="font-panchariun text-lg font-bold text-foreground">
                                            പേര് <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            style={{ fontSize: '20px' }}
                                            type="text"
                                            id="Person"
                                            placeholder="Name"
                                            className="font-panchariun"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                        />
                                    </div>
                                    <div className="flex flex-col w-full ">
                                        <Label htmlFor="House" className="font-panchariun text-lg font-bold text-foreground">
                                            വീട്ടുപേര്<span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            style={{ fontSize: '20px' }}
                                            type="text"
                                            id="House"
                                            placeholder="House Name"
                                            className="text-sm font-panchariun"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                        />
                                    </div>

                                </div>
                                <div className="flex flex-row gap-2 w-full h-full">
                                    <div className="flex flex-col w-[300px] ">
                                        <Label htmlFor="age" className="font-panchariun text-lg font-bold text-foreground">
                                            പ്രായം <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            type="text"
                                            id="age"
                                            placeholder="Age"
                                            className="text-sm"
                                            value={age}
                                            onChange={handleAgeChange}
                                        />
                                        {warning && <p style={{ color: 'red' }}>{warning}</p>}
                                    </div>
                                    <div className="flex flex-col w-full ">
                                        <Label htmlFor="contact" className="font-panchariun text-lg font-bold text-foreground">
                                            ഫോൺ നമ്പർ <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            type="text"
                                            id="contact"
                                            placeholder="Contact Number"
                                            value={phone}
                                            onChange={handlePhoneChange}
                                            className="text-sm"
                                        />
                                        {phoneWarning && <p style={{ color: 'red' }}>{phoneWarning}</p>}
                                    </div>
                                    <div className="flex flex-col w-full ">
                                        <Label htmlFor="email" className="font-panchariun text-lg font-bold text-foreground">
                                            ഇ-മെയിൽ
                                        </Label>
                                        <Input
                                            type="email"
                                            id="email"
                                            placeholder="Email"
                                            className="text-sm"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                        />
                                    </div>
                                    <div className="flex flex-col w-full ">
                                        <Label htmlFor="agent" className="font-panchariun text-lg font-bold text-foreground">
                                            ഏജന്റ് &nbsp; കോഡ്
                                        </Label>
                                        <Input
                                            type="text"
                                            id="agent"
                                            placeholder="Agent ID"
                                            className="text-sm"
                                            value={agentid}
                                            onChange={(e) => setAgentid(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-row gap-2 w-full h-full">
                                    <div className="flex flex-col w-full">
                                        <Label htmlFor="District" className="font-panchariun text-lg font-bold text-foreground">
                                            ജില്ല <span className="text-red-500">*</span>
                                        </Label>

                                        <Select value={district} onValueChange={(value) => {
                                            setDistrict(value);
                                        }}>
                                            <SelectTrigger className="w-full text-lg font-panchariun">
                                                <SelectValue placeholder="Select District..." />
                                            </SelectTrigger>
                                            <SelectContent className="font-panchariun">
                                                <SelectGroup>
                                                    <SelectLabel>Districts</SelectLabel>
                                                    {districts.map((d) => (
                                                        <SelectItem className="text-sm font-panchariun" key={d.value} value={d.value}>
                                                            {d.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>

                                    </div>
                                    <div className="flex flex-col w-full">
                                        <Label htmlFor="place" className="font-panchariun text-lg font-bold text-foreground">
                                            പഞ്ചായത്ത് <span className="text-red-500">*</span>
                                        </Label>

                                        <Select value={panchayat} onValueChange={(value) => {
                                            setPanchayat(value);
                                        }} disabled={!district}>
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Select Panchayat..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Panchayats</SelectLabel>
                                                    {filteredPlaces.map((p) => (
                                                        <SelectItem className="text-sm" key={p.value} value={p.value}>
                                                            {p.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="flex flex-col w-full">
                                        <Label htmlFor="place" className="font-panchariun text-lg font-bold text-foreground">
                                            സ്ഥലം <span className="text-red-500">*</span>
                                        </Label>
                                        <Input style={{ fontSize: '20px' }}
                                               className="font-panchariun" id="place" placeholder="Enter Place" value={place} onChange={(e) => setPlace(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-full h-[300px]  flex flex-col p-1 rounded-lg">
                        <div className="w-full flex flex-row justify-end">
                            <Button className="bg-primary hover:scale-105 hover:bg-primary" onClick={GenerateStory}><SparklesIcon />Generate</Button>
                        </div>
                        <div>
                            <Label htmlFor="Story" className="font-panchariun text-lg font-bold text-foreground">Story</Label>
                            <Textarea
                                id="Story"
                                style={{ fontSize: '20px' }}
                                className="border-2 w-full min-h-[240px] max-h-[600px] text-lg font-panchariun"
                                value={story}
                                onChange={(e) => setStory(e.target.value)}
                                placeholder="Enter your text here..."
                            />
                        </div>

                    </div>
                    <div className="w-full flex mt-3  justify-end p-2">
                        <div className="w-full flex gap-2 flex-row">
                            <Button
                                className="bg-primary text-primary-forground font-bold hover:scale-105"
                                onClick={handleClick}
                            >

                                Back</Button>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button className="text-primary bg-muted font-bold border-2 border-primary hover:scale-105 hover:text-secondary"
                                    >
                                        Clear
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action will clear all the form data. This action cannot be undone.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={handleClear}>Clear</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                        <div className="w-full  flex gap-2 flex-row justify-end">
                            <Sheet open={isSheetOpen} onOpenChange={setSheetOpen}>
                                <SheetTrigger asChild>
                                    <Button
                                        size="sm"
                                        className="text-primary font-bold border-2 border-primary bg-transparent hover:scale-105 hover:text-secondary"
                                        onClick={async () => {
                                            try {
                                                const [lockedRes, unitsRes] = await Promise.all([
                                                    fetchLockedPositions(),
                                                    fetchAllUnitsEdition(),
                                                ]);

                                                if (
                                                    lockedRes?.status_code === 200 &&
                                                    Array.isArray(lockedRes.data) &&
                                                    unitsRes?.data
                                                ) {
                                                    const unitMeta = unitsRes.data;
                                                    const idToShortMap = {};
                                                    let currentId = 1;
                                                    for (const shortName of Object.keys(unitMeta)) {
                                                        idToShortMap[String(currentId)] = shortName;
                                                        currentId++;
                                                    }

                                                    const lockedMap = {};

                                                    for (const row of lockedRes.data) {
                                                        const unitId = String(row.unit_id);
                                                        const unitShort = idToShortMap[unitId];

                                                        if (!unitShort) continue;

                                                        const edition = String(row.edition);
                                                        if (!lockedMap[unitShort]) lockedMap[unitShort] = {};
                                                        if (!lockedMap[unitShort][edition]) lockedMap[unitShort][edition] = [];
                                                        lockedMap[unitShort][edition].push(row.position);
                                                    }

                                                    setLockedPositions(lockedMap);
                                                } else {
                                                    toast("Could not fetch locked positions or unit info");
                                                }

                                                setSheetOpen(true);
                                            } catch (error) {
                                                console.error("Failed fetching locked positions:", error);
                                                toast("Something went wrong while fetching locked positions");
                                            }
                                        }}
                                    >
                                        Assign Story
                                    </Button>


                                </SheetTrigger>
                                <AssignStorySheet
                                    onClose={() => setSheetOpen(false)}
                                    EnableSubmit={setIsSubmitDisabled}
                                    storyId={story_id}
                                    lockedPositions={lockedPositions}
                                />

                            </Sheet>
                            <Button
                                size="sm"
                                className="text-primary font-bold border-2 border-primary bg-transparent hover:scale-105 hover:text-secondary"
                                onClick={handleSubmit}
                                disabled={loading || isSubmitDisabled}
                            >
                                {loading ? "Submitting..." : "Submit"}
                            </Button>
                        </div>
                    </div>
                </div>

            </div>
            <AlertDialog open={showImageAlert} onOpenChange={setShowImageAlert}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>No Image Attached</AlertDialogTitle>
                        <AlertDialogDescription>
                            You haven't attached any image to this story. Do you want to continue without an image?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setShowImageAlert(false)}>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={async () => {
                            setShowImageAlert(false);
                            if (pendingSubmission) {
                                await submitStory(pendingSubmission);
                                setPendingSubmission(null);
                            }
                        }}>Continue</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </ScrollArea>
    );


}

