import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Authenticated, Unauthenticated } from "convex/react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { SignInButton } from "@/components/ui/signin";
import { Layers, Sparkles, Download, Zap, ShieldCheck, Clock, FolderOpen, ArrowRight, Image as ImageIcon, Palette, Wand2 } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel.d.ts";

function AdminLink() {
  const isAdmin = useQuery(api.admin.isCurrentUserAdmin);

  if (!isAdmin) return null;

  return (
    <Button size="sm" className="border-neo-sm shadow-neo-sm bg-white hover:bg-neo-yellow hover:-translate-y-0.5 transition-all" asChild>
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
    );
  }

  if (recentProjects.length === 0) {
    return (
      <Card className="border-neo shadow-neo bg-white">
        <CardContent className="py-16 text-center space-y-6">
          <div className="h-20 w-20 rounded-full bg-neo-yellow flex items-center justify-center mx-auto border-neo-sm">
            <FolderOpen className="h-10 w-10 text-neo-black" />
          </div>
          <div>
            <p className="font-bold text-xl uppercase">No Projects Yet</p>
            <p className="text-base text-muted-foreground mt-2">
              Start creating your first image fusion project
            </p>
          </div>
          <Button size="lg" className="bg-neo-pink border-neo-sm shadow-neo text-white hover:shadow-neo-hover hover:-translate-y-1 transition-all font-bold" asChild>
            <Link to="/editor">
              Create Project
              <Zap className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {recentProjects.map((project) => (
          <Card
            key={project._id}
            className="group cursor-pointer border-neo shadow-neo hover:shadow-neo-hover hover:-translate-y-1 transition-all bg-white overflow-hidden"
            onClick={() => navigate(`/editor?project=${project._id}`)}
          >
            <div className="aspect-video bg-neo-purple/10 relative overflow-hidden border-b-4 border-neo-black">
              {project.imageUrls && project.imageUrls.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 w-full h-full p-3">
                  {project.imageUrls.slice(0, 4).map((img, idx) => (
                    <img
                      key={idx}
                      src={img.url || ""}
                      alt=""
                      className="w-full h-full object-cover border-2 border-neo-black"
                    />
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <ImageIcon className="h-16 w-16 text-muted-foreground" />
                </div>
              )}
            </div>
            <CardContent className="p-5">
              <h3 className="font-bold text-lg truncate mb-3 uppercase tracking-tight">{project.name}</h3>
              <div className="flex items-center justify-between text-sm font-semibold">
                <span className="bg-neo-yellow px-3 py-1 border-2 border-neo-black">{project.images.length} images</span>
                <span className="bg-neo-blue px-3 py-1 border-2 border-neo-black capitalize">{project.settings.layout}</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold mt-3 bg-neo-green/20 px-2 py-1 border-2 border-neo-black">
                <Clock className="h-3 w-3" />
                {new Date(project._creationTime).toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {recentProjects.length >= 6 && (
        <div className="text-center">
          <Button className="border-neo-sm shadow-neo bg-white hover:shadow-neo-hover hover:-translate-y-1 transition-all font-bold" asChild>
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
    <div className="min-h-screen bg-gradient-to-br from-neo-yellow/20 via-background to-neo-pink/20 overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-20 left-10 w-64 h-64 bg-neo-purple rounded-full blur-3xl opacity-30 animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-neo-green rounded-full blur-3xl opacity-20"></div>
      
      {/* Header */}
      <header className="sticky top-0 z-50 px-4 py-4 pointer-events-none">
        <div className="max-w-screen-xl mx-auto flex items-center justify-between pointer-events-auto">
          <Link to="/" className="bg-neo-yellow border-neo shadow-neo hover:shadow-neo-hover hover:-translate-y-1 transition-all p-3 cursor-pointer flex items-center gap-2">
            <Layers className="h-6 w-6" />
            <span className="font-black text-xl uppercase tracking-tighter">FUSION</span>
          </Link>
          
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="hidden md:inline-flex border-neo-sm shadow-neo-sm bg-white hover:bg-neo-pink hover:text-white transition-all font-bold" asChild>
              <Link to="/testimonials">TESTIMONIALS</Link>
            </Button>
            <Button variant="ghost" size="sm" className="hidden md:inline-flex border-neo-sm shadow-neo-sm bg-white hover:bg-neo-blue hover:text-white transition-all font-bold" asChild>
              <Link to="/contact">CONTACT</Link>
            </Button>
            <Authenticated>
              <AdminLink />
              <Button size="sm" className="bg-neo-black text-white border-neo-sm shadow-neo hover:bg-neo-green hover:text-neo-black hover:shadow-neo-hover hover:-translate-y-1 transition-all font-bold" asChild>
                <Link to="/editor">OPEN EDITOR</Link>
              </Button>
            </Authenticated>
            <Unauthenticated>
              <SignInButton size="sm" className="bg-neo-black text-white border-neo-sm shadow-neo hover:shadow-neo-hover hover:-translate-y-1 transition-all font-bold" />
            </Unauthenticated>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 min-h-[80vh] flex flex-col justify-center items-center px-4 py-16 text-center">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="inline-block bg-neo-black text-white px-4 py-2 transform -rotate-2 border-2 border-white shadow-neo mb-4">
            <span className="font-bold text-sm tracking-widest uppercase">✨ Professional Image Merging</span>
          </div>
          
          <h1 className="font-black text-6xl md:text-7xl lg:text-9xl leading-none tracking-tighter uppercase">
            MERGE & EDIT
            <span className="block mt-2 bg-gradient-to-r from-neo-pink via-neo-purple to-neo-blue bg-clip-text text-transparent">
              LIKE A PRO
            </span>
          </h1>
          
          <div className="max-w-2xl mx-auto">
            <p className="text-lg md:text-xl bg-white border-neo shadow-neo p-6 transform rotate-1 hover:-rotate-1 transition-transform">
              We discovered the shortcut to beautify your images. 
              <span className="font-bold bg-neo-yellow px-2 mx-1">Design your merged creations</span> 
              in seconds with powerful tools
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Authenticated>
              <Button size="lg" className="bg-neo-pink border-neo shadow-neo text-white hover:shadow-neo-hover hover:-translate-y-2 transition-all font-bold text-xl px-8 py-6" asChild>
                <Link to="/editor">
                  START CREATING
                  <Zap className="ml-2 h-6 w-6" />
                </Link>
              </Button>
            </Authenticated>
            <Unauthenticated>
              <SignInButton size="lg" className="bg-neo-pink border-neo shadow-neo text-white hover:shadow-neo-hover hover:-translate-y-2 transition-all font-bold text-xl px-8 py-6" />
            </Unauthenticated>
            <Button size="lg" className="border-neo shadow-neo bg-white hover:bg-neo-blue hover:text-white hover:shadow-neo-hover hover:-translate-y-2 transition-all font-bold text-xl px-8 py-6" asChild>
              <Link to="#features">LEARN MORE</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Recent Projects Section */}
      <Authenticated>
        <section className="relative z-10 max-w-screen-xl mx-auto px-4 py-20">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter">Recent Projects</h2>
              <p className="text-lg font-semibold mt-2 bg-neo-yellow px-3 py-1 inline-block border-2 border-neo-black transform -rotate-1">
                Pick up where you left off
              </p>
            </div>
          </div>
          <RecentProjects />
        </section>
      </Authenticated>

      {/* Features Section */}
      <section id="features" className="relative z-10 max-w-screen-xl mx-auto px-4 py-20">
        <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-center mb-16">
          POWERFUL FEATURES
        </h2>
        
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-white p-8 border-neo shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all transform rotate-1 hover:rotate-0">
            <div className="h-16 w-16 bg-neo-pink flex items-center justify-center border-neo-sm mb-6 transform -rotate-6">
              <Layers className="h-8 w-8 text-neo-black" />
            </div>
            <h3 className="text-2xl font-black uppercase mb-4">Multiple Layouts</h3>
            <p className="text-base font-medium">
              Choose from 10+ layouts including grid, collage, overlay, diagonal, circular & more!
            </p>
          </div>

          <div className="bg-white p-8 border-neo shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all transform -rotate-1 hover:rotate-0">
            <div className="h-16 w-16 bg-neo-blue flex items-center justify-center border-neo-sm mb-6 transform rotate-6">
              <Palette className="h-8 w-8 text-neo-black" />
            </div>
            <h3 className="text-2xl font-black uppercase mb-4">Pro Editing</h3>
            <p className="text-base font-medium">
              Blend modes, filters, crop, rotate, masks, borders, shadows & professional tools.
            </p>
          </div>

          <div className="bg-white p-8 border-neo shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all transform rotate-1 hover:rotate-0 sm:col-span-2 lg:col-span-1">
            <div className="h-16 w-16 bg-neo-green flex items-center justify-center border-neo-sm mb-6 transform -rotate-6">
              <Download className="h-8 w-8 text-neo-black" />
            </div>
            <h3 className="text-2xl font-black uppercase mb-4">HD Export</h3>
            <p className="text-base font-medium">
              Download in JPG/PNG with quality settings. Create animations & GIFs too!
            </p>
          </div>

          <div className="bg-white p-8 border-neo shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all transform -rotate-1 hover:rotate-0">
            <div className="h-16 w-16 bg-neo-purple flex items-center justify-center border-neo-sm mb-6 transform rotate-6">
              <Wand2 className="h-8 w-8 text-neo-black" />
            </div>
            <h3 className="text-2xl font-black uppercase mb-4">Text & Stickers</h3>
            <p className="text-base font-medium">
              Add text layers with custom fonts, colors & effects. Insert emoji stickers anywhere!
            </p>
          </div>

          <div className="bg-white p-8 border-neo shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all transform rotate-1 hover:rotate-0">
            <div className="h-16 w-16 bg-neo-yellow flex items-center justify-center border-neo-sm mb-6 transform -rotate-6">
              <Sparkles className="h-8 w-8 text-neo-black" />
            </div>
            <h3 className="text-2xl font-black uppercase mb-4">Drawing Tools</h3>
            <p className="text-base font-medium">
              Annotate with pen, arrows, shapes, highlighter & more drawing tools.
            </p>
          </div>

          <div className="bg-white p-8 border-neo shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all transform -rotate-1 hover:rotate-0">
            <div className="h-16 w-16 bg-neo-pink flex items-center justify-center border-neo-sm mb-6 transform rotate-6">
              <Zap className="h-8 w-8 text-neo-black" />
            </div>
            <h3 className="text-2xl font-black uppercase mb-4">Undo/Redo</h3>
            <p className="text-base font-medium">
              Full history management with keyboard shortcuts. Never lose your work!
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 max-w-screen-xl mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto bg-neo-black text-white p-12 border-neo shadow-neo-hover transform -rotate-1 hover:rotate-0 transition-all">
          <h3 className="text-3xl md:text-4xl font-black uppercase mb-6 text-center">
            READY TO CREATE SOMETHING AMAZING?
          </h3>
          <p className="text-lg md:text-xl mb-8 text-center opacity-90">
            Join thousands of creators merging images with professional tools
          </p>
          <div className="flex justify-center">
            <Authenticated>
              <Button size="lg" className="bg-neo-yellow text-neo-black border-neo-sm shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all font-bold text-xl px-10 py-6" asChild>
                <Link to="/editor">LAUNCH EDITOR</Link>
              </Button>
            </Authenticated>
            <Unauthenticated>
              <SignInButton size="lg" className="bg-neo-yellow text-neo-black border-neo-sm shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all font-bold text-xl px-10 py-6" />
            </Unauthenticated>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t-4 border-neo-black py-12 mt-20 bg-white">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <p className="text-sm font-semibold">
              &copy; {new Date().getFullYear()} IMAGE FUSION STUDIO
            </p>
            <div className="flex items-center gap-4">
              <Link to="/testimonials" className="text-sm font-bold hover:underline">
                TESTIMONIALS
              </Link>
              <Link to="/contact" className="text-sm font-bold hover:underline">
                CONTACT
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
