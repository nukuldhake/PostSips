import { useState, useEffect } from "react";
import { Download, MoreHorizontal, Trash2, Expand, Loader2, Sparkles, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { format } from "date-fns";

const ImageHistory = () => {
    const [images, setImages] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchImages = async () => {
            try {
                const userId = api.getUserId();
                if (!userId) return;
                const data = await api.fetch(`/users/${userId}/images/`);
                setImages(data);
            } catch (error) {
                toast.error("Failed to load images.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchImages();
    }, []);

    return (
        <>
            <div className="animate-fade-in space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1>Image History</h1>
                        <p className="mt-1 text-muted-foreground">View and download your previously generated AI images.</p>
                    </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {isLoading ? (
                        <div className="col-span-full py-12 flex justify-center text-muted-foreground">
                            <Loader2 className="h-8 w-8 animate-spin" />
                        </div>
                    ) : images.length === 0 ? (
                        <div className="col-span-full py-12 flex flex-col items-center justify-center text-center text-muted-foreground border-2 border-dashed border-border rounded-xl">
                            <ImageIcon className="mb-4 h-12 w-12 opacity-50" />
                            <h3 className="text-lg font-medium text-foreground">No Images Found</h3>
                            <p className="max-w-xs mt-1">You haven't generated any brilliant AI images yet. Go create some!</p>
                        </div>
                    ) : (
                        images.map((image) => (
                            <div key={image.id} className="group overflow-hidden rounded-xl border border-border bg-card card-shadow transition-all hover:card-shadow-hover hover:border-primary/30 flex flex-col">
                                {/* Real Image Box */}
                                <div className={`relative aspect-square w-full bg-black flex items-center justify-center overflow-hidden`}>
                                    <img src={image.image_url} alt={image.prompt} className="w-full h-full object-cover" />
                                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 z-10">
                                        <Button variant="secondary" size="icon" className="h-8 w-8 bg-black/50 hover:bg-black/70 text-white border-0">
                                            <Expand className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                </div>

                                {/* Details */}
                                <div className="p-4 flex flex-col flex-1">
                                    <div className="flex items-start justify-between mb-2">
                                        <p className="text-sm font-medium line-clamp-2 pr-2 leading-snug" title={image.prompt}>"{image.prompt}"</p>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 -mt-1 -mr-2 text-muted-foreground">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem>
                                                    <Expand className="mr-2 h-4 w-4" /> View Full Size
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="text-destructive">
                                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>

                                    <div className="mt-auto pt-4 space-y-3">
                                        <div className="flex flex-wrap gap-2">
                                            <Badge variant="outline" className="text-xs font-normal bg-card capitalize">
                                                {image.style}
                                            </Badge>
                                            <Badge variant="outline" className="text-xs font-normal text-muted-foreground border-transparent">
                                                {image.resolution}
                                            </Badge>
                                        </div>

                                        <div className="flex items-center justify-between border-t border-border pt-3">
                                            <span className="text-xs text-muted-foreground">{format(new Date(image.created_at), "MMM d, yyyy")}</span>
                                            <Button variant="ghost" size="sm" className="h-8 px-2 text-primary hover:text-primary">
                                                <Download className="mr-1.5 h-3.5 w-3.5" /> Download
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </>
    );
};

export default ImageHistory;
