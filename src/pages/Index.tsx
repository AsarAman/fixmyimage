import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Authenticated, Unauthenticated } from "convex/react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { SignInButton } from "@/components/ui/signin";
import { Layers, Sparkles, Download, Zap, ShieldCheck, Clock, FolderOpen, ArrowRight, Image as ImageIcon } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel.d.ts";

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

function RecentProjects() {
  const recentProjects = useQuery(api.projects.listRecent, { limit: 6 });
  const navigate = useNavigate();

  if (recentProjects === undefined) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-48" />
        ))}
      </div>
    );
  }

  if (recentProjects.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 text-center space-y-4">
          <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto">
            <FolderOpen className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium">No projects yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Start creating your first image fusion project
            </p>
          </div>
          <Button asChild>
            <Link to="/editor">
              Create Project
              <Zap className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {recentProjects.map((project) => (
          <Card
            key={project._id}
            className="group cursor-pointer hover:shadow-lg transition-all overflow-hidden"
            onClick={() => navigate(`/editor?project=${project._id}`)}
          >
            <div className="aspect-video bg-muted relative overflow-hidden">
              {project.imageUrls && project.imageUrls.length > 0 ? (
                <div className="grid grid-cols-2 gap-1 w-full h-full p-2">
                  {project.imageUrls.slice(0, 4).map((img, idx) => (
                    <img
                      key={idx}
                      src={img.url || ""}
                      alt=""
                      className="w-full h-full object-cover rounded"
                    />
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <ImageIcon className="h-12 w-12 text-muted-foreground" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="sm" variant="secondary">
                    Open Project
                  </Button>
                </div>
              </div>
            </div>
            <CardContent className="p-4">
              <h3 className="font-semibold truncate mb-2">{project.name}</h3>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{project.images.length} images</span>
                <span className="capitalize">{project.settings.layout}</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                <Clock className="h-3 w-3" />
                {new Date(project._creationTime).toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {recentProjects.length >= 6 && (
        <div className="text-center">
          <Button variant="outline" asChild>
            <Link to="/editor">
              View All Projects
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}

export default function Index() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-screen-xl mx-auto px-4 py-3 sm:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 sm:h-6 sm:w-6" />
            <h1 className="text-base sm:text-xl font-bold truncate">Image Fusion Studio</h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <Button variant="ghost" size="sm" asChild className="hidden sm:flex">
              <Link to="/testimonials">Testimonials</Link>
            </Button>
            <Button variant="ghost" size="sm" asChild className="hidden sm:flex">
              <Link to="/contact">Contact</Link>
            </Button>
            <Authenticated>
              <AdminLink />
              <Button asChild size="sm" className="sm:size-default">
                <Link to="/editor">
                  <span className="hidden sm:inline">Open Editor</span>
                  <span className="sm:hidden">Editor</span>
                </Link>
              </Button>
            </Authenticated>
            <Unauthenticated>
              <SignInButton size="sm" className="sm:size-default" />
            </Unauthenticated>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-screen-xl mx-auto px-4 py-12 sm:py-16 md:py-20 text-center">
        <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-primary/10 text-primary text-xs sm:text-sm font-medium">
            <Sparkles className="h-3 w-3 sm:h-4 sm:w-4" />
            Professional Image Merging Made Easy
          </div>
          
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight text-balance">
            Merge & Edit Images
            <span className="block text-primary mt-2">Like a Pro</span>
          </h2>
          
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            Combine multiple images with powerful layouts, blend modes, and editing tools. 
            No design skills required.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-4">
            <Authenticated>
              <Button size="lg" asChild className="w-full sm:w-auto">
                <Link to="/editor">
                  Start Creating
                  <Zap className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </Authenticated>
            <Unauthenticated>
              <SignInButton size="lg" className="w-full sm:w-auto" />
            </Unauthenticated>
          </div>
        </div>
      </section>

      {/* Recent Projects Section - Only for authenticated users */}
      <Authenticated>
        <section className="max-w-screen-xl mx-auto px-4 py-12 sm:py-16">
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold">Recent Projects</h2>
              <p className="text-muted-foreground mt-1">Pick up where you left off</p>
            </div>
            <Button variant="ghost" asChild className="hidden sm:flex">
              <Link to="/editor">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <RecentProjects />
        </section>
      </Authenticated>

      {/* Features Section */}
      <section className="max-w-screen-xl mx-auto px-4 py-12 sm:py-16 md:py-20">
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 max-w-5xl mx-auto">
          <div className="bg-card p-6 sm:p-8 rounded-xl border space-y-3 sm:space-y-4">
            <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Layers className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <h3 className="text-lg sm:text-xl font-semibold">Multiple Layouts</h3>
            <p className="text-sm sm:text-base text-muted-foreground">
              Choose from side-by-side, grid, collage, overlay, and split-view layouts for perfect compositions.
            </p>
          </div>

          <div className="bg-card p-6 sm:p-8 rounded-xl border space-y-3 sm:space-y-4">
            <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <h3 className="text-lg sm:text-xl font-semibold">Powerful Tools</h3>
            <p className="text-sm sm:text-base text-muted-foreground">
              Edit with blend modes, filters, crop, rotate, borders, shadows, and more professional features.
            </p>
          </div>

          <div className="bg-card p-6 sm:p-8 rounded-xl border space-y-3 sm:space-y-4 sm:col-span-2 md:col-span-1">
            <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Download className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <h3 className="text-lg sm:text-xl font-semibold">Export Quality</h3>
            <p className="text-sm sm:text-base text-muted-foreground">
              Download your creations in JPG or PNG format with customizable quality settings.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-screen-xl mx-auto px-4 py-12 sm:py-16 md:py-20">
        <div className="max-w-3xl mx-auto bg-primary text-primary-foreground rounded-xl sm:rounded-2xl p-8 sm:p-12 text-center space-y-4 sm:space-y-6">
          <h3 className="text-2xl sm:text-3xl font-bold">Ready to create something amazing?</h3>
          <p className="text-base sm:text-lg opacity-90">
            Join thousands of creators merging images with professional tools
          </p>
          <Authenticated>
            <Button size="lg" variant="secondary" asChild className="w-full sm:w-auto">
              <Link to="/editor">Launch Editor</Link>
            </Button>
          </Authenticated>
          <Unauthenticated>
            <SignInButton size="lg" variant="secondary" className="w-full sm:w-auto" />
          </Unauthenticated>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 mt-20">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-muted-foreground text-sm">
              &copy; {new Date().getFullYear()} Image Fusion Studio. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <Link to="/testimonials" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Testimonials
              </Link>
              <Link to="/contact" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
