/*
 Created on 03-02-2025
 Project: frontend
 Author: Donis Abraham | Afueth Thomas
*/

import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.jsx";
import CreateUnitSheet from "@/components/Units/CreateUnitSheet.jsx";
import UpdateUnitSheet from "@/components/Units/UpdateUnitSheet.jsx";
import DeleteUnitDialog from "@/components/Units/DeleteUnitDialog.jsx";
import { API_BASE_URL } from "@/configs/config.jsx";
import {Button} from "@/components/ui/button.jsx";

export default function Units() {
    const [units, setUnits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const unitsPerPage = 10;
    const totalPages = Math.ceil(units.length / unitsPerPage);
    const indexOfLastPlace = currentPage * unitsPerPage;
    const indexOfFirstPlace = indexOfLastPlace - unitsPerPage;
    const currentUnits = units.slice(indexOfFirstPlace, indexOfLastPlace);
    const fetchUnits = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/units/`);
            if (!response.ok) {
                throw new Error("Failed to fetch units");
            }
            const data = await response.json();
            setUnits(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUnits();
    }, []);

    return (
        <div className="w-full h-full bg-background rounded-lg p-2 flex flex-col">
            <div className="w-full h-[60px] flex justify-end p-2">
                <CreateUnitSheet setUnits={setUnits} fetchUnitsFunct = {fetchUnits} />
            </div>
            <div className="w-full h-full p-4 bg-datatable rounded-lg">
                {loading ? (
                    <div className="text-center py-4">Loading units...</div>
                ) : error ? (
                    <div className="text-center text-red-500 py-4">Error: {error}</div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="font-bold">Id</TableHead>
                                <TableHead className="font-bold">Unit</TableHead>
                                <TableHead className="font-bold">Unit Code</TableHead>
                                <TableHead className="font-bold">Email</TableHead>
                                <TableHead className="font-bold">Edition</TableHead>
                                <TableHead className="font-bold">Status</TableHead>
                                <TableHead className="font-bold text-center">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {currentUnits.length > 0 ? (
                                currentUnits.map((unit) => (
                                    <TableRow key={unit.id}>
                                        <TableCell>{unit.id}</TableCell>
                                        <TableCell>{unit.unit_name}</TableCell>
                                        <TableCell>{unit.unit_code}</TableCell>
                                        <TableCell>{unit.unit_mail}</TableCell>
                                        <TableCell>{unit.editions}</TableCell>
                                        <TableCell>
                    <span
                        className={`px-2 py-1 rounded text-white text-sm font-semibold ${
                            unit.status === 1 ? "bg-green-500" : "bg-red-500"
                        }`}
                    >
                        {unit.status === 1 ? "Active" : "Inactive"}
                    </span>
                                        </TableCell>
                                        <TableCell className="items-center justify-center flex space-x-2">
                                            <UpdateUnitSheet unit={unit} setUnits={setUnits} />
                                            <DeleteUnitDialog unitId={unit.id} setUnits={setUnits} />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan="8" className="text-center py-4">
                                        No matching records found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                )}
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
