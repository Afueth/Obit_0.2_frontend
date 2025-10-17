/*
 Created on 10-03-2025
 Project: frontend
 Author: Donis Abraham
*/
"use client"

import {useState, useEffect} from "react"
import {Button} from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {Separator} from "@/components/ui/separator.jsx";
import {ScrollArea} from "@/components/ui/scroll-area.jsx";
import {useSelector} from "react-redux";

// eslint-disable-next-line react/prop-types
export default function DuplicationDetectionDialog({hasDuplicate}) {
    const [isOpen, setIsOpen] = useState(false)
    const uploadedImage = useSelector((state) => state.image.uploadedImage);

    useEffect(() => {

        const checkForDuplication = () => {
            if (hasDuplicate) {
                setIsOpen(true)
            }
        }
        console.log(isOpen)
        checkForDuplication()
    }, [])

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="min-w-[1199px] h-[800px]">
                <DialogHeader>
                    <DialogTitle>Duplicate Found</DialogTitle>
                    <DialogDescription>
                        A duplicated photo or story has been detected. Please review the details below.
                    </DialogDescription>
                </DialogHeader>
                <div className="w-full h-[650px] flex flex-col">
                    <div className="w-full h-full">
                        <div
                            className="w-full h-[320px] flex flex-row gap-2  rounded-b-lg p-2">
                            <div
                                className="w-[240px] h-full flex flex-col  rounded-lg border-2 border-secondary-background p-2 bg-secondary">
                                <span className="font-medium">Original Photo</span>
                                <Separator className="bg-primary w-full my-2"/>
                                <div className="w-full h-full bg-secondary-background">
                                    <img className="w-[217px] h-[189px]" src={uploadedImage}/>

                                </div>
                            </div>
                            <div
                                className="w-full h-full flex flex-col  rounded-lg border-2 border-secondary-background p-2 bg-secondary">
                                <span className="font-medium">15 Duplicated Photos</span>
                                <Separator className="bg-primary w-full my-2"/>
                                <ScrollArea className="w-full h-full">

                                <div className="sm:grid w-full h-full sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">

                                    <ScrollArea className="w-[720px] h-[240px] overflow-auto p-2">
                                        <div className="grid w-full h-full sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 gap-5">
                                            {[...Array(15)].map((_, index) => (
                                                <div key={index} className="w-[217px] h-[189px] bg-primary-foreground p-2 rounded-lg"></div>
                                            ))}
                                        </div>
                                    </ScrollArea>

                                </div>
                                </ScrollArea>

                            </div>
                        </div>
                    </div>

                    <div className="w-full h-full">
                        <div
                            className="w-full h-[300px] flex flex-row gap-2  rounded-b-lg p-2">
                            <div
                                className="w-[380px] h-full flex flex-col  rounded-lg border-2 border-secondary-background p-2 bg-secondary">
                                <span className="font-medium">Original Story</span>
                                <Separator className="bg-primary w-full my-2"/>
                                <ScrollArea className="w-full h-[240px]">
                                    <div className="w-full h-full bg-secondary-background">
                                        <div className="w-full bg-primary-foreground h-full p-2 rounded-lg"></div>

                                    </div>

                                </ScrollArea>
                            </div>
                            <div
                                className="w-full h-full flex flex-col  rounded-lg border-2 border-secondary-background p-2 bg-secondary">
                                <span className="font-medium">2 Duplicated Stories</span>
                                <Separator className="bg-primary w-full my-2"/>
                                <ScrollArea className="w-full  h-[240px]">
                                    <div className="w-full h-full flex flex-col gap-2 p-2">
                                        <div className="w-full bg-primary-foreground h-[130px] p-2 rounded-lg"></div>
                                        <div className="w-full bg-primary-foreground h-[130px] p-2 rounded-lg"></div>
                                    </div>


                                </ScrollArea>
                            </div>
                        </div>
                    </div>
                </div>


                <DialogFooter>
                    <Button type="button" onClick={() => setIsOpen(false)}>
                        Proceed
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
