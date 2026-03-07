import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const SettingsPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    businessName: ""
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setIsLoading(true);
        const userId = api.getUserId();
        if (!userId) return;

        // Fetch User
        const userData = await api.fetch(`/users/${userId}`);

        let businessName = "";
        try {
          const profileData = await api.fetch(`/users/${userId}/brand_profile/`);
          businessName = profileData.brand_name || "";
        } catch (e) {
          // Profile might not exist yet
        }

        setFormData({
          fullName: userData.full_name || "",
          email: userData.email || "",
          businessName: businessName
        });
      } catch (err: any) {
        toast.error("Failed to load user settings.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchUserData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const userId = api.getUserId();
      if (!userId) return;

      // Update User (PUT /users/{user_id})
      await api.fetch(`/users/${userId}`, {
        method: "PUT",
        body: JSON.stringify({
          full_name: formData.fullName,
          email: formData.email
        })
      });

      // Update Brand Profile minimal
      try {
        const profileData = await api.fetch(`/users/${userId}/brand_profile/`);
        // if exists, update it alongside other fields... wait, our backend POST overrides everything
        // to be safe, we just POST the same with brand_name updated.
        await api.fetch(`/users/${userId}/brand_profile/`, {
          method: "POST",
          body: JSON.stringify({
            ...profileData,
            brand_name: formData.businessName
          })
        });
      } catch (e) {
        // if it doesn't exist, create it with just brand name
        await api.fetch(`/users/${userId}/brand_profile/`, {
          method: "POST",
          body: JSON.stringify({
            brand_name: formData.businessName
          })
        });
      }

      toast.success("Settings saved successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="animate-fade-in space-y-8 w-full">
        <div>
          <h1>Settings</h1>
          <p className="mt-1 text-muted-foreground">Manage your account and application preferences.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Profile */}
            <div className="rounded-xl border border-border bg-card p-6 card-shadow">
              <h3 className="mb-4">Profile</h3>
              {isLoading ? (
                <div className="flex justify-center py-6 text-muted-foreground">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input id="fullName" value={formData.fullName} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" value={formData.email} onChange={handleChange} type="email" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="businessName">Café Name</Label>
                    <Input id="businessName" value={formData.businessName} onChange={handleChange} />
                  </div>
                  <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : "Save Changes"}
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Notifications */}
            <div className="rounded-xl border border-border bg-card p-6 card-shadow">
              <h3 className="mb-4">Notifications</h3>
              <div className="space-y-4">
                {[
                  { label: "Email notifications", description: "Receive updates about your campaigns" },
                  { label: "Campaign alerts", description: "Get notified when campaigns are published" },
                  { label: "Weekly digest", description: "Summary of your weekly activity" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                ))}
              </div>
            </div>

            {/* Danger */}
            <div className="rounded-xl border border-destructive/30 bg-card p-6 card-shadow">
              <h3 className="mb-2 text-destructive">Danger Zone</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                Permanently delete your account and all associated data. This action cannot be undone.
              </p>
              <Button variant="destructive">Delete Account</Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SettingsPage;
