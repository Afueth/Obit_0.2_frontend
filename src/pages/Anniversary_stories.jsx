/*
 Created on 17-04-2025
 Project: frontend
 Author: BILLAN
*/

import { useState, useEffect } from "react";
import StoryCardView from "@/components/common/StoryCardView.jsx";
import AnniversaryStories from "@/api/AnniversaryStories/AnniversaryStories";

export default function Anniversary_stories() {
    const [stories, setStories] = useState([]);
    const [error, setError] = useState(null);


    useEffect(() => {
        const fetchData = async () => {
            try {
                setError(null);
                const jsondata = {
                    "user_token": localStorage.getItem("access_token"),
                }
                const response = await AnniversaryStories(jsondata);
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


    // Parse formdata into a JSON object
    const parseFormData = (formdata) => {
        try {
            return JSON.parse(formdata);
        } catch (e) {
            console.error("Failed to parse formdata:", e);
            return {};
        }
    };


    return (
        <div className="flex flex-col h-full w-full">
            <div className="flex flex-col h-[90vh] w-full rounded-lg p-4 overflow-y-auto">
                <div className="w-full flex justify-center items-center">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                        {stories?.length > 0 ? (
                            stories.map((story) => {
                                const formdata = parseFormData(story.formdata);
                                const base64Img = story.photo
                                    ? `data:image/jpeg;base64,${story.photo}`
                                    : null;

                                return (
                                    <StoryCardView
                                        key={story.story_id}
                                        id={story.story_id}
                                        story={formdata}
                                        unitName={story.unit}
                                        bureauName={story.bureau}
                                        createdBy={story.created_by}
                                        createdAt={story.created_at}
                                        status={story.status}
                                        imageBase={base64Img}
                                    />
                                );
                            })
                        ) : (
                            <div className="col-span-full text-center text-primary py-4">
                                No Stories Found
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );

}