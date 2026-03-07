import { Link } from "react-router-dom";
import {
  Sparkles,
  PenTool,
  Image,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

const Dashboard = () => {
  const [stats, setStats] = useState({
    campaigns_count: 0,
    images_count: 0,
    assets_count: 0,
    engagement_rate: "0%",
    brand_learned: false,
    recent_activity: []
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const userId = api.getUserId();
        if (!userId) return;
        const data = await api.fetch(`/users/${userId}/dashboard-stats`);
        setStats(data);
      } catch (err: any) {
        toast.error("Failed to load dashboard data");
      }
    };
    fetchStats();
  }, []);

  const brandLearned = stats.brand_learned;

  return (
    <>
      <div className="animate-fade-in space-y-8">
        {/* Page header */}
        <div>
          <h1>Dashboard</h1>
          <p className="mt-1 text-muted-foreground">
            Welcome back! Here's an overview of your café and campaigns.
          </p>
        </div>

        {/* Metric cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Campaigns Created", value: stats.campaigns_count.toString(), change: "Active", icon: PenTool },
            { label: "Images Generated", value: stats.images_count.toString(), change: "Active", icon: Image },
            { label: "Café Assets", value: stats.assets_count.toString(), change: "Available", icon: Sparkles },
            { label: "Engagement Rate", value: stats.engagement_rate, change: "Est. Avg", icon: TrendingUp },
          ].map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-border bg-card p-6 card-shadow transition-all duration-200 hover:card-shadow-hover"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{metric.label}</span>
                <metric.icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="mt-2 text-2xl font-semibold">{metric.value}</p>
              <p className="mt-1 text-xs text-secondary">{metric.change}</p>
            </div>
          ))}
        </div>

        {/* Brand Status + Quick Actions */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Brand Status */}
          <div className="rounded-xl border border-border bg-card p-6 card-shadow lg:col-span-1">
            <h3 className="mb-4">Café Status</h3>
            <div className="flex items-center gap-3">
              {brandLearned ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Café Learned
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/10 px-3 py-1 text-xs font-medium text-warning">
                  <AlertCircle className="h-3.5 w-3.5" /> Not Learned
                </span>
              )}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Your café profile has been analyzed and is ready for AI-powered content generation.
            </p>
            <Link to="/brand-profile">
              <Button variant="outline" className="mt-4 w-full" size="sm">
                View Café Profile
              </Button>
            </Link>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
            <Link to="/create-campaign" className="group">
              <div className="flex h-full flex-col rounded-xl border border-border bg-card p-6 card-shadow transition-all duration-200 hover:card-shadow-hover hover:border-primary/30">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <PenTool className="h-5 w-5 text-primary" />
                </div>
                <h3 className="mt-4">Create Campaign</h3>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">
                  Generate marketing copy and visuals tailored to your café.
                </p>
                <div className="mt-4 flex items-center gap-1 text-sm font-medium text-primary">
                  Get started <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>

            <Link to="/generate-image" className="group">
              <div className="flex h-full flex-col rounded-xl border border-border bg-card p-6 card-shadow transition-all duration-200 hover:card-shadow-hover hover:border-secondary/30">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary/10">
                  <Image className="h-5 w-5 text-secondary" />
                </div>
                <h3 className="mt-4">Generate Images</h3>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">
                  Create stunning visuals that match your café identity.
                </p>
                <div className="mt-4 flex items-center gap-1 text-sm font-medium text-secondary">
                  Get started <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Recent activity */}
        <div className="rounded-xl border border-border bg-card p-6 card-shadow">
          <h3 className="mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {stats.recent_activity.length > 0 ? (
              stats.recent_activity.map((item: any, i: number) => (
                <Link
                  key={i}
                  to={item.path}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 transition-colors hover:bg-accent"
                >
                  <div>
                    <p className="text-sm font-medium">{item.action}</p>
                    <p className="text-xs text-muted-foreground">{item.detail}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(item.time), { addSuffix: true })}
                  </span>
                </Link>
              ))
            ) : (
              <div className="text-sm text-muted-foreground py-4 text-center">
                No recent activity across campaigns, images, or assets.
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
