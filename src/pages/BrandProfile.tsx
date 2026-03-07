import { useState, useEffect } from "react";
import { Upload, FileText, CheckCircle2, Loader2, Sparkles, Building, Users, MessageSquare, PenTool, Coffee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

const BrandProfile = () => {
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const [formData, setFormData] = useState({
    brand_name: "",
    industry: "",
    target_audience: "",
    brand_tone: "",
    brand_description: ""
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const userId = api.getUserId();
        if (!userId) return;

        const profile = await api.fetch(`/users/${userId}/brand_profile/`);
        setFormData({
          brand_name: profile.brand_name || "",
          industry: profile.industry || "",
          target_audience: profile.target_audience || "",
          brand_tone: profile.brand_tone || "",
          brand_description: profile.brand_description || ""
        });
        setHasProfile(true);
        setActiveTab("overview");
      } catch (err: any) {
        // If 404, they just need to create one
        if (err.message && err.message.includes("not found")) {
          setHasProfile(false);
          setActiveTab("edit");
        } else {
          toast.error("Failed to load profile");
        }
      } finally {
        setIsInitializing(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const userId = api.getUserId();
      await api.fetch(`/users/${userId}/brand_profile/`, {
        method: "POST",
        body: JSON.stringify(formData)
      });
      setHasProfile(true);
      toast.success("Café Profile saved successfully!");
      setActiveTab("overview");
    } catch (err: any) {
      toast.error(err.message || "Failed to save profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  return (
    <>
      <div className="animate-fade-in space-y-8">
        <div>
          <h1>Café Profile</h1>
          <p className="mt-1 text-muted-foreground">
            Define your café identity so PostSips can generate on-theme content.
          </p>
        </div>

        {isInitializing ? (
          <div className="space-y-4">
            <Skeleton className="h-[250px] w-full rounded-xl" />
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            {hasProfile && (
              <div className="flex justify-between items-center mb-6">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="edit">Edit Profile</TabsTrigger>
                </TabsList>
              </div>
            )}

            {hasProfile && (
              <TabsContent value="overview" className="animate-fade-in mt-0 border-none p-0 outline-none">
                <div className="rounded-xl border border-border bg-card p-6 card-shadow">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold">{formData.brand_name || "Your Café"}</h3>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success">
                      <CheckCircle2 className="h-4 w-4" /> Learned
                    </div>
                  </div>

                  <div className="grid gap-8 md:grid-cols-2">
                    <div className="space-y-6">
                      <div>
                        <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                          <Coffee className="h-4 w-4" />
                          <h4 className="font-medium text-sm">Café Type</h4>
                        </div>
                        <p className="text-foreground">{formData.industry || "Not specified"}</p>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                          <Users className="h-4 w-4" />
                          <h4 className="font-medium text-sm">Target Audience</h4>
                        </div>
                        <p className="text-foreground">{formData.target_audience || "Not specified"}</p>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                          <MessageSquare className="h-4 w-4" />
                          <h4 className="font-medium text-sm">Café Tone</h4>
                        </div>
                        <p className="text-foreground">{formData.brand_tone || "Not specified"}</p>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                        <FileText className="h-4 w-4" />
                        <h4 className="font-medium text-sm">Description</h4>
                      </div>
                      <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">
                        {formData.brand_description || "No description provided."}
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            )}

            <TabsContent value="edit" className="mt-0 border-none p-0 outline-none">
              <div className="rounded-xl border border-border bg-card p-6 card-shadow">
                {!hasProfile && (
                  <div className="mb-6 rounded-lg bg-primary/10 p-4 border border-primary/20">
                    <p className="text-sm text-primary font-medium flex items-center">
                      <Sparkles className="h-4 w-4 mr-2" /> Start by filling out your brand's core identity below.
                    </p>
                  </div>
                )}
                <h3 className="mb-6">{hasProfile ? "Update Brand Identity" : "Setup Brand Identity"}</h3>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="brand_name">Café Name</Label>
                      <Input id="brand_name" value={formData.brand_name} onChange={handleChange} placeholder="e.g. The Daily Grind" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="industry">Café Type</Label>
                      <Input id="industry" value={formData.industry} onChange={handleChange} placeholder="e.g. Artisan Coffee Roaster" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="target_audience">Target Audience</Label>
                      <Input id="target_audience" value={formData.target_audience} onChange={handleChange} placeholder="e.g. Local coffee lovers, students, remote workers" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="brand_tone">Café Tone</Label>
                      <Textarea id="brand_tone" value={formData.brand_tone} onChange={handleChange} placeholder="e.g. Warm, inviting, and community-focused" rows={3} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="brand_description">Café Description</Label>
                      <Textarea id="brand_description" value={formData.brand_description} onChange={handleChange} placeholder="Describe what your café does..." rows={4} />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-6 mt-4 border-t border-border">
                  <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                      </>
                    ) : (
                      "Save Profile"
                    )}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </>
  );
};

export default BrandProfile;
