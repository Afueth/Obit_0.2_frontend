/*
 Created on 03-02-2025
 Project: frontend
 Author: Afueth Thomas
 Updated by: Donis Abraham
*/

import { Button } from "@/components/ui/button.jsx";
import { Textarea } from "@/components/ui/textarea.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Input } from "@/components/ui/input.jsx";
import { useRef, useState, useEffect } from "react";
import { fileToBase64 } from "@/utils/image_base.jsx";
import FetchStoryById from "@/api/story/fetchUpdateStory.jsx";
import { useParams, useNavigate } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import AssignStorySheet from "@/components/UpdateStory/AssignStorySheet.jsx";
import {
  Sheet,
  SheetTrigger,
} from "@/components/ui/sheet.jsx";
import PhotoEditor from "@/components/PhotoEditor/photo_editor.jsx";
import { useSelector, useDispatch } from "react-redux";
import { setUploadedImage, clearUploadedImage } from "@/redux_context/imageSlice.jsx";
import { toast } from "@/hooks/use-toast.jsx";
import UpdateStoryAPI from "@/api/updateStory/updateStoryAPI.jsx";
import fetchPlaces from "@/api/common/fetchPlace.jsx";
import fetchDistrict from "@/api/common/fetchDistrict.jsx";
import fetchLockedPositions from "@/api/positions/fetchLockedPositions.jsx";
import fetchAllUnitsEdition from "@/api/assign_story/fetch_unit_edition.jsx";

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
} from "@/components/ui/alert-dialog";

