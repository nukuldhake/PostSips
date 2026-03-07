import { useState, useEffect, useRef } from "react";
import { Upload, FileText, Image as ImageIcon, Video, File, Search, Filter, MoreVertical, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

const getIconForType = (type: string) => {
    if (type.includes('image')) return <ImageIcon className="h-6 w-6 text-blue-500" />;
    if (type.includes('video')) return <Video className="h-6 w-6 text-purple-500" />;
    if (type.includes('pdf') || type.includes('document')) return <FileText className="h-6 w-6 text-orange-500" />;
    return <File className="h-6 w-6 text-gray-500" />;
};

const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const AssetLibrary = () => {
    const [dragOver, setDragOver] = useState(false);
    const [assets, setAssets] = useState<any[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchAssets = async () => {
        try {
            const userId = api.getUserId();
            if (!userId) return;
            const data = await api.fetch(`/users/${userId}/assets/`);
            setAssets(data);
        } catch (err) {
            toast.error("Failed to load assets.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAssets();
    }, []);

    const handleFileUpload = async (file: File) => {
        setIsUploading(true);
        try {
            const userId = api.getUserId();
            if (!userId) return;

            // In a real app we would upload the file to S3 first and get a secure URL back.
            // For now, we mock the S3 file url entirely.
            const fakeFileUrl = `https://storage.postsips.test/${file.name}`;

            const payload = {
                file_name: file.name,
                file_type: file.type || "unknown",
                file_size_bytes: file.size,
                tags: "uploaded"
            };

            await api.fetch(`/users/${userId}/assets/?file_url=${encodeURIComponent(fakeFileUrl)}`, {
                method: "POST",
                body: JSON.stringify(payload)
            });

            toast.success("Asset uploaded successfully");
            fetchAssets(); // re-fetch to see new asset
        } catch (err: any) {
            toast.error(err.message || "Upload failed");
        } finally {
            setIsUploading(false);
            setDragOver(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFileUpload(e.dataTransfer.files[0]);
        }
    };

    return (
        <>
            <div className="animate-fade-in space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1>Asset Library</h1>
                        <p className="mt-1 text-muted-foreground">
                            Manage your brand's digital assets, logos, and reference materials.
                        </p>
                    </div>
                </div>

                {/* Upload Zone */}
                <input
                    type="file"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={e => e.target.files && handleFileUpload(e.target.files[0])}
                />
                <div
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition-all duration-200 ${dragOver ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground/30 bg-card"
                        }`}
                >
                    <div className="rounded-full bg-primary/10 p-4 mb-4">
                        {isUploading ? <Loader2 className="h-6 w-6 text-primary animate-spin" /> : <Upload className="h-6 w-6 text-primary" />}
                    </div>
                    <p className="text-base font-medium">{isUploading ? "Uploading..." : "Drop your assets here or click to browse"}</p>
                    <p className="mt-2 text-sm text-muted-foreground max-w-sm">
                        Upload images, videos, PDFs, or brand guidelines. Max file size 50MB. AI will use these as context for generation.
                    </p>
                    <Button variant="outline" className="mt-6" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                        Browse Files
                    </Button>
                </div>

                {/* Asset Grid / List */}
                <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                        <h3 className="text-lg font-semibold">Your Assets</h3>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <div className="relative flex-1 sm:flex-initial sm:w-64">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="Search assets..." className="pl-9 bg-card" />
                            </div>
                            <Button variant="outline" size="icon">
                                <Filter className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {isLoading ? (
                            <div className="col-span-full text-center py-10 text-muted-foreground">Loading assets...</div>
                        ) : assets.length === 0 ? (
                            <div className="col-span-full text-center py-10 text-muted-foreground rounded-xl border border-dashed p-8">
                                No assets uploaded yet. Upload your first asset above!
                            </div>
                        ) : (
                            assets.map((asset) => (
                                <div
                                    key={asset.id}
                                    className="group rounded-xl border border-border bg-card p-4 transition-all hover:card-shadow hover:border-primary/30"
                                >
                                    <div className="mb-4 flex items-start justify-between">
                                        <div className="rounded-lg bg-accent/50 p-3">
                                            {getIconForType(asset.file_type)}
                                        </div>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem>Download</DropdownMenuItem>
                                                <DropdownMenuItem>Rename</DropdownMenuItem>
                                                <DropdownMenuItem className="text-destructive">
                                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>

                                    <div className="space-y-1 mt-auto">
                                        <p className="font-medium text-sm truncate" title={asset.file_name}>{asset.file_name}</p>
                                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                                            <span>{formatBytes(asset.file_size_bytes)}</span>
                                            <span>{format(new Date(asset.upload_date), "MMM d, yyyy")}</span>
                                        </div>
                                        {asset.tags && (
                                            <div className="flex flex-wrap gap-1 mt-3 pt-2">
                                                {asset.tags.split(',').map((tag: string) => (
                                                    <Badge key={tag.trim()} variant="secondary" className="text-[10px] px-1.5 py-0 font-normal">
                                                        {tag.trim()}
                                                    </Badge>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default AssetLibrary;
