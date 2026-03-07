import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { RefreshCw, Download, Sparkles, Loader2, Image, Copy, Check } from "lucide-react";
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
import { api } from "@/lib/api";
import { toast } from "sonner";

const CreateCampaign = () => {
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    type: "",
    platform: "",
    tone: "",
    keyMessage: ""
  });

  const [generatedCopy, setGeneratedCopy] = useState("");

  const handleGenerate = async () => {
    if (!formData.title || !formData.platform) {
      toast.error("Please provide at least a Campaign Name and Platform.");
      return;
    }

    setGenerating(true);
    setGenerated(false);

    try {
      const userId = api.getUserId();
      if (!userId) throw new Error("Please log in to generate campaigns.");

      const payload = {
        title: formData.title,
        type: formData.type || "social",
        platform: formData.platform,
        tone: formData.tone || "welcoming",
        key_message: formData.keyMessage
      };

      const response = await api.fetch(`/users/${userId}/generate-copy`, {
        method: "POST",
        body: JSON.stringify(payload)
      });

      setGeneratedCopy(response.content);
      setGenerated(true);
    } catch (err: any) {
      toast.error(err.message || "Failed to generate campaign content.");
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveCampaign = async () => {
    if (!generatedCopy) return;

    setSaving(true);
    try {
      const userId = api.getUserId();
      if (!userId) throw new Error("Not logged in");

      const payload = {
        title: formData.title,
        platform: formData.platform,
        content: generatedCopy,
        status: "published" // mocking published state for now
      };

      await api.fetch(`/users/${userId}/campaigns/`, {
        method: "POST",
        body: JSON.stringify(payload)
      });

      toast.success("Campaign saved successfully!");
      navigate("/campaign-history");
    } catch (err: any) {
      toast.error(err.message || "Failed to save campaign");
    } finally {
      setSaving(false);
    }
  };


  return (
    <>
      <div className="animate-fade-in space-y-8">
        <div>
          <h1>Create Campaign</h1>
          <p className="mt-1 text-muted-foreground">
            Configure your campaign and generate AI-powered marketing content.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Configuration */}
          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-card p-6 card-shadow">
              <h3 className="mb-4">Campaign Configuration</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Campaign Name</Label>
                  <Input
                    placeholder="e.g. Summer Sale 2024"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Campaign Type</Label>
                  <Select value={formData.type} onValueChange={(val) => setFormData({ ...formData, type: val })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="social">Social Media Post</SelectItem>
                      <SelectItem value="email">Email Campaign</SelectItem>
                      <SelectItem value="ad">Ad Copy</SelectItem>
                      <SelectItem value="blog">Blog Post</SelectItem>
                      <SelectItem value="landing">Landing Page</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Platform</Label>
                  <Select value={formData.platform} onValueChange={(val) => setFormData({ ...formData, platform: val })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select platform" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="instagram">Instagram</SelectItem>
                      <SelectItem value="facebook">Facebook</SelectItem>
                      <SelectItem value="twitter">Twitter / X</SelectItem>
                      <SelectItem value="linkedin">LinkedIn</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Tone</Label>
                  <Select value={formData.tone} onValueChange={(val) => setFormData({ ...formData, tone: val })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select tone" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cozy">Cozy & Warm</SelectItem>
                      <SelectItem value="welcoming">Welcoming</SelectItem>
                      <SelectItem value="artisan">Artisan / Craft</SelectItem>
                      <SelectItem value="energetic">Energetic</SelectItem>
                      <SelectItem value="wholesome">Wholesome</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Key Message</Label>
                  <Textarea
                    placeholder="What's the main message of this campaign?"
                    rows={3}
                    value={formData.keyMessage}
                    onChange={(e) => setFormData({ ...formData, keyMessage: e.target.value })}
                  />
                </div>
                <Button onClick={handleGenerate} disabled={generating} className="w-full">
                  {generating ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
                  ) : (
                    <><Sparkles className="mr-2 h-4 w-4" /> Generate Content</>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="space-y-6">
            {/* Text Preview */}
            <div className="rounded-xl border border-border bg-card p-6 card-shadow">
              <div className="mb-4 flex items-center justify-between">
                <h3>Generated Content</h3>
                {generated && (
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleGenerate}>
                      <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Regenerate
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleCopy}>
                      {copied ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
                      {copied ? "Copied" : "Copy"}
                    </Button>
                  </div>
                )}
              </div>

              {!generated && !generating && (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border py-12 text-center">
                  <Sparkles className="mb-3 h-8 w-8 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Configure your campaign and click generate to see AI-powered content here.
                  </p>
                </div>
              )}

              {generating && (
                <div className="space-y-3">
                  <div className="h-4 w-3/4 rounded shimmer" />
                  <div className="h-4 w-full rounded shimmer" />
                  <div className="h-4 w-5/6 rounded shimmer" />
                  <div className="h-4 w-full rounded shimmer" />
                  <div className="h-4 w-2/3 rounded shimmer" />
                </div>
              )}

              {generated && !generating && (
                <div className="animate-fade-in">
                  <div className="rounded-lg bg-accent/50 p-4">
                    <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{generatedCopy}</pre>
                  </div>
                  <Button onClick={handleSaveCampaign} disabled={saving} className="mt-4 w-full">
                    {saving ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving Campaign...</>
                    ) : (
                      "Save Campaign"
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CreateCampaign;
