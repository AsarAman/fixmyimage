import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Authenticated, Unauthenticated } from "convex/react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { SignInButton } from "@/components/ui/signin";
import { Layers, Sparkles, Download, Zap, ShieldCheck } from "lucide-react";

function AdminLink() {
  const isAdmin = useQuery(api.admin.isCurrentUserAdmin);

  if (!isAdmin) return null;

  return (
    <Button variant="outline" size="sm" asChild>
      <Link to="/admin">
        <ShieldCheck className="h-4 w-4 mr-2" />
        Admin
      </Link>
    </Button>
  );
}

export default function Index() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-6 w-6" />
            <h1 className="text-xl font-bold">Image Fusion Studio</h1>
          </div>
          <div className="flex items-center gap-4">
            <Authenticated>
              <AdminLink />
              <Button asChild>
                <Link to="/editor">Open Editor</Link>
              </Button>
            </Authenticated>
            <Unauthenticated>
              <SignInButton />
            </Unauthenticated>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Sparkles className="h-4 w-4" />
            Professional Image Merging Made Easy
          </div>
          
          <h2 className="text-5xl md:text-7xl font-bold tracking-tight text-balance">
            Merge & Edit Images
            <span className="block text-primary mt-2">Like a Pro</span>
          </h2>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            Combine multiple images with powerful layouts, blend modes, and editing tools. 
            No design skills required.
          </p>

          <div className="flex items-center justify-center gap-4 pt-4">
            <Authenticated>
              <Button size="lg" asChild>
                <Link to="/editor">
                  Start Creating
                  <Zap className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </Authenticated>
            <Unauthenticated>
              <SignInButton size="lg" />
            </Unauthenticated>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-card p-8 rounded-xl border space-y-4">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Layers className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Multiple Layouts</h3>
            <p className="text-muted-foreground">
              Choose from side-by-side, grid, collage, overlay, and split-view layouts for perfect compositions.
            </p>
          </div>

          <div className="bg-card p-8 rounded-xl border space-y-4">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Powerful Tools</h3>
            <p className="text-muted-foreground">
              Edit with blend modes, filters, crop, rotate, borders, shadows, and more professional features.
            </p>
          </div>

          <div className="bg-card p-8 rounded-xl border space-y-4">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Download className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Export Quality</h3>
            <p className="text-muted-foreground">
              Download your creations in JPG or PNG format with customizable quality settings.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto bg-primary text-primary-foreground rounded-2xl p-12 text-center space-y-6">
          <h3 className="text-3xl font-bold">Ready to create something amazing?</h3>
          <p className="text-lg opacity-90">
            Join thousands of creators merging images with professional tools
          </p>
          <Authenticated>
            <Button size="lg" variant="secondary" asChild>
              <Link to="/editor">Launch Editor</Link>
            </Button>
          </Authenticated>
          <Unauthenticated>
            <SignInButton size="lg" variant="secondary" />
          </Unauthenticated>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 mt-20">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Image Fusion Studio. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
