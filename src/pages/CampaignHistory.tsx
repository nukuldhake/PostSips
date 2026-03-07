import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MoreHorizontal, Eye, Copy, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { format } from "date-fns";

const statusColors: Record<string, string> = {
  published: "bg-success/10 text-success",
  draft: "bg-warning/10 text-warning",
  archived: "bg-muted text-muted-foreground",
};

const CampaignHistory = () => {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewingCampaign, setViewingCampaign] = useState<any>(null);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const userId = api.getUserId();
        if (!userId) return;
        const data = await api.fetch(`/users/${userId}/campaigns/`);
        setCampaigns(data);
      } catch (error) {
        toast.error("Failed to load campaigns.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchCampaigns();
  }, []);

  return (
    <>
      <div className="animate-fade-in space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1>Campaign History</h1>
            <p className="mt-1 text-muted-foreground">View and manage all your past campaigns.</p>
          </div>
          <Button asChild>
            <Link to="/create-campaign">New Campaign</Link>
          </Button>
        </div>

        <div className="rounded-xl border border-border bg-card card-shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-accent/50">
                  <th className="px-6 py-3 text-left font-medium text-muted-foreground">Campaign</th>
                  <th className="px-6 py-3 text-left font-medium text-muted-foreground">Type</th>
                  <th className="px-6 py-3 text-left font-medium text-muted-foreground">Platform</th>
                  <th className="px-6 py-3 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-6 py-3 text-left font-medium text-muted-foreground">Date</th>
                  <th className="px-6 py-3 text-right font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-muted-foreground">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                      Loading campaigns...
                    </td>
                  </tr>
                ) : campaigns.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-muted-foreground">
                      No campaigns found. Start by creating a new campaign!
                    </td>
                  </tr>
                ) : (
                  campaigns.map((campaign) => (
                    <tr
                      key={campaign.id}
                      className="border-b border-border transition-colors hover:bg-accent/30"
                    >
                      <td className="px-6 py-4 font-medium">{campaign.title}</td>
                      <td className="px-6 py-4 text-muted-foreground">{campaign.platform}</td>
                      <td className="px-6 py-4 text-muted-foreground capitalize">{campaign.platform}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusColors[campaign.status.toLowerCase()] || "bg-muted text-muted-foreground"}`}>
                          {campaign.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{format(new Date(campaign.created_at), "MMM d, yyyy")}</td>
                      <td className="px-6 py-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setViewingCampaign(campaign)} className="cursor-pointer">
                              <Eye className="mr-2 h-4 w-4" /> View
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Copy className="mr-2 h-4 w-4" /> Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">
                              <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Dialog open={!!viewingCampaign} onOpenChange={(open) => !open && setViewingCampaign(null)}>
        <DialogContent className="sm:max-w-md max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>{viewingCampaign?.title}</DialogTitle>
            <DialogDescription>
              {viewingCampaign?.platform} • Created on {viewingCampaign && format(new Date(viewingCampaign.created_at), "MMM d, yyyy")}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 p-4 rounded-md bg-muted/50 whitespace-pre-wrap text-sm flex-1 overflow-y-auto font-sans leading-relaxed">
            {viewingCampaign?.content}
          </div>
          <div className="flex justify-end gap-2 mt-4 pt-2">
            <Button variant="outline" onClick={() => setViewingCampaign(null)}>
              Close
            </Button>
            <Button
              onClick={() => {
                navigator.clipboard.writeText(viewingCampaign?.content || "");
                toast.success("Copied to clipboard!");
              }}
            >
              <Copy className="mr-2 h-4 w-4" /> Copy
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CampaignHistory;
