/*
 Created on 05-02-2025
 Project: frontend
 Author: Donis Abraham | Afueth Thomas
*/

import {useEffect, useState} from "react";
import {Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription} from "@/components/ui/sheet";
import {Button} from "@/components/ui/button";
import {createIcons, icons} from "lucide";
import {Label} from "@/components/ui/label";
import {Input} from "@/components/ui/input.jsx";
import AddNewUnit from "@/api/units/addNewUnits.jsx";
import {toast} from "@/hooks/use-toast.jsx";

export default function CreateUnitSheet({setUnits,fetchUnitsFunct}) {
    const [formData, setFormData] = useState({
        unit_name: "",
        unit_code: "",
        unit_mail: "",
        edition_tag: "",
        editions: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [open, setOpen] = useState(false);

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
        setError("");

        try {
            const response = await AddNewUnit(formData);
            const statusCode = response?.status_code
            switch (statusCode) {
                case 200:
                    fetchUnitsFunct()
                    toast({
                        title: "Success",
                        description: "New unit added successfully!",
                        status: "success",
                        duration: 3000,
                    });
                    break;

                case 208:
                    toast({
                        title: "Info",
                        description: response?.detail || "Unit code already exists.",
                        status: "info",
                        duration: 3000,
                    });
                    break;

                default:
                    throw new Error(response?.detail || "Unexpected response from server");
            }
            const newUnit = await response?.data;
            setUnits((prevUnits) => [...prevUnits, newUnit]);

            setFormData({
                unit_name: "",
                unit_code: "",
                unit_mail: "",
                edition_tag: "",
                editions: "",
            });

            setOpen(false);

        } catch (err) {
            setError(err.message);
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
                <Button onClick={() => setOpen(true)}>
                    <i data-lucide="building-2" className="w-4 h-4 mr-2"></i>
                    <span>Add Unit</span>
                </Button>
            </SheetTrigger>

            <SheetContent side="right" className="bg-background text-foreground">
                <SheetHeader>
                    <SheetTitle>Add New Unit</SheetTitle>
                    <SheetDescription>Fill in the unit details below.</SheetDescription>
                </SheetHeader>

                <div>
                    <div className="w-full flex flex-row gap-2 justify-between">
                        <div className="flex flex-col gap-1 w-1/2">
                            <Label htmlFor="unit_code" className="font-bold md:text-sm">Unit Code <span
                                className="text-red-500">*</span></Label>
                            <Input type="text" id="unit_code" placeholder="Unit Code" value={formData.unit_code}
                                   onChange={handleChange} required/>
                        </div>
                        <div className="flex flex-col gap-1 w-1/2">
                            <Label htmlFor="unit_name" className="font-bold md:text-sm">Unit Name <span
                                className="text-red-500">*</span></Label>
                            <Input type="text" id="unit_name" placeholder="Unit Name" value={formData.unit_name}
                                   onChange={handleChange} required/>
                        </div>
                    </div>

                    <div className="flex flex-col gap-1">
                        <Label htmlFor="unit_mail" className="font-bold md:text-sm">Email ID <span
                            className="text-red-500">*</span></Label>
                        <Input type="email" id="unit_mail" placeholder="email@example.com" value={formData.unit_mail}
                               onChange={handleChange} required/>
                    </div>

                    <div className="w-full flex flex-row gap-1 items-center">
                        <div className="flex flex-col gap-1 w-1/2">
                            <Label htmlFor="edition_tag" className="font-bold md:text-sm">Edition Tag <span
                                className="text-red-500">*</span></Label>
                            <Input type="text" id="edition_tag" placeholder="KTM-ED-01" value={formData.edition_tag}
                                   onChange={handleChange} required/>
                        </div>
                        <div className="flex flex-col gap-1 w-1/2">
                            <Label htmlFor="editions" className="font-bold md:text-sm">Editions <span
                                className="text-red-500">*</span></Label>
                            <Input type="number" id="editions" placeholder="1" value={formData.editions}
                                   onChange={handleChange} required/>
                        </div>
                    </div>

                    {error && <div className="text-red-500 text-sm">{error}</div>}

                    <div className="flex justify-end space-x-2 mt-4">
                        <Button type="submit" size="sm" className="hover:scale-105 flex items-center" onClick={handleSubmit}
                                disabled={loading}>
                            {loading ? "Saving..." : "Save"}
                        </Button>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
