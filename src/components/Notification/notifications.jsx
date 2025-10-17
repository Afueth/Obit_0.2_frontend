import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Eye, BellIcon, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

const notificationsData = [
    {
        id: 1,
        name: "Brigid Dawson",
        activity: "followed you",
        time: "4 hours ago",
        read: false,
        fullMessage: "Brigid Dawson started following you just a few hours ago. Welcome her to your network!"
    },
    {
        id: 2,
        name: "John Dwyer",
        activity: "liked your post",
        time: "Yesterday",
        read: false,
        fullMessage: "John Dwyer liked your recent post about UI design."
    },
    {
        id: 3,
        name: "Tim Hellman",
        activity: "liked your post",
        time: "Tuesday",
        read: true,
        fullMessage: "Tim Hellman enjoyed reading your post on React Hooks."
    },
    {
        id: 4,
        name: "System",
        activity: "Running low on storage space",
        time: "Monday",
        read: true,
        fullMessage: "Your system is running low on storage. Consider cleaning up unused files."
    },
    {
        id: 5,
        name: "Shannon Shaw",
        activity: "commented on your post",
        time: "4 days ago",
        read: true,
        fullMessage: "Shannon Shaw commented: 'Great insights! Thanks for sharing.'"
    },
];

export default function NotificationBell() {
    const [notifications, setNotifications] = useState(notificationsData);
    const [openMessage, setOpenMessage] = useState(null);

    const markAsRead = (id) => {
        setNotifications(prev =>
            prev.map(n => n.id === id ? { ...n, read: true } : n)
        );
        setOpenMessage(id);
    };


    return (
        <Popover>
            <PopoverTrigger className="relative w-[36px] h-[36px] flex items-center justify-center bg-muted text-muted-foreground border rounded-full hover:bg-primary hover:text-white">
                <BellIcon className="w-5 h-5" />
                {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] px-1 rounded-full min-w-[16px] h-[16px] flex items-center justify-center">
                        {notifications.filter(n => !n.read).length}
                    </span>
                )}
            </PopoverTrigger>

            <PopoverContent className="w-[380px] p-0 rounded-lg mr-4 border-2 border-primary-background">
                <div className="flex items-center justify-between px-4 py-3 border-b text-sm font-medium text-muted-foreground bg-primary-background">
                    <span>NOTIFICATIONS</span>
                    <button className="text-xs text-blue-600 hover:underline">Mark all as read</button>
                </div>
                <div className="max-h-[360px] overflow-y-auto">
                    {notifications.map(notification => (
                        <div
                            key={notification.id}
                            className={`flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-primary text-primary-background hover:text-primary-foreground ${
                                !notification.read ? "bg-primary text-primary-foreground" : "bg-secondary-background text-sm text-primary-background"
                            }`}
                            onClick={() => markAsRead(notification.id)}
                        >
                            <div className={`w-9 h-9 rounded-full bg-primary flex items-center justify-center text-xs font-semibold text-primary-background ${
                                !notification.read ? "bg-secondary text-secondary-foreground " : "bg-secondary text-primary-background  "
                            }`}>
                                {notification.name === "System" ? "⚙️" : notification.name.charAt(0)}
                            </div>
                            <div className="flex-1 text-sm text-primary-background">
                                <p>
                                    <strong className=" text-primary-background font-medium">{notification.name}</strong> {notification.activity}
                                </p>
                                <p className="text-xs text-primary-background mt-1">{notification.time}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="text-center text-sm text-blue-600 font-medium py-3 cursor-pointer hover:underline border-t">
                    View All
                </div>
            </PopoverContent>
        </Popover>
    );
}
