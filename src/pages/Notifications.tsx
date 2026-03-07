import { Bell, CheckCircle2, AlertCircle, Info, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

const mockNotifications = [
    {
        id: 1,
        title: "Campaign generation complete",
        description: "Your 'Summer Sale 2024' text campaign is ready to review.",
        time: "2 minutes ago",
        type: "success",
        read: false,
    },
    {
        id: 2,
        title: "New AI Image generated",
        description: "The 'Cyberpunk Office' image has been successfully generated.",
        time: "1 hour ago",
        type: "info",
        read: false,
    },
    {
        id: 3,
        title: "Subscription expiring soon",
        description: "Your pro subscription will expire in 3 days. Please update your payment method.",
        time: "1 day ago",
        type: "warning",
        read: true,
    },
    {
        id: "2",
        title: "Welcome to PostSips!",
        description: "We're excited to have you on board. Start by defining your Café Profile.",
        time: "3 days ago",
        type: "info",
        read: true,
    },
    {
        id: 5,
        title: "Weekly Analytics Report",
        description: "Your weekly engagement report is ready. You had a 24% increase in impressions.",
        time: "1 week ago",
        type: "calendar",
        read: true,
    }
];

const getIcon = (type: string) => {
    switch (type) {
        case 'success': return <CheckCircle2 className="h-5 w-5 text-success" />;
        case 'warning': return <AlertCircle className="h-5 w-5 text-warning" />;
        case 'calendar': return <Calendar className="h-5 w-5 text-purple-500" />;
        case 'info':
        default: return <Info className="h-5 w-5 text-blue-500" />;
    }
};

const Notifications = () => {
    return (
        <>
            <div className="animate-fade-in space-y-8 max-w-4xl mx-auto">
                <div className="flex items-center justify-between">
                    <div>
                        <h1>Notifications</h1>
                        <p className="mt-1 text-muted-foreground">Stay updated on your campaigns, generations, and account.</p>
                    </div>
                    <Button variant="outline" size="sm">
                        Mark all as read
                    </Button>
                </div>

                <div className="space-y-4">
                    {mockNotifications.map((notification) => (
                        <div
                            key={notification.id}
                            className={`flex items-start gap-4 p-4 rounded-xl border transition-colors ${notification.read
                                ? "bg-card border-border hover:border-border/80"
                                : "bg-primary/5 border-primary/20 hover:border-primary/40"
                                }`}
                        >
                            <div className="mt-1">
                                {getIcon(notification.type)}
                            </div>
                            <div className="flex-1 space-y-1">
                                <div className="flex items-center justify-between">
                                    <p className={`text-sm font-medium ${notification.read ? "text-foreground" : "text-primary"}`}>
                                        {notification.title}
                                    </p>
                                    <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">
                                        {notification.time}
                                    </span>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    {notification.description}
                                </p>
                            </div>
                            {!notification.read && (
                                <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
};

export default Notifications;
