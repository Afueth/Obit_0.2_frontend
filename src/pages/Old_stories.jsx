/*
 Created on 03-02-2025
 Project: frontend
 Author: Afueth Thomas
*/

import { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx"; // Import API base URL
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
import StoryCardView from "@/components/common/StoryCardView.jsx";
import { Separator } from "@/components/ui/separator.jsx";

export default function Old_stories() {
    const [stories, setStories] = useState([]);
    const [units, setUnits] = useState([]); // Store unit data (optional, if needed)
    const [bureaus, setBureaus] = useState([]); // Store bureau data (optional, if needed)
    const [places, setPlaces] = useState([]); // Store place data (optional, if needed)
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1); // Current page (1-based)
    const [totalPages, setTotalPages] = useState(1); // Dynamic total pages
    const limit = 10; // Items per page, matching backend

    useEffect(() => {
        const fetchData = async () => {
            setError(null);

            try {
                const skip = (page - 1) * limit;

                // Fetch stories with pagination
                const storiesResponse = await axios.get(`${API_BASE_URL}/api/stories/?skip=${skip}&limit=${limit}`);
                const storiesData = storiesResponse.data;

                setStories(storiesData);

                // Update total pages dynamically based on response
                if (storiesData.length === limit) {
                    setTotalPages(page + 1); // Assume next page exists
                } else if (storiesData.length > 0) {
                    setTotalPages(page); // Set total pages to current page
                } else if (storiesData.length === 0 && page > 1) {
                    setPage(page - 1); // Go back to previous page if no data
                }
            } catch (err) {
                setError(err.response?.data?.detail || "Failed to fetch data");
            }
        };

        fetchData();
    }, [page]);

    // Get unit name by ID (optional, if needed)
    const getUnitName = (unitId) => {
        const unit = units.find((u) => u.id === unitId);
        return unit ? unit.unit_name : "Pending";
    };

    // Get bureau name by ID (optional, if needed)
    const getBureauName = (bureauId) => {
        const bureau = bureaus.find((b) => b.id === bureauId);
        return bureau ? bureau.bureau_name : "Pending";
    };

    // Get place name by ID in Malayalam (optional, if needed)
    const getPlaceName = (placeId) => {
        const place = places.find((p) => p.id === placeId);
        return place ? place.place_name_mal : "Pending"; // Use Malayalam field (adjust if needed)
    };

    // Handle pagination navigation
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    return (
        <div className="flex flex-col h-full w-full">
            <div className="flex flex-col h-[80vh] w-full rounded-lg p-4 overflow-auto">
                {error ? (
                    <div className="text-center text-red-500 py-4">Error: {error}</div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                        {stories.map((story) => (
                            <StoryCardView
                                key={story.id}
                                story={story}
                                unitName={getUnitName(story.unit)}
                                bureauName={getBureauName(story.bureau)}
                                placeName={getPlaceName(story.formdata?.place_name)} // Pass Malayalam place name
                            />
                        ))}
                    </div>
                )}
            </div>
            <Separator className="bg-primary" />

            <div className="flex flex-col h-[80px] w-full items-center justify-center rounded-lg">
                <Pagination>
                    <PaginationContent>
                        <PaginationItem>
                            <PaginationPrevious
                                className="border-2 border-primary hover:bg-primary"
                                onClick={() => handlePageChange(page - 1)}
                                disabled={page === 1}
                            />
                        </PaginationItem>

                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                            <PaginationItem key={pageNum}>
                                <PaginationLink
                                    className={`border-2 ${pageNum === page ? "bg-primary text-background" : "border-primary hover:bg-primary text-foreground"} rounded-[50%]`}
                                    onClick={() => handlePageChange(pageNum)}
                                >
                                    {pageNum}
                                </PaginationLink>
                            </PaginationItem>
                        ))}

                        {totalPages > 5 && <PaginationItem><PaginationEllipsis /></PaginationItem>}

                        <PaginationItem>
                            <PaginationNext
                                className="border-2 border-primary hover:bg-primary text-foreground"
                                onClick={() => handlePageChange(page + 1)}
                                disabled={page >= totalPages}
                            />
                        </PaginationItem>
                    </PaginationContent>
                </Pagination>
            </div>
        </div>
    );
}