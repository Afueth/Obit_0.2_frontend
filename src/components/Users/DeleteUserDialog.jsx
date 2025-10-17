/*
 Created on [Date]
 Project: frontend
 Author: Afueth Thomas
*/

import { useState } from "react";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { API_BASE_URL } from "@/configs/config.jsx";
import { toast } from "react-toastify";

export default function DeleteUserDialog({ userId, setUsers }) {
    const [open, setOpen] = useState(false); // State to control dialog open/close
    const [loading, setLoading] = useState(false);

    const handleDelete = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Failed to delete user: ${errorText}`);
            }

            toast.success("✅ User deleted successfully!");
            setUsers(prevUsers => prevUsers.filter(user => user.id !== userId)); // Update table by removing the deleted user
            setOpen(false); // Close the dialog after successful deletion

        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    size="sm"
                    variant="outlined"
                    className="text-primary border-2 border-primary bg-transparent hover:scale-105 hover:text-primary font-bold"
                    onClick={() => setOpen(true)} // Open dialog on button click
                >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                </Button>
            </DialogTrigger>

            <DialogContent className="bg-background text-foreground">
                <DialogHeader>
                    <DialogTitle>Confirm Delete</DialogTitle>
                    <DialogDescription>This action cannot be undone. This will permanently delete this user
                        and remove user metadata from our servers.</DialogDescription>
                </DialogHeader>

                <DialogFooter className="flex justify-end space-x-2 mt-4">
                    <Button
                        variant="outline"
                        onClick={() => setOpen(false)} // Close dialog on cancel
                        disabled={loading}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={handleDelete}
                        disabled={loading}
                    >
                        {loading ? "Deleting..." : "Delete"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}