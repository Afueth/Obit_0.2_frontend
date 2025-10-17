/*
 Created on 03-02-2025
 Project: frontend
 Author: Afueth Thomas
*/
import { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.jsx";
import UpdateBureauSheet from "@/components/Bureau/UpdateBureauSheet.jsx";
import DeleteBureauDialog from "@/components/Bureau/DeleteBureauDialog.jsx";
import CreateBureauSheet from "@/components/Bureau/CreateBureauSheet.jsx";
import LazyLoader from "@/utils/LazyLoader/LazyLoader.jsx";
import fetchAllUnits from "@/api/common/fetchAllUnit.jsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.jsx";

export default function Bureau() {
    const [bureaus, setBureaus] = useState([]);
    const [units, setUnits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [bureausResponse, unitsResponse] = await Promise.all([
                    axios.get(`${API_BASE_URL}/api/bureaus/`),
                    axios.get(`${API_BASE_URL}/api/units/`)
                ]);
                setBureaus(bureausResponse.data);
                setUnits(unitsResponse.data);
            } catch (err) {
                setError("Failed to fetch data");
                console.error("🚨 Error fetching data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const getUnitName = (unit_id) => {
        const unit = units.find((u) => u.id === unit_id);
        return unit ? unit.unit_name : "N/A";
    };

    const [allunits, setAllunits] = useState([]);
    const [selectedUnit, setSelectedUnit] = useState(null);

    useEffect(() => {
        const fetchUnits = async () => {
            try {
                const data = await fetchAllUnits();
                setAllunits(data?.data || []);
            } catch (error) {
                console.error("Error fetching districts:", error);
            }
        };
        fetchUnits();
    }, []);

    // ✅ Filter logic with "All" support
    const filteredBureaus = selectedUnit && selectedUnit !== "all"
        ? bureaus.filter((bureau) => bureau.unit_id === selectedUnit)
        : bureaus;

    return (
        <div className="w-full h-full bg-background rounded-lg p-2 flex flex-col">
            <div className="w-full h-[60px] flex gap-2 justify-end p-2">
                <div className="w-[310px] flex flex-row justify-center items-center gap-2">
                    <span className="text-primary font-bold w-[65px]">Filter : </span>
                    <Select onValueChange={(value) => setSelectedUnit(value)}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a unit" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All</SelectItem>
                            {allunits.map((unit) => (
                                <SelectItem key={unit.id} value={unit.id}>
                                    {unit.unit_name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <CreateBureauSheet setBureaus={setBureaus} />
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-full">
                    <LazyLoader />
                </div>
            ) : error ? (
                <div className="text-red-500 text-center">{error}</div>
            ) : (
                <div className="w-full h-full p-4 bg-datatable rounded-lg">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="font-bold">Id</TableHead>
                                <TableHead className="font-bold">Bureau</TableHead>
                                <TableHead className="font-bold">Bureau Code</TableHead>
                                <TableHead className="font-bold">Email</TableHead>
                                <TableHead className="font-bold">Unit Name</TableHead>
                                <TableHead className="font-bold">Status</TableHead>
                                <TableHead className="font-bold text-center">Action</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {filteredBureaus.map((bureau) => (
                                <TableRow key={bureau.id}>
                                    <TableCell>{bureau.id}</TableCell>
                                    <TableCell>{bureau.bureau_name}</TableCell>
                                    <TableCell>{bureau.bureau_code}</TableCell>
                                    <TableCell>{bureau.email}</TableCell>
                                    <TableCell>{getUnitName(bureau.unit_id)}</TableCell>

                                    <TableCell>
                                        <span
                                            className={`px-2 py-1 rounded text-white text-sm font-semibold ${
                                                bureau.status === 1 ? "bg-green-500" : "bg-red-500"
                                            }`}
                                        >
                                            {bureau.status === 1 ? "Active" : "Inactive"}
                                        </span>
                                    </TableCell>

                                    <TableCell className="items-center justify-center flex space-x-2">
                                        <UpdateBureauSheet bureau={bureau} setBureaus={setBureaus} />
                                        <DeleteBureauDialog bureauId={bureau.id} setBureaus={setBureaus} />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}
        </div>
    );
}
