import { useEffect, useState } from "react";
import fetchAllUnits from "@/api/common/fetchAllUnit"; // Correct function name
import fetchArchivedStories from "@/api/archive_management/fetchArchivedStories";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { EyeIcon } from "lucide-react"; // Importing eye icon from lucide.dev

export default function Archived_stories() {
    const [units, setUnits] = useState([]);
    const [selectedUnit, setSelectedUnit] = useState(null);
    const [selectedDate, setSelectedDate] = useState(null);
    const [stories, setStories] = useState([]);
    const [loading, setLoading] = useState(false);

    // Fetch units from the backend
    useEffect(() => {
        const getUnits = async () => {
            try {
                const data = await fetchAllUnits();
                setUnits(data?.data || []);
            } catch (error) {
                console.error("Error fetching units:", error);
            }
        };
        getUnits();
    }, []);

    // Handle the form submission
    const handleSubmit = async () => {
        if (!selectedDate) return alert("Please select a date!");

        const formattedDate = selectedDate.toISOString().split("T")[0];
        const unitId = selectedUnit?.id;

        setLoading(true);
        const response = await fetchArchivedStories(formattedDate, unitId);
        setStories(response?.data || []);
        setLoading(false);
    };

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
        <div className="flex flex-col h-full w-full gap-2">
            <div className="flex flex-row justify-between w-full h-[80px] gap-3">
                <div className="flex flex-col w-[350px] h-full gap-2">
                    <span className="text-primary">Select Units</span>
                    <Select onValueChange={(value) => {
                        const selected = units.find((unit) => unit.id.toString() === value.toString());
                        setSelectedUnit(selected);
                    }}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a unit" />
                        </SelectTrigger>
                        <SelectContent>
                            {units.map((unit) => (
                                <SelectItem key={unit.id} value={unit.id.toString()}>
                                    {unit.unit_name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex flex-col w-[350px] h-full gap-2">
                    <span className="text-primary">Select Date</span>
                    <Popover>
                        <PopoverTrigger asChild>
                            <div>
                                <Button
                                    variant={"outline"}
                                    className={cn("w-[240px] pl-3 text-left font-normal", !selectedDate && "text-muted-foreground")}
                                >
                                    {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </div>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={setSelectedDate}
                                disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                </div>

                <div className="flex w-full h-full justify-end items-center">
                    <Button onClick={handleSubmit}>Submit</Button>
                </div>
            </div>

            {/* Display Container */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 p-4 overflow-auto">
                {loading ? (
                    <span>Loading stories...</span>
                ) : (
                    <>
                        {stories.length === 0 ? (
                            <p className="text-muted-foreground">No stories found.</p>
                        ) : (
                            stories.map((story, index) => {
                                const formdata = parseFormData(story.formdata);
                                const base64Img = story.photo
                                    ? `data:image/jpeg;base64,${story.photo}`
                                    : null;

                                return (
                                    <Card key={index} className="w-full max-w-sm shadow-md">
                                        <CardHeader className="flex flex-col items-center">
                                            <CardTitle className="text-primary text-lg font-semibold">{story.story_id}</CardTitle>
                                            <CardDescription className="text-primary text-sm">{formdata?.name}</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="flex justify-center items-center">
                                                {base64Img ? (
                                                    <img
                                                        src={base64Img}
                                                        alt="User"
                                                        className="w-20 h-20 rounded-full object-cover border"
                                                    />
                                                ) : (
                                                    <div className="w-20 h-20 bg-gray-300 rounded-full" />
                                                )}
                                            </div>
                                            <p className="text-primary"><strong>Age:</strong> {formdata?.age || "N/A"}</p>
                                            <p className="text-primary"><strong>Place:</strong> {formdata?.place || "N/A"}</p>
                                            <p className="text-primary"><strong>Created At:</strong> {format(new Date(story.created_at), "PPP")}</p>
                                        </CardContent>
                                        <div className="flex justify-center p-4">
                                            <Button variant="outline" className="flex items-center">
                                                <EyeIcon className="mr-2" />
                                                View Story
                                            </Button>
                                        </div>
                                    </Card>
                                );
                            })
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
