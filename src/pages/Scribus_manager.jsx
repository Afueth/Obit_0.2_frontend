/*
 Created on 03-02-2025
 Project: frontend
 Author: Donis Abraham
*/
import {Button} from "@/components/ui/button";
import {
    Card,
    CardContent,

} from "@/components/ui/card";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    GitGraphIcon,
    MonitorIcon,
    PenIcon, SaveAllIcon,
    TrashIcon,
    UploadCloudIcon,
    UploadIcon
} from "lucide-react";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";

import {Separator} from "@/components/ui/separator.jsx";
import {useEffect, useState} from "react";
import MonacoEditor from "@monaco-editor/react";
import AddVm from "@/api/Scribus_Manager/AddVm.jsx";
import {toast} from "@/hooks/use-toast.jsx";
import GetVM from "@/api/Scribus_Manager/getVm.jsx";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import deleteVm from "@/api/Scribus_Manager/DeleteVm.jsx";
import updateVm from "@/api/Scribus_Manager/UpdateVm.jsx";
import pyscripter from "@/api/Scribus_Manager/Pyscripter.jsx";
import getScript from "@/api/Scribus_Manager/getScript.jsx";
import scribuslogo from "@/assets/images/scribus.png"
import start_xdvc from "@/api/Scribus_Manager/start_xdvc.jsx";
import PyScripterOK from "@/api/Scribus_Manager/cfgScripter.jsx";
import getScriptOk from "@/api/Scribus_Manager/getcfg.jsx";
import UploadTempates from "@/api/uploadTemplate/uploadTempates.jsx";
import {
    CustomPopover,
    CustomPopoverTrigger,
    CustomPopoverContent,
    CustomPopoverClose
} from "@/components/customPopover"
export default function ScribusManager() {

    const [pyscript, setPyScript] = useState(null);
    const [pyscriptok, setPyScriptok] = useState(null);
    const [theme, setTheme] = useState(null);
    const [VMname, setVMName] = useState(null);
    const [VMip, setVMip] = useState(null);
    const [VMPort, setVMPort] = useState(null);
    const [servers, setServers] = useState([]);
    const [open, setOpen] = useState(false);
    const [selectedServer, setSelectedServer] = useState({});
    const [deleteServer, setDeleteServer] = useState(false);
    const [server_console, setConsole] = useState({});

    const TemplateNameOdd = "TemplateOdd.sla"
    const TemplateNameEven = "TemplateEven.sla"

    const [TemplateOdd, setTemplateOdd] = useState('');
    const [TemplateEven, setTemplateEven] = useState('');




    const handleUploadTemplate = async () => {
        try {
            let formData = new FormData();

            if (TemplateOdd) {
                formData.append("template_name", TemplateNameOdd);
                formData.append("file", TemplateOdd);
            }
            if (TemplateEven) {
                formData.append("template_name", TemplateNameEven);
                formData.append("file", TemplateEven);
            }

            formData.append("created_by", localStorage.getItem("access_token"));
            const response = await UploadTempates(formData);
            const statusCode = response?.status_code;

            switch (statusCode) {
                case 200:
                    setTemplateEven(null)
                    setTemplateOdd(null)
                    toast({
                        title: "Success",
                        description: response?.details || "unknown!",
                        status: "success",
                        duration: 3000,
                        isClosable: true,
                    });
                    break;

                case 500:
                    toast({
                        title: "Info",
                        description: response?.details || "unknown!",
                        status: "info",
                        duration: 3000,
                        isClosable: true,
                    });
                    break;

                default:
                    throw new Error(response?.details || "unknown!");
            }

        } catch (error) {
            console.error('Upload error:', error);
        }
    };




    useEffect(() => {
        if (selectedServer) {
            setVMName(selectedServer.VM_name || "");
            setVMip(selectedServer.VM_ip || "");
            setVMPort(selectedServer.VM_port || "");
        }
    }, [selectedServer]);

    useEffect(() => {
        const theme = localStorage.getItem("dark_theme");
        if (theme) {
            setTheme("vs-dark");
        } else {
            setTheme("light");
        }
    }, [])

    const handlePyScriptOk = async () => {
        try {
            const new_script = {
                VMScriptok: pyscriptok,
                created_by: localStorage.getItem("access_token"),
            }
            await PyScripterOK(new_script)
            setTimeout(() => {
                setOpen(false);
                toast({
                    title: "Success",
                    description: "New Script Upload to all Scribus VM!",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
            }, 500);

        } catch (error) {
            console.error("Error while adding VM:", error);
            toast({
                title: "Error",
                description: "Failed to add VM. Please try again.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }
    }

    const handlepyScript = async () => {
        try {
            const new_script = {
                VMScript: pyscript,
                created_by: localStorage.getItem("access_token"),
            }
            await pyscripter(new_script)
            setTimeout(() => {
                setOpen(false);
                toast({
                    title: "Success",
                    description: "New Script Upload to all Scribus VM!",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
            }, 500);


        } catch (error) {
            console.error("Error while adding VM:", error);
            toast({
                title: "Error",
                description: "Failed to add VM. Please try again.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }

    };
    useEffect(() => {
        const get_vm = async () => {
            try {
                const data = await GetVM();
                setServers(data);
            } catch (error) {
                console.error("Error fetching VMs:", error);
            }
        };

        get_vm();
    }, []);
    useEffect(() => {
        const getscript_cfg = async () => {
            try {
                const script_response = await getScript()
                const ok_script_response = await getScriptOk()
                setPyScript(script_response.script);
                setPyScriptok(ok_script_response.script);

            } catch (error) {
                console.error("Error fetching VMs:", error);
            }
        }
        getscript_cfg();

    }, []);
    const handleAddVm = async () => {
        if (!VMname || !VMip || !VMPort) {
            toast({
                title: "Warning",
                description: "Please enter all details.",
                status: "warning",
                duration: 3000,
                isClosable: true,
            });
            return;
        }
        try {

            const jsondata =
            {
                VM_name: VMname,
                VM_ip: VMip,
                VM_port: VMPort,
                VM_status: 1,
                created_by: localStorage.getItem("access_token"),
            }

            const response = await AddVm(jsondata);
            const vmData = response.find(item => item && item.status_code === 200);
            if (vmData?.status_code === 200) {
                setServers((prevServers) => [...prevServers, vmData?.data]);
                setTimeout(() => {
                    setOpen(false);
                    toast({
                        title: "Success",
                        description: "VM Added Successfully!",
                        status: "success",
                        duration: 3000,
                        isClosable: true,
                    });
                }, 500);
                setVMName(null);
                setVMip(null);
                setVMPort(null);
            }


        } catch (error) {
            console.error("Error while adding VM:", error);
            toast({
                title: "Error",
                description: "Failed to add VM. Please try again.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }
    };

    const handleUpdateVM = async () => {
        if (!VMname || !VMip || !VMPort) {
            toast({
                title: "Warning",
                description: "Please fill in all required fields.",
                status: "warning",
                duration: 3000,
                isClosable: true,
            });
            return;
        }
        try {
            const response = await updateVm({
                VM_id: selectedServer.id,
                VM_name: VMname,
                VM_ip: VMip,
                VM_port: VMPort,
                VM_status: 1,
                created_by: localStorage.getItem("access_token"),
            });
            setServers((prevServers) =>
                prevServers.map((server) =>
                    server.id === selectedServer.id ? response : server
                )
            );
            setTimeout(() => {
                setOpen(false);
                toast({
                    title: "Success",
                    description: "VM updated successfully!",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
            }, 500);
            setVMName(null);
            setVMip(null);
            setVMPort(null);
        } catch (error) {
            console.error("Error while updating VM:", error);
            toast({
                title: "Error",
                description: "Failed to update VM. Please try again.",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }
    };
    const handleDeleteServer = async () => {
        try {
            const response = await deleteVm(deleteServer.VM_ip);
            if (!response) {
                throw new Error("Failed to delete Scribus VM Setup");
            }

            setServers((prevServers) =>
                prevServers.filter((server) => server.VM_ip !== deleteServer.VM_ip)
            );
            toast({
                title: "Server Deleted",
                description: "Successfully deleted Scribus VM",
                status: "success",
                duration: 3000,
                isClosable: true,
            });

        } catch (error) {
            console.error("Error deleting server:", error);

            toast({
                title: "Error",
                description: "Failed to delete Scribus VM",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }
    };
    const handle_xdvc = async () => {
        try {
            if (!server_console?.VM_ip || !server_console?.VM_port) {
                throw new Error("Missing VM IP or Port");
            }


            const ip = server_console.VM_ip;
            const port = server_console.VM_port;

            const xdvc_url = await start_xdvc(ip, port);

            if (!xdvc_url) {
                throw new Error("Invalid XDVC URL");
            }
            setConsole(null)
            window.open(xdvc_url.xdvc_url, "_blank");

        } catch (error) {
            console.error("Failed to start Xdvc Console:", error);

            toast({
                title: "Error",
                description: error.message || "Failed to start Xdvc Console",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        }
    };


    return (
        <div className="w-full h-full flex flex-col gap-2">
            <Tabs defaultValue="scribus_server" className="w-full">
                <TabsList className="flex flex-row gap-2 w-[500px]">
                    <TabsTrigger value="template">Template Management</TabsTrigger>
                    <TabsTrigger value="scribus_script">Scripts Management</TabsTrigger>
                    <TabsTrigger value="scribus_server">Scribus Servers</TabsTrigger>
                </TabsList>
                <TabsContent value="template" className="w-full min-h-[800px]">
                    <Card className="w-full flex justify-center">
                        <CardContent className="flex w-[1000px] flex-row gap-2 mt-3">
                            <div className="w-full flex flex-col h-[250px] border-2 rounded-lg">
                                <div
                                    className="flex justify-center text-primary-foreground items-center w-full h-[50px] bg-primary rounded-t-lg">
                                    Obit ODD Template
                                </div>
                                <div className="w-full h-full flex gap-2 flex-row p-2">
                                    <div className="w-[200px] h-full border-2 rounded-lg">
                                        <img src={scribuslogo} alt="scribus logo"/>
                                    </div>
                                    <div className="w-full flex flex-col justify-between h-full p-6">
                                        <div className="flex flex-col gap-2">
                                            <Label
                                                for="Template">Template: <span>{TemplateNameOdd}</span></Label>
                                            <Label for="Template">Uploaded Date: <span>19-02-2025</span></Label>
                                        </div>
                                        <div className="flex flex-row gap-2 justify-end w-full">
                                            <Sheet>
                                                <SheetTrigger> <Button><UploadCloudIcon/>Upload</Button>
                                                </SheetTrigger>
                                                <SheetContent>
                                                    <SheetHeader>
                                                        <SheetTitle>Upload New Odd Template</SheetTitle>
                                                        <div className="w-full h-full flex flex-col gap-3 justify-center">
                                                            <img src={scribuslogo} alt="scribus logo"/>
                                                            <span className="text-primary font-bold">Select a Scribus Template:</span>
                                                            <Input type="file" accept=".sla"
                                                                   onChange={(e) => setTemplateOdd(e.target.files[0])}/>
                                                            <span
                                                                className="text-red-900">Default FileName: {TemplateNameOdd}</span>
                                                            <div className="w-full h-full flex flex-row-reverse">
                                                                <Button onClick={handleUploadTemplate}><SaveAllIcon/>Submit</Button>

                                                            </div>
                                                        </div>
                                                    </SheetHeader>
                                                </SheetContent>
                                            </Sheet>
                                        </div>
                                    </div>

                                </div>
                            </div>
                            <div className="w-full flex flex-col h-[250px] border-2 rounded-lg">
                                <div
                                    className="flex justify-center text-primary-foreground items-center w-full h-[50px] bg-primary rounded-t-lg">
                                    Obit EVEN Template
                                </div>
                                <div className="w-full h-full flex gap-2 flex-row p-2">
                                    <div className="w-[200px] h-full border-2 rounded-lg">
                                        <img src={scribuslogo} alt="scribus logo"/>
                                    </div>
                                    <div className="w-full flex flex-col justify-between h-full p-6">
                                        <div className="flex flex-col gap-2">
                                            <Label
                                                for="Template">Template: <span>{TemplateNameEven}</span></Label>
                                            <Label for="Template">Uploaded Date: <span>19-02-2025</span></Label>
                                        </div>
                                        <div className="flex flex-row gap-2 justify-end w-full">
                                            <Sheet>
                                                <SheetTrigger> <Button><UploadCloudIcon/>Upload</Button>
                                                </SheetTrigger>
                                                <SheetContent>
                                                    <SheetHeader>
                                                        <SheetTitle>Upload New Even Template</SheetTitle>
                                                        <div className="w-full h-full flex flex-col gap-2 justify-center">
                                                            <img src={scribuslogo} alt="scribus logo"/>
                                                            <span className="text-primary font-bold">Select a Scribus Template:</span>
                                                            <Input type="file" accept=".sla"
                                                                   onChange={(e) => setTemplateEven(e.target.files[0])}/>
                                                            <span
                                                                className="text-red-900">Default FileName: {TemplateNameEven}</span>
                                                            <div className="w-full h-full flex flex-row-reverse">
                                                                <Button onClick={handleUploadTemplate}><SaveAllIcon/>Submit</Button>

                                                            </div>
                                                        </div>
                                                    </SheetHeader>
                                                </SheetContent>
                                            </Sheet>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </CardContent>
                    </Card>

                </TabsContent>
                <TabsContent
                    value="scribus_script"
                >
                    <Tabs defaultValue="script1" className="w-full">
                        <TabsList className="grid w-[400px] grid-cols-2">
                            <TabsTrigger value="script1">unit_obit_script.py</TabsTrigger>
                            <TabsTrigger value="script2">ok_obit_script.py</TabsTrigger>
                        </TabsList>
                        <TabsContent
                            value="script1"
                            className="w-full flex-col gap-2  p-2 min-h-[900px] border-2 rounded-lg"
                        >
                            <MonacoEditor
                                height="620px"
                                defaultLanguage="python"
                                defaultValue={pyscript}
                                theme={theme}
                                onChange={(value) => setPyScript(value)}
                            />
                            <div className="flex flex-row mt-2 w-full gap-2 justify-end">
                                <Button onClick={handlepyScript}>Upload</Button>
                            </div>
                        </TabsContent>
                        <TabsContent
                            value="script2"
                            className="w-full flex-col gap-2  p-2 min-h-[900px] border-2 rounded-lg"
                        >
                            <MonacoEditor
                                height="620px"
                                defaultLanguage="python"
                                defaultValue={pyscriptok}
                                theme={theme}
                                onChange={(value) => setPyScriptok(value)}
                            />
                            <div className="flex flex-row mt-2 w-full justify-end">
                                <Button onClick={handlePyScriptOk}>Upload</Button>
                            </div>
                        </TabsContent>
                    </Tabs>
                </TabsContent>
                <TabsContent
                    value="scribus_server"
                >
                    <div className="flex flex-col gap-2">
                        <span className="text-center font-semibold text-lg">Scribus Servers</span>
                        <div className="flex justify-center items-center flex-col w-full h-full">
                            <div className="w-full h-[40px] flex flex-row justify-end">
                                <Sheet open={open} onOpenChange={setOpen}>
                                    <SheetTrigger><Button onClick={() => setOpen(true)}
                                                          className="flex items-center gap-2 bg-primary text-primary-foreground">
                                        <GitGraphIcon size={16}/>
                                        Add Scribus VM
                                    </Button></SheetTrigger>
                                    <SheetContent className="w-[350px] min-h-[95vh] flex flex-col gap-2"
                                                  side="right">
                                        <SheetHeader>
                                            <SheetTitle>Add New VM</SheetTitle>
                                        </SheetHeader>
                                        <Separator className="bg-primary"/>
                                        <div className="w-full h-full p-2 flex flex-col gap-4">
                                            <div className="w-full h-[40px] flex flex-col">
                                                <Label>VM Name</Label>
                                                <Input type="text" placeholder="Scribus VM Name" onChange={(e) => {
                                                    setVMName(e.target.value)
                                                }} required/>
                                            </div>
                                            <div className="w-full h-[40px] flex flex-col ">
                                                <Label>VM IP</Label>
                                                <Input type="text" placeholder="Ip address" onChange={(e) => {
                                                    setVMip(e.target.value)
                                                }} required/>
                                            </div>
                                            <div className="w-full h-[40px] flex flex-col">
                                                <Label>VM Port</Label>
                                                <Input type="text" placeholder="Port" onChange={(e) => {
                                                    setVMPort(e.target.value)
                                                }} required/>
                                            </div>

                                            <div className="w-full h-[40px] mt-[15px] flex flex-row justify-end">
                                                <Button onClick={handleAddVm}>Add</Button>
                                            </div>
                                        </div>
                                    </SheetContent>
                                </Sheet>
                            </div>
                            <Table className="w-full">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="text-start font-bold">Scribus Server</TableHead>
                                        <TableHead className="text-center font-bold">IP</TableHead>
                                        <TableHead className="text-center font-bold">Port</TableHead>
                                        <TableHead className="text-center font-bold">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {servers.length > 0 ? (
                                        servers.map((server, index) => (
                                            <TableRow key={index}>
                                                <TableCell
                                                    className="text-start font-medium">{server.VM_name}</TableCell>
                                                <TableCell className="text-center">{server.VM_ip}</TableCell>
                                                <TableCell className="text-center">{server.VM_port}</TableCell>
                                                <TableCell className="flex justify-center flex-row gap-3">
                                                    <Sheet>
                                                        <SheetTrigger>
                                                            <Button
                                                                className="flex items-center gap-2 bg-primary text-primary-foreground">
                                                                <GitGraphIcon size={16}/>
                                                                Monitor
                                                            </Button>
                                                        </SheetTrigger>
                                                        <SheetContent className="w-full min-h-[95vh]" side="bottom">
                                                            <SheetHeader>
                                                                <SheetTitle>Obit Flask Server Monitor</SheetTitle>
                                                            </SheetHeader>

                                                            <embed
                                                                className="w-full h-[90vh] border-2 border-primary rounded-2xl"
                                                                src={`http://${server.VM_ip}:${server.VM_port}`}
                                                                type="text/html"
                                                            />
                                                        </SheetContent>
                                                    </Sheet>
                                                    <Dialog>
                                                        <DialogTrigger asChild>
                                                            <Button onClick={() => {
                                                                setSelectedServer(server);
                                                            }}>
                                                                <PenIcon/> Edit
                                                            </Button>
                                                        </DialogTrigger>
                                                        <DialogContent className="sm:max-w-[425px]">
                                                            <DialogHeader>
                                                                <DialogTitle>Scribus
                                                                    Server {selectedServer.VM_name}</DialogTitle>
                                                                <DialogDescription>
                                                                    Scribus Server Details
                                                                </DialogDescription>
                                                            </DialogHeader>
                                                            <div className="w-full h-full p-2 flex flex-col gap-4">
                                                                <div className="w-full h-[40px] flex flex-col">
                                                                    <Label>VM Name</Label>
                                                                    <Input type="text" placeholder="Scribus VM Name"
                                                                           value={VMname}
                                                                           onChange={(e) => {
                                                                               setVMName(e.target.value)
                                                                           }} required/>
                                                                </div>
                                                                <div className="w-full h-[40px] flex flex-col ">
                                                                    <Label>VM IP</Label>
                                                                    <Input type="text" placeholder="Ip address"
                                                                           value={VMip}
                                                                           onChange={(e) => {
                                                                               setVMip(e.target.value)
                                                                           }} required/>
                                                                </div>
                                                                <div className="w-full h-[40px] flex flex-col">
                                                                    <Label>VM Port</Label>
                                                                    <Input type="text" placeholder="Port"
                                                                           value={VMPort}
                                                                           onChange={(e) => {
                                                                               setVMPort(e.target.value)
                                                                           }} required/>
                                                                </div>
                                                            </div>
                                                            <DialogFooter>
                                                                <div
                                                                    className="w-full h-[40px] mt-[80px] flex flex-row justify-end">
                                                                    <Button onClick={handleUpdateVM}><UploadIcon/>Update</Button>
                                                                </div>
                                                            </DialogFooter>
                                                        </DialogContent>
                                                    </Dialog>
                                                    <CustomPopover>
                                                        <CustomPopoverTrigger asChild>
                                                            <Button onClick={() => setDeleteServer(server)}>
                                                                <TrashIcon /> Delete
                                                            </Button>
                                                        </CustomPopoverTrigger>
                                                        <CustomPopoverContent className="w-[350px]">
                                                            <div className="space-y-2">
                                                                <div className="text-lg font-semibold">
                                                                    Scribus Server {selectedServer?.VM_name}
                                                                </div>
                                                                <div className="text-sm text-muted-foreground">
                                                                    Do you want to delete the server forever?
                                                                </div>
                                                            </div>
                                                            <div className="mt-4 flex justify-end space-x-2">
                                                                <CustomPopoverClose asChild>
                                                                    <Button variant="ghost">Cancel</Button>
                                                                </CustomPopoverClose>
                                                                <CustomPopoverClose asChild>
                                                                    <Button onClick={handleDeleteServer} variant="destructive">
                                                                        Delete
                                                                    </Button>
                                                                </CustomPopoverClose>
                                                            </div>
                                                        </CustomPopoverContent>
                                                    </CustomPopover>
                                                    <Button onClick={() => {
                                                        setConsole(server);
                                                        handle_xdvc();
                                                    }}>
                                                        <MonitorIcon/> Console
                                                    </Button>
                                                </TableCell>
                                            </TableRow>))
                                    ) : (<TableRow>
                                        <TableCell colSpan="8" className="text-center py-4">
                                            No matching records found.
                                        </TableCell>
                                    </TableRow>)
                                    }
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
