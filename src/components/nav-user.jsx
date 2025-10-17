/*
 Created on 27-01-2025
 Project: frontend
 Author: Donis Abraham
*/
"use client";
import { useNavigate } from "react-router-dom";
import {
    ChevronsUpDown,
    LogOut
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";
import { useSelector } from "react-redux";


export function NavUser() {
    const { isMobile } = useSidebar();
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        navigate("/");
        window.location.reload();
    };
    const userDetails = useSelector((state) => state.userDetails);

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="xl"
                            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                        >
                            <Avatar className="h-8 w-8 rounded-lg">
                                <AvatarImage src="/default-avatar.png" alt="User Avatar" />
                                <AvatarFallback className="rounded-lg">{userDetails?.FirstName.charAt(0)+userDetails?.LastName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span
                                    className="truncate font-semibold">{userDetails?.FirstName + " " + userDetails?.LastName}</span>
                                <span><span
                                    className="truncate text-xs font-semibold text-primary">Role:&nbsp;</span><span
                                    className="text-xs">{userDetails?.Role}</span></span>

                                <span><span
                                    className="truncate text-xs font-semibold text-primary">Unit:&nbsp;</span><span
                                    className="text-xs">{userDetails?.Unit}</span></span>
                                <span><span className="truncate text-xs font-semibold text-primary">Bureau:&nbsp;</span><span
                                    className="text-xs">{userDetails?.Bureau}</span></span>
                            </div>
                            <ChevronsUpDown className="ml-auto size-4"/>
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        className="w-auto min-w-56 rounded-lg"
                        side={isMobile ? "bottom" : "right"}
                        align="end"
                        sideOffset={4}
                    >
                        <DropdownMenuLabel className="p-0 font-normal">
                            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                <Avatar className="h-8 w-8 rounded-lg">
                                    <AvatarImage src="/default-avatar.png" alt="User Avatar" />
                                    <AvatarFallback className="rounded-lg">{userDetails?.FirstName.charAt(0)+userDetails?.LastName.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-semibold">{userDetails?.FirstName+" "+userDetails?.LastName}</span>
                                    <span className="truncate text-xs">Kottayam</span>
                                </div>
                            </div>
                        </DropdownMenuLabel>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                            className="hover:bg-primary hover:cursor-pointer hover:text-primary-foreground"
                            onClick={handleLogout}
                        >
                            <LogOut className="mr-2" />
                            Log out
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
