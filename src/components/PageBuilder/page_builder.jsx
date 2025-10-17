"use client";
import { useEffect, useState } from "react";
import GridLayout from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { Separator } from "@/components/ui/separator.jsx";

export default function PageBuilder() {
    const [isCtrlPressed, setIsCtrlPressed] = useState(false);

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.ctrlKey) {
                setIsCtrlPressed(true);
            }
        };

        const handleKeyUp = (event) => {
            if (!event.ctrlKey) {
                setIsCtrlPressed(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
        };
    }, []);

    const cardWidthPx = 27.747 * 3.779528;
    const cardHeightPx = cardWidthPx;
    const gapPx = 2.5 * 3.779528;
    const totalWidth = (cardWidthPx * 11) + (gapPx * 10);

    const layout = Array.from({ length: 22 }, (_, index) => ({
        i: `${index + 1}`,
        x: index % 11,
        y: Math.floor(index / 11),
        w: 1,
        h: 1,
    }));

    return (
        <div className="w-full h-[800px] flex flex-row gap-2">
            <div className="w-full min-w-[1247.2440945px] h-full border-2 overflow-auto">
                <GridLayout
                    className="layout"
                    layout={layout}
                    cols={11}
                    rowHeight={cardHeightPx}
                    width={totalWidth}
                    margin={[gapPx, gapPx]}
                    draggableHandle={isCtrlPressed ? ".drag-handle" : ""}
                >
                    {layout.map((item) => (
                        <div
                            key={item.i}
                            className="flex items-center justify-center bg-primary border-2"
                            style={{
                                width: `${cardWidthPx}px`,
                                height: `${cardHeightPx}px`,
                            }}
                        >
                            <span className="drag-handle cursor-grab">⠿</span> Card {item.i}
                        </div>
                    ))}
                </GridLayout>
            </div>
            <div className="w-full h-full border-2 p-2">
                <span className="text-primary">Tools</span>
                <Separator className="bg-primary" />
            </div>
        </div>
    );
}
