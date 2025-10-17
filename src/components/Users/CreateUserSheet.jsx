/*
 Created on 03-02-2025
 Project: frontend
 Author: Afueth Thomas
 Updated By: Donis Abraham
*/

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
import { UserPlus } from "lucide-react";
import { API_BASE_URL } from "@/configs/config";
import { toast } from "react-toastify";
import { Input } from "@/components/ui/input.jsx";
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label.jsx";
import { ScrollArea } from "@/components/ui/scroll-area.jsx";

export default function CreateUserSheet({ addUser }) {
    const [roles, setRoles] = useState([]);
    const [units, setUnits] = useState([]);
    const [bureaus, setBureaus] = useState([]);
    const [filteredBureaus, setFilteredBureaus] = useState([]);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);

    const [formData, setFormData] = useState({
        firstname: "",
        lastname: "",
        employee_id: "",
        username: "",
        password: "",
        confirmPassword: "",
        role: "",
        unit: "",
        bureau: "",
    });

    useEffect(() => {
        const fetchDropdownData = async () => {
            try {
                const [rolesRes, bureausRes, unitsRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/api/fetch_roles`),
                    fetch(`${API_BASE_URL}/api/bureaus`),
                    fetch(`${API_BASE_URL}/api/units`),
                ]);

                if (!rolesRes.ok || !bureausRes.ok || !unitsRes.ok) {
                    throw new Error("Failed to fetch dropdown data");
                }

                const rolesData = await rolesRes.json();
                const bureausData = await bureausRes.json();
                const unitsData = await unitsRes.json();

                setRoles(rolesData.data || rolesData || []);
                setBureaus(bureausData.data || bureausData || []);
                setUnits(unitsData.data || unitsData || []);
            } catch (error) {
                toast.error(error.message);
            }
        };

        fetchDropdownData();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevState) => ({
            ...prevState,
            [name]: value,
        }));

        if (name === "unit") {
            const selectedUnitId = parseInt(value, 10);
            const filtered = bureaus.filter(
                (bureau) => bureau.unit_id === selectedUnitId
            );
            setFilteredBureaus(filtered);
            setFormData((prevState) => ({
                ...prevState,
                bureau: "",
            }));
        }
    };

    const handleSubmit = async () => {
        if (formData.password !== formData.confirmPassword) {
            toast.error("Passwords do not match!");
            return;
        }

        const payload = {
            firstname: formData.firstname,
            lastname: formData.lastname,
            employee_id: parseInt(formData.employee_id),
            username: formData.username,
            password: formData.password,
            role: parseInt(formData.role),
            unit: parseInt(formData.unit),
            bureau: parseInt(formData.bureau),
            status: 1,
        };

        console.log("Sending Payload:", payload);

        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/create_user`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error("Failed to create user");
            }

            const newUser = await response.json();
            toast.success("User created successfully!");
            addUser(newUser);
            setFormData({
                firstname: "",
                lastname: "",
                employee_id: "",
                username: "",
                password: "",
                confirmPassword: "",
                role: "",
                unit: "",
                bureau: "",
            });
            setFilteredBureaus([]);
            setOpen(false);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button onClick={() => setOpen(true)}>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Add User
                </Button>
            </SheetTrigger>

            <SheetContent side="right" className="bg-background text-foreground p-6">
                <SheetHeader>
                    <SheetTitle>Add New User</SheetTitle>
                    <SheetDescription>Fill in the user details below.</SheetDescription>
                </SheetHeader>
                <ScrollArea className="max-h-[75vh] pr-2">
                <div className="mt-4 space-y-4 h-[65vh]">
                        <div className="flex flex-col gap-1 w-full">
                            <Label htmlFor="firstname" className="font-bold md:text-sm">
                                First Name <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                type="text"
                                name="firstname"
                                value={formData.firstname}
                                onChange={handleChange}
                                placeholder="First Name"
                                className="w-full p-2 border rounded"
                            />
                        </div>

                        <div className="flex flex-col gap-1 w-full">
                            <Label htmlFor="lastname" className="font-bold md:text-sm">
                                Last Name <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                type="text"
                                name="lastname"
                                value={formData.lastname}
                                onChange={handleChange}
                                placeholder="Last Name"
                                className="w-full p-2 border rounded"
                            />
                        </div>

                        <div className="flex flex-col gap-1 w-full">
                            <Label htmlFor="employee_id" className="font-bold md:text-sm">
                                Employee ID <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                type="text"
                                name="employee_id"
                                value={formData.employee_id}
                                onChange={handleChange}
                                placeholder="Employee ID"
                                className="w-full p-2 border rounded"
                            />
                        </div>

                        <div className="flex flex-col gap-1 w-full">
                            <Label htmlFor="username" className="font-bold md:text-sm">
                                Username <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                placeholder="User Name"
                                className="w-full p-2 border rounded"
                            />
                        </div>

                        <div className="flex flex-col gap-1 w-full">
                            <Label htmlFor="password" className="font-bold md:text-sm">
                                Password <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Password"
                                className="w-full p-2 border rounded"
                            />
                        </div>

                        <div className="flex flex-col gap-1 w-full">
                            <Label htmlFor="confirmPassword" className="font-bold md:text-sm">
                                Confirm Password <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm Password"
                                className="w-full p-2 border rounded"
                            />
                        </div>

                        <div className="flex flex-col gap-1 w-full">
                            <Label htmlFor="role" className="font-bold md:text-sm">
                                Roles <span className="text-red-500">*</span>
                            </Label>
                            <Select
                                name="role"
                                value={formData.role}
                                onValueChange={(value) =>
                                    handleChange({ target: { name: "role", value } })
                                }
                                className="w-full"
                            >
                                <SelectTrigger className="w-full p-2 border rounded">
                                    <SelectValue placeholder="Select Role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <ScrollArea className="max-h-60">
                                        {roles.map((role) => (
                                            <SelectItem key={role.id} value={role.id}>
                                                {role.group_name}
                                            </SelectItem>
                                        ))}
                                    </ScrollArea>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex flex-col gap-1 w-full">
                            <Label htmlFor="unit" className="font-bold md:text-sm">
                                Select Unit <span className="text-red-500">*</span>
                            </Label>
                            <Select
                                name="unit"
                                value={formData.unit}
                                onValueChange={(value) =>
                                    handleChange({ target: { name: "unit", value } })
                                }
                                className="w-full"
                            >
                                <SelectTrigger className="w-full p-2 border rounded">
                                    <SelectValue placeholder="Select Unit" />
                                </SelectTrigger>
                                <SelectContent>
                                    <ScrollArea className="max-h-60">
                                        {units.map((unit) => (
                                            <SelectItem key={unit.id} value={unit.id}>
                                                {unit.unit_name}
                                            </SelectItem>
                                        ))}
                                    </ScrollArea>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex flex-col gap-1 w-full">
                            <Label htmlFor="bureau" className="font-bold md:text-sm">
                                Select Bureau <span className="text-red-500">*</span>
                            </Label>
                            <Select
                                name="bureau"
                                value={formData.bureau}
                                onValueChange={(value) =>
                                    handleChange({ target: { name: "bureau", value } })
                                }
                                disabled={!formData.unit}
                                className="w-full"
                            >
                                <SelectTrigger className="w-full p-2 border rounded">
                                    <SelectValue placeholder="Select Bureau" />
                                </SelectTrigger>
                                <SelectContent>
                                    <ScrollArea className="max-h-60">
                                        {filteredBureaus.map((bureau) => (
                                            <SelectItem key={bureau.id} value={bureau.id}>
                                                {bureau.bureau_name}
                                            </SelectItem>
                                        ))}
                                    </ScrollArea>
                                </SelectContent>
                            </Select>
                        </div>

                    <div className="flex justify-end space-x-2 mt-4">
                        <Button variant="outline" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSubmit} disabled={loading}>
                            {loading ? "Saving..." : "Save"}
                        </Button>
                    </div>
                </div>
                </ScrollArea>

            </SheetContent>
        </Sheet>
    );
}
