/*
 Created on 06-02-2025
 Project: frontend
 Author: Donis Abraham
*/
import {
    Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet"

import {
    Card, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card"
import {EyeIcon, MailIcon} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Tooltip, TooltipContent, TooltipTrigger} from "@/components/ui/tooltip";
import {Separator} from "@/components/ui/separator.jsx";
import {Label} from "@/components/ui/label.jsx";
import {Textarea} from "@/components/ui/textarea.jsx";
import {useState,useEffect} from "react";
import MailRouterConfig from "@/api/mail_router/MailRouterConfig.jsx";
import {toast} from "@/hooks/use-toast.jsx";
import FetchMailConfig from "@/api/mail_router/fetchMailConfig.jsx";

// eslint-disable-next-line react/prop-types
export default function EmailUnitCard({key, unit, unitmail, unitname}) {
    const [emailList,setEmailList] = useState("");
    const [emailContent, setEmailContent] = useState("");
    const handleSubmitEmailRouter = async ()=>{

        if (!emailList && !emailContent) {
            toast({
                title: "Error",
                description: "Please enter full details.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            return;
        }
        const jsonData ={
            unit_code:unit,
            EmailList: emailList,
            EmailContent:emailContent,
            created_by: localStorage.getItem("access_token")
        }
        try {
            const response = await MailRouterConfig(jsonData)
            const statusCode = response?.status_code;

            if (statusCode === 200) {
                toast({
                    title: "Success",
                    description: response?.data || "Email Router Configured Successfully!",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
            } else {
                throw new Error(response?.data || "Failed to configure Email Router.");
            }
        } catch (error) {
            console.error("Error while setting up email Router:", error);

            toast({
                title: "Error",
                description: error.response?.data || "Failed to configure Email Router. Please try again.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }
    }
        const fetchMailData = async () => {
            if (!unit) return;

            const jsonData = { unit_code: unit };

            try {
                const response = await FetchMailConfig(jsonData);
                setEmailList(response?.data?.mail_id_list || "");
                setEmailContent(response?.data?.email_content || "");
            } catch (error) {
                console.error("Error while setting up email Router:", error);

                toast({
                    title: "Error",
                    description: error.response?.data?.detail || "Failed to configure Email Router. Please try again.",
                    status: "error",
                    duration: 3000,
                    isClosable: true,
                });
            }
        };

    return (<Card className="w-full flex p-2 flex-col" key={key}>
        <div className="w-full h-[40px] gap-2 flex flex-row items-end justify-end">
            <Tooltip className="flex">
                <TooltipTrigger asChild>
                    <Sheet>
                        <SheetTrigger className="w-full flex flex-row gap-2 justify-end">
                            <Button onClick={fetchMailData}><EyeIcon/></Button>
                        </SheetTrigger>
                        <SheetContent className=" w-full min-w-[450px] max-w-[700px] flex h-[full]">
                            <SheetHeader>
                                <SheetTitle>Mail Server Setup</SheetTitle>
                                <Separator className="bg-primary"/>
                                <SheetDescription>
                                    You can setup your mail router below. After every page build system will sent a
                                    mail to given mail id&#39;s....
                                </SheetDescription>
                                <div className="w-full h-full gap-2 flex flex-col">
                                    <div
                                        className="w-full h-[600px] overflow-auto flex flex-col gap-2 border-2 rounded-lg p-4">
                                            <span className="text-primary font-bold">Unit Mail ID: &nbsp;
                                                <span
                                                    className="text-secondary-foreground font-medium">
                                                    {unitmail}
                                                </span>
                                            </span>
                                        <div className="grid w-full gap-1.5">
                                            <Label htmlFor="message">Add Mail Id&#39;s </Label>
                                            <Textarea value={emailList} onChange={(e)=>setEmailList(e.target.value)} placeholder="Enter mails with comma seprated..."
                                                      id="message"/>
                                        </div>
                                        <div className="grid w-full gap-1.5">
                                            <Label htmlFor="message">Add Mail Content</Label>
                                            <SheetDescription>
                                                Example format:
                                                Dear [Recipient_Name],

                                                We are pleased to inform you that the page [Page_Name] has
                                                been
                                                successfully built on [Date&Time].
                                                Build Details:
                                                Page Name: [Page_Name]
                                                Build Status: ✅ Successful

                                                Best Regards,
                                                [Unit_Name]
                                                Malayala Manorama
                                                [Your_Email]
                                                NB: If you have any questions or require further details,
                                                please
                                                feel free to reach out Systems Teams Kottayam
                                                through Phone No:578 / Mail_id: ktmsystems@mm.co.in.
                                            </SheetDescription>
                                            <Textarea value={emailContent} onChange={(e)=>setEmailContent(e.target.value)} placeholder="Enter mails with comma seprated..."
                                                      id="message"/>
                                        </div>
                                    </div>
                                    <div className=" w-full h-[30px] justify-end flex">
                                        <Button onClick={handleSubmitEmailRouter}>Save</Button>
                                    </div>
                                </div>
                            </SheetHeader>
                        </SheetContent>
                    </Sheet>
                </TooltipTrigger>
                <TooltipContent className="ml-10">
                    <p>View</p>
                </TooltipContent>
            </Tooltip>


        </div>
        <CardHeader>
            <CardTitle className="text-primary"><span>Unit: &nbsp;</span>{unit}</CardTitle>
            <CardDescription><MailIcon/>{unitmail}</CardDescription>
            <Separator className="my-4"/>
            <div className="flex h-5 items-center space-x-4 text-sm">
                <div>{unit}</div>
                <Separator orientation="vertical"/>
                <div>{unitname}</div>
            </div>
        </CardHeader>
    </Card>)
}