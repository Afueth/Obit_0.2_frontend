/*
 Created on 03-20-2025
 Component: UserDetailsSideSheet
 Author: Afueth Thomas
 Description: A side sheet component for displaying minimal details of a specific user, allowing role updates with a warning for "None".
*/

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button.jsx";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function UserDetailsSideSheet({ user, roleName, roleId, allRoles, onClose, onUpdateRole }) {
  const [error, setError] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState(roleId || "");
  const [isUpdating, setIsUpdating] = useState(false);
  const [showNoRoleWarning, setShowNoRoleWarning] = useState(false);

  if (!user) {
    return null;
  }

  const fullName = `${user.firstname || ""} ${user.lastname || ""}`.trim() || "N/A";
  const isAdminUsername = user.username.toLowerCase() in {"admin": true, "administrator": true};

  useEffect(() => {
    setShowNoRoleWarning(selectedRoleId === "none");
  }, [selectedRoleId]);

  const handleUpdateRole = async () => {
    if (selectedRoleId === roleId) {
      setError("Please select a different role to update.");
      return;
    }

    const selectedRole = allRoles.find((role) => role.id === selectedRoleId) || { group_name: "None" };
    const action = selectedRoleId === "none" ? "unassign" : "assign";
    const confirmMessage =
      selectedRoleId === "none"
        ? `Are you sure you want to unassign ${fullName} from the role "${roleName}"? This will prevent the user from logging in.`
        : `Are you sure you want to assign ${fullName} to the role "${selectedRole.group_name}"?`;

    if (!confirm(confirmMessage)) {
      return;
    }

    setIsUpdating(true);
    setError("");
    try {
      await onUpdateRole(selectedRoleId === "none" ? null : selectedRoleId);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update user role. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Sheet open={true} onOpenChange={onClose}>
      <SheetContent className="bg-background flex flex-col w-full justify-start text-foreground">
        <SheetHeader>
          <SheetTitle className="text-foreground">User Details</SheetTitle>
          <SheetDescription>Review and update the user details.</SheetDescription>
        </SheetHeader>

        <div className="flex-1">
          <div className="space-y-4">
            {/* Username */}
            <div className="flex flex-col gap-1">
              <Label htmlFor="username" className="font-bold text-foreground">
                Username
              </Label>
              <div
                id="username"
                className="w-full h-[35px] p-2 border rounded bg-background text-foreground border-gray-300"
              >
                {user.username || "N/A"}
              </div>
            </div>

            {/* User's Full Name */}
            <div className="flex flex-col gap-1">
              <Label htmlFor="fullName" className="font-bold text-foreground">
                Name
              </Label>
              <div
                id="fullName"
                className="w-full h-[35px] p-2 border rounded bg-background text-foreground border-gray-300"
              >
                {fullName}
              </div>
            </div>

            {/* Role Dropdown */}
            <div className="flex flex-col gap-1">
              <Label htmlFor="roleName" className="font-bold text-foreground">
                Role Name
              </Label>
              <Select
                id="roleName"
                value={selectedRoleId}
                onValueChange={(value) => setSelectedRoleId(value)}
                disabled={isAdminUsername}
              >
                <SelectTrigger className="w-full h-[35px] border-gray-300 focus:ring-primary">
                  <SelectValue placeholder="Select a role..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {allRoles.length > 0 ? (
                    allRoles.map((role) => (
                      <SelectItem key={role.id} value={role.id}>
                        {role.group_name}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem disabled value="">
                      No roles available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Warning for "None" selection */}
            {showNoRoleWarning && (
              <Alert variant="warning">
                <AlertDescription>
                  If you submit with role as "None", the user will be unable to login.
                </AlertDescription>
              </Alert>
            )}

            {/* Error Message */}
            {error && <div className="text-red-500 text-sm">{error}</div>}
          </div>
        </div>

        <div className="flex justify-end space-x-2 mt-4">
          <Button
            variant="outline"
            onClick={onClose}
            className="btn-secondary"
            disabled={isUpdating}
            size="sm"
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpdateRole}
            className="btn-primary"
            disabled={isUpdating || isAdminUsername}
            size="sm"
          >
            {isUpdating ? "Saving..." : "Save"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}