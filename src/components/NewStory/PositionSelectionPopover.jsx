/*
 Created on 07-02-2025
 Project: frontend
 Author: Afueth Thomas
*/

import { useState } from "react";
import { useFloating, autoUpdate, offset, shift } from "@floating-ui/react";
import { Button } from "@/components/ui/button";
import { useDispatch } from "react-redux";
import { setAssignments } from "@/redux_context/storyAssignmentsSlice";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";

export default function PositionSelectionPopover({
                                                     selectedPosition,
                                                     onSelect,
                                                     disabled,
                                                     storyId,
                                                     unit,
                                                     edition,
                                                     lockedPositions = [],
                                                 }) {
    const [isOpen, setIsOpen] = useState(false);
    const dispatch = useDispatch();

    const { refs, floatingStyles } = useFloating({
        placement: "bottom-start",
        middleware: [offset(5), shift()],
        whileElementsMounted: autoUpdate,
    });

    const handleSelect = (position) => {
        const newSelection = selectedPosition === position ? "•" : position;
        if (newSelection !== "•") {
            dispatch(setAssignments({ storyId, assignments: { [unit]: { [edition]: newSelection } } }));
            toast.success(`Position ${newSelection} selected`);
        }
        onSelect(newSelection);
        setIsOpen(false);
    };

    return (
        <div className="relative inline-block">
            <div
                ref={refs.setReference}
                className={`mt-1 w-8 h-8 flex items-center justify-center rounded-full border-2 cursor-pointer transition-all ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${selectedPosition !== "•" ? "border-primary bg-primary text-white" : "border-gray-300 bg-primary-background text-primary-background"}`}
                onClick={() => !disabled && setIsOpen(!isOpen)}
            >
                {selectedPosition}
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
                            const isLocked = lockedPositions.includes(pos);
                            const isSelected = selectedPosition === pos;

                            console.log(
                                `🔁 Rendering → unit=${unit}, edition=${edition}, pos=${pos}, locked=${isLocked}, selected=${isSelected}`
                            );

                            return (
                                <Button
                                    key={pos}
                                    disabled={isLocked}
                                    className={cn(
                                        "px-2 py-1 text-xs border rounded-md transition-all",
                                        isLocked
                                            ? "bg-red-500 text-white border-red-700 cursor-not-allowed"
                                            : isSelected
                                                ? "border-primary bg-primary text-white"
                                                : "border-gray-300 bg-primary-background text-primary-background"
                                    )}
                                    onClick={() => !isLocked && handleSelect(pos)}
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
