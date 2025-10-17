/*
 Created on 03-02-2025
 Project: frontend
 Author: Donis Abraham
 Updated by: Billan
*/

import {Card} from "@/components/ui/card"
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"
import ApprovedStories from "@/components/ApproveStory/ApprovedStories.jsx";
import PendingStories from "@/components/ApproveStory/PendingStories.jsx";

export default function Approve_stories() {
    return (
        <div className="flex flex-col h-full w-full overflow-auto space-y-6">
            <Tabs defaultValue="pending" className="w-full">
                <TabsList className="grid grid-cols-2 w-[300px]">
                    <TabsTrigger value="pending">Pending Approval</TabsTrigger>
                    <TabsTrigger value="approved">Approved</TabsTrigger>
                </TabsList>
                <TabsContent value="pending">
                    <Card className="w-full h-[85vh] p-2">
                        <PendingStories/>
                    </Card>
                </TabsContent>
                <TabsContent value="approved">
                    <Card className="w-full h-[85vh] p-2">
                        <ApprovedStories/>

                    </Card>
                </TabsContent>
            </Tabs>
        </div>
);
}