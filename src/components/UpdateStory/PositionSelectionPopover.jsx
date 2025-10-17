import { useState, useEffect, useRef } from "react";
import { useFloating, autoUpdate, offset, shift } from "@floating-ui/react";
import { Button } from "@/components/ui/button";
import { useDispatch } from "react-redux";
import { setAssignments } from "@/redux_context/storyAssignmentsSlice";
import { cn } from "@/lib/utils";

export default function PositionSelectionPopover({
                                                     selectedPosition,
                                                     onSelect,
                                                     disabled,
                                                     storyId,
                                                     unit,
                                                     edition,
                                                     lockedPositions = [],
                                                     lockedByCurrentStory = [],
                                                 }) {
    const [isOpen, setIsOpen] = useState(false);
    const dispatch = useDispatch();
    const popoverRef = useRef(null);

    const { refs, floatingStyles } = useFloating({
        placement: "bottom-start",
        middleware: [offset(5), shift()],
        whileElementsMounted: autoUpdate,
    });

    // Close popover when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (popoverRef.current && !popoverRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        } else {
            document.removeEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen]);

    const handleSelect = (position) => {
        if (selectedPosition === position) {
            dispatch(
                setAssignments({
                    storyId,
                    assignments: { [unit]: { [edition]: null } },
                })
            );
            onSelect(null);
        } else {
            dispatch(
                setAssignments({
                    storyId,
                    assignments: { [unit]: { [edition]: position } },
                })
            );
            onSelect(position);
        }

        setIsOpen(false);
    };

    return (
        <div className="relative inline-block" ref={popoverRef}>
            <div
                ref={refs.setReference}
                className={cn(
                    "mt-1 w-8 h-8 flex items-center justify-center rounded-full border-2 cursor-pointer transition-all",
                    disabled && "opacity-50 cursor-not-allowed",
                    selectedPosition !== null
                        ? "border-primary bg-primary text-white"
                        : "border-gray-300 bg-primary-background text-primary-background"
                )}
                onClick={() => !disabled && setIsOpen(!isOpen)}
            >
                {selectedPosition ?? "•"}
            </div>

            {isOpen && !disabled && (
                <div
                    ref={refs.setFloating}
                    style={floatingStyles}
                    className="absolute w-40 p-2 bg-white border border-gray-300 dark:border-gray-600 shadow-md rounded-md z-50"
                >
                    <div className="grid grid-cols-5 gap-2">
                        {Array.from({ length: 22 }, (_, index) => {
                            const pos = index + 1;
                            const isLockedByOthers = lockedPositions.includes(pos);
                            const isLockedByCurrent = lockedByCurrentStory.includes(pos);
                            const isSelected = selectedPosition === pos;

                            return (
                                <Button
                                    key={pos}
                                    disabled={isLockedByOthers}
                                    className={cn(
                                        "px-2 py-1 text-xs border rounded-md transition-all",
                                        isLockedByOthers &&
                                        "bg-red-500 text-white border-red-700 cursor-not-allowed",
                                        isLockedByCurrent && !isSelected &&
                                        "bg-primary text-white border-primary opacity-70",
                                        isSelected &&
                                        "bg-primary text-white border-primary",
                                        !isLockedByOthers &&
                                        !isLockedByCurrent &&
                                        !isSelected &&
                                        "border-gray-300 bg-primary-background text-primary-background"
                                    )}
                                    onClick={() => !isLockedByOthers && handleSelect(pos)}
                                >
                                    {pos}
                                </Button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
