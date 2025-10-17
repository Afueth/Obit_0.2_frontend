/*
 Created on 05-02-2025
 Project: frontend
 Author: Donis Abraham | Afueth Thomas
*/

import { useState } from "react";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { API_BASE_URL } from "@/configs/config.jsx"; //  Import API Base URL

export default function DeleteUnitDialog({ unitId, setUnits }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [open, setOpen] = useState(false);

    // Handle Delete Unit
    const handleDelete = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_BASE_URL}/api/units/${unitId}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                throw new Error("Failed to delete unit");
            }

            //  Update parent state to remove the deleted unit
            setUnits((prevUnits) => prevUnits.filter((unit) => unit.id !== unitId));

            //  Close modal
            setOpen(false);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm" variant="outlined" className="text-primary border-2 border-primary bg-transparent hover:scale-105 hover:text-primary font-bold">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                </Button>
            </DialogTrigger>

            <DialogContent className="bg-background text-foreground">
                <DialogHeader>
                    <DialogTitle>Confirm Delete</DialogTitle>
                    <DialogDescription>
                        This action cannot be undone. This will permanently delete this unit and remove unit metadata from our servers.
                    </DialogDescription>
                </DialogHeader>

                {/*  Show error message if delete fails */}
                {error && <div className="text-red-500 text-sm">{error}</div>}

                <DialogFooter className="flex justify-end space-x-2 mt-4">
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="destructive" onClick={handleDelete} disabled={loading}>
                        {loading ? "Deleting..." : "Delete"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
