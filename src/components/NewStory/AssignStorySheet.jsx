/*
 Created on 07-02-2025
 Project: frontend
 Author: Afueth Thomas
*/
import {useState, useEffect, useRef} from "react";
import { SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area.jsx";
import PositionSelectionPopover from "@/components/NewStory/PositionSelectionPopover.jsx";
import { useDispatch, useSelector } from "react-redux";
import { setAssignments, clearAssignments } from "@/redux_context/storyAssignmentsSlice";
import { toast } from "react-toastify";
import fetchAllUnitsEdition from "@/api/assign_story/fetch_unit_edition.jsx";

// eslint-disable-next-line react/prop-types
export default function AssignStorySheet({ onClose, EnableSubmit, storyId, lockedPositions = {} })
{
    const dispatch = useDispatch();
    // const assignments = useSelector((state) => state.storyAssignments.assignments[storyId] || {});
    const [units,setUnits] = useState([]);
    const hasRun = useRef(false);
    useEffect(() => {
        if (hasRun.current) return;
        hasRun.current = true;

        const fetchData = async () => {
            const response = await fetchAllUnitsEdition()
            if (response?.data)
            {
                setUnits(response?.data)
            }
        };
        fetchData();
    }, []);



    const [selectedUnits, setSelectedUnits] = useState([]);
    const [selectedEditions, setSelectedEditions] = useState({});
    const [positions, setPositions] = useState({});
    const [allPositions, setAllPositions] = useState({});


    const handleSelectAllUnits = () => {
        if (selectedUnits.length === Object.keys(units).length) {
            setSelectedUnits([]);
            setSelectedEditions({});
            setPositions({});
            setAllPositions({});
            dispatch(clearAssignments({ storyId }));
        } else {
            setSelectedUnits(Object.keys(units));
        }
    };

    const handleSelectAllEditions = () => {
        if (selectedUnits.length === 0) return;

        const allSelected = Object.keys(units).every(unit =>
            selectedEditions[unit]?.length === units[unit].editions
        );

        if (allSelected) {
            setSelectedEditions({});
            setPositions({});
            setAllPositions({});
            dispatch(clearAssignments({ storyId }));
        } else {
            const allEditions = {};
            selectedUnits.forEach(unit => {
                allEditions[unit] = Array.from({ length: units[unit].editions }, (_, index) => index + 1);
            });
            setSelectedEditions(allEditions);
        }
    };

    const handlePositionSelect = (unit, edition, position) => {
        if (!selectedEditions[unit]?.includes(edition)) return;

        const newPositions = {
            ...positions,
            [unit]: { ...positions[unit], [edition]: position }
        };

        setPositions(newPositions);

        const editions = selectedEditions[unit] || [];
        const firstPosition = newPositions[unit][editions[0]];

        const allSame = editions.every(ed => newPositions[unit][ed] === firstPosition);

        setAllPositions(prevAllPositions => ({
            ...prevAllPositions,
            [unit]: allSame ? firstPosition : null
        }));
    };

    const handleSelectAllEditionsForUnit = (unit) => {
        setSelectedEditions(prev => {
            const isAllSelected = prev[unit]?.length === units[unit].editions;

            if (isAllSelected) {
                setAllPositions(prevAll => ({ ...prevAll, [unit]: null }));
                setPositions(prevPositions => {
                    const newPositions = { ...prevPositions };
                    delete newPositions[unit];
                    return newPositions;
                });
                dispatch(clearAssignments({ storyId, unit }));
            } else {
                const newEditions = Array.from({ length: units[unit].editions }, (_, index) => index + 1);
                return { ...prev, [unit]: newEditions };
            }

            return {
                ...prev,
                [unit]: isAllSelected ? [] : Array.from({ length: units[unit].editions }, (_, index) => index + 1)
            };
        });
    };



    const handleConfirm = () => {
        const filteredAssignments = {};
        Object.keys(selectedEditions).forEach(unit => {
            filteredAssignments[unit] = {};
            selectedEditions[unit].forEach(edition => {
                filteredAssignments[unit][edition] = positions[unit]?.[edition] || 0;
            });
        });

        if (Object.keys(filteredAssignments).length > 0) {
            dispatch(setAssignments({ storyId, assignments: filteredAssignments }));
            toast.success("Assignments stored successfully!");
        }

        EnableSubmit(false);
        onClose();
    };

    const handleClear = () => {
        setSelectedUnits([]);
        setSelectedEditions({});
        setPositions({});
        setAllPositions({});
        dispatch(clearAssignments({ storyId }));
        toast.success("All assignments cleared successfully");
    };

    return (
        <SheetContent side="right" className="w-full min-w-[700px] max-w-[1200px] h-full p-6 flex flex-col bg-background text-foreground transition-all">
            <div className="flex gap-4 justify-center mb-4">
                <Button
                    size="sm"
                    variant="outline"
                    onClick={handleSelectAllUnits}
                    className={`px-4 text-xs ${selectedUnits.length === Object.keys(units).length ? "border-primary bg-primary-background text-primary" : ""}`}
                >
                    {selectedUnits.length === Object.keys(units).length ? "Deselect All Units" : "Select All Units"}
                </Button>

                <Button
                    size="sm"
                    variant="outline"
                    onClick={handleSelectAllEditions}
                    disabled={selectedUnits.length === 0}
                    className={`px-4 text-xs ${selectedUnits.length === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                    {Object.keys(units).every(unit => selectedEditions[unit]?.length === units[unit].editions) ? "Deselect All Editions" : "Select All Editions"}
                </Button>
            </div>

            <ScrollArea className="mt-3 p-2 h-[750px]">
                <div className="flex flex-col gap-4 text-xs">
                    {Object.entries(units).map(([unit, data]) => (
                        <div key={unit} className={`flex flex-row gap-2 items-center border p-2 rounded-lg transition-all ${selectedUnits.includes(unit) ? "border-primary border-2" : "border-gray-300 dark:border-gray-700"}`}>
                            <Button
                                className={`w-14 text-center border rounded-md transition-all ${selectedUnits.includes(unit) ? "border-primary bg-primary text-white" : "border-gray-300 bg-secondary text-primary-background"}`}
                                onClick={() => setSelectedUnits(prev => prev.includes(unit) ? prev.filter(u => u !== unit) : [...prev, unit])}
                            >
                                {unit}
                            </Button>

                            <Button
                                className={`px-4 py-2 text-xs border rounded-md w-10 ${selectedEditions[unit]?.length === data.editions ? "border-primary bg-primary text-white" : "border-gray-300 bg-secondary text-primary-background"} ${!selectedUnits.includes(unit) ? "opacity-50 cursor-not-allowed" : ""}`}
                                onClick={() => selectedUnits.includes(unit) && handleSelectAllEditionsForUnit(unit)}
                            >
                                All
                            </Button>

                            {/* <PositionSelectionPopover
                                selectedPosition={selectedEditions[unit]?.length === units[unit].editions ? allPositions[unit] || "•" : "•"}
                                onSelect={(position) => handlePositionSelectForAllEditions(unit, position)}
                                disabled={selectedEditions[unit]?.length !== units[unit].editions}
                                storyId={storyId}
                                unit={unit}
                            /> */}

                            <div className="flex flex-row gap-2 p-1 w-full">
                                {Array.from({ length: data.editions }, (_, index) => {
                                    const edition = index + 1;
                                    const isSelected = selectedEditions[unit]?.includes(edition);
                                    const selectedPosition = isSelected ? positions[unit]?.[edition] || "•" : "•";



                                    return (
                                        <div key={index} className="flex flex-col items-center">
                                            <Button
                                                className={`px-4 py-2 text-xs border rounded-md w-10 ${isSelected ? "border-primary bg-primary text-white" : "border-gray-300 bg-secondary text-primary-background"} ${!selectedUnits.includes(unit) ? "opacity-50 cursor-not-allowed" : ""}`}
                                                onClick={() => {
                                                    if (!selectedUnits.includes(unit)) return;

                                                    setSelectedEditions(prev => {
                                                        const newEditions = prev[unit]?.includes(edition)
                                                            ? prev[unit].filter(ed => ed !== edition)
                                                            : [...(prev[unit] || []), edition];

                                                        if (!newEditions.includes(edition)) {
                                                            setPositions(prevPositions => {
                                                                const newPositions = { ...prevPositions };
                                                                if (newPositions[unit]) delete newPositions[unit][edition];
                                                                return newPositions;
                                                            });
                                                        }

                                                        return { ...prev, [unit]: newEditions };
                                                    });
                                                }}
                                            >
                                                {edition}
                                            </Button>

                                            <PositionSelectionPopover
                                                selectedPosition={selectedPosition}
                                                onSelect={(position) => isSelected && handlePositionSelect(unit, edition, position)}
                                                disabled={!isSelected && selectedEditions[unit]?.length !== data.editions}
                                                storyId={storyId}
                                                unit={unit}
                                                edition={edition}
                                                lockedPositions={
                                                    lockedPositions?.[unit]?.[edition] || []
                                                }
                                            />


                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>

            <div className="mt-auto pt-6 flex justify-end gap-4">
                <Button size="sm" variant="outline" onClick={onClose} className="text-xs">Cancel</Button>
                <Button size="sm" variant="outline" onClick={handleClear} className="text-xs">Clear</Button>
                <Button size="sm" variant="default" onClick={handleConfirm} className="text-xs">Confirm</Button>
            </div>
        </SheetContent>
    );
}