/*
 Created on 03-02-2025
 Project: frontend
 Author: Donis Abraham
*/
import {Separator} from "@/components/ui/separator.jsx";
import {Input} from "@/components/ui/input.jsx";
import {Label} from "@/components/ui/label.jsx";
import {Button} from "@/components/ui/button.jsx";
import {useEffect, useState} from "react";
import {toast} from "@/hooks/use-toast.jsx";
import AppSettings from "@/api/app_settings/appSettings.jsx";
import FetchAppSettings from "@/api/app_settings/fetchAppSettings.jsx";
import {
    Card
} from "@/components/ui/card"
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import fetchFonts from "@/api/common/fetchFonts.jsx";
import {Switch} from "@/components/ui/switch.jsx";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover.jsx";
import {EditIcon} from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import {ScrollArea} from "@/components/ui/scroll-area.jsx";

export default function App_settings() {

    const [smtpHostname, setSmtpHostname] = useState("");
    const [smtpPort, setSmtpPort] = useState("");
    const [smtpUsername, setSmtpUsername] = useState("");
    const [smtpPassword, setSmtpPassword] = useState("");
    const [smtpEmail, setSmtpEmail] = useState("");
    const [SpellChecker, setSpellChecker] = useState("");
    const [ppiServer, setPpiServer] = useState("");
    const [imageEnhancer, setImageEnhancer] = useState("");
    const [bgrem, setBgrem] = useState("");
    const [photoWidth, setPhotoWidth] = useState();
    const [photoHeight, setPhotoHeight] = useState();
    const [user, setUser] = useState("");
    const [fonts, setFonts] = useState([]);
    const [webPreviewFormdata, setWebPreviewFormdata] = useState({
        headlineFont: "",
        placeFont: "",
        storyFont: "",
        headlineColor: "",
        placeColor: "",
        storyColor: "",
        headlineFontSize: "",
        placeFontSize: "",
        storyFontSize: "",
        cardWidth: "",
        alignment: "",
        duplication:""
    });
    const [ScribusFormdata, setScribusFormdata] = useState({
        pageHeight: "",
        pageWidth: "",
        gutterSpace: "",
        noColumn: "",
        storyWidth: "",
        headlinePref: "",
        placePref: "",
        storyPref: "",
        initialPoint: "",
        imageLocation: "",
        storyLocation: "",
        pageStorage: "",
        photoWidth: "",
        photoHeight: "",
    });


    const handleEmailSetup = async () => {
        if (!smtpEmail || !smtpPort || !smtpHostname || !smtpPassword || !smtpUsername) {
            toast({
                title: "Error",
                description: "Please fill in all SMTP fields before submitting.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            return;
        }

        const jsonData = {
            smtp_host: smtpHostname,
            smtp_port: smtpPort,
            smtp_username: smtpUsername,
            smtp_password: smtpPassword,
            smtp_sender_email: smtpEmail,
            created_by: user
        };

        try {
            const response = await AppSettings(jsonData);
            const statusCode = response?.status_code;

            if (statusCode === 200) {
                toast({
                    title: "Success",
                    description: response?.detail || "SMTP Email Server Configured Successfully!",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
            } else {
                throw new Error(response?.detail || "Failed to configure SMTP server.");
            }
        } catch (error) {
            console.error("Error while setting up email server:", error);

            toast({
                title: "Error",
                description: error.response?.detail || "Failed to configure email server. Please try again.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }
    };

    const handleWebFormonChange = (e) => {
        const {name, value} = e.target;
        setWebPreviewFormdata((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };
    const handleScribusFormonChange = (e) => {
        const {name, value} = e.target;
        setScribusFormdata((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };


    const handleSpellchecker = async () => {
        if (!SpellChecker) {
            toast({
                title: "Error",
                description: "Please add spellchecker url.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            return;
        }
        const jsonData = {
            spellChecker: SpellChecker,
            created_by: user
        };
        try {
            const response = await AppSettings(jsonData);
            const statusCode = response?.status_code;

            if (statusCode === 200) {
                toast({
                    title: "Success",
                    description: response?.detail || "Spell Checker Server Configured Successfully!",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
            } else {
                throw new Error(response?.detail || "Failed to configure Spell checker server.");
            }
        } catch (error) {
            console.error("Error while setting up email server:", error);

            toast({
                title: "Error",
                description: error.response?.detail || "Failed to configure spell checker server. Please try again.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }

    }

    const handlePPI = async () => {
        if (!ppiServer) {
            toast({
                title: "Error",
                description: "Please add PPI Server url.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            return;
        }
        const jsonData = {
            ppiSrv: ppiServer,
            created_by: localStorage.getItem("access_token"),
        };
        try {
            const response = await AppSettings(jsonData);
            const statusCode = response?.status_code;

            if (statusCode === 200) {
                toast({
                    title: "Success",
                    description: response?.detail || "PPI Server Configured Successfully!",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
            } else {
                throw new Error(response?.detail || "Failed to configure PPI server.");
            }
        } catch (error) {
            console.error("Error while setting up email server:", error);

            toast({
                title: "Error",
                description: error.response?.detail || "Failed to configure PPI server. Please try again.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }

    }


    const handleAI = async () => {
        if (!imageEnhancer && !bgrem) {
            toast({
                title: "Error",
                description: "Please add api url in all Fields.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            return;
        }
        const jsonData = {
            imageEnhance: imageEnhancer,
            bgRemover: bgrem,
            created_by: user
        };
        try {
            const response = await AppSettings(jsonData);
            const statusCode = response?.status_code;

            if (statusCode === 200) {
                toast({
                    title: "Success",
                    description: response?.detail || "AI Server Configured Successfully!",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
            } else {
                throw new Error(response?.detail || "Failed to configure AI server.");
            }
        } catch (error) {
            console.error("Error while setting up email server:", error);

            toast({
                title: "Error",
                description: error.response?.detail || "Failed to configure AI server. Please try again.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }

    }

    const sampleWebJsonData = {
        headlineFont: "",
        placeFont: "",
        storyFont: "",
        headlineColor: "",
        placeColor: "",
        storyColor: "",
        headlineFontSize: "",
        placeFontSize: "",
        storyFontSize: "",
        cardWidth: "",
        alignment: "",
        duplication:""

    }

    const sampleScribusJsonData = {
        pageHeight: "",
        pageWidth: "",
        gutterSpace: "",
        noColumn: "",
        storyWidth: "",
        headlinePref: "",
        placePref: "",
        storyPref: "",
        initialPoint: "",
        imageLocation: "",
        storyLocation: "",
        pageStorage: "",
        photoWidth: "",
        photoHeight: "",
    }

    useEffect(() => {
        const fetchData = async () => {
            const response = await FetchAppSettings();
            console.log(response)
            if (response?.data) {
                setSpellChecker(response?.data.spell_checker);
                setBgrem(response?.data.ai_photo_url)
                setPpiServer(response?.data.ppi_server_url)
                setImageEnhancer(response?.data.ai_enhancer_url)
                setSmtpPassword(response?.data.smtp_password)
                setSmtpHostname(response?.data.smtp_host)
                setSmtpPort(response?.data.smtp_port)
                setSmtpUsername(response?.data.smtp_username)
                setSmtpEmail(response?.data.smtp_sender_email)
                setWebPreviewFormdata(
                    response?.data.webPreviewFormdata
                        ? JSON.parse(response.data.webPreviewFormdata)
                        : sampleWebJsonData
                );

                setScribusFormdata(
                    response?.data.ScribusPreviewFormdata
                        ? JSON.parse(response.data.ScribusPreviewFormdata)
                        : sampleScribusJsonData
                );
                setPhotoWidth(response?.data.photoWidth)
                setPhotoHeight(response?.data.photoHeight)
            }
        }
        fetchData()
        setUser(localStorage.getItem("access_token"))
    }, [])
    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetchFonts();
                if (response?.status_code === 200) {
                    setFonts(response?.data)
                }
            } catch (error) {
                console.error("Error while fetching fonts:", error);

            }
        }
        fetchData()
    }, [])

    const handleSubmitScribusForm = async () => {
        if (!ScribusFormdata) {
            toast({
                title: "Error",
                description: "Please .",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            return;
        }
        const jsonData = {
            ScribusSettings: JSON.stringify(ScribusFormdata),
            created_by: user
        };
        try {
            const response = await AppSettings(jsonData);
            const statusCode = response?.status_code;

            if (statusCode === 200) {
                toast({
                    title: "Success",
                    description: response?.detail || "Scribus preference configured Successfully!",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
            } else {
                throw new Error(response?.detail || "Failed to configure Scribus preference.");
            }
        } catch (error) {
            console.error("Error while setting up app settings:", error);

            toast({
                title: "Error",
                description: error.response?.detail || "Failed to configure Scribus preference. Please try again.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }
        console.log(ScribusFormdata)
    }
    const handleSubmitwebPreviewForm = async () => {
        if (!webPreviewFormdata) {
            toast({
                title: "Error",
                description: "Please .",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            return;
        }
        const jsonData = {
            webSettings: JSON.stringify(webPreviewFormdata),
            created_by: user
        };
        try {
            const response = await AppSettings(jsonData);
            const statusCode = response?.status_code;

            if (statusCode === 200) {
                toast({
                    title: "Success",
                    description: response?.detail || "Web preference configured Successfully!",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
            } else {
                throw new Error(response?.detail || "Failed to configure Web preference.");
            }
        } catch (error) {
            console.error("Error while setting up app settings:", error);

            toast({
                title: "Error",
                description: error.response?.detail || "Failed to configure Web preference. Please try again.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }
        console.log(webPreviewFormdata)
    }

    const handleSubmitPhoto = async () => {
        if (!photoHeight && !photoWidth) {
            toast({
                title: "Error",
                description: "Please enter width and height of photo.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            return;
        }
        const jsonData = {
            photoHeight: photoHeight,
            photoWidth: photoWidth,
            created_by: user
        }
        try {
            const response = await AppSettings(jsonData);
            const statusCode = response?.status_code;

            if (statusCode === 200) {
                toast({
                    title: "Success",
                    description: response?.detail || "Photo Configuration set Successfully!",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
            } else {
                throw new Error(response?.detail || "Failed to set Photo Configuration.");
            }
        } catch (error) {
            console.error("Failed to set Photo Configuration.:", error);

            toast({
                title: "Error",
                description: error.response?.detail || "Failed to set Photo Configuration. Please try again.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }


    }
    return (
        <ScrollArea className="w-full h-[85vh]">
            <div className="w-full h-full flex flex-col  gap-[10px]">
                <div className="w-full h-[390px] flex flex-row gap-2 p-2">
                    <div
                        className="flex flex-col gap-2 w-[400px] h-full p-2 rounded-lg border-2 border-primary-background">
                        <span className="font-bold text-primary"> Email Settings </span>
                        <Separator className="bg-primary"/>
                        <Tabs defaultValue="email" className="w-[380px]">
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="email">Email Settings</TabsTrigger>
                                <TabsTrigger value="notification">Email Notifications Setup</TabsTrigger>
                            </TabsList>
                            <TabsContent value="email">
                                <Card>
                                    <div className="flex flex-col gap-2 w-full h-full p-3">
                                        <div className="flex flex-row gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label for="Smtp_host">SMTP HOST</Label>
                                                <Input id="SMTP_HOST" type="text" value={smtpHostname}
                                                       onChange={(e) => setSmtpHostname(e.target.value)}
                                                       placeholder="SMTP HOST"/>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <Label for="Smtp_host">SMTP PORT</Label>
                                                <Input id="SMTP_HOST" type="text" value={smtpPort}
                                                       onChange={(e) => setSmtpPort(e.target.value)}
                                                       placeholder="SMTP PORT"/>
                                            </div>
                                        </div>
                                        <div className="flex flex-row gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label for="Smtp_host">SMTP Username </Label>
                                                <Input id="SMTP_HOST" type="text" value={smtpUsername}
                                                       onChange={(e) => setSmtpUsername(e.target.value)}
                                                       placeholder="SMTP Username"/>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <Label for="Smtp_host">SMTP Password</Label>
                                                <Input id="SMTP_HOST" type="password" value={smtpPassword}
                                                       onChange={(e) => setSmtpPassword(e.target.value)}
                                                       placeholder="SMTP Password"/>
                                            </div>
                                        </div>
                                        <div className="flex flex-row gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label for="Smtp_host">Default Mail Address </Label>
                                                <Input id="SMTP_HOST" type="email" value={smtpEmail}
                                                       onChange={(e) => setSmtpEmail(e.target.value)}
                                                       placeholder="Default Email"/>
                                            </div>
                                        </div>
                                        <div className="flex flex-row gap-2 justify-end">
                                            <Button className="bg-primary" onClick={handleEmailSetup}>Save</Button>

                                        </div>
                                    </div>
                                </Card>
                            </TabsContent>
                            <TabsContent value="notification">
                                <Card>
                                    <div className="flex flex-col gap-2 p-2">
                                        <div
                                            className="p-2 rounded-lg flex flex-row justify-between items-center text-primary-background">
                                            <span>Daily Archive</span>
                                            <div className="flex flex-row gap-2 items-center">
                                                <Popover>
                                                    <PopoverTrigger>
                                                        <TooltipProvider>
                                                            <Tooltip>
                                                                <TooltipTrigger> <Button
                                                                    className="w-[20px] h-[30px] rounded-[50%]"><EditIcon/></Button>
                                                                </TooltipTrigger>
                                                                <TooltipContent side="right" sideOffset={5}>
                                                                    <p>Add to Emails to Daily Archive Email Router</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        </TooltipProvider>
                                                    </PopoverTrigger>
                                                    <PopoverContent>
                                                        <div className="w-full flex flex-col gap-2">
                                                            <Label className="text-primary">Mail route</Label>
                                                            <Input placeholder="Enter mails with semicolon"/>

                                                        </div>
                                                    </PopoverContent>
                                                </Popover>
                                                <Switch id="airplane-mode"/>
                                            </div>

                                        </div>
                                        <div
                                            className="p-2 rounded-lg flex flex-row justify-between text-center text-primary-background">
                                            <span>Approval Notifications</span>
                                            <div className="flex flex-row gap-2 items-center">
                                                <Switch id="airplane-mode"/>
                                            </div>
                                        </div>
                                        <div
                                            className="p-2 rounded-lg flex flex-row justify-between text-center text-primary-background">
                                            <span>Page created</span>
                                            <div className="flex flex-row gap-2 items-center">
                                                <Switch id="airplane-mode"/>
                                            </div>
                                        </div>
                                        <div
                                            className="p-2 rounded-lg flex flex-row justify-between text-center text-primary-background">
                                            <span>Page Approval</span>
                                            <div className="flex flex-row gap-2 items-center">
                                                <Switch id="airplane-mode"/>
                                            </div>
                                        </div>
                                        <div
                                            className="p-2 rounded-lg flex flex-row justify-end text-center text-primary-background">
                                            <Button>Submit</Button>
                                        </div>
                                    </div>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>
                    <div className="w-full h-[400px] flex flex-col">
                        <div
                            className="flex flex-col gap-2 w-full h-[180px] p-2 rounded-lg border-2 border-primary-background">
                            <span className="font-bold text-primary">Spell Checker </span>
                            <Separator className="bg-primary"/>
                            <div className="flex flex-col gap-2 w-full h-full p-3">
                                <div className="flex flex-row gap-2">
                                    <div className="flex flex-col w-full gap-2">
                                        <Label for="Spell_Check">Spell Checker URL</Label>
                                        <Input id="Spell_Check" type="text" value={SpellChecker}
                                               onChange={(e) => setSpellChecker(e.target.value)}
                                               placeholder="URL"/>
                                    </div>
                                </div>
                                <div className="flex flex-row gap-2 justify-end">
                                    <Button className="bg-primary" onClick={handleSpellchecker}>Save</Button>
                                </div>
                            </div>
                        </div>
                        <div className="w-full h-[320px] flex flex-row gap-2 p-2">
                            <div
                                className="flex flex-col gap-2 w-full h-[180px] p-2 rounded-lg border-2 border-primary-background">
                                <span className="font-bold text-primary"> PPI Settings </span>
                                <Separator className="bg-primary"/>
                                <div className="flex flex-col gap-2 w-full h-full p-3">
                                    <div className="flex flex-row gap-2">
                                        <div className="flex flex-col w-full gap-2">
                                            <Label for="Spell_Check">PPI Server</Label>
                                            <Input id="Spell_Check" type="text"
                                                   value={ppiServer}
                                                   onChange={(e) => setPpiServer(e.target.value)} placeholder="URL"/>
                                        </div>
                                    </div>
                                    <div className="flex flex-row gap-2 justify-end">
                                        <Button className="bg-primary" onClick={handlePPI}>Save</Button>
                                    </div>
                                </div>
                            </div>
                            <div
                                className="flex flex-col gap-2 w-full h-[180px] p-2 rounded-lg border-2 border-primary-background">
                                <span className="font-bold text-primary"> AI Settings </span>
                                <Separator className="bg-primary"/>
                                <div className="flex flex-col gap-2 w-full h-full p-3">
                                    <div className="flex flex-row gap-2">
                                        <div className="flex flex-col w-full gap-2">
                                            <Label for="Ai_enhancer">Image Enhancer API</Label>
                                            <Input id="Ai_enhancer" type="text" value={imageEnhancer}
                                                   onChange={(e) => setImageEnhancer(e.target.value)}
                                                   placeholder="URL"/>
                                        </div>
                                        <div className="flex flex-col w-full gap-2">
                                            <Label for="AI_Bgrm">BG Remover API</Label>
                                            <Input id="AI_Bgrm" type="text" value={bgrem}
                                                   onChange={(e) => setBgrem(e.target.value)}
                                                   placeholder="URL"/>
                                        </div>
                                    </div>
                                    <div className="flex flex-row gap-2 justify-end">
                                        <Button className="bg-primary" onClick={handleAI}>Save</Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="w-full h-[470px] border-primary-background border-2 rounded-lg p-4 flex flex-col gap-2">
                    <span className="font-bold text-primary"> Page Settings </span>
                    <Separator className="bg-primary"/>
                    <div className="w-full h-full flex flex-col">
                        <div className="w-full h-[320px] flex flex-row gap-2 p-2 rounded-lg">
                            <div className="w-full h-full flex flex-row gap-2">
                                <div
                                    className="flex w-[250px] h-full flex-col rounded-lg justify-between border-2 border-primary-background p-2">
                                    <div className="flex bg-primary"
                                         style={{width: `${photoWidth}px`, height: `${photoHeight}px`}}></div>
                                    <div className="flex h-[70px] w-full flex-row gap-2 justify-center items-center">
                                        <Label>W (px)</Label>
                                        <Input id="Width" type="text" name="photoWidth" value={photoWidth}
                                               onChange={(e) => setPhotoWidth(e.target.value)}/>
                                        <span className="text-red-900 font-bold">X</span>
                                        <Label>H (px)</Label>
                                        <Input id="Height" type="text" name="photoHeight" value={photoHeight}
                                               onChange={(e) => setPhotoHeight(e.target.value)}/>
                                    </div>
                                    <div className="w-full flex justify-end">
                                        <Button onClick={handleSubmitPhoto}>Save</Button>
                                    </div>
                                </div>
                                <div className="w-full h-full rounded-lg">
                                    <Tabs defaultValue="scribus" className="w-full">
                                        <TabsList className="grid w-full grid-cols-3">
                                            <TabsTrigger value="WebPreview">Web Preview</TabsTrigger>
                                            <TabsTrigger value="scribus">Scribus</TabsTrigger>
                                            <TabsTrigger value="whatsapp">Whatsapp</TabsTrigger>
                                        </TabsList>
                                        <TabsContent value="WebPreview">
                                            <Card className="min-h-[300px] p-2 flex flex-col gap-2">
                                                <div className="flex flex-row gap-2 w-full h-[100px]">
                                                    <div className="w-full h-full flex flex-col gap-2">
                                                        <div className="flex flex-col gap-2">
                                                            <Label>Font Settings</Label>
                                                            <Separator className="bg-primary"/>
                                                        </div>
                                                        <div className="flex flex-row w-full h-full gap-2">
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Headline</Label>
                                                                <Select
                                                                    name="headlineFont"
                                                                    value={webPreviewFormdata.headlineFont}
                                                                    onValueChange={(value) => setWebPreviewFormdata({
                                                                        ...webPreviewFormdata,
                                                                        headlineFont: value
                                                                    })}
                                                                >
                                                                    <SelectTrigger className="w-full">
                                                                        <SelectValue placeholder="Select a Font"/>
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        <SelectGroup>
                                                                            <SelectLabel>Fonts</SelectLabel>
                                                                            {fonts.map((font) => (
                                                                                <SelectItem key={font}
                                                                                            value={font}>{font}</SelectItem>
                                                                            ))}
                                                                        </SelectGroup>
                                                                    </SelectContent>
                                                                </Select>

                                                            </div>
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Place</Label>
                                                                <Select name="placeFont"
                                                                        value={webPreviewFormdata.placeFont}
                                                                        onValueChange={(value) => setWebPreviewFormdata({
                                                                            ...webPreviewFormdata,
                                                                            placeFont: value
                                                                        })}>
                                                                    <SelectTrigger className="w-full">
                                                                        <SelectValue placeholder="Select a Font"/>
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        <SelectGroup>
                                                                            <SelectLabel>Fonts</SelectLabel>
                                                                            {fonts.map((font) => (
                                                                                <SelectItem key={font}
                                                                                            value={font}>{font}</SelectItem>
                                                                            ))}
                                                                        </SelectGroup>
                                                                    </SelectContent>
                                                                </Select>
                                                            </div>
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Story</Label>
                                                                <Select name="storyFont"
                                                                        value={webPreviewFormdata.storyFont}
                                                                        onValueChange={(value) => setWebPreviewFormdata({
                                                                            ...webPreviewFormdata,
                                                                            storyFont: value
                                                                        })}>
                                                                    <SelectTrigger className="w-full">
                                                                        <SelectValue placeholder="Select a Font"/>
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        <SelectGroup>
                                                                            <SelectLabel>Fonts</SelectLabel>
                                                                            {fonts.map((font) => (
                                                                                <SelectItem key={font}
                                                                                            value={font}>{font}</SelectItem>
                                                                            ))}
                                                                        </SelectGroup>
                                                                    </SelectContent>
                                                                </Select>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="w-full h-full flex flex-col gap-2">
                                                        <div className="flex flex-col gap-2">
                                                            <Label>Color Settings</Label>
                                                            <Separator className="bg-primary"/>
                                                        </div>
                                                        <div className="flex flex-row w-full h-full gap-2">
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Headline</Label>
                                                                <Input name="headlineColor"
                                                                       value={webPreviewFormdata.headlineColor || ""}
                                                                       onChange={handleWebFormonChange}
                                                                       placeholder="Enter Hex Code"/>
                                                            </div>
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Place</Label>
                                                                <Input name="placeColor"
                                                                       value={webPreviewFormdata.placeColor || ""}
                                                                       onChange={handleWebFormonChange}
                                                                       placeholder="Enter Hex Code"/>
                                                            </div>
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Story</Label>
                                                                <Input name="storyColor"
                                                                       value={webPreviewFormdata.storyColor || ""}
                                                                       onChange={handleWebFormonChange}
                                                                       placeholder="Enter Hex Code"/>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex flex-row gap-2 w-full h-[100px]">
                                                    <div className="w-full h-full flex flex-col gap-2">
                                                        <div className="flex flex-col gap-2">
                                                            <Label>Font Size Settings</Label>
                                                            <Separator className="bg-primary"/>
                                                        </div>
                                                        <div className="flex flex-row w-full h-full gap-2">
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Headline</Label>
                                                                <Input type="number" name="headlineFontSize"
                                                                       value={webPreviewFormdata.headlineFontSize || ""}
                                                                       onChange={handleWebFormonChange}/>
                                                            </div>
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Place</Label>
                                                                <Input type="number" name="placeFontSize"
                                                                       value={webPreviewFormdata.placeFontSize || ""}
                                                                       onChange={handleWebFormonChange}/>
                                                            </div>
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Story</Label>
                                                                <Input type="number" name="storyFontSize"
                                                                       value={webPreviewFormdata.storyFontSize || ""}
                                                                       onChange={handleWebFormonChange}/>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="w-full h-full flex flex-col gap-2">
                                                        <div className="flex flex-col gap-2">
                                                            <Label>StoryCard Settings</Label>
                                                            <Separator className="bg-primary"/>
                                                        </div>
                                                        <div className="flex flex-row w-full h-full gap-2">
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Card Width</Label>
                                                                <Input name="cardWidth"
                                                                       value={webPreviewFormdata.cardWidth || ""}
                                                                       onChange={handleWebFormonChange}/>
                                                            </div>
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Alignment</Label>
                                                                <Select name="alignment"
                                                                        value={webPreviewFormdata.alignment}
                                                                        onValueChange={(value) => setWebPreviewFormdata({
                                                                            ...webPreviewFormdata,
                                                                            alignment: value
                                                                        })}>
                                                                    <SelectTrigger className="w-full">
                                                                        <SelectValue placeholder="Select an Alignment"/>
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        <SelectGroup>
                                                                            <SelectLabel>Alignments</SelectLabel>
                                                                            <SelectItem value="left">Left</SelectItem>
                                                                            <SelectItem value="right">Right</SelectItem>
                                                                            <SelectItem
                                                                                value="center">Center</SelectItem>
                                                                            <SelectItem
                                                                                value="justify">Justify</SelectItem>
                                                                        </SelectGroup>
                                                                    </SelectContent>
                                                                </Select>
                                                            </div>
                                                            <div className="w-full flex flex-col gap-2">
                                                                <Label>Duplication Checker</Label>
                                                                <Select name="duplication"
                                                                        value={webPreviewFormdata.duplication}
                                                                        onValueChange={(value) => setWebPreviewFormdata({
                                                                            ...webPreviewFormdata,
                                                                            duplication: value
                                                                        })}>
                                                                    <SelectTrigger className="w-full">
                                                                        <SelectValue placeholder="Select options"/>
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        <SelectGroup>
                                                                            <SelectLabel>Select</SelectLabel>
                                                                            <SelectItem value="1">Active</SelectItem>
                                                                            <SelectItem value="0">Disable</SelectItem>
                                                                        </SelectGroup>
                                                                    </SelectContent>
                                                                </Select>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex w-full h-[50px] justify-end">
                                                    <Button onClick={handleSubmitwebPreviewForm}>Save</Button>
                                                </div>
                                            </Card>
                                        </TabsContent>

                                        <TabsContent value="scribus">
                                            <Card className="min-h-[300px] flex flex-col p-2 gap-2">
                                                <div className="flex flex-row gap-2 w-full h-[100px]">
                                                    <div className="w-full h-full flex flex-col gap-2">
                                                        <div className="flex flex-col gap-2">
                                                            <Label>Page Settings</Label>
                                                            <Separator className="bg-primary"/>
                                                        </div>
                                                        <div className="flex flex-row w-full h-full gap-2">
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Page Height</Label>
                                                                <Input
                                                                    name="pageHeight"
                                                                    value={ScribusFormdata.pageHeight || ""}
                                                                    onChange={handleScribusFormonChange}
                                                                />
                                                            </div>

                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Page Width</Label>
                                                                <Input
                                                                    name="pageWidth"
                                                                    value={ScribusFormdata.pageWidth || ""}
                                                                    onChange={handleScribusFormonChange}
                                                                />
                                                            </div>

                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Gutter Space</Label>
                                                                <Input
                                                                    name="gutterSpace"
                                                                    value={ScribusFormdata.gutterSpace || ""}
                                                                    onChange={handleScribusFormonChange}
                                                                />
                                                            </div>

                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>No of Columns</Label>
                                                                <Input
                                                                    type="number"
                                                                    name="noColumn"
                                                                    value={ScribusFormdata.noColumn || ""}
                                                                    onChange={handleScribusFormonChange}
                                                                />
                                                            </div>

                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Story Width</Label>
                                                                <Input
                                                                    name="storyWidth"
                                                                    value={ScribusFormdata.storyWidth || ""}
                                                                    onChange={handleScribusFormonChange}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>

                                                </div>
                                                <div className="flex flex-row gap-2 w-full h-[100px]">
                                                    <div className="w-full h-full flex flex-col gap-2">
                                                        <div className="flex flex-col gap-2">
                                                            <Label>Scribus Style Preference</Label>
                                                            <Separator className="bg-primary"/>
                                                        </div>

                                                        <div className="flex flex-row w-full h-full gap-2">
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Headline Preference</Label>
                                                                <Input
                                                                    name="headlinePref"
                                                                    value={ScribusFormdata.headlinePref || ""}
                                                                    onChange={handleScribusFormonChange}
                                                                />
                                                            </div>

                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Place Preference</Label>
                                                                <Input
                                                                    name="placePref"
                                                                    value={ScribusFormdata.placePref || ""}
                                                                    onChange={handleScribusFormonChange}
                                                                />
                                                            </div>

                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Story Preference</Label>
                                                                <Input
                                                                    name="storyPref"
                                                                    value={ScribusFormdata.storyPref || ""}
                                                                    onChange={handleScribusFormonChange}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="w-full h-full flex flex-col gap-2">
                                                        <div className="flex flex-col gap-2">
                                                            <Label>Other Preference</Label>
                                                            <Separator className="bg-primary"/>
                                                        </div>

                                                        <div className="flex flex-row w-full h-full gap-2">
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Initial Point</Label>
                                                                <Input
                                                                    name="initialPoint"
                                                                    value={ScribusFormdata.initialPoint || ""}
                                                                    onChange={handleScribusFormonChange}
                                                                />
                                                            </div>

                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Image Location</Label>
                                                                <Input
                                                                    name="imageLocation"
                                                                    value={ScribusFormdata.imageLocation || ""}
                                                                    onChange={handleScribusFormonChange}
                                                                />
                                                            </div>

                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Story Location</Label>
                                                                <Input
                                                                    name="storyLocation"
                                                                    value={ScribusFormdata.storyLocation || ""}
                                                                    onChange={handleScribusFormonChange}
                                                                />
                                                            </div>

                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Page Storage</Label>
                                                                <Input
                                                                    name="pageStorage"
                                                                    value={ScribusFormdata.pageStorage || ""}
                                                                    onChange={handleScribusFormonChange}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex flex-row gap-2 w-full h-[100px]">
                                                    <div className="w-full h-full flex flex-col gap-2">
                                                        <div className="flex flex-col gap-2">
                                                            <Label>Photo Preference</Label>
                                                            <Separator className="bg-primary"/>
                                                        </div>
                                                        <div className="flex flex-row w-full h-full gap-2">
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Photo Width</Label>
                                                                <Input
                                                                    name="photoWidth"
                                                                    value={ScribusFormdata.photoWidth || ""}
                                                                    onChange={handleScribusFormonChange}
                                                                    placeholder="Enter width in mm"
                                                                />
                                                            </div>
                                                            <div className="w-full h-full gap-2 flex flex-col">
                                                                <Label>Photo Height</Label>
                                                                <Input
                                                                    name="photoHeight"
                                                                    value={ScribusFormdata.photoHeight || ""}
                                                                    onChange={handleScribusFormonChange}
                                                                    placeholder="Enter height in mm"
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col  w-full h-full items-end justify-end">
                                                        <Button className="w-[100px]"
                                                                onClick={handleSubmitScribusForm}>Save</Button>
                                                    </div>
                                                </div>
                                            </Card>
                                        </TabsContent>
                                        <TabsContent value="whatsapp">
                                            <Card className="min-h-[300px] flex flex-col p-2 gap-2">
                                                <div className="flex flex-col gap-2 p-1">
                                                    <Label>Setup whatsapp</Label>
                                                    <Separator className="bg-primary"/>
                                                    <Label>API URL</Label>
                                                    <Input/>
                                                </div>
                                                <div className="flex flex-row w-full h-full gap-2 p-1">
                                                    <div className="flex w-full flex-col gap-2">
                                                        <Label>SID</Label>
                                                        <Input/>
                                                    </div>
                                                    <div className="flex  w-full flex-col gap-2 p-1">
                                                        <Label>Auth Token</Label>
                                                        <Input/>
                                                    </div>
                                                </div>
                                                <div className="flex flex-row justify-between w-full h-full gap-2 p-1">
                                                    <div className="flex w-[350px] flex-col gap-2 p-1">
                                                        <Label>Twilio Whatsapp No</Label>
                                                        <Input/>
                                                    </div>
                                                    <Button>Save</Button>
                                                </div>
                                            </Card>
                                        </TabsContent>
                                    </Tabs>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </ScrollArea>
    )
}