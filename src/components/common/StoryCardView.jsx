/*
 Created on 05-02-2025
 Project: frontend
 Author: Afueth Thomas
*/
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
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.jsx";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Edit, Eye, Trash } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import PositionFlow from "@/components/Position/positionFlow.jsx";
import { useState } from "react";
import "@/assets/styles/font.css"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog.jsx";
import { css } from '@emotion/css';
import { Hyphenated } from "@/assets/js/Typography.jsx";
import fetchLockedPositions from "@/api/positions/fetchLockedPositionsView";

import ApproveStoryData from "@/api/ApproveStories/ApproveStoryData";
import UnapproveStory from "@/api/ApproveStories/UnapproveStory";
import DeleteThisStory from "@/api/story/deleteThisStory";
import { toast } from "@/hooks/use-toast.jsx";
import { ScrollArea } from "@/components/ui/scroll-area.jsx";

export default function StoryCardView({
    story,
    unitName,
    bureauName,
    createdBy,
    createdAt,
    id,
    story_id,
    status,
    imageBase,
})
{
    const [lockedPositions, setLockedPositions] = useState([]);
    const navigate = useNavigate();

    const cardDiv = css({
        width: '217px',
        height: 'fit-content',
        border: 'none',
        backgroundColor: 'white',
        margin: '18px',
    });

    const image = css({
        width: '217px',
        height: '189px',
        border: 'none',
    });

    const heading = css({
        width: '217px',
        height: 'fit-content',
        whiteSpace: 'pre-wrap',
        lineHeight: 1.2,
        border: 'none',
        fontSize: '20px',
        textAlign: 'left',
        color: "black",
        fontWeight: "normal",
        fontFamily: "AarchaUN"
    });

    const place = css({
        textAlign: 'left',
        fontSize: '20px',
        fontWeight: "normal",
        color: "#f10b4a",
        fontFamily: "AarchaUN"
    });

    const storyStyle = css({
        position: "relative",
        width: '217px',
        height: 'fit-content',
        lineHeight: 1,
        border: 'none',
        resize: "none",
        textAlign: 'left',
        fontSize: '20px',
        color: "black",
        hyphens: "auto",
        fontFamily: "PanchariUN",
        wordSpacing: "0.45pt",
        letterSpacing: "-0.6pt"
    });



    function formatDate(dateString) {
        if (!dateString) return "Pending";

        const date = new Date(dateString);

        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        }).format(date);
    }

    const approvestoriesdata = async () => {
        try {
            const jsonData = {
                story_id: story_id,
                access_token: localStorage.getItem("access_token")
            }
            const response = await ApproveStoryData(jsonData);
            if (response?.status_code === 200) {
                toast({
                    title: "Info",
                    description: response?.data || "",
                    status: "info",
                    duration: 3000,
                    isClosable: true,
                });
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            }
        } catch (error) {
            console.error("Error while approving stories images:", error);
        }
    }

    const unApprovestory = async () => {
        try {
            const jsonData = {
                story_id: story_id,
                access_token: localStorage.getItem("access_token")
            }
            const response = await UnapproveStory(jsonData);
            if (response?.status_code === 200) {
                toast({
                    title: "Info",
                    description: response?.data || "",
                    status: "info",
                    duration: 2000,
                    isClosable: true,
                });
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            }
        } catch (error) {
            console.error("Error while approving stories images:", error);
        }
    }

    const handleStoryDelete = async () => {
        try {
            const jsonData = {
                story_id: id,
                approved_by: localStorage.getItem("access_token")
            }
            const response = await DeleteThisStory(jsonData);
            if (response?.status_code === 200) {
                toast({
                    title: "Info",
                    description: response?.data || "",
                    status: "info",
                    duration: 3000,
                    isClosable: true,
                });
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            }
        } catch (error) {
            console.error("Error while deleting story:", error);
        }
    }

    const handleEditClick = () => {
        navigate(`/update_story/${id}`);
    };


    async function loadLockedPositions() {
        if (!id) return;

        const response = await fetchLockedPositions(id);
        if (response?.data) {
            setLockedPositions(response.data);
            const nameMap = {};
            response.data.forEach((unit) => {
                nameMap[unit.unit_id] = unit.unit_code;
            });
        }
    }

    return (
        <Card className="w-full h-[100%] p-2">
            <CardHeader className="flex flex-row justify-center p-2 pb-4 pr-3">
                <div className="w-full h-full flex flex-col p-1 gap-1">
                    <div className="w-[100px] h-[80px] p-1">
                        {imageBase ? (
                            <img
                                src={imageBase}
                                alt={`Story ${story_id}`}
                                className="w-full h-full object-cover"
                                onError={(e) => (e.target.style.display = "none")}
                            />
                        ) : (
                            <p className="text-center text-gray-500">No image available</p>
                        )}
                    </div>
                    <CardTitle className="mt-2">
                        <span className="text-primary text-xs font-vimasmed font-bold">{story_id || "Pending"}</span>
                    </CardTitle>
                    <span className="text-primary text-lg font-bold font-panchariun truncate block max-w-[150px]" title={story?.name}>
                        {story?.name?.length > 15 ? `${story?.name.substring(0, 18)}...` : story?.name}
                    </span>

                    <span className="text-primary text-xs font-bold">{unitName || "Pending"}</span>

                    <span className="text-primary text-xs font-bold">{bureauName || "Pending"}</span>
                </div>

                <div className="w-[60px] h-[110px] flex flex-col p-2 gap-1 items-center justify-between">
                    <Sheet>
                        {window.location.pathname === '/story_approval' ? (
                            status === 'Approved' ? (
                               
                                <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button className="bg-red-800 hover:bg-red-800 hover:scale-105">Revoke</Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to revoke this story?
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Close</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => unApprovestory()}>Confirm</AlertDialogAction>                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            ) : (
                                <Button onClick={approvestoriesdata} className='p-1 text-xs hover:scale-105'>
                                    Approve
                                </Button>
                            )
                        ) : (
                            <CardTitle className="mb-2">
                                <span className="text-primary text-sm p-2 mr-3 font-bold italic">{status}</span>
                            </CardTitle>
                        )}

                        <SheetTrigger asChild>
                            <Button
                                className="w-[30px] h-[30px] rounded-full text-secondary-foreground hover:text-primary-foreground bg-primary-background shadow-[0]"
                                onClick={loadLockedPositions}
                            >
                                <Eye />
                            </Button>
                        </SheetTrigger>

                        <SheetContent side={"bottom"}>
                            <SheetHeader>
                                <SheetTitle>Story ID: <span className="text-primary">{story_id}</span></SheetTitle>
                            </SheetHeader>

                            <div className="max-h-[80vh] flex flex-row gap-2 p-5 overflow-y-auto">
                                <ScrollArea className="h-[68vh] w-[350px] p-5">
                                    <div className={cardDiv}>
                                        {imageBase ? (
                                            <img
                                                className={image}
                                                src={imageBase}
                                                alt="Story Preview"
                                                onError={(e) => (e.target.style.display = 'none')}
                                            />
                                        ) : (
                                            <p className="text-center text-gray-500">No image available</p>
                                        )}

                                        {/* eslint-disable-next-line react/prop-types */}
                                        <span className={heading}>{story?.name || "Loading..."}</span>

                                        <div className={storyStyle}>
                                            <span className={place}>
                                                {/* eslint-disable-next-line react/prop-types */}
                                                {story?.place || "Unknown Place"}:&nbsp;
                                            </span>
                                            <Hyphenated>
                                                {/* eslint-disable-next-line react/prop-types */}
                                                {story?.story || "No story content available."}
                                            </Hyphenated>
                                        </div>
                                    </div>
                                </ScrollArea>
                                <div className="w-full h-full flex flex-row gap-2">
                                    {lockedPositions.length > 0 && (
                                        <div
                                            className="mt-4 w-full flex h-[63vh] bg-primary-foreground shadow-lg border-2 rounded-lg border-primary pt-2">
                                            <PositionFlow position_locked={lockedPositions } />
                                        </div>
                                    )}
                                    <div
                                        className="w-[330px] h-full grid grid-cols-2 gap-x-4 gap-y-2 border-2 border-primary rounded-lg p-2 overflow-hidden break-words text-sm">

                                        <span className="font-semibold text-primary">Unit:</span>
                                        <span className="break-words">{unitName}</span>

                                        <span className="font-semibold text-primary">Bureau:</span>
                                        <span className="break-words">{bureauName}</span>

                                        <span className="font-semibold text-primary">Place:</span>
                                        {/* eslint-disable-next-line react/prop-types */}
                                        <span className="break-words">{story?.place || "Unknown Place"}</span>

                                        <span className="font-semibold text-primary">Name:</span>
                                        {/* eslint-disable-next-line react/prop-types */}
                                        <span className="break-words">{story?.name || "Unknown Place"}</span>

                                        <span className="font-semibold text-primary">Address:</span>
                                        {/* eslint-disable-next-line react/prop-types */}
                                        <span className="break-words">{story?.address}</span>

                                        <span className="font-semibold text-primary">Agent:</span>
                                        {/* eslint-disable-next-line react/prop-types */}
                                        <span className="break-words">{story?.agentid}</span>

                                        <span className="font-semibold text-primary">Phone No:</span>
                                        {/* eslint-disable-next-line react/prop-types */}
                                        <span className="break-words">{story?.phone}</span>

                                        <span className="font-semibold text-primary">Emails:</span>
                                        {/* eslint-disable-next-line react/prop-types */}
                                        <span className="break-words">{story?.email}</span>

                                        <span className="font-semibold text-primary">Creator:</span>
                                        <span className="break-words">{createdBy}</span>

                                        <span className="font-semibold text-primary">Created at:</span>
                                        <span className="break-words">
                                            {new Date(createdAt).toLocaleString('en-GB', {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                                hour12: true
                                            })}
                                        </span>
                                    </div>

                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>

                    {
                        status !== 'Approved' && (
                            <>
                                <Button
                                    className="w-[30px] h-[30px] rounded-[50%] text-secondary-foreground hover:text-primary-foreground bg-primary-background shadow-[0]"
                                    onClick={handleEditClick}
                                >
                                    <Edit />
                                </Button>
                                <Dialog>
                                    <DialogTrigger>
                                        <Button
                                            className="w-[30px] h-[30px] rounded-[50%] text-secondary-foreground hover:text-primary-foreground bg-primary-background shadow-[0]"
                                        >
                                            <Trash />
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Confirm Delete</DialogTitle>
                                            <DialogDescription>
                                                This action cannot be undone. This will permanently delete your story and
                                                remove your data
                                                from our servers.
                                            </DialogDescription>
                                            <div className="w-full h-full flex flex-row justify-end">
                                                <Button
                                                    className="w-[60px] h-[40px]"
                                                    variant="destructive"
                                                    onClick={handleStoryDelete}
                                                >
                                                    Delete
                                                </Button>
                                            </div>
                                        </DialogHeader>
                                    </DialogContent>
                                </Dialog>
                            </>
                        )
                    }
                </div>
            </CardHeader>

            <CardFooter className="w-full items-center flex pr-4 pl-5 pb-4">
                <CardTitle>
                    <span className="text-primary text-xs font-bold">
                        <span
                            className="text-secondary-foreground font-normal italic">Created: </span>{formatDate(createdAt)}
                    </span>
                </CardTitle>
            </CardFooter>
        </Card>
    )
        ;
}
