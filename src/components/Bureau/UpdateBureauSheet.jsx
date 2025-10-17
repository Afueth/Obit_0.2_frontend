import {useEffect, useState} from "react";
import axios from "axios";
import {API_BASE_URL} from "@/configs/config.jsx";
import {Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription} from "@/components/ui/sheet";
import {Button} from "@/components/ui/button";
import {Label} from "@/components/ui/label";
import {Input} from "@/components/ui/input.jsx";
import {Switch} from "@/components/ui/switch.jsx";
import {EditIcon} from "lucide-react";

// eslint-disable-next-line react/prop-types
export default function UpdateBureauSheet({bureau, setBureaus}) {
    const [formData, setFormData] = useState({
        bureau_name: "",
        bureau_code: "",
        email: "",
        unit_id: "",
        status: 0,
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isChecked, setIsChecked] = useState(false);
    const [open, setOpen] = useState(false); // ✅ Added open state for modal control

    // ✅ Load bureau data when modal opens
    useEffect(() => {
        if (bureau) {
            setFormData({
                // eslint-disable-next-line react/prop-types
                bureau_name: bureau.bureau_name || "",
                // eslint-disable-next-line react/prop-types
                bureau_code: bureau.bureau_code || "",
                // eslint-disable-next-line react/prop-types
                email: bureau.email || "",
                // eslint-disable-next-line react/prop-types
                unit_id: bureau.unit_id || "",
                // eslint-disable-next-line react/prop-types
                status: bureau.status || 0,
            });

            // eslint-disable-next-line react/prop-types
            setIsChecked(bureau.status === 1);
        }
    }, [bureau]);



    const handleChange = (e) => {
        const {id, value} = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [id]: value,
        }));
    };

    const handleStatusChange = (checked) => {
        setIsChecked(checked);
        setFormData((prev) => ({...prev, status: checked ? 1 : 0}));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");

        if (!formData.bureau_name || !formData.bureau_code || !formData.email || !formData.unit_id) {
            setError("All fields are required.");
            setLoading(false);
            return;
        }

        try {
            // eslint-disable-next-line react/prop-types
            const response = await axios.put(`${API_BASE_URL}/api/bureaus/${bureau.id}`, {
                ...formData,
                status: isChecked ? 1 : 0,
            });

            if (response.status === 200) {
                const updatedBureau = response.data;
                setSuccess("Bureau updated successfully!");

                setBureaus((prevBureaus) => {
                    // eslint-disable-next-line react/prop-types
                    return prevBureaus.map((b) => (b.id === bureau.id ? updatedBureau : b));
                });

                setTimeout(() => {
                    setOpen(false);
                }, 500);
            } else {
                throw new Error("Unexpected API response");
            }
        } catch (err) {
            console.error("Error updating bureau:", err);
            setError(err.response?.data?.message || "Failed to update bureau.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button
                    size="sm"
                    variant="outlined"
                    className="text-primary border-2 border-primary bg-transparent hover:scale-105 hover:text-primary font-bold"
                    onClick={() => setOpen(true)}
                >
                    <EditIcon className="w-4 h-4 mr-2"/> Edit
                </Button>
            </SheetTrigger>

            <SheetContent side="right" className="bg-background text-foreground">
                <SheetHeader>
                    <SheetTitle>Update Bureau</SheetTitle>
                    <SheetDescription>Fill in the Bureau details below for updating.</SheetDescription>
                </SheetHeader>
                <div className="flex flex-col gap-2">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="bureau_name">Bureau <span className="text-red-500">*</span></Label>
                            <Input type="text" id="bureau_name" value={formData.bureau_name} onChange={handleChange}
                                   required/>
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="bureau_code">Bureau Code <span className="text-red-500">*</span></Label>
                            <Input type="text" id="bureau_code" value={formData.bureau_code} onChange={handleChange}
                                   required/>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor="email">Email ID <span className="text-red-500">*</span></Label>
                        <Input type="email" id="email" value={formData.email} onChange={handleChange} required/>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center space-x-2">
                            <Label>Status</Label>
                            <Switch checked={isChecked} onCheckedChange={handleStatusChange}/>
                        </div>
                        <Button type="submit" size="sm" disabled={loading} onClick={handleSubmit}>
                            {loading ? "Saving..." : "Save"}
                        </Button>
                    </div>

                    {error && <div className="text-red-500 text-sm">{error}</div>}
                    {success && <div className="text-green-500 text-sm">{success}</div>}
                </div>
            </SheetContent>
        </Sheet>
    );
}
