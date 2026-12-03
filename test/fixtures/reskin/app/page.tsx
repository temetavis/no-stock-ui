import { ArrowRight, Sparkles, Zap, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: Zap,
    title: "Blazing fast",
    body: "Ship faster with an effortlessly scalable workflow that supercharges your team.",
  },
  {
    icon: Sparkles,
    title: "Beautifully simple",
    body: "An all-in-one platform that unlocks everything you need to take control of your data.",
  },
  {
    icon: ShieldCheck,
    title: "Built for modern teams",
    body: "Seamlessly connect every tool and empower your team from idea to production.",
  },
];

export default function Page() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <span className="text-lg font-bold tracking-tight">Acme</span>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#features">Features</a>
            <a href="#pricing">Pricing</a>
            <a href="#docs">Docs</a>
            <a href="#blog">Blog</a>
          </nav>
          <Button size="sm">
            Get started
          </Button>
        </div>
      </header>

      <section className="py-24">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-6xl font-bold tracking-tight">
            The next-generation platform for{" "}
            <span className="bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent">
              modern teams
            </span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">
            Everything you need to ship faster, effortlessly. Built for modern teams who
            want a seamless, all-in-one experience.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Button>
              Get started <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button variant="outline">Learn more</Button>
          </div>
        </div>
      </section>

      <section id="features" className="py-24">
        <div className="mx-auto grid max-w-7xl gap-6 px-6 lg:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="rounded-2xl border bg-card shadow-sm">
              <CardHeader>
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <feature.icon className="h-5 w-5 text-emerald-600" />
                </div>
                <CardTitle className="text-xl font-semibold tracking-tight">
                  {feature.title}
                </CardTitle>
                <CardDescription>{feature.body}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="ghost" className="px-0 text-emerald-600">
                  Learn more <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-4xl font-bold tracking-tight">
            Ready to supercharge your workflow?
          </h2>
          <p className="mt-4 text-muted-foreground">
            Join thousands of modern teams shipping faster with Acme.
          </p>
          <Button className="mt-8">Start building</Button>
        </div>
      </section>

      <footer className="border-t py-16">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 text-sm text-muted-foreground">
          <span>Acme Inc.</span>
          <span>Built for modern teams.</span>
        </div>
      </footer>
    </div>
  );
}
