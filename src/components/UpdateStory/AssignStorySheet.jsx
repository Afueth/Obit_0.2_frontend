import { useState, useEffect, useRef } from "react";
import { SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area.jsx";
import PositionSelectionPopover from "@/components/UpdateStory/PositionSelectionPopover.jsx";
import { useDispatch, useSelector } from "react-redux";
import { setAssignments, clearAssignments } from "@/redux_context/storyAssignmentsSlice";
import { toast } from "@/hooks/use-toast.jsx";
import fetchAllUnitsEdition from "@/api/assign_story/fetch_unit_edition.jsx";

export default function AssignStorySheet({
                                           onClose,
                                           onAssignStory,
                                           EnableSubmit,
                                           storyId,
                                           lockedPositions = {},
                                           lockedByCurrent = {},
                                           selectedPositions = {},
                                           onUpdateDraft = () => {},
                                         }) {
  const dispatch = useDispatch();
  const [units, setUnits] = useState({});
  const [selectedUnits, setSelectedUnits] = useState([]);
  const [selectedEditions, setSelectedEditions] = useState({});
  const [positions, setPositions] = useState({});
  const [allPositions, setAllPositions] = useState({});
  const [draftSelections, setDraftSelections] = useState({ positions: {}, editions: {} });
  const [previousSelections, setPreviousSelections] = useState({ positions: {}, editions: {} });
  const [forceRender, setForceRender] = useState(false);
  const [hasConfirmedCleared, setHasConfirmedCleared] = useState(false);
  const clickTimeoutRef = useRef(null);
  const isInitialMount = useRef(true);

  // Fetch units
  useEffect(() => {
    const fetchData = async () => {
      const response = await fetchAllUnitsEdition();
      if (response?.data) {
        setUnits(response.data);
      } else {
        console.error("Failed to fetch units");
      }
    };

    fetchData();
  }, []);

  // Initialize state from selectedPositions or draftSelections
  useEffect(() => {
    if (Object.keys(units).length === 0) return;

    let initialSelectedUnits = [];
    let editionsPerUnit = {};
    let sanitizedPositions = {};

    if (
        !isInitialMount.current &&
        (Object.keys(draftSelections.positions).length > 0 || hasConfirmedCleared)
    ) {
      initialSelectedUnits = Object.keys(draftSelections.editions).filter((unit) => units[unit]);
      editionsPerUnit = { ...draftSelections.editions };
      sanitizedPositions = { ...draftSelections.positions };
    } else {
      Object.keys(selectedPositions).forEach((unit) => {
        if (!units[unit]) return;
        const editions = selectedPositions[unit];
        if (Object.keys(editions).length === 0) return;

        initialSelectedUnits.push(unit);
        editionsPerUnit[unit] = [];
        sanitizedPositions[unit] = {};

        Object.keys(editions).forEach((edition) => {
          const ed = parseInt(edition);
          const pos = editions[edition];
          const numericPos = pos === "•" ? null : (typeof pos === "number" ? pos : parseInt(pos) || null);

          if (ed >= 1 && ed <= (units[unit]?.editions || 0)) {
            editionsPerUnit[unit].push(ed);
            sanitizedPositions[unit][ed] = numericPos;
          }
        });
      });

      setDraftSelections({ positions: sanitizedPositions, editions: editionsPerUnit });
      setPreviousSelections({ positions: sanitizedPositions, editions: editionsPerUnit });
      onUpdateDraft(sanitizedPositions);
    }

    setSelectedUnits(initialSelectedUnits);
    setSelectedEditions(editionsPerUnit);
    setPositions(sanitizedPositions);
    setForceRender(true);

    isInitialMount.current = false;
  }, [units, selectedPositions, onUpdateDraft]);

  // Reset forceRender after re-render
  useEffect(() => {
    if (forceRender) {
      setForceRender(false);
    }
  }, [forceRender]);

  const handleSelectAllUnits = () => {
    if (selectedUnits.length === Object.keys(units).length) {
      setSelectedUnits([]);
      setSelectedEditions({});
      setPositions({});
      setAllPositions({});
      setDraftSelections({ positions: {}, editions: {} });
      dispatch(clearAssignments({ storyId }));
    } else {
      setSelectedUnits(Object.keys(units));
      setDraftSelections({ positions, editions: selectedEditions });
    }
  };

  const handleSelectAllEditions = () => {
    if (selectedUnits.length === 0) return;

    const allSelected = selectedUnits.every(
        (unit) => selectedEditions[unit]?.length === units[unit].editions
    );

    if (allSelected) {
      setSelectedEditions({});
      setPositions({});
      setAllPositions({});
      setDraftSelections({ positions: {}, editions: {} });
      dispatch(clearAssignments({ storyId }));
    } else {
      const allEditions = {};
      const newPositions = {};
      selectedUnits.forEach((unit) => {
        allEditions[unit] = Array.from(
            { length: units[unit].editions },
            (_, index) => index + 1
        );
        newPositions[unit] = {};
        allEditions[unit].forEach((edition) => {
          newPositions[unit][edition] = positions[unit]?.[edition] || null;
        });
      });
      setSelectedEditions(allEditions);
      setPositions(newPositions);
      setDraftSelections({ positions: newPositions, editions: allEditions });
    }
  };

  const handlePositionSelect = (unit, edition, position) => {
    if (!selectedEditions[unit]?.includes(edition)) return;

    const newPositions = {
      ...positions,
      [unit]: {
        ...positions[unit],
        [edition]: position,
      },
    };

    setPositions(newPositions);
    setDraftSelections({ positions: newPositions, editions: selectedEditions });
    dispatch(
        setAssignments({
          storyId,
          assignments: {
            [unit]: { [edition]: position },
          },
        })
    );

    const editions = selectedEditions[unit] || [];
    const firstPosition = newPositions[unit][editions[0]];
    const allSame = editions.every((ed) => newPositions[unit][ed] === firstPosition);

    setAllPositions((prevAllPositions) => ({
      ...prevAllPositions,
      [unit]: allSame ? firstPosition : null,
    }));
  };

  const handleSelectAllEditionsForUnit = (unit) => {
    setSelectedEditions((prev) => {
      const isAllSelected = prev[unit]?.length === units[unit].editions;

      if (isAllSelected) {
        setAllPositions((prevAll) => ({ ...prevAll, [unit]: null }));
        setPositions((prevPositions) => {
          const newPositions = { ...prevPositions };
          delete newPositions[unit];
          setDraftSelections({ positions: newPositions, editions: { ...prev, [unit]: [] } });
          return newPositions;
        });
        dispatch(clearAssignments({ storyId, unit }));
        return { ...prev, [unit]: [] };
      } else {
        const newEditions = Array.from(
            { length: units[unit].editions },
            (_, index) => index + 1
        );
        setSelectedUnits((prevUnits) => {
          if (!prevUnits.includes(unit)) {
            return [...prevUnits, unit];
          }
          return prevUnits;
        });
        const newPositions = { ...positions, [unit]: {} };
        newEditions.forEach((edition) => {
          newPositions[unit][edition] = positions[unit]?.[edition] || null;
        });
        setPositions(newPositions);
        setDraftSelections({ positions: newPositions, editions: { ...prev, [unit]: newEditions } });
        return { ...prev, [unit]: newEditions };
      }
    });
  };

  const handleConfirm = () => {
    const filteredAssignments = {};
    Object.keys(selectedEditions).forEach((unit) => {
      filteredAssignments[unit] = {};
      selectedEditions[unit].forEach((edition) => {
        filteredAssignments[unit][edition] = positions[unit]?.[edition] || 0;
      });
    });

    dispatch(setAssignments({ storyId, assignments: filteredAssignments }));
    onAssignStory(filteredAssignments);

    setPreviousSelections({ positions: filteredAssignments, editions: selectedEditions });
    setDraftSelections({ positions: filteredAssignments, editions: selectedEditions });
    onUpdateDraft(filteredAssignments);

    if (
        Object.keys(filteredAssignments).length === 0 ||
        Object.values(filteredAssignments).every((editions) => Object.keys(editions).length === 0)
    ) {
      setHasConfirmedCleared(true);
    }

    EnableSubmit(false);
    onClose();
  };

  const handleClear = () => {
    setSelectedUnits([]);
    setSelectedEditions({});
    setPositions({});
    setAllPositions({});
    setDraftSelections({ positions: {}, editions: {} });
    setPreviousSelections({ positions: {}, editions: {} });
    onUpdateDraft({});
    dispatch(clearAssignments({ storyId }));
  };

  const handleCancel = () => {
    setSelectedUnits(Object.keys(previousSelections.editions).filter((unit) => units[unit]));
    setSelectedEditions(previousSelections.editions);
    setPositions(previousSelections.positions);
    setDraftSelections(previousSelections);
    onUpdateDraft(previousSelections.positions);
    onClose();
  };

  return (
      <SheetContent
          side="right"
          className="w-full min-w-[700px] max-w-[1200px] h-full p-6 flex flex-col bg-background text-foreground transition-all"
      >
        <div className="flex gap-4 justify-center mb-4 mt-6">
          <Button
              size="sm"
              variant="outline"
              onClick={handleSelectAllUnits}
              className={`px-4 text-xs ${
                  selectedUnits.length === Object.keys(units).length
                      ? "border-primary bg-primary-background text-primary"
                      : ""
              }`}
          >
            {selectedUnits.length === Object.keys(units).length
                ? "Deselect All Units"
                : "Select All Units"}
          </Button>
          <Button
              size="sm"
              variant="outline"
              onClick={handleSelectAllEditions}
              disabled={selectedUnits.length === 0}
              className={`px-4 text-xs ${
                  selectedUnits.length === 0 ? "opacity-50 cursor-not-allowed" : ""
              }`}
          >
            {selectedUnits.every(
                (unit) => selectedEditions[unit]?.length === units[unit].editions
            )
                ? "Deselect All Editions"
                : "Select All Editions"}
          </Button>
        </div>

        <ScrollArea className="mt-3 p-2 h-[750px]">
          <div className="flex flex-col gap-4 text-xs">
            {Object.entries(units).map(([unit, data]) => (
                <div
                    key={unit}
                    className={`flex flex-row gap-2 items-center border p-2 rounded-lg transition-all ${
                        selectedUnits.includes(unit)
                            ? "border-primary border-2"
                            : "border-gray-300 dark:border-gray-700"
                    }`}
                >
                  <Button
                      className={`w-14 text-center border rounded-md transition-all ${
                          selectedUnits.includes(unit)
                              ? "border-primary bg-primary text-white"
                              : "border-gray-300 bg-secondary text-primary-background"
                      }`}
                      onClick={() =>
                          setSelectedUnits((prev) => {
                            const newUnits = prev.includes(unit)
                                ? prev.filter((u) => u !== unit)
                                : [...prev, unit];
                            if (!newUnits.includes(unit)) {
                              setSelectedEditions((prevEditions) => {
                                const newEditions = { ...prevEditions };
                                delete newEditions[unit];
                                setDraftSelections({ positions, editions: newEditions });
                                return newEditions;
                              });
                              setPositions((prevPositions) => {
                                const newPositions = { ...prevPositions };
                                delete newPositions[unit];
                                setDraftSelections({ positions: newPositions, editions: selectedEditions });
                                return newPositions;
                              });
                              dispatch(clearAssignments({ storyId, unit }));
                            }
                            setDraftSelections({ positions, editions: selectedEditions });
                            return newUnits;
                          })
                      }
                  >
                    {unit}
                  </Button>
                  <Button
                      className={`px-4 py-2 text-xs border rounded-md w-10 ${
                          selectedEditions[unit]?.length === data.editions
                              ? "border-primary bg-primary text-white"
                              : "border-gray-300 bg-secondary text-primary-background"
                      }`}
                      onClick={() => handleSelectAllEditionsForUnit(unit)}
                  >
                    All
                  </Button>
                  <div className="flex flex-row gap-2 p-1 w-full">
                    {Array.from({ length: data.editions }, (_, index) => {
                      const edition = index + 1;
                      const isSelected = selectedEditions[unit]?.includes(edition);
                      const selectedPosition = positions[unit]?.[edition] ?? null;

                      return (
                          <div key={index} className="flex flex-col items-center">
                            <Button
                                className={`px-4 py-2 text-xs border rounded-md w-10 ${
                                    isSelected
                                        ? "border-primary bg-primary text-white"
                                        : "border-gray-300 bg-secondary text-primary-background"
                                }`}
                                onClick={() => {
                                  setSelectedEditions((prev) => {
                                    const currentEditions = prev[unit] || [];
                                    const newEditions = currentEditions.includes(edition)
                                        ? currentEditions.filter((ed) => ed !== edition)
                                        : [...currentEditions, edition];

                                    setSelectedUnits((prevUnits) => {
                                      if (newEditions.length > 0 && !prevUnits.includes(unit)) {
                                        return [...prevUnits, unit];
                                      }
                                      if (newEditions.length === 0 && prevUnits.includes(unit)) {
                                        return prevUnits.filter((u) => u !== unit);
                                      }
                                      return prevUnits;
                                    });

                                    if (!newEditions.includes(edition)) {
                                      setPositions((prevPositions) => {
                                        const newPositions = { ...prevPositions };
                                        if (newPositions[unit]) {
                                          delete newPositions[unit][edition];
                                          if (Object.keys(newPositions[unit]).length === 0) {
                                            delete newPositions[unit];
                                          }
                                        }
                                        setDraftSelections({
                                          positions: newPositions,
                                          editions: { ...prev, [unit]: newEditions },
                                        });
                                        return newPositions;
                                      });
                                      dispatch(
                                          setAssignments({
                                            storyId,
                                            assignments: { [unit]: { [edition]: null } },
                                          })
                                      );
                                    } else {
                                      setPositions((prevPositions) => {
                                        const newPositions = { ...prevPositions };
                                        if (!newPositions[unit]) newPositions[unit] = {};
                                        newPositions[unit][edition] = newPositions[unit][edition] || null;
                                        setDraftSelections({
                                          positions: newPositions,
                                          editions: { ...prev, [unit]: newEditions },
                                        });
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
                                disabled={!isSelected}
                                onSelect={(position) => {
                                  if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);

                                  clickTimeoutRef.current = setTimeout(() => {
                                    if (position === null) {
                                      setPositions((prev) => {
                                        const updated = { ...prev };
                                        if (updated[unit]) {
                                          delete updated[unit][edition];
                                          if (Object.keys(updated[unit]).length === 0) {
                                            delete updated[unit];
                                          }
                                        }
                                        setDraftSelections({ positions: updated, editions: selectedEditions });
                                        return updated;
                                      });

                                      dispatch(
                                          setAssignments({
                                            storyId,
                                            assignments: { [unit]: { [edition]: null } },
                                          })
                                      );
                                    } else {
                                      setSelectedEditions((prev) => {
                                        const currentEditions = prev[unit] || [];
                                        if (!currentEditions.includes(edition)) {
                                          const updatedEditions = [...currentEditions, edition];
                                          setSelectedUnits((prevUnits) => {
                                            if (!prevUnits.includes(unit)) {
                                              return [...prevUnits, unit];
                                            }
                                            return prevUnits;
                                          });
                                          return {
                                            ...prev,
                                            [unit]: updatedEditions,
                                          };
                                        }
                                        return prev;
                                      });

                                      handlePositionSelect(unit, edition, position);
                                    }
                                  }, 200);
                                }}
                                storyId={storyId}
                                unit={unit}
                                edition={edition}
                                lockedPositions={
                                    lockedPositions?.[unit]?.[String(edition)] || []
                                }
                                lockedByCurrentStory={
                                    lockedByCurrent?.[unit]?.[String(edition)] || []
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
          <Button size="sm" variant="outline" onClick={handleCancel} className="text-xs">
            Cancel
          </Button>
          <Button
              size="sm"
              variant="outline"
              onClick={handleClear}
              className="text-xs"
          >
            Clear
          </Button>
          <Button
              size="sm"
              variant="default"
              onClick={handleConfirm}
              className="text-xs"
          >
            Confirm
          </Button>
        </div>
      </SheetContent>
  );
}
