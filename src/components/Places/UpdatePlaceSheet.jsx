import { useState, useEffect } from "react";
import {
    Sheet,
    SheetTrigger,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Pencil } from "lucide-react";
import fetchDistrict from "@/api/common/fetchDistrict.jsx";
import { Input } from "@/components/ui/input.jsx";
import { toast } from "@/hooks/use-toast.jsx";
import UpdatePlace from "@/api/Places/UpdatePlace";

export default function UpdatePlaceSheet({ place, district, id, setplaces }) {
    const [formData, setFormData] = useState({ place_name_mal: "", d_id: "" });
    const [districts, setDistricts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [open, setOpen] = useState(false);

    const fetchDistrictsData = async () => {
        try {
            const response = await fetchDistrict();
            setDistricts(response.data || []);
        } catch (err) {
            console.error("Error fetching districts:", err);
        }
    };

    useEffect(() => {
        if (place && open) {
            setFormData({
                place_name_mal: place.place_name_mal || place,
                d_id: place.d_id?.toString() || district,
            });
        }
    }, [place, open]);

    const handleChange = (e) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.id === "name-malayalam" ? "place_name_mal" : e.target.id]: e.target.value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await UpdatePlace({
                panjayat_name: formData.place_name_mal,
                d_id: parseInt(formData.d_id, 10),
                id: id,
            });

            setFormData({ place_name_mal: "", d_id: "" });
            setOpen(false);
            setplaces(response?.places);

            if (response.status_code === 200) {
                toast({
                    title: "✅ Success",
                    description: response?.data,
                });
            }

        } catch (err) {
            setError(err.response?.data?.detail || "Failed to update place");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button
                    onClick={fetchDistrictsData}
                    className="bg-primary"
                    size="icon"
                    variant="outline"
                >
                    <Pencil className="w-4 h-4" />
                </Button>
            </SheetTrigger>

            <SheetContent side="right" className="bg-background text-foreground">
                <SheetHeader>
                    <SheetTitle>Update Place</SheetTitle>
                    <SheetDescription>Fill in the details below to update the place.</SheetDescription>
                </SheetHeader>

                <div className="space-y-4 mt-4">
                    <div className="flex flex-col gap-1">
                        <Label htmlFor="name-malayalam" className="font-bold md:text-sm">
                            Name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            type="text"
                            id="name-malayalam"
                            placeholder="Enter place name in Malayalam"
                            value={formData.place_name_mal}
                            onChange={handleChange}
                            required
                            className="w-full h-[35px] p-2 border rounded bg-background text-foreground border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <Label htmlFor="district" className="font-bold md:text-sm">
                            District <span className="text-red-500">*</span>
                        </Label>
                        <select
                            id="district"
                            value={formData.d_id}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, d_id: e.target.value }))
                            }
                            required
                            className="w-full h-[35px] p-2 border rounded bg-background text-foreground border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="">Select district...</option>
                            {districts.map((district) => (
                                <option key={district.id} value={district.id}>
                                    {district.district_name_eng} ({district.district_name_mal})
                                </option>
                            ))}
                        </select>
                    </div>

                    {error && <p className="text-red-500 text-sm">{error}</p>}

                    <div className="flex justify-end space-x-2">
                        <Button
                            type="submit"
                            size="sm"
                            className="hover:scale-105"
                            disabled={loading}
                            onClick={handleSubmit}
                        >
                            {loading ? "Saving..." : "Save"}
                        </Button>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
