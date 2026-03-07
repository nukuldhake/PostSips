import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, Zap, Shield, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="flex items-center justify-between border-b border-border px-6 py-4 lg:px-12">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold tracking-tight">PostSips</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login">
            <Button variant="ghost" size="sm">Log in</Button>
          </Link>
          <Link to="/register">
            <Button size="sm">Get Started</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-6 py-24 text-center lg:py-32">
        <div className="animate-fade-in">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="h-3 w-3" /> AI-Powered Marketing
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Create on-brand content
            <br />
            <span className="text-primary">in seconds, not hours</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            PostSips learns the cozy vibe of your spot and generates professional marketing content — engaging captions, aesthetic visuals, and campaigns — tailored precisely to your café or local food & beverage spot.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Link to="/register">
              <Button size="lg" className="gap-2">
                Start Free Trial <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg">View Demo</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-border bg-card py-20">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="text-center text-2xl font-semibold">Everything you need to market smarter</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-muted-foreground">
            From brand analysis to multi-channel campaigns, PostSips handles it all.
          </p>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {[
              { icon: Zap, title: "AI Content Generation", desc: "Generate copy and visuals that match your brand voice and style instantly." },
              { icon: Shield, title: "Brand Consistency", desc: "Every piece of content stays true to your brand guidelines automatically." },
              { icon: BarChart3, title: "Campaign Analytics", desc: "Track performance and optimize your marketing campaigns with data." },
            ].map((f) => (
              <div key={f.title} className="rounded-xl border border-border bg-background p-6 transition-all duration-200 hover:card-shadow-hover">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="mt-4">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-6 py-8 text-center text-sm text-muted-foreground">
        © 2024 PostSips. All rights reserved.
      </footer>
    </div>
  );
};

export default Index;
