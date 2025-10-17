/*
 Created on 03-02-2025
 Project: frontend
 Author: Donis Abraham
*/
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input.jsx";
import ArchiveSettingsData from "@/api/archive_management/archiveSettings.jsx";
import { toast } from "@/hooks/use-toast.jsx";
import FetchArchiveSettings from "@/api/archive_management/fetchArchiveSettings.jsx";
import {
    Popover,
    PopoverTrigger,
    PopoverContent
} from "@/components/ui/popover";
import { Command, CommandItem, CommandList } from "@/components/ui/command";
import { CalendarClock } from "lucide-react";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    CartesianGrid,
    BarChart,
    Bar
} from "recharts";



const times = Array.from({ length: 24 }).flatMap((_, hour) => {
    const hourStr = hour.toString().padStart(2, "0");
    return [`${hourStr}:00`, `${hourStr}:30`];
});

export default function ArchiveManagement() {
    const [chartData, setChartData] = useState([
        { date: "2025-04-10", stories: 12, photos: 45, storage: 1.2 },
        { date: "2025-04-11", stories: 20, photos: 60, storage: 2.3 },
        { date: "2025-04-12", stories: 15, photos: 55, storage: 1.8 },
        // ... more data
    ]);
    const totalStorage = chartData.reduce((sum, d) => sum + d.storage, 0);
    const averageStorage = (chartData.length > 0 ? totalStorage / chartData.length : 0).toFixed(2);


    const [open, setOpen] = useState(false);
    const [selectedTime, setSelectedTime] = useState("");
    const [time, setTime] = useState("");
    const [archive_settings, setArchiveSettings] = useState(null);
    const [archiveEmailRouter, setArchiveEmailRouter] = useState("");

    useEffect(() => {
        const fetchArchiveSettings = async () => {
            try {
                const response = await FetchArchiveSettings();

                if (response?.status_code === 200) {
                    const data = response?.data;
                    setArchiveSettings(data);
                    setTime(data?.time || "");
                    setSelectedTime(data?.archive_time || "");
                    setArchiveEmailRouter(data?.email_route || "");
                } else if (response?.status_code === 404) {
                    toast({
                        title: "Error",
                        description: response?.data || "Settings not found",
                        status: "error",
                        duration: 3000,
                        isClosable: true,
                    });
                }
            } catch (error) {
                console.error("Error while fetching archive settings:", error);
            }
        };

        fetchArchiveSettings();
    }, []);

    const handleSelect = (value) => {
        setSelectedTime(value);
        setTime(value);
        setOpen(false);
    };

    const setuptime = async () => {
        try {
            const jsonData = {
                access_token: localStorage.getItem("access_token"),
                archive_time: time
            };
            const response = await ArchiveSettingsData(jsonData);
            if (response?.status_code === 200) {
                toast({
                    title: "Info",
                    description: response?.details || "",
                    status: "info",
                    duration: 3000,
                    isClosable: true,
                });
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            }
        } catch (error) {
            console.error("Error while setup time for archiving:", error);
        }
    };

    const setupArchiveEmail = async () => {
        try {
            const jsonData = {
                access_token: localStorage.getItem("access_token"),
                email_route: archiveEmailRouter
            };
            const response = await ArchiveSettingsData(jsonData);
            if (response?.status_code === 200) {
                toast({
                    title: "Info",
                    description: response?.details || "",
                    status: "info",
                    duration: 3000,
                    isClosable: true,
                });
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            }
        } catch (error) {
            console.error("Error while setup email route for archiving:", error);
        }
    };

    return (
        <div className="container mx-auto p-6">
            <h1 className="text-2xl font-bold mb-4">Archive Management</h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <Card>
                    <CardHeader>
                        <CardTitle>No of Archived Database</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-semibold"></p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Last Archived Time</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-semibold">
                            {archive_settings?.last_executed || "--"}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>
                            Archive Time: &nbsp; {archive_settings?.archive_time || "--"}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex items-center gap-2">
                        <Popover open={open} onOpenChange={setOpen}>
                            <PopoverTrigger asChild>
                                <Button variant="outline" className="w-full justify-between">
                                    <CalendarClock className="mr-2 h-4 w-4"/>
                                    {selectedTime || "Select time"}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-48 p-0">
                                <Command>
                                    <CommandList>
                                        {times.map((time) => (
                                            <CommandItem key={time} onSelect={() => handleSelect(time)}>
                                                {time}
                                            </CommandItem>
                                        ))}
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                        <Button size="sm" onClick={setuptime}>
                            Setup
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Setup Mail Router</CardTitle>
                    </CardHeader>
                    <CardContent className="flex items-center gap-2">
                        <Input
                            className="w-full"
                            value={archiveEmailRouter}
                            onChange={(e) => setArchiveEmailRouter(e.target.value)}
                        />
                        <Button size="sm" onClick={setupArchiveEmail}>
                            Save
                        </Button>
                    </CardContent>
                </Card>
            </div>
            <div className="w-full bg-white rounded-lg p-4 shadow mb-6">
                <h2 className="text-xl font-semibold mb-4">Daily Archive Summary</h2>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData} margin={{top: 20, right: 30, left: 0, bottom: 5}}>
                        <CartesianGrid strokeDasharray="3 3"/>
                        <XAxis dataKey="date"/>
                        <YAxis yAxisId="left"/>
                        <YAxis yAxisId="right" orientation="right"/>
                        <Tooltip/>
                        <Legend/>
                        <Bar yAxisId="left" dataKey="stories" fill="#8884d8" name="Stories Archived"/>
                        <Bar yAxisId="left" dataKey="photos" fill="#82ca9d" name="Photos Archived"/>
                        <Line yAxisId="right" type="monotone" dataKey="storage" stroke="#ff7300"
                              name="Storage Used (GB)"/>
                    </BarChart>
                </ResponsiveContainer>

                <div
                    className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between text-sm text-gray-700">
                    <div>Total Storage Used: <span className="font-medium">{totalStorage.toFixed(2)} GB</span></div>
                    <div>Average per Day: <span className="font-medium">{averageStorage} GB</span></div>
                    <div>Total Days: <span className="font-medium">{chartData.length}</span></div>
                </div>
            </div>

        </div>
    );
}
