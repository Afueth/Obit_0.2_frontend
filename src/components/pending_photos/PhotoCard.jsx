import { forwardRef } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card.jsx";
import { Download, Eye } from "lucide-react";
import {
    ContextMenu,
    ContextMenuTrigger,
    ContextMenuContent,
    ContextMenuItem,
} from "@/components/ui/context-menu";

const PhotoCard = forwardRef(({ img }, ref) => {
    const handleDownload = () => {
        const link = document.createElement("a");
        link.href = `data:image/jpeg;base64,${img.base64}`;
        link.download = img.filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleView = () => {
        const imageWindow = window.open();
        imageWindow.document.write(
            `<img src="data:image/jpeg;base64,${img.base64}" alt="${img.filename}" style="max-width:100%; max-height:100vh;" />`
        );
        imageWindow.document.title = img.filename;
    };

    return (
        <ContextMenu>
            <ContextMenuTrigger>
                <Card ref={ref} className="w-[250px] h-[270px]">
                    <CardHeader>
                        <CardTitle className="flex flex-row justify-between gap-2 items-center">
                            <span className="text-primary text-sm font-bold">{img.filename}</span>
                        </CardTitle>
                        <img
                            src={`data:image/jpeg;base64,${img.base64}`}
                            alt={img.filename}
                            className="w-[217px] h-[189px] object-cover border-2 border-primary rounded-lg"
                        />
                    </CardHeader>
                </Card>
            </ContextMenuTrigger>

            <ContextMenuContent className="w-40 flex flex-col gap-2 p-1">
                <ContextMenuItem className="hover:cursor-pointer" onClick={handleDownload}>
                    <Download className="mr-2 h-4 w-4" /> Download
                </ContextMenuItem>
                <ContextMenuItem className="hover:cursor-pointer" onClick={handleView}>
                    <Eye className="mr-2 h-4 w-4" /> View
                </ContextMenuItem>
            </ContextMenuContent>
        </ContextMenu>
    );
});

PhotoCard.displayName = "PhotoCard";

export default PhotoCard;
