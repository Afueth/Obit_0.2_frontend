import {useState, useEffect} from "react";
import {Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription} from "@/components/ui/sheet";
import {Button} from "@/components/ui/button";
import {EditIcon} from "lucide-react";
import {Label} from "@/components/ui/label";
import {Input} from "@/components/ui/input.jsx";
import {Switch} from "@/components/ui/switch.jsx";
import {API_BASE_URL} from "@/configs/config.jsx";

export default function UpdateUnitSheet({unit, setUnits}) {
    const [formData, setFormData] = useState({
        unit_name: "",
        unit_code: "",
        unit_mail: "",
        edition_tag: "",
        editions: "",
        status: 1,
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isChecked, setIsChecked] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (unit && unit.id) {
            setFormData({
                unit_name: unit.unit_name || "",
                unit_code: unit.unit_code || "",
                unit_mail: unit.unit_mail || "",
                edition_tag: unit.edition_tag || "",
                editions: unit.editions || "",
                status: unit.status || 0,
            });
            setIsChecked(unit.status === 1);
        }
    }, [unit]);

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
        if (!formData.unit_name || !formData.unit_code || !formData.unit_mail || !formData.edition_tag || !formData.editions) {
            setError("All fields are required.");
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/api/units/${unit.id}/`, {
                method: "PUT",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    ...formData,
                    editions: parseInt(formData.editions, 10),
                    status: isChecked ? 1 : 0,
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to update unit");
            }

            const updatedUnit = await response.json();
            setUnits((prevUnits) => prevUnits.map((u) => (u.id === unit.id ? updatedUnit : u)));

            setOpen(false);

        } catch (err) {
            setError(err.message);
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
                    <SheetTitle>Update Unit</SheetTitle>
                    <SheetDescription>Update the unit details below.</SheetDescription>
                </SheetHeader>
                <div>
                    <Label>Unit Name</Label>
                    <Input id="unit_name" value={formData.unit_name} onChange={handleChange} required/>

                    <Label>Unit Code</Label>
                    <Input id="unit_code" value={formData.unit_code} onChange={handleChange} required/>

                    <Label>Email</Label>
                    <Input id="unit_mail" value={formData.unit_mail} onChange={handleChange} required/>

                    <Label>Edition Tag</Label>
                    <Input id="edition_tag" value={formData.edition_tag} onChange={handleChange} required/>

                    <Label>Editions</Label>
                    <Input type="number" id="editions" value={formData.editions} onChange={handleChange} required/>

                    <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center space-x-2">
                            <Label>Active</Label>
                            <Switch checked={isChecked} onCheckedChange={handleStatusChange}/>
                        </div>
                        <Button type="submit" size="sm" disabled={loading} onClick={handleSubmit}>{loading ? "Saving..." : "Save"}</Button>
                    </div>

                    {error && <div className="text-red-500 text-sm">{error}</div>}
                </div>
            </SheetContent>
        </Sheet>
    );
}
