
import { useState } from "react"
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { toast } from "react-toastify";
import { Trash2 } from "lucide-react";
import { API_BASE_URL } from "@/configs/config.jsx";
import axios from "axios";

export default function DeleteDialog({ placeId, onDelete }) {
    const [open, setOpen] = useState(false)

    const handleDelete = async () => {
        try {
            const response = await axios.delete(`${API_BASE_URL}/api/places/${placeId}`, {
                headers: {
                    "Content-Type": "application/json",
                },
            });

            if (!response.data) {
                throw new Error("Failed to delete place.")
            }

            onDelete(placeId)
            toast.success("Place deleted successfully.")
            window.location.reload()
        } catch (err) {
            toast.error(err.message || "Error deleting place.")
        } finally {
            setOpen(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="destructive" size="icon"
                >
                    <Trash2 className="w-4 h-4" />
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Are you sure?</DialogTitle>
                </DialogHeader>
                <p>This action cannot be undone. Do you really want to delete this place?</p>
                <DialogFooter>
                    <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="destructive" onClick={handleDelete}>Delete</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}