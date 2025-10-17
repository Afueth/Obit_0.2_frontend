/*
 Created on 03-02-2025
 Project: frontend
 Author: Afueth Thomas
*/

import {useState, useEffect} from "react";
import StoryCardView from "@/components/common/StoryCardView.jsx";
import MyStories from "@/api/story/myStories.jsx";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button.jsx";
import { Separator } from "@/components/ui/separator";


export default function My_stories() {
    const [stories, setStories] = useState([]);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleClick = () => {
        navigate("/new_stories");
    };


    useEffect(() => {
        const fetchData = async () => {
            try {
                setError(null);
                const jsondata = {
                    "created_by": localStorage.getItem("access_token"),
                }
                const response = await MyStories(jsondata);
                if (!response) {
                    throw new Error("Failed to fetch stories you created");
                }
                setStories(response?.data);
            } catch (err) {
                setError(err.message);
            }
        };

        fetchData();
    }, []);


    return (
        <div className="flex flex-col h-full w-full">
            <div className="flex flex-col h-[90vh] w-full rounded-lg p-4 gap-2 overflow-y-auto">
                <div className="flex justify-between flex-row-reverse items-center">
                    <Button className="bg-primary hover:scale-105" onClick={handleClick}>Add New Story</Button>
                </div>
                <Separator className="h-[2px] bg-primary" />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
                        {stories?.length > 0 ? (
                            stories.map((story) => (
                                <StoryCardView
                                    key={story.id}
                                    id={story.id}
                                    story_id={story.story_id}
                                    story={story.formdata}
                                    unitName={story.unit}
                                    bureauName={story.bureau}
                                    createdBy = {story.created_by}
                                    createdAt={story.created_at}
                                    status={story.status}
                                    imageBase={story.image}
                                />
                            ))
                        ) : (
                            <div className="col-span-full text-center text-primary py-4">
                                No Stories Found
                            </div>
                        )}
                    </div>
                </div>
            </div>

    );
}