export default function UpdateStory() {
  const navigate = useNavigate();
  const [story_id, setStoryId] = useState("");
  const [numericId, setNumericId] = useState("");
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
  const [agentid, setAgentId] = useState("");
  const [story, setStory] = useState("");
  const [loading, setLoading] = useState(false);
  const [districts, setDistricts] = useState([]);
  const [allPlaces, setAllPlaces] = useState([]);
  const [filteredPlaces, setFilteredPlaces] = useState([]);
  const uploadedImage = useSelector((state) => state.image.uploadedImage);
  const manualPhotoStatus = useSelector((state) => state.image.manualPhoto);
  const assignments = useSelector((state) => state.storyAssignments.assignments[story_id] || {});
  const dispatch = useDispatch();
  const [assignment, setAssignment] = useState(assignments || {});
  const [isSubmitDisabled, setIsSubmitDisabled] = useState(true);
  const [isStoryGenerated, setIsStoryGenerated] = useState(false);
  const [lockedPositions, setLockedPositions] = useState({});
  const [selectedPositions, setSelectedPositions] = useState({});
  const [warning, setWarning] = useState('');
  const [phoneWarning, setPhoneWarning] = useState('');
  const [draftAssignment, setDraftAssignment] = useState({});
  const [lockedByOthers, setLockedByOthers] = useState({});
  const [lockedByCurrent, setLockedByCurrent] = useState({});
  const [currentStoryAssignments, setCurrentStoryAssignments] = useState([]);
  const [unitIdMapping, setUnitIdMapping] = useState({}); // Store the mapping for consistent use

  const { id } = useParams();

  useEffect(() => {
    const loadStoryForEdit = async () => {
      try {
        const response = await FetchStoryById({id: id });

        if (response?.formdata) {
          const rawForm = response.formdata;
          const form = typeof rawForm === "string" ? JSON.parse(rawForm) : rawForm;

          setStoryId(response.story_id);
          setNumericId(response.id);
          setName(form.name || "");
          setAge(form.age?.toString() || "");
          setAddress(form.address || "");
          setPhone(form.phone || "");
          setDistrict(form.district?.toString() || "");
          setPanchayat(form.panchayat?.toString() || "");
          setPlace(form.place || "");
          setEmail(form.email || "");
          setAgentId(form.agentid || "");
          setStory(form.story || "");

          if (typeof response.image === "string") {
            const isBase64Image = response.image.startsWith("data:image");
            if (isBase64Image) {
              setBase64String(response.image);
              dispatch(setUploadedImage({ image: response.image, manual: false }));
            } else {
              const formattedImage = `data:image/jpeg;base64,${response.image}`;
              setBase64String(formattedImage);
              dispatch(setUploadedImage({ image: formattedImage, manual: false }));
            }
          }

          // Store the assignments array for later use
          setCurrentStoryAssignments(response.assignments || []);
          setAssignment(response.assignments || {});
          setIsStoryGenerated(true);
        } else {
          console.warn("No formdata found in response.");
        }
      } catch (error) {
        console.error("Failed to load story data:", error);
      }
    };

    loadStoryForEdit();
  }, [id, dispatch]);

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
  }, [district, allPlaces, panchayat]);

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

  useEffect(() => {
    setIsSubmitDisabled(!isStoryGenerated);
  }, [isStoryGenerated]);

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

  const handleSubmit = async () => {
    setLoading(true);

    try {
      const formData = {
        name,
        age: parseInt(age),
        address,
        phone,
        district: parseInt(district),
        panchayat: parseInt(panchayat) || null,
        place: place || (story.split(" : ")[0] || ""),
        email,
        agentid,
        story: story || `${place} : ${address} ${name} (${age}) പ്രതിനിധി.`,
      };

      const payload = {
        story_id,
        formdata: JSON.stringify(formData),
        imageBase: uploadedImage || "",
        manualPhoto: manualPhotoStatus || false,
        assignment: JSON.stringify(assignments) || "{}",
      };

      const response = await UpdateStoryAPI(payload);

      if (response?.status_code === 200) {
        toast({
          title: "✓ Success",
          description: response.detail,
        });
        handleClear();
        setTimeout(() => navigate(-1), 100);
      } else {
        toast({
          title: "⚠ Error",
          description: response?.detail || "Update failed",
        });
      }
    } catch (err) {
      console.error("API call failed with details:", {
        message: err.message,
        response: err.response ? err.response.data : null,
        status: err.response ? err.response.status : null,
      });
      toast("Something went wrong: " + (err.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setStoryId("");
    setNumericId("");
    setName("");
    setAge("");
    setAddress("");
    setPhone("");
    setDistrict("");
    setPlace("");
    setEmail("");
    setAgentId("");
    setStory("");
    setBase64String("");
    setAssignment({});
    setIsStoryGenerated(false);
    setIsSubmitDisabled(true);
    dispatch(clearUploadedImage());
  };

  return (
      <div className="flex flex-row gap-2 justify-center bg-background items-center h-full w-full rounded-lg p-4">
        <div className="w-full flex flex-col gap-2">
          <div className="w-full flex gap-2 justify-end h-[30px] p-2">
            Story ID: {story_id}
          </div>
          <div className="flex flex-col gap-2 h-[70vh] w-full justify-start rounded-lg p-2">
            <div className="w-full h-[235px] flex flex-row p-1">
              <div className="w-[225px] h-[235px] flex flex-col gap-2 p-1">
                <div className="w-[217px] h-[189px] border-2 rounded-lg p-2">
                  {uploadedImage || base64String ? (
                      <img src={uploadedImage || base64String} alt="Story photo" className="w-full h-full object-cover" />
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
              <div className="w-full h-[235px] flex flex-col gap-2 p-2 border-2 justify-center rounded-lg">
                <div className="flex flex-col w-full h-full">
                  <div className="flex flex-row gap-2 w-full h-full">
                    <div className="flex flex-col w-full">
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
                    <div className="flex flex-col w-full">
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
                    <div className="flex flex-col w-[300px]">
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
                    <div className="flex flex-col w-full">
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
                    <div className="flex flex-col w-full">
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
                    <div className="flex flex-col w-full">
                      <Label htmlFor="agent" className="font-panchariun text-lg font-bold text-foreground">
                        ഏജന്റ് കോഡ്
                      </Label>
                      <Input
                          type="text"
                          id="agent"
                          placeholder="Agent ID"
                          className="text-sm"
                          value={agentid}
                          onChange={(e) => setAgentId(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex flex-row gap-2 w-full h-full">
                    <div className="flex flex-col w-full">
                      <Label htmlFor="District" className="font-panchariun text-lg font-bold text-foreground">
                        ജില്ല <span className="text-red-500">*</span>
                      </Label>
                      <Select value={district} onValueChange={(value) => setDistrict(value)}>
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
                      <Select value={panchayat} onValueChange={(value) => setPanchayat(value)} disabled={!district}>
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
                      <Input
                          style={{ fontSize: '20px' }}
                          className="font-panchariun"
                          id="place"
                          placeholder="Enter Place"
                          value={place}
                          onChange={(e) => setPlace(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full h-[300px] flex flex-col p-1 rounded-lg">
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
          </div>
          <div className="w-full flex mt-3 justify-end p-2">
            <div className="w-full flex gap-2 flex-row">
              <Button
                  onClick={() => { handleClear(); navigate(-1); }}
                  className="px-4 py-2 bg-red-700 rounded hover:scale-105 hover:bg-red-700"
              >
                ← Cancel
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button className="text-primary bg-muted font-bold border-2 border-primary hover:scale-105 hover:text-secondary">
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
            <div className="w-full flex gap-2 flex-row justify-end">
              <Sheet open={isSheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                  <Button
                      size="sm"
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

                            // Use sequential mapping like NewStory
                            let currentId = 1;
                            for (const shortName of Object.keys(unitMeta)) {
                              idToShortMap[String(currentId)] = shortName;
                              currentId++;
                            }

                            // Store the mapping for later use
                            setUnitIdMapping(idToShortMap);

                            console.log("Unit Meta:", unitMeta);
                            console.log("ID to Short Map:", idToShortMap);
                            console.log("Locked Positions Raw:", lockedRes.data);

                            const lockedMap = {};
                            const currentStoryLockedMap = {};

                            // Process all locked positions
                            for (const row of lockedRes.data) {
                              const unitId = String(row.unit_id);
                              const unitShort = idToShortMap[unitId];

                              if (!unitShort) {
                                console.warn(`No mapping found for unit_id: ${unitId}`);
                                continue;
                              }

                              const edition = String(row.edition);
                              const position = row.position;

                              if (row.story_id === parseInt(id)) {
                                // Positions locked by current story
                                if (!currentStoryLockedMap[unitShort]) currentStoryLockedMap[unitShort] = {};
                                if (!currentStoryLockedMap[unitShort][edition]) currentStoryLockedMap[unitShort][edition] = [];
                                currentStoryLockedMap[unitShort][edition].push(position);
                              } else {
                                // Positions locked by other stories
                                if (!lockedMap[unitShort]) lockedMap[unitShort] = {};
                                if (!lockedMap[unitShort][edition]) lockedMap[unitShort][edition] = [];
                                lockedMap[unitShort][edition].push(position);
                              }
                            }

                            console.log("Locked By Others:", lockedMap);
                            console.log("Locked By Current:", currentStoryLockedMap);

                            // Process current story assignments
                            const selectedPositionsData = {};
                            if (Array.isArray(currentStoryAssignments)) {
                              currentStoryAssignments.forEach((item) => {
                                const unitId = String(item.unit_id);
                                const unitShort = idToShortMap[unitId];

                                if (unitShort) {
                                  if (!selectedPositionsData[unitShort]) {
                                    selectedPositionsData[unitShort] = {};
                                  }
                                  selectedPositionsData[unitShort][String(item.edition)] = item.position;
                                }
                              });
                            }

                            console.log("Selected Positions:", selectedPositionsData);

                            setLockedPositions(lockedMap);
                            setLockedByOthers(lockedMap);
                            setLockedByCurrent(currentStoryLockedMap);
                            setSelectedPositions(selectedPositionsData);

                            if (Object.keys(draftAssignment).length === 0) {
                              setDraftAssignment(selectedPositionsData);
                            }
                          } else {
                            toast({
                              title: "⚠ Error",
                              description: "Failed to fetch position lock data.",
                            });
                          }

                          setSheetOpen(true);
                        } catch (error) {
                          console.error("Failed fetching locked positions:", error);
                          toast({
                            title: "⚠ Error",
                            description: "Something went wrong while fetching locked positions",
                          });
                        }
                      }}
                  >
                    Assign Story
                  </Button>
                </SheetTrigger>
                <AssignStorySheet
                    onClose={() => setSheetOpen(false)}
                    onAssignStory={setAssignment}
                    EnableSubmit={setIsSubmitDisabled}
                    storyId={story_id}
                    lockedPositions={lockedByOthers}
                    lockedByCurrent={lockedByCurrent}
                    selectedPositions={draftAssignment}
                    onUpdateDraft={setDraftAssignment}
                />
              </Sheet>
              <Button
                  size="sm"
                  className="text-primary font-bold border-2 border-primary bg-transparent hover:scale-105 hover:text-secondary"
                  onClick={handleSubmit}
                  disabled={isSubmitDisabled || loading}
              >
                {loading ? "Submitting..." : "Submit"}
              </Button>
            </div>
          </div>
        </div>
      </div>
  );
}
