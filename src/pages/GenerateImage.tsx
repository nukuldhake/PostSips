import { useState } from "react";
import { Link } from "react-router-dom";
import { Download, Sparkles, Loader2, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { api } from "@/lib/api";
import { toast } from "sonner";

const GenerateImage = () => {
    const [generatingImage, setGeneratingImage] = useState(false);
    const [imageGenerated, setImageGenerated] = useState(false);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        prompt: "",
        style: "realistic",
        resolution: "1:1",
        creativity: 75
    });

    const [generatedUrl, setGeneratedUrl] = useState("");

    const handleGenerateImage = async () => {
        if (!formData.prompt) {
            toast.error("Please enter an image subject or prompt.");
            return;
        }

        setGeneratingImage(true);
        setImageGenerated(false);

        try {
            const userId = api.getUserId();
            if (!userId) throw new Error("Please log in to generate images.");

            const payload = {
                prompt: formData.prompt,
                style: formData.style,
                resolution: formData.resolution,
                creativity: formData.creativity
            };

            // Call the generation endpoint!
            const response = await api.fetch(`/users/${userId}/generate-image`, {
                method: "POST",
                body: JSON.stringify(payload)
            });

            // Set the visual url
            setGeneratedUrl(response.image_url);

            // Now save the visual metadata to SQLite history
            const savePayload = {
                prompt: formData.prompt,
                style: formData.style,
                resolution: formData.resolution,
                image_url: response.image_url
            };

            await api.fetch(`/users/${userId}/images/`, {
                method: "POST",
                body: JSON.stringify(savePayload)
            });

            setImageGenerated(true);
            toast.success("Image generated and saved to history!");
        } catch (err: any) {
            toast.error(err.message || "Failed to generate image.");
        } finally {
            setGeneratingImage(false);
        }
    };

    return (
        <>
            <div className="animate-fade-in space-y-8">
                <div>
                    <h1>Generate Images</h1>
                    <p className="mt-1 text-muted-foreground">
                        Create stunning visuals for your café campaigns using AI.
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Configuration */}
                    <div className="space-y-6">
                        <div className="rounded-xl border border-border bg-card p-6 card-shadow">
                            <h3 className="mb-4">Image Configuration</h3>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Image Subject / Prompt</Label>
                                    <Textarea
                                        placeholder="Describe the image you want to generate... e.g., A cozy latte on a wooden table..."
                                        rows={4}
                                        value={formData.prompt}
                                        onChange={e => setFormData({ ...formData, prompt: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Style / Aesthetic</Label>
                                    <Select value={formData.style} onValueChange={val => setFormData({ ...formData, style: val })}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a style" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="warm">Warm & Cozy</SelectItem>
                                            <SelectItem value="natural">Natural Light / Bright</SelectItem>
                                            <SelectItem value="latte_art">Latte Art Focus</SelectItem>
                                            <SelectItem value="bakery">Bakery Window</SelectItem>
                                            <SelectItem value="moody">Moody / Dark Academia</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Aspect Ratio</Label>
                                    <Select value={formData.resolution} onValueChange={val => setFormData({ ...formData, resolution: val })}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select aspect ratio" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="1:1">1:1 (Square, Instagram)</SelectItem>
                                            <SelectItem value="16:9">16:9 (Landscape, YouTube)</SelectItem>
                                            <SelectItem value="9:16">9:16 (Portrait, Stories/Reels)</SelectItem>
                                            <SelectItem value="4:3">4:3 (Standard)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-4 pt-2">
                                    <div className="flex items-center justify-between">
                                        <Label>Creativity (AI Iteration)</Label>
                                        <span className="text-xs text-muted-foreground">{formData.creativity}%</span>
                                    </div>
                                    <Slider
                                        value={[formData.creativity]}
                                        onValueChange={val => setFormData({ ...formData, creativity: val[0] })}
                                        max={100}
                                        step={1}
                                    />
                                </div>

                                <Button
                                    onClick={handleGenerateImage}
                                    disabled={generatingImage}
                                    className="mt-4 w-full"
                                >
                                    {generatingImage ? (
                                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating Image...</>
                                    ) : (
                                        <><ImageIcon className="mr-2 h-4 w-4" /> Generate Image</>
                                    )}
                                </Button>

                                {imageGenerated && (
                                    <Button asChild variant="outline" className="w-full mt-2">
                                        <Link to="/image-history">View in Image History</Link>
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Preview */}
                    <div className="space-y-6">
                        <div className="rounded-xl border border-border bg-card p-6 card-shadow">
                            <div className="mb-4 flex items-center justify-between">
                                <h3>Campaign Visual</h3>
                                {imageGenerated && (
                                    <Button variant="outline" size="sm">
                                        <Download className="mr-1.5 h-3.5 w-3.5" /> Download
                                    </Button>
                                )}
                            </div>

                            <div className="aspect-video overflow-hidden rounded-lg border border-border">
                                {!imageGenerated && !generatingImage && (
                                    <div className="flex h-full flex-col items-center justify-center bg-accent/30 p-6 text-center">
                                        <ImageIcon className="mb-3 h-10 w-10 text-muted-foreground" />
                                        <p className="text-sm text-muted-foreground">Your generated image will appear here</p>
                                    </div>
                                )}
                                {generatingImage && (
                                    <div className="flex h-full items-center justify-center shimmer">
                                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                    </div>
                                )}
                                {imageGenerated && !generatingImage && (
                                    <div className="flex h-full items-center justify-center animate-fade-in relative group bg-black">
                                        <img src={generatedUrl} alt="AI Generated" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
                                            <Sparkles className="mb-2 h-8 w-8" />
                                            <p className="text-sm border border-white/30 rounded px-3 py-1 bg-black/40 backdrop-blur-sm">View Full Screen</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {imageGenerated && (
                                <div className="mt-4 grid grid-cols-4 gap-2">
                                    <div className="aspect-square rounded border-2 border-primary overflow-hidden cursor-pointer">
                                        <img src={generatedUrl} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="aspect-square rounded border border-border hover:border-primary/50 bg-accent/50 cursor-pointer"></div>
                                    <div className="aspect-square rounded border border-border hover:border-primary/50 bg-accent/50 cursor-pointer"></div>
                                    <div className="aspect-square rounded border border-border hover:border-primary/50 bg-accent/50 cursor-pointer"></div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default GenerateImage;
