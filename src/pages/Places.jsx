import { useState, useEffect, useMemo } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import CreatePlaceSheet from "@/components/Places/CreatePlacesSheet";
import UpdatePlaceSheet from "@/components/Places/UpdatePlaceSheet";
import DeleteDialog from "@/components/Places/DeletePlaceSheet";
import FetchPlaceDistrict from "@/api/manorama/fetchPlaceDistrict";
import { Button } from "@/components/ui/button";
import { Search, Pencil, Trash2 } from "lucide-react";
import { toast } from "react-toastify";

export default function Places() {
    const [searchQuery, setSearchQuery] = useState("");
    const [places, setPlaces] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const placesPerPage = 12;

    useEffect(() => {
        let isMounted = true;
        const fetchData = async () => {
            try {
                const response = await FetchPlaceDistrict();
                if (isMounted) {
                    if (response.status_code === 200) {
                        setPlaces(response.data || []);
                    } else {
                        throw new Error("Failed to fetch places");
                    }
                }
            } catch (err) {
                if (isMounted) console.log(err.message);
            }
        };
        fetchData();
        return () => {
            isMounted = false;
        };
    }, []);

    const filteredPlaces = useMemo(() => {
        return places.filter(
            (place) =>
                place.place_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                place.district_name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [places, searchQuery]);

    const totalPages = Math.ceil(filteredPlaces.length / placesPerPage);
    const indexOfLastPlace = currentPage * placesPerPage;
    const indexOfFirstPlace = indexOfLastPlace - placesPerPage;
    const currentPlaces = filteredPlaces.slice(indexOfFirstPlace, indexOfLastPlace);

    return (
        <div className="w-full h-full bg-background rounded-lg p-2 flex flex-col">
            <div className="w-full h-[60px] flex justify-between p-2">
                <div className="relative w-[350px]">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <Search className="w-5 h-5 text-muted-foreground" />
                    </span>
                    <Input
                        type="text"
                        placeholder="Search places..."
                        aria-label="Search places"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="pl-10 pr-4 py-3 border border-border bg-background text-sm text-secondary-foreground rounded-full shadow-sm focus:ring-2 focus:ring-primary focus:outline-none w-full"
                    />
                </div>
                <CreatePlaceSheet setplaces={setPlaces} />
            </div>

            <div className="w-full h-full p-4 bg-datatable rounded-lg flex flex-col items-center">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="font-bold">#</TableHead>
                            <TableHead className="font-bold">Name (Malayalam)</TableHead>
                            <TableHead className="font-bold">District</TableHead>
                            <TableHead className="font-bold">Actions</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {currentPlaces.length > 0 ? (
                            currentPlaces.map((place, index) => (
                                <TableRow key={place.id}>
                                    <TableCell>{indexOfFirstPlace + index + 1}</TableCell>
                                    <TableCell>{place.place_name}</TableCell>
                                    <TableCell>{place.district_name}</TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            <UpdatePlaceSheet
                                                place={place.place_name}
                                                district={place.d_id}
                                                id={place.id}
                                                setplaces={setPlaces}
                                            />

                                            <DeleteDialog placeId={place.id} onDelete={(deletedId) => setPlaces(prev => prev.filter(p => p.id !== deletedId))} />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan="4" className="text-center py-4">
                                    No matching records found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>

                {totalPages > 1 && (
                    <div className="flex justify-center space-x-2 mt-4">
                        <Button
                            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                        >
                            Previous
                        </Button>
                        <span className="text-lg font-medium">
                            Page {currentPage} of {totalPages}
                        </span>
                        <Button
                            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                        >
                            Next
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
