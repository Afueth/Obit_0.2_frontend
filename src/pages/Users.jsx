import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.jsx";
import CreateUserSheet from "../components/Users/CreateUserSheet.jsx";
import UpdateUserSheet from "../components/Users/UpdateUserSheet.jsx";
import DeleteUserDialog from "../components/Users/DeleteUserDialog.jsx";
import { API_BASE_URL } from "@/configs/config.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";

export default function Users() {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [units, setUnits] = useState([]);
    const [bureaus, setBureaus] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);
    const usersPerPage = 4;

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [usersRes, rolesRes, unitsRes, bureausRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/api/users/`),
                    fetch(`${API_BASE_URL}/api/fetch_roles`),
                    fetch(`${API_BASE_URL}/api/units`),
                    fetch(`${API_BASE_URL}/api/bureaus`)
                ]);

                if (!usersRes.ok || !rolesRes.ok || !unitsRes.ok || !bureausRes.ok) {
                    throw new Error("Failed to fetch data");
                }

                const usersData = await usersRes.json();
                const rolesData = await rolesRes.json();
                const unitsData = await unitsRes.json();
                const bureausData = await bureausRes.json();

                setUsers(usersData);
                setRoles(rolesData.data || rolesData || []);
                setUnits(unitsData.data || unitsData || []);
                setBureaus(bureausData.data || bureausData || []);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const addUser = (newUser) => {
        setUsers(prevUsers => [...prevUsers, newUser]);
    };

    const getRoleName = (roleId) => roles.find(r => r.id === roleId)?.group_name || "Unknown Role";
    const getUnitName = (unitId) => units.find(u => u.id === unitId)?.unit_name || "Unknown Unit";
    const getBureauName = (bureauId) => bureaus.find(b => b.id === bureauId)?.bureau_name || "Unknown Bureau";

    const filteredUsers = users.filter(user =>
        Object.values(user).some(value =>
            String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

    return (
        <div className="w-full h-full bg-background rounded-lg p-2 flex flex-col">
            <div className="w-full h-[60px] flex justify-between p-2">
                <div className="relative w-[350px]">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <Search className="w-5 h-5 text-muted-foreground" />
                    </span>
                    <Input
                        type="text"
                        placeholder="Search users..."
                        aria-label="Search users"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1); // Reset page on search
                        }}
                        className="pl-10 pr-4 py-3 border border-border bg-background text-sm text-secondary-foreground rounded-full shadow-sm focus:ring-2 focus:ring-primary focus:outline-none w-full"
                    />
                </div>
                <CreateUserSheet addUser={addUser} />
            </div>

            <div className="w-full h-full p-4 bg-datatable rounded-lg">
                {loading ? (
                    <p className="text-center">Loading users...</p>
                ) : error ? (
                    <p className="text-center text-red-500">Error: {error}</p>
                ) : (
                    <>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="font-bold">Id</TableHead>
                                    <TableHead className="font-bold">First Name</TableHead>
                                    <TableHead className="font-bold">Last Name</TableHead>
                                    <TableHead className="font-bold">Employee Id</TableHead>
                                    <TableHead className="font-bold">Username</TableHead>
                                    <TableHead className="font-bold">Role</TableHead>
                                    <TableHead className="font-bold">Unit</TableHead>
                                    <TableHead className="font-bold">Bureau</TableHead>
                                    <TableHead className="font-bold">Status</TableHead>
                                    <TableHead className="font-bold text-center">Action</TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {currentUsers.length > 0 ? (
                                    currentUsers.map(user => (
                                        <TableRow key={user.id}>
                                            <TableCell>{user.id}</TableCell>
                                            <TableCell>{user.firstname}</TableCell>
                                            <TableCell>{user.lastname}</TableCell>
                                            <TableCell>{user.employee_id}</TableCell>
                                            <TableCell>{user.username}</TableCell>
                                            <TableCell>{getRoleName(user.role)}</TableCell>
                                            <TableCell>{getUnitName(user.unit)}</TableCell>
                                            <TableCell>{getBureauName(user.bureau)}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 rounded text-white text-sm font-semibold ${user.status === 1 ? "bg-green-500" : "bg-red-500"}`}>
                                                    {user.status === 1 ? "Active" : "Inactive"}
                                                </span>
                                            </TableCell>
                                            <TableCell className="flex space-x-2 items-center">
                                                <UpdateUserSheet user={user} />
                                                <DeleteUserDialog userId={user.id} setUsers={setUsers} />
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan="10" className="text-center py-4">
                                            No matching records found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex justify-center space-x-2 mt-4">
                                <Button
                                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                    disabled={currentPage === 1}
                                >
                                    Previous
                                </Button>
                                <span className="text-lg font-medium">
                                    Page {currentPage} of {totalPages}
                                </span>
                                <Button
                                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage === totalPages}
                                >
                                    Next
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
