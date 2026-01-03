/*
 Created on 03-02-2025
 Project: frontend
 Author:Afueth Thomas
*/

import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button.jsx";
import { Switch } from "@/components/ui/switch.jsx";
import fetchRoles from "@/api/Roles/FetchRoles";
import fetchUsersForRole from "@/api/Roles/FetchUsersForRole";
import createRole from "@/api/Roles/CreateRole";
import updateRole from "@/api/Roles/UpdateRole";
import deleteRole from "@/api/Roles/DeleteRole";
import deleteUser from "@/api/Roles/DeleteUser";
import updateUserRole from "@/api/Roles/UpdateUserRole";
import { Trash2, UserMinus } from "lucide-react";
import UserDetailsSideSheet from "../components/Role/AssignUserSideSheet";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Roles_manager() {
  const [groupName, setGroupName] = useState("");
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedTab, setSelectedTab] = useState("Create");
  const [editedPermissions, setEditedPermissions] = useState({});
  const [newPermissions, setNewPermissions] = useState({});
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState(null);
  const [isUserDetailsOpen, setIsUserDetailsOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [selectedRoleName, setSelectedRoleName] = useState("");

  const staticSections = [
    {
      title: "Managements",
      items: ["Units", "Bureau", "Users", "Places", "Roles Manager", "App Settings", "Mail Router", "Scribus Manager", "Neighbor Config"],
    },
    {
      title: "Stories",
      items: ["My Stories", "All Stories", "Anniversary Stories", "Approve Stories"],
    },
    { title: "Photos", items: ["Pending"] },
    { title: "House Keeping", items: ["Archived Stories", "Archive Management"] },
    { title: "Positions", items: ["Manage Positions"] },
    { title: "Pages", items: ["Page Flow","Page Preview", "Advertisements","OK Flow Rules","Page Flow Rules"] },
  ];

  const sectionIcons = {
    Stories: "SquareTerminal",
    Photos: "Frame",
    "House Keeping": "BookOpen",
    Positions: "PictureInPicture2",
    Pages: "Newspaper",
    Managements: "Settings2",
    Others: "Shield",
  };

  useEffect(() => {
    async function loadRoles() {
      const result = await fetchRoles();
      if (!result.error) {
        const parsedRoles = result.map((role) => ({
          ...role,
          permissions: role.permissions ? JSON.parse(role.permissions) : { navMain: [], others: { permissions: [{ global_approval: "false", unit_approval: "false" }] } },
        }));
        setRoles(parsedRoles);
        const initialPermissions = parsedRoles.reduce((acc, role) => {
          const rolePermissions = role.permissions || { navMain: [], others: { permissions: [{ global_approval: "false", unit_approval: "false" }] } };
          const navMain = staticSections.map((section) => {
            const existingSection = rolePermissions.navMain.find((s) => s.title === section.title) || {
              title: section.title,
              url: "#",
              icon: sectionIcons[section.title] || "DefaultIcon",
              items: [],
            };
            return {
              ...existingSection,
              items: section.items.map((itemTitle) => {
                const existingItem = existingSection.items.find((i) => i.title === itemTitle) || {
                  title: itemTitle,
                  url: null,
                };
                return existingItem;
              }),
            };
          });
          acc[role.group_name] = { ...rolePermissions, navMain };
          return acc;
        }, {});
        setEditedPermissions(initialPermissions);
      } else {
        setError(result.error);
      }
      setLoading(false);
    }
    loadRoles();
  }, []);

  const handlePermissionToggle = (groupName, sectionTitle, itemTitle, checked) => {
    setEditedPermissions((prev) => {
      const newPermissions = { ...prev };
      const groupPermissions = newPermissions[groupName];

      if (sectionTitle === "Others") {
        // Handle "Others" section toggles
        const othersPermissions = groupPermissions.others?.permissions[0] || { global_approval: "false", unit_approval: "false" };
        if (itemTitle === "Global Approval") {
          othersPermissions.global_approval = checked ? "true" : "false";
        } else if (itemTitle === "Unit Approval") {
          othersPermissions.unit_approval = checked ? "true" : "false";
        }
        groupPermissions.others = { permissions: [othersPermissions] };
      } else {
        // Handle other sections (navMain)
        const section = groupPermissions.navMain.find((s) => s.title === sectionTitle);
        if (section) {
          section.items = section.items.map((item) =>
            item.title === itemTitle ? { ...item, url: checked ? getUrlForItem(itemTitle) : null } : item
          );
        }
      }

      return newPermissions;
    });
  };

  const handleNewPermissionToggle = (sectionTitle, itemTitle, checked) => {
    setNewPermissions((prev) => {
      const newPermissions = { ...prev };

      if (sectionTitle === "Others") {
        // Handle "Others" section toggles
        const othersPermissions = newPermissions.others?.permissions[0] || { global_approval: "false", unit_approval: "false" };
        if (itemTitle === "Global Approval") {
          othersPermissions.global_approval = checked ? "true" : "false";
        } else if (itemTitle === "Unit Approval") {
          othersPermissions.unit_approval = checked ? "true" : "false";
        }
        newPermissions.others = { permissions: [othersPermissions] };
      } else {
        // Handle other sections (navMain)
        newPermissions.navMain = newPermissions.navMain?.map((section) =>
          section.title === sectionTitle
            ? {
                ...section,
                items: section.items.map((item) =>
                  item.title === itemTitle ? { ...item, url: checked ? getUrlForItem(itemTitle) : null } : item
                ),
              }
            : section
        ) || [];
      }

      return newPermissions;
    });
  };

  const handleUpdate = async (groupName) => {
    const role = roles.find((r) => r.group_name === groupName);
    if (role) {
      const updatedPermissions = {
        ...editedPermissions[groupName],
        navMain: editedPermissions[groupName].navMain
          .map((section) => ({
            ...section,
            items: section.items.filter((item) => item.url !== null),
          }))
          .filter((section) => section.items.length > 0),
      };

      const result = await updateRole(role.id, role.group_name, updatedPermissions, role.status);
      if (!result.error) {
        toast.success("Permissions updated successfully!");
        const rolesResult = await fetchRoles();
        if (!rolesResult.error) {
          const parsedRoles = rolesResult.map((role) => ({
            ...role,
            permissions: role.permissions ? JSON.parse(role.permissions) : { navMain: [], others: { permissions: [{ global_approval: "false", unit_approval: "false" }] } },
          }));
          setRoles(parsedRoles);
          const initialPermissions = parsedRoles.reduce((acc, role) => {
            const rolePermissions = role.permissions || { navMain: [], others: { permissions: [{ global_approval: "false", unit_approval: "false" }] } };
            const navMain = staticSections.map((section) => {
              const existingSection = rolePermissions.navMain.find((s) => s.title === section.title) || {
                title: section.title,
                url: "#",
                icon: sectionIcons[section.title] || "DefaultIcon",
                items: [],
              };
              return {
                ...existingSection,
                items: section.items.map((itemTitle) => {
                  const existingItem = existingSection.items.find((i) => i.title === itemTitle) || {
                    title: itemTitle,
                    url: null,
                  };
                  return existingItem;
                }),
              };
            });
            acc[role.group_name] = { ...rolePermissions, navMain };
            return acc;
          }, {});
          setEditedPermissions(initialPermissions);
        }
      } else {
        toast.error("Failed to update permissions: " + (result.error.detail || result.error));
      }
    }
  };

  const handleSubmit = async () => {
    if (!groupName.trim()) {
      toast.error("Please enter a group name.");
      return;
    }

    const permissionsData = {
      navMain: staticSections
        .map((section) => ({
          title: section.title,
          url: "#",
          icon: sectionIcons[section.title] || "DefaultIcon",
          items: section.items
            .map((item) => {
              const sectionPermissions = newPermissions.navMain?.find((s) => s.title === section.title);
              const itemPermission = sectionPermissions?.items?.find((i) => i.title === item);
              return { title: item, url: itemPermission?.url || null };
            })
            .filter((item) => item.url !== null),
        }))
        .filter((section) => section.items.length > 0),
      others: newPermissions.others || { permissions: [{ global_approval: "false", unit_approval: "false" }] },
    };

    const result = await createRole(groupName, permissionsData, 1);
    if (!result.error) {
      toast.success("Role created successfully!");
      setGroupName("");
      setNewPermissions({});
      const rolesResult = await fetchRoles();
      if (!rolesResult.error) {
        const parsedRoles = rolesResult.map((role) => ({
          ...role,
          permissions: role.permissions ? JSON.parse(role.permissions) : { navMain: [], others: { permissions: [{ global_approval: "false", unit_approval: "false" }] } },
        }));
        setRoles(parsedRoles);
        const initialPermissions = parsedRoles.reduce((acc, role) => {
          const rolePermissions = role.permissions || { navMain: [], others: { permissions: [{ global_approval: "false", unit_approval: "false" }] } };
          const navMain = staticSections.map((section) => {
            const existingSection = rolePermissions.navMain.find((s) => s.title === section.title) || {
              title: section.title,
              url: "#",
              icon: sectionIcons[section.title] || "DefaultIcon",
              items: [],
            };
            return {
              ...existingSection,
              items: section.items.map((itemTitle) => {
                const existingItem = existingSection.items.find((i) => i.title === itemTitle) || {
                  title: itemTitle,
                  url: null,
                };
                return existingItem;
              }),
            };
          });
          acc[role.group_name] = { ...rolePermissions, navMain };
          return acc;
        }, {});
        setEditedPermissions(initialPermissions);
      }
    } else {
      toast.error("Failed to create role: " + (result.error.detail || result.error));
    }
  };

  const handleDelete = async (roleId) => {
    if (!confirm("Are you sure you want to delete this role?")) return;

    const role = roles.find((r) => r.id === roleId);
    if (role.group_name.toLowerCase() === "administrator") {
      toast.error("Cannot delete the Administrator role");
      return;
    }
    if (role && role.group_name === selectedGroup && users.length > 0) {
      toast.error("Cannot delete role because there are users assigned to it. Please unassign all users first.");
      return;
    }

    const result = await deleteRole(roleId);
    if (!result.error) {
      toast.success("Role deleted successfully!");
      const rolesResult = await fetchRoles();
      if (!rolesResult.error) {
        const parsedRoles = rolesResult.map((role) => ({
          ...role,
          permissions: role.permissions ? JSON.parse(role.permissions) : { navMain: [], others: { permissions: [{ global_approval: "false", unit_approval: "false" }] } },
        }));
        setRoles(parsedRoles);
        const initialPermissions = parsedRoles.reduce((acc, role) => {
          const rolePermissions = role.permissions || { navMain: [], others: { permissions: [{ global_approval: "false", unit_approval: "false" }] } };
          const navMain = staticSections.map((section) => {
            const existingSection = rolePermissions.navMain.find((s) => s.title === section.title) || {
              title: section.title,
              url: "#",
              icon: sectionIcons[section.title] || "DefaultIcon",
              items: [],
            };
            return {
              ...existingSection,
              items: section.items.map((itemTitle) => {
                const existingItem = existingSection.items.find((i) => i.title === itemTitle) || {
                  title: itemTitle,
                  url: null,
                };
                return existingItem;
              }),
            };
          });
          acc[role.group_name] = { ...rolePermissions, navMain };
          return acc;
        }, {});
        setEditedPermissions(initialPermissions);
        if (selectedGroup === role.group_name) {
          setSelectedGroup("");
          setSelectedTab("Create");
          setUsers([]);
        }
      }
    } else {
      toast.error("Failed to delete role: " + (result.error.detail || result.error));
    }
  };

  const fetchUsersForRoleHandler = async (roleId) => {
    setUsersLoading(true);
    setUsersError(null);
    const result = await fetchUsersForRole(roleId);
    if (!result.error) {
      setUsers(result);
    } else {
      setUsersError(result.error);
    }
    setUsersLoading(false);
  };

  const handleDeleteUser = async (userId, roleId) => {
    const user = users.find((u) => u.id === userId);
    if (user && user.username.toLowerCase() in {"admin": true, "administrator": true}) {
      toast.error("Cannot delete the admin or administrator user");
      return;
    }
    if (!confirm("Are you sure you want to delete this user?")) return;

    const result = await deleteUser(userId);
    if (!result.error) {
      toast.success("User deleted successfully!");
      fetchUsersForRoleHandler(roleId);
    } else {
      toast.error("Failed to delete user: " + (result.error.detail || result.error));
    }
  };

  const handleOpenUserDetails = (user, roleId, roleName) => {
    setSelectedUser(user);
    setSelectedRoleId(roleId);
    setSelectedRoleName(roleName);
    setIsUserDetailsOpen(true);
  };

  const handleCloseUserDetails = () => {
    setIsUserDetailsOpen(false);
    setSelectedUser(null);
    setSelectedRoleId(null);
    setSelectedRoleName("");
  };

  const handleUpdateUserRole = async (userId, newRoleId, currentRoleId) => {
    const result = await updateUserRole(userId, newRoleId);
    if (!result.error) {
      toast.success(newRoleId === null ? "User unassigned successfully!" : "User role updated successfully!");
      fetchUsersForRoleHandler(currentRoleId);
      handleCloseUserDetails();
      return result;
    } else {
      toast.error("Failed to update user role: " + (result.error.detail || result.error));
      throw result.error;
    }
  };

  const getUrlForItem = (itemTitle) => {
    const urlMap = {
      "My Stories": "/my_stories",
      "All Stories": "/all_stories",
      "Anniversary Stories": "/anniversary_stories",
      "Approve Stories": "/story_approval",
      "Pending": "/pending_photos",
      "Archived Stories": "/archive_stories",
      "Archive Management": "/archive_management",
      "Manage Positions": "/position_management",
      "Page Flow": "/page_flow",
      "Page Preview": "/page_preview",
      "Units": "/manage_units",
      "Bureau": "/manage_bureau",
      "Users": "/manage_users",
      "Places": "/place",
      "Roles Manager": "/roles_permissions",
      "App Settings": "/app_settings",
      "Mail Router": "/mail_server",
      "Scribus Manager": "/scribus_manager",
      "Global Approval": "/global_approval",
      "Unit Approval": "/unit_approval",
      "Advertisements":"/advertisements",
      "Neighbor Config":"/neighbor_config",
      "OK Flow Rules":"/ok_flow_rules",
      "Page Flow Rules":"/page_flow_rules",
    };
    return urlMap[itemTitle] || null;
  };

  useEffect(() => {
    const initialNewPermissions = {
      navMain: staticSections.map((section) => ({
        title: section.title,
        url: "#",
        icon: sectionIcons[section.title] || "DefaultIcon",
        items: section.items.map((item) => ({ title: item, url: null })),
      })),
      others: { permissions: [{ global_approval: "false", unit_approval: "false" }] },
    };
    setNewPermissions(initialNewPermissions);
  }, []);

  const isAdminUser = (roleName) => {
    return roleName.toLowerCase() === "administrator";
  };

  const isAdminUsername = (username) => {
    return username.toLowerCase() in {"admin": true, "administrator": true};
  };

  return (
    <div className="relative">
      <ToastContainer position="top-right" autoClose={3000} />
      <Tabs className="w-full h-full" defaultValue="Administrator">
        <div className="flex flex-row w-full h-full p-2 gap-2 rounded-lg">
          <div className="flex flex-col w-[250px] h-full gap-2">
            <div className="flex flex-col gap-2 w-full h-[200px] border-2 border-secondary-background rounded-lg p-2">
              <Label className="font-bold text-primary">Groups</Label>
              <Separator className="bg-primary" />
              <ScrollArea className="h-full w-full">
                <TabsList className="grid w-full h-full grid-cols-2 grid-rows-4 bg-transparent gap-2">
                  {loading ? (
                    <p className="text-primary">Loading...</p>
                  ) : error ? (
                    <p className="text-red-500">{error}</p>
                  ) : roles.length > 0 ? (
                    roles.map((role) => (
                      <div key={role.id} className="flex items-center justify-between">
                        <TabsTrigger
                          className="bg-secondary text-primary hover:bg-primary hover:text-secondary
                          data-[state=active]:bg-primary data-[state=active]:text-secondary flex-1"
                          value={role.group_name}
                          onClick={() => {
                            setSelectedGroup(role.group_name);
                            setSelectedTab(role.group_name);
                            fetchUsersForRoleHandler(role.id);
                          }}
                        >
                          {role.group_name}
                        </TabsTrigger>
                      </div>
                    ))
                  ) : (
                    <p className="text-primary">No roles found</p>
                  )}
                </TabsList>
              </ScrollArea>
            </div>

            <Label className="text-primary font-semibold">Create Group</Label>
            <Separator className="bg-primary" />
            <div className="flex flex-col gap-2 w-full h-[130px] border-2 border-secondary-background rounded-lg p-2">
              <Label className="font-bold text-primary">Group Name</Label>
              <Input
                className="w-full h-[40px]"
                placeholder="Group Name"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                required
              />
              <div className="flex flex-col gap-2 w-full items-end">
                <TabsList className="bg-transparent" id="Create_Group">
                  <TabsTrigger
                    value="Create"
                    className="bg-primary text-secondary hover:scale-105 w-[120px]
                    data-[state=active]:bg-primary data-[state=active]:text-secondary-background"
                    onClick={() => setSelectedTab("Create")}
                  >
                    Create
                  </TabsTrigger>
                </TabsList>
              </div>
            </div>
          </div>

          <div className="flex-1 h-[80vh]">
            {roles.map((role) => (
              <TabsContent
                key={role.group_name}
                value={role.group_name}
                className={`border-2 border-secondary-background rounded-lg h-full ${
                  selectedTab === role.group_name ? "block" : "hidden"
                }`}
              >
                <div className="w-full h-[50px] bg-primary rounded-t-lg flex items-center justify-between px-4">
                  <span className="text-secondary font-bold">Add Actions for {role.group_name}</span>
                  <button
                    onClick={() => handleDelete(role.id)}
                    className={`${
                      isAdminUser(role.group_name)
                        ? "text-gray-400 cursor-not-allowed"
                        : "text-secondary hover:text-red-500"
                    }`}
                    title={isAdminUser(role.group_name) ? "Cannot delete Administrator role" : "Delete Role"}
                    disabled={isAdminUser(role.group_name)}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>

                <ScrollArea className="w-full p-4 h-[67vh]">
                  <div className="grid grid-cols-2 gap-4 p-2">
                    {staticSections.map((section) => {
                      const editedSection = editedPermissions[role.group_name]?.navMain?.find(
                        (s) => s.title === section.title
                      );
                      const isCompactSection = ["Photos", "Pages", "Positions"].includes(section.title);
                      return (
                        <div
                          key={section.title}
                          className={`border rounded-md w-full ${
                            isCompactSection ? "py-1 px-4" : "py-2 px-4"
                          }`}
                        >
                          <span className={`text-primary ${isCompactSection ? "text-sm" : ""}`}>
                            {section.title}
                          </span>
                          <Separator className="bg-primary my-1" />
                          <Table>
                            <TableHeader>
                              <TableRow className={`justify-between flex ${isCompactSection ? "py-0" : "py-1"}`}>
                                <TableHead className={`font-bold ${isCompactSection ? "text-sm" : ""}`}>
                                  Action
                                </TableHead>
                                <TableHead className={`font-bold ${isCompactSection ? "text-sm" : ""}`}>
                                  Permission
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {section.items.map((itemTitle) => {
                                const item = editedSection?.items?.find((i) => i.title === itemTitle);
                                const isOthersSection = section.title === "Others";
                                const othersPermissions = editedPermissions[role.group_name]?.others?.permissions[0];
                                const checkedValue = isOthersSection
                                  ? (itemTitle === "Global Approval"
                                      ? othersPermissions?.global_approval === "true"
                                      : othersPermissions?.unit_approval === "true")
                                  : !!item?.url;
                                return (
                                  <TableRow
                                    key={itemTitle}
                                    className={`justify-between flex ${isCompactSection ? "py-0" : "py-1"}`}
                                  >
                                    <TableCell className={isCompactSection ? "text-sm" : ""}>
                                      {itemTitle}
                                    </TableCell>
                                    <TableCell>
                                      <Switch
                                        checked={checkedValue}
                                        onCheckedChange={(checked) =>
                                          handlePermissionToggle(role.group_name, section.title, itemTitle, checked)
                                        }
                                      />
                                    </TableCell>
                                  </TableRow>
                                );
                              })}
                            </TableBody>
                          </Table>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 p-2">
                    <div className="flex justify-between items-center">
                      <Label className="font-bold text-primary">Users in Group: {role.group_name}</Label>
                    </div>
                    <Separator className="bg-primary mb-4" />
                    {usersLoading ? (
                      <p className="text-primary">Loading users...</p>
                    ) : usersError ? (
                      <p className="text-red-500">{usersError}</p>
                    ) : users.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Username</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {users.map((user) => {
                            const fullName = `${user.firstname || ""} ${user.lastname || ""}`.trim() || "N/A";
                            const isAdminRole = isAdminUser(role.group_name);
                            const isAdminUserByName = isAdminUsername(user.username);
                            const isProtected = isAdminRole || isAdminUserByName;
                            return (
                              <TableRow key={user.id}>
                                <TableCell>{user.username}</TableCell>
                                <TableCell>{fullName}</TableCell>
                                <TableCell className="flex gap-2">
                                  <button
                                    onClick={() => handleDeleteUser(user.id, role.id)}
                                    className={`${
                                      isProtected
                                        ? "text-gray-400 cursor-not-allowed"
                                        : "text-red-500 hover:text-red-700"
                                    }`}
                                    title={
                                      isProtected
                                        ? isAdminUserByName
                                          ? "Cannot delete admin/administrator user"
                                          : "Cannot delete user in Administrator role"
                                        : "Delete User"
                                    }
                                    disabled={isProtected}
                                  >
                                    <Trash2 className="h-5 w-5" />
                                  </button>
                                  <button
                                    onClick={() => handleOpenUserDetails(user, role.id, role.group_name)}
                                    className={`${
                                      isProtected
                                        ? "text-gray-400 cursor-not-allowed"
                                        : "text-blue-500 hover:text-blue-700"
                                    }`}
                                    title={
                                      isProtected
                                        ? isAdminUserByName
                                          ? "Cannot unassign admin/administrator user"
                                          : "Cannot unassign user in Administrator role"
                                        : "View Details & Update Role"
                                    }
                                    disabled={isProtected}
                                  >
                                    <UserMinus className="h-5 w-5" />
                                  </button>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    ) : (
                      <p className="text-primary">No users found in this group.</p>
                    )}
                  </div>
                </ScrollArea>

                <div className="w-full justify-end flex h-[80px] p-4">
                  <Button onClick={() => handleUpdate(role.group_name)}>Update</Button>
                </div>
              </TabsContent>
            ))}

            <TabsContent
              value="Create"
              className={`border-2 border-secondary-background rounded-lg h-full ${
                selectedTab === "Create" ? "block" : "hidden"
              }`}
            >
              <div className="w-full h-[50px] bg-primary rounded-t-lg content-center text-center text-secondary font-bold">
                Add Actions for {selectedTab === "Create" ? (groupName.trim() || "New Group") : selectedGroup}
              </div>

              <ScrollArea className="w-full p-4 h-[67vh]">
                <div className="grid grid-cols-2 gap-4 p-2">
                  {staticSections.map((section) => {
                    const isCompactSection = ["Photos", "Pages", "Positions"].includes(section.title);
                    return (
                      <div
                        key={section.title}
                        className={`border rounded-md w-full ${
                          isCompactSection ? "py-1 px-4" : "py-2 px-4"
                        }`}
                      >
                        <span className={`text-primary ${isCompactSection ? "text-sm" : ""}`}>
                          {section.title}
                        </span>
                        <Separator className="bg-primary my-1" />
                        <Table>
                          <TableHeader>
                            <TableRow className={`justify-between flex ${isCompactSection ? "py-0" : "py-1"}`}>
                              <TableHead className={`font-bold ${isCompactSection ? "text-sm" : ""}`}>
                                Action
                              </TableHead>
                              <TableHead className={`font-bold ${isCompactSection ? "text-sm" : ""}`}>
                                Permission
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {section.items.map((itemTitle) => {
                              const sectionPermissions = newPermissions.navMain?.find((s) => s.title === section.title);
                              const itemPermission = sectionPermissions?.items?.find((i) => i.title === itemTitle);
                              const isOthersSection = section.title === "Others";
                              const othersPermissions = newPermissions.others?.permissions[0];
                              const checkedValue = isOthersSection
                                ? (itemTitle === "Global Approval"
                                    ? othersPermissions?.global_approval === "true"
                                    : othersPermissions?.unit_approval === "true")
                                : !!itemPermission?.url;
                              return (
                                <TableRow
                                  key={itemTitle}
                                  className={`justify-between flex ${isCompactSection ? "py-0" : "py-1"}`}
                                >
                                  <TableCell className={isCompactSection ? "text-sm" : ""}>
                                    {itemTitle}
                                  </TableCell>
                                  <TableCell>
                                    <Switch
                                      checked={checkedValue}
                                      onCheckedChange={(checked) =>
                                        handleNewPermissionToggle(section.title, itemTitle, checked)
                                      }
                                    />
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>

              <div className="w-full justify-end flex h-[80px] p-4">
                <Button onClick={handleSubmit}>Submit</Button>
              </div>
            </TabsContent>
          </div>
        </div>
      </Tabs>

      {isUserDetailsOpen && (
        <UserDetailsSideSheet
          user={selectedUser}
          roleName={selectedRoleName}
          roleId={selectedRoleId}
          allRoles={roles}
          onClose={handleCloseUserDetails}
          onUpdateRole={(newRoleId) => handleUpdateUserRole(selectedUser.id, newRoleId, selectedRoleId)}
        />
      )}
    </div>
  );
}