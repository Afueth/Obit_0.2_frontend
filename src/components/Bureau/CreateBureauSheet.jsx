import {useEffect, useState} from "react";
import axios from "axios";
import {API_BASE_URL} from "@/configs/config.jsx";
import {Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription} from "@/components/ui/sheet";
import {Button} from "@/components/ui/button";
import {createIcons, icons} from "lucide";
import {Label} from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {toast} from "@/hooks/use-toast.jsx";
import {ScrollArea} from "@/components/ui/scroll-area.jsx";

export default function CreateBureauSheet({setBureaus}) {
    const [formData, setFormData] = useState({
        bureau_name: "",
        bureau_code: "",
        email: "",
        unit_id: "",
    });

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [units, setUnits] = useState([]);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const fetchUnits = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/api/units/`);
                setUnits(response.data);
            } catch (err) {
                console.error("Error fetching units:", err);
            }
        };

        fetchUnits();
    }, []);
    const handleChange = (e) => {
        const {id, value} = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [id]: value,
        }));
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setSuccess("");

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.bureau_name || !formData.bureau_code || !formData.unit_id) {
            toast({
                title: "Validation Error",
                description: "Bureau name, code and unit are required fields",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            setLoading(false);
            return;
        }
        if (formData.email && !emailRegex.test(formData.email)) {
            toast({
                title: "Validation Error",
                description: "Please enter a valid email address",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            setLoading(false);
            return;
        }

        try {
            const response = await axios.post(`${API_BASE_URL}/api/bureaus`,
                {...formData, status: 1},
                {headers: {"Content-Type": "application/json"}}
            );

            switch (response.data?.status_code) {
                case 200:
                    setBureaus((prevBureaus) => [...prevBureaus, response.data?.details]);
                    toast({
                        title: "Success",
                        description: "Bureau created successfully!",
                        status: "success",
                        duration: 1500,
                        isClosable: true,
                    });
                    setSuccess("Bureau created successfully!");
                    setFormData({
                        bureau_name: "",
                        bureau_code: "",
                        email: "",
                        unit_id: "",
                    });
                    setTimeout(() => {
                        setOpen(false);
                    }, 500);
            
                case 204:
                    toast({
                        title: "Warning",
                        description: response?.details || "Already Exists!",
                        status: "success",
                        duration: 1500,
                        isClosable: true,
                    });
                    setOpen(false);
                    break;
            
                default:
                    break;
            }
            
        } catch (err) {
            console.error("API Error:", err.response ? err.response.data : err.message);
            toast({
                title: "Error",
                description: err.response?.data?.message || "Failed to create bureau",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        requestAnimationFrame(() => {
            createIcons({icons});
        });
    }, []);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button onClick={() => setOpen(true)} className="flex items-center">
                    <i data-lucide="landmark" className="w-4 h-4 mr-2"></i>
                    <span>Add Bureau</span>
                </Button>
            </SheetTrigger>

            <SheetContent className="bg-background flex flex-col w-full justify-start text-foreground">
                <SheetHeader>
                    <SheetTitle>Add Bureau</SheetTitle>
                    <SheetDescription>Fill in the Bureau details below.</SheetDescription>
                </SheetHeader>

                <div>
                    <div className="flex flex-col gap-1">
                        <Label htmlFor="bureau_name" className="font-bold md:text-sm">
                            Bureau Name <span className="text-red-500">*</span>
                        </Label>
                        <input
                            type="text"
                            id="bureau_name"
                            placeholder="Enter bureau name"
                            value={formData.bureau_name}
                            onChange={handleChange}
                            className="w-full h-[35px] p-2 border rounded bg-background text-foreground border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <Label htmlFor="bureau_code" className="font-bold md:text-sm">
                            Bureau Code <span className="text-red-500">*</span>
                        </Label>
                        <input
                            type="text"
                            id="bureau_code"
                            placeholder="Enter bureau code"
                            value={formData.bureau_code}
                            onChange={handleChange}
                            className="w-full h-[35px] p-2 border rounded bg-background text-foreground border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <Label htmlFor="email" className="font-bold md:text-sm">
                            Email ID
                        </Label>
                        <input
                            type="email"
                            id="email"
                            placeholder="Enter email"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full h-[35px] p-2 border rounded bg-background text-foreground border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor="unit_id" className="font-bold md:text-sm">
                            Unit <span className="text-red-500">*</span>
                        </Label>
                        <Select
                            id="unit_id"
                            value={formData.unit_id}
                            onValueChange={(value) => setFormData((prev) => ({...prev, unit_id: value}))}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select unit..."/>
                            </SelectTrigger>
                            <SelectContent>
                                <ScrollArea className="max-h-[250px] overflow-y-auto">
                                    {units.length > 0 ? (
                                        units.map((unit) => (
                                            <SelectItem key={unit.id} value={unit.id}>
                                                {unit.unit_name}
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <SelectItem disabled value="">
                                            No units available
                                        </SelectItem>
                                    )}
                                </ScrollArea>
                            </SelectContent>
                        </Select>

                    </div>

                    {success && <div className="text-green-500 text-sm">{success}</div>}

                    <div className="flex justify-end space-x-2 mt-4">
                        <Button onClick={handleSubmit} size="sm" disabled={loading}>
                            {loading ? "Saving..." : "Save"}
                        </Button>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
