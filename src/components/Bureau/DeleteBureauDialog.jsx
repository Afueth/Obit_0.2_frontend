import { useState, useEffect } from "react";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { API_BASE_URL } from "@/configs/config.jsx";

export default function DeleteBureauDialog({ bureauId, setBureaus }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [open, setOpen] = useState(false);

    const handleDelete = async () => {
        if (!bureauId) {
            setError("Invalid Bureau ID");
            console.error("🚨 Bureau ID is invalid:", bureauId);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_BASE_URL}/api/bureaus/${bureauId}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                throw new Error(`Failed to delete bureau (Status: ${response.status})`);
            }

            setBureaus((prevBureaus) => prevBureaus.filter((bureau) => bureau.id !== bureauId));

            setOpen(false);
        } catch (err) {
            setError(err.message);
            console.error("🚨 Delete Bureau Error:", err.message);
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
                        This action cannot be undone. This will permanently delete this bureau.
                    </DialogDescription>
                </DialogHeader>

                {error && <div className="text-red-500 text-sm">{error}</div>}

                <DialogFooter className="flex justify-end space-x-2 mt-4">
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="destructive" onClick={handleDelete} disabled={loading || !bureauId}>
                        {loading ? "Deleting..." : "Delete"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
