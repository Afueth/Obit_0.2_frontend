/*
 Created on 4/11/2025
 Project: frontend
 Author: Donis Abraham
*/


import { useState, useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area.jsx";
import fetchPendingStories from "@/api/ApproveStories/fetchPendingStories.jsx";
import StoryCardView from "@/components/common/StoryCardView.jsx";
import {Separator} from "@/components/ui/separator.jsx";
import {Input} from "@/components/ui/input.jsx";
import { Search, XCircle } from 'lucide-react';


export default function ApprovedStories() {
    const [stories, setStories] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const loader = useRef(null);
    const searchTimeout = useRef(null);
    useEffect(() => {
        const permission = JSON.parse(localStorage.getItem("permissions"));
        const permissions = permission?.others?.permissions;
        const normalizedPermissions = {
            global_approval: permissions?.[0]?.global_approval === "true",
            unit_approval: permissions?.[0]?.unit_approval === "true",
        };
        const fetchStories = async () => {
            if (!hasMore) return;

            const promises = [];
            const limit = 15;

            const requestData = {

                page,
                limit,
                searchWord: searchQuery || undefined,
            };

            if (normalizedPermissions.global_approval) {
                promises.push(fetchPendingStories({ jwtToken:null,status: 4, ...requestData }));
            }

            if (normalizedPermissions.unit_approval) {
                promises.push(fetchPendingStories({jwtToken:localStorage.getItem("access_token"), status: 4, ...requestData }));
            }

            try {
                const results = await Promise.all(promises);
                const fetchedStories = results.flatMap((res) => res?.stories || []);

                setStories((prev) => {
                    const storyIds = new Set(prev.map(s => s.id));
                    const newStories = fetchedStories.filter(s => !storyIds.has(s.id));
                    return [...prev, ...newStories];
                });

                if (fetchedStories.length < limit) {
                    setHasMore(false);
                }
            } catch (err) {
                console.error("Story Fetch Error:", err.message);
            }
        };

        fetchStories();
    }, [page, searchQuery]);

    useEffect(() => {
        const observer = new IntersectionObserver(entries => {
            const target = entries[0];
            if (target.isIntersecting && hasMore) {
                setPage(prev => prev + 1);
            }
        });

        if (loader.current) {
            observer.observe(loader.current);
        }

        return () => {
            if (loader.current) observer.unobserve(loader.current);
        };
    }, [hasMore]);

    const handleSearch = (e) => {
        const value = e.target.value;
        clearTimeout(searchTimeout.current);
        searchTimeout.current = setTimeout(() => {
            setStories([]);
            setPage(1);
            setHasMore(true);
            setSearchQuery(value);
        }, 300);
    };
    return (
        <div className="flex flex-col h-full w-full overflow-auto space-y-6">
            <div className="flex flex-col h-[90vh] w-full rounded-lg p-4 overflow-y-auto">
                <div className="w-full flex flex-row-reverse">
                    <div className="relative w-[300px]">
                        <Input
                            type="text"
                            placeholder="Search stories..."
                            className="w-full py-2 pl-10 pr-10 rounded-full bg-gray-50 border border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-200 outline-none shadow-sm"
                            onChange={handleSearch}
                        />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20}/>
                        {searchQuery && (
                            <XCircle
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                                size={20}
                                onClick={() => {
                                    setSearchQuery("");
                                    setStories([]);
                                    setPage(1);
                                    setHasMore(true);
                                }}
                            />
                        )}
                    </div>
                </div>
                <ScrollArea className="w-full h-[80vh] p-3 justify-center">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {stories.length > 0 ? (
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
                                    approveStory={true}

                                />
                            ))
                        ) : (
                            !hasMore && (
                                <div className="col-span-full text-center text-primary py-4">
                                    No Stories Found
                                </div>
                            )
                        )}
                    </div>
                    <div ref={loader} className="w-full h-12"></div>
                </ScrollArea>
            </div>
            </div>
            );
            }