/*
 Created on 05-02-2025
 Project: frontend
 Author: Afueth Thomas
*/
import {useState, useEffect, useRef} from "react";
import {Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription} from "@/components/ui/sheet";
import {Button} from "@/components/ui/button";
import {EditIcon} from "lucide-react";
import {API_BASE_URL} from "@/configs/config.jsx";
import {Input} from "@/components/ui/input.jsx";
import {Label} from "@/components/ui/label.jsx";
import axios from "axios";
import {toast} from "@/hooks/use-toast.jsx";
import {ScrollArea} from "@/components/ui/scroll-area.jsx";

// eslint-disable-next-line react/prop-types
export default function UpdateUserSheet({user}) {
    const [userData, setUserData] = useState({
        id: user.id || "",
        firstname: user.firstname || "",
        lastname: user.lastname || "",
        employee_id: user.employee_id || "",
        username: user.username || "",
        unit: user.unit || "",
        role: user.role || "",
        bureau: user.bureau || "",
        status: user.status === 1 ? "Active" : "Inactive",
    });
    const [units, setUnits] = useState([]);
    const [bureaus, setBureaus] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [passwordData, setPasswordData] = useState({
        newPassword: "",
        confirmPassword: "",
    });
    useEffect(() => {
        setUserData({
            id: user.id || "",
            firstname: user.firstname || "",
            lastname: user.lastname || "",
            employee_id: user.employee_id || "",
            username: user.username || "",
            unit: user.unit || "",
            role: user.role || "",
            bureau: user.bureau || "",
            status: user.status === 1 ? "Active" : "Inactive",
        });
    }, [user]);
    const fetchDropdownData = async () => {
        try {
            const [unitsRes, bureausRes, rolesRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/units/`),
                fetch(`${API_BASE_URL}/api/bureaus/`),
                fetch(`${API_BASE_URL}/api/fetch_roles`),
            ]);
            if (!unitsRes.ok || !bureausRes.ok || !rolesRes.ok) {
                throw new Error("Failed to fetch dropdown data");
            }
            const unitsData = await unitsRes.json();
            const bureausData = await bureausRes.json();
            let rolesData = await rolesRes.json();
            if (Array.isArray(rolesData)) {
                setRoles(rolesData);
            } else if (rolesData && typeof rolesData === 'object' && 'data' in rolesData) {
                setRoles(rolesData.data || []);
            } else {
                setRoles([]);
            }
            setUnits(Array.isArray(unitsData) ? unitsData : []);
            setBureaus(Array.isArray(bureausData) ? bureausData : []);
        } catch (error) {
            toast.error(error.message);
            setRoles([]);
            setUnits([]);
            setBureaus([]);
        }
    };
    const hasFetchedRef = useRef(false);

    useEffect(() => {
        if (!hasFetchedRef.current) {
            fetchDropdownData();
            hasFetchedRef.current = true;
        }
    }, []);

    const handleChange = (e) => {
        const {name, value} = e.target;
        if (name === "employee_id") {
            const parsedValue = value ? parseInt(value, 10) : "";
            setUserData(prev => ({
                ...prev,
                [name]: isNaN(parsedValue) ? "" : parsedValue,
            }));
        } else if (name === "status") {
            setUserData(prev => ({
                ...prev,
                [name]: value,
            }));
        } else if (name === "unit" || name === "bureau" || name === "role") {
            const parsedValue = value ? parseInt(value, 10) : "";
            setUserData(prev => ({
                ...prev,
                [name]: isNaN(parsedValue) ? "" : parsedValue,
            }));
        } else {
            setUserData(prev => ({
                ...prev,
                [name]: value,
            }));
        }
    };
    const handlePasswordChange = (e) => {
        const {name, value} = e.target;
        setPasswordData(prev => ({
            ...prev,
            [name]: value,
        }));
    };
    const handleUpdate = async () => {
        if (!userData.firstname || !userData.lastname || !userData.username || !userData.employee_id || !userData.unit || !userData.role) {
            toast.error("Please fill in all required fields");
            return;
        }
        const statusValue = userData.status === "Active" ? 1 : 0;
        const payload = {
            firstname: userData.firstname,
            lastname: userData.lastname,
            employee_id: parseInt(userData.employee_id),
            username: userData.username,
            unit: userData.unit ? parseInt(userData.unit) : null,
            role: userData.role ? parseInt(userData.role) : null,
            bureau: userData.bureau ? parseInt(userData.bureau) : null,
            status: statusValue,

        };
        setLoading(true);
        try {
            const response = await axios.put(`${API_BASE_URL}/api/update_users/${userData.id}`, payload);
            if (response.data.status_code === 200) {
                toast({
                    title: "Success",
                    description: response?.data?.details || "",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
                setPasswordData({newPassword: "", confirmPassword: ""});
                setTimeout(() => {
                    window.location.reload();
                }, 1500);

            }
            if (response.data.status_code === 500) {
                toast({
                    title: "Error",
                    description: response?.data?.details || "",
                    status: "Error",
                    duration: 3000,
                    isClosable: true,
                });
            }
            setShowPasswordForm(false);
            setPasswordData({newPassword: "", confirmPassword: ""});
        } catch (error) {
            toast.error(`Failed to update user: ${error.response?.data || error.message}`);
        } finally {
            setLoading(false);
        }
    };
    const handleUpdatePassword = async () => {
        if (!passwordData.newPassword || !passwordData.confirmPassword) {
            toast.error("Please fill in both password fields");
            return;
        }
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error("Passwords do not match!");
            return;
        }
        setLoading(true);
        try {
            const response = await axios.put(`${API_BASE_URL}/api/update_password/${userData.id}`, {
                new_password: passwordData.newPassword,
                confirm_password: passwordData.confirmPassword
            });
            if (response.data.status_code === 200) {
                toast({
                    title: "Success",
                    description: response?.data?.details || "",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
                setPasswordData({newPassword: "", confirmPassword: ""});
                setTimeout(() => {
                    window.location.reload();
                }, 1500);

            }
            if (response.data.status_code === 500) {
                toast({
                    title: "Error",
                    description: response?.data?.details || "",
                    status: "Error",
                    duration: 3000,
                    isClosable: true,
                });
            }


        } catch (error) {
            toast.error(`Failed to update password: ${error.response?.data?.detail || error.message}`);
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
                    <EditIcon className="w-4 h-4 mr-2"/>
                    Edit
                </Button>
            </SheetTrigger>
            <SheetContent
                side="right"
                className="bg-background text-foreground max-w-md w-full h-screen p-4"
            >
                <SheetHeader>
                    <SheetTitle>Update User</SheetTitle>
                    <SheetDescription>Modify the user details below.</SheetDescription>
                </SheetHeader>
                <ScrollArea className="max-h-[75vh] pr-2">
                    <div className="mt-4 space-y-4 h-[65vh]">
                        <div className="flex flex-col gap-1 w-full">
                        <Label htmlFor="unit_code" className="font-bold md:text-sm">First Name <span
                            className="text-red-500">*</span></Label>
                        <Input
                            type="text"
                            name="firstname"
                            value={userData.firstname || ""}
                            onChange={handleChange}
                            placeholder="First Name"
                            className="w-full p-2 border rounded bg-background text-foreground border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm"
                            required
                        />
                    </div>
                    <div className="flex flex-col gap-1 w-full">
                        <Label htmlFor="unit_code" className="font-bold md:text-sm">Last Name <span
                            className="text-red-500">*</span></Label>
                        <Input
                            type="text"
                            name="lastname"
                            value={userData.lastname || ""}
                            onChange={handleChange}
                            placeholder="Last Name"
                            className="w-full p-2 border rounded bg-background text-foreground border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm"
                            required
                        />
                    </div>
                    <div className="flex flex-col gap-1 w-full">
                        <Label htmlFor="unit_code" className="font-bold md:text-sm">Employee ID <span
                            className="text-red-500">*</span></Label>
                        <Input
                            type="number"
                            name="employee_id"
                            value={userData.employee_id || ""}
                            onChange={handleChange}
                            placeholder="Employee ID"
                            className="w-full p-2 border rounded bg-background text-foreground border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm"
                            required
                        />
                    </div>
                    <div className="flex flex-col gap-1 w-full">
                        <Label htmlFor="unit_code" className="font-bold md:text-sm">Username <span
                            className="text-red-500">*</span></Label>
                        <Input
                            type="text"
                            name="username"
                            value={userData.username || ""}
                            onChange={handleChange}
                            placeholder="User Name"
                            className="w-full p-2 border rounded bg-background text-foreground border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm"
                            required
                        />
                    </div>
                    <div className="flex flex-col gap-1 w-full">
                        <Label htmlFor="unit_code" className="font-bold md:text-sm">Select Units <span
                            className="text-red-500">*</span></Label>
                        <select
                            name="unit"
                            value={userData.unit || ""}
                            onChange={handleChange}
                            className="w-full p-2 border rounded bg-background text-foreground border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm"
                        >
                            <option value="">Select Unit</option>
                            {units.map(unit => (
                                <option key={unit.id} value={unit.id}>{unit.unit_name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1 w-full">
                        <Label htmlFor="unit_code" className="font-bold md:text-sm">Select Roles <span
                            className="text-red-500">*</span></Label>
                        <select
                            name="role"
                            value={userData.role || ""}
                            onChange={handleChange}
                            className="w-full p-2 border rounded bg-background text-foreground border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm"
                        >
                            <option value="">Select Role</option>
                            {Array.isArray(roles) ? (
                                roles.map(role => (
                                    <option key={role.id} value={role.id}>{role.group_name}</option>
                                ))
                            ) : (
                                <option value="">No roles available</option>
                            )}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1 w-full">
                        <Label htmlFor="unit_code" className="font-bold md:text-sm">Select Bureau <span
                            className="text-red-500">*</span></Label>
                        <select
                            name="bureau"
                            value={userData.bureau || ""}
                            onChange={handleChange}
                            className="w-full p-2 border rounded bg-background text-foreground border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm"
                        >
                            <option value="">Select Bureau</option>
                            {bureaus.map(bureau => (
                                <option key={bureau.id} value={bureau.id}>{bureau.bureau_name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1 w-full">
                        <Label htmlFor="unit_code" className="font-bold md:text-sm">Status<span
                            className="text-red-500">*</span></Label>
                        <select
                            name="status"
                            value={userData.status}
                            onChange={handleChange}
                            className="w-full p-2 border rounded bg-background text-foreground border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm"
                        >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                    <Button
                        variant="outline"
                        onClick={() => setShowPasswordForm(true)}
                        className="w-[200px] bg-primary text-primary-foreground hover:text-primary-foreground"
                    >
                        Update Password
                    </Button>
                    {showPasswordForm && (
                        <div className="mt-4 space-y-4">
                            <div className="flex flex-col gap-1 w-full">
                                <Label htmlFor="unit_code" className="font-bold md:text-sm">Password <span
                                    className="text-red-500">*</span></Label>
                                <Input
                                    type="password"
                                    name="newPassword"
                                    value={passwordData.newPassword}
                                    onChange={handlePasswordChange}
                                    placeholder="Enter New Password"
                                    className="w-full p-2 border rounded bg-background text-foreground border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm"
                                    required
                                />
                            </div>
                            <div className="flex flex-col gap-1 w-full">
                                <Label htmlFor="unit_code" className="font-bold md:text-sm">Confirm Password <span
                                    className="text-red-500">*</span></Label>
                                <Input
                                    type="password"
                                    name="confirmPassword"
                                    value={passwordData.confirmPassword}
                                    onChange={handlePasswordChange}
                                    placeholder="Confirm Password"
                                    className="w-full p-2 border rounded bg-background text-foreground border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm"
                                    required
                                />
                            </div>
                            <div className="flex justify-end space-x-2">
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setShowPasswordForm(false);
                                        setPasswordData({newPassword: "", confirmPassword: ""});
                                    }}
                                    className="sm:text-sm"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleUpdatePassword}
                                    disabled={loading}
                                    className="sm:text-sm"
                                >
                                    {loading ? "Updating..." : "Save Password"}
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
                <div className="fixed bottom-4 right-4">
                    <Button
                        onClick={handleUpdate}
                        disabled={loading}
                        className="w-32 sm:w-40 sm:text-sm"
                    >
                        {loading ? "Updating..." : "Update"}
                    </Button>
                </div>
                </ScrollArea>
            </SheetContent>
        </Sheet>
    );
}