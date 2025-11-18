import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Authenticated, Unauthenticated } from "convex/react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { SignInButton } from "@/components/ui/signin";
import { 
  Layers, Sparkles, Download, Zap, ShieldCheck, Clock, FolderOpen, 
  ArrowRight, Image as ImageIcon, Palette, Wand2, Users, Briefcase,
  Globe, TrendingUp, CheckCircle2, Play, Star, Mail, Send, MessageSquare
} from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel.d.ts";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useState } from "react";
import { toast } from "sonner";
import { ConvexError } from "convex/values";

function AdminLink() {
  const isAdmin = useQuery(api.admin.isCurrentUserAdmin);

  if (!isAdmin) return null;

  return (
    <Button 
      size="sm" 
      className="border-2 border-black shadow-neo-sm hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
      asChild
    >
      <Link to="/admin">
        <ShieldCheck className="h-4 w-4 mr-2" />
        Admin
      </Link>
    </Button>
  );
}

function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitContact = useMutation(api.contact.submit);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsSubmitting(true);
    try {
      await submitContact({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });

      toast.success("Message sent successfully! We'll get back to you soon.");
      
      // Reset form
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (error) {
      if (error instanceof ConvexError) {
        const { message } = error.data as { code: string; message: string };
        toast.error(message);
      } else {
        toast.error("Failed to send message");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-2 border-black shadow-neo">
      <CardHeader>
        <CardTitle className="font-black uppercase">Send a Message</CardTitle>
        <CardDescription className="font-medium">
          Fill out the form below and we'll get back to you
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="font-bold">Name</Label>
            <Input
              id="name"
              placeholder="John Smith"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="border-2 border-black"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="font-bold">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="border-2 border-black"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject" className="font-bold">Subject</Label>
            <Input
              id="subject"
              placeholder="What is this regarding?"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              className="border-2 border-black"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message" className="font-bold">Message</Label>
            <Textarea
              id="message"
              placeholder="Tell us more..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              required
              className="border-2 border-black"
            />
          </div>

          <Button 
            type="submit" 
            disabled={isSubmitting} 
            className="w-full bg-black text-white border-2 border-black shadow-neo hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all font-bold"
          >
            {isSubmitting ? (
              "SENDING..."
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                SEND MESSAGE
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function RecentProjects() {
  const recentProjects = useQuery(api.projects.listRecent, { limit: 6 });
  const navigate = useNavigate();

  if (recentProjects === undefined) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-64 border-2 border-black" />
        ))}
      </div>
    );
  }

  if (recentProjects.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-white">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-black uppercase tracking-tighter mb-3">Your Recent Work</h2>
          <div className="inline-block bg-neo-yellow border-2 border-black px-4 py-1 transform -rotate-1">
            <p className="font-bold">Pick up where you left off</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentProjects.map((project) => (
            <Card
              key={project._id}
              className="border-2 border-black shadow-neo hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all cursor-pointer overflow-hidden"
              onClick={() => navigate(`/editor?project=${project._id}`)}
            >
              <div className="aspect-video bg-muted relative overflow-hidden border-b-2 border-black">
                {project.imageUrls && project.imageUrls.length > 0 ? (
                  <div className="grid grid-cols-2 gap-1 w-full h-full p-2">
                    {project.imageUrls.slice(0, 4).map((img, idx) => (
                      <img
                        key={idx}
                        src={img.url || ""}
                        alt=""
                        className="w-full h-full object-cover border border-black"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <ImageIcon className="h-12 w-12 text-muted-foreground" />
                  </div>
                )}
              </div>
              <CardContent className="pt-4">
                <h3 className="font-bold text-lg truncate mb-2">{project.name}</h3>
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <span className="bg-neo-pink px-2 py-0.5 border border-black">{project.images.length} images</span>
                  <span className="bg-neo-blue px-2 py-0.5 border border-black capitalize">{project.settings.layout}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Index() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b-4 border-black">
        <div className="max-w-screen-xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 bg-neo-yellow border-2 border-black px-3 py-2 shadow-neo-sm hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all">
            <Layers className="h-6 w-6" />
            <span className="font-black text-lg uppercase tracking-tighter">FixMyImage</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-3">
            <a href="#features" className="font-bold text-sm hover:text-primary">FEATURES</a>
            <a href="#how-it-works" className="font-bold text-sm hover:text-primary">HOW IT WORKS</a>
            <a href="#pricing" className="font-bold text-sm hover:text-primary">PRICING</a>
            <Link to="/testimonials" className="font-bold text-sm hover:text-primary">REVIEWS</Link>
            <a href="#contact" className="font-bold text-sm hover:text-primary">CONTACT</a>
          </nav>
          
          <div className="flex items-center gap-3">
            <Authenticated>
              <AdminLink />
              <Button 
                className="bg-black text-white border-2 border-black shadow-neo-sm hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all font-bold"
                asChild
              >
                <Link to="/editor">OPEN EDITOR</Link>
              </Button>
            </Authenticated>
            <Unauthenticated>
              <SignInButton className="bg-black text-white border-2 border-black shadow-neo-sm hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all font-bold" />
            </Unauthenticated>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="min-h-[85vh] flex items-center justify-center relative overflow-hidden px-4 py-20">
        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-48 h-48 bg-neo-purple rounded-full blur-3xl opacity-40"></div>
        <div className="absolute bottom-20 right-10 w-64 h-64 bg-neo-green rounded-full blur-3xl opacity-30"></div>
        <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-neo-pink rounded-full blur-2xl opacity-20"></div>
        
        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-10">
          <div className="inline-block bg-black text-white px-4 py-2 transform -rotate-2 border-2 border-black mb-4">
            <span className="font-bold text-sm tracking-widest uppercase">✨ Professional Image Editing</span>
          </div>
          
          <h1 className="font-black text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-none uppercase" style={{ letterSpacing: '0.05em' }}>
            Transform Images
            <br />
            <span className="inline-block bg-neo-pink border-4 border-black px-4 py-2 mt-4 transform rotate-1">
              LIKE A PRO
            </span>
          </h1>
          
          <div className="max-w-2xl mx-auto">
            <div className="bg-white border-4 border-black p-6 shadow-neo transform hover:shadow-neo-hover hover:-translate-y-1 transition-all">
              <p className="text-lg md:text-xl font-medium">
                Merge, edit & enhance multiple images with 
                <span className="font-black bg-neo-yellow px-2 mx-1">powerful AI tools</span>
                No design skills needed!
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6">
            <Authenticated>
              <Button 
                size="lg" 
                className="bg-neo-pink text-white border-4 border-black shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all font-black text-lg px-8 py-6"
                asChild
              >
                <Link to="/editor">
                  START CREATING FREE
                  <Zap className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </Authenticated>
            <Unauthenticated>
              <SignInButton 
                size="lg" 
                className="bg-neo-pink text-white border-4 border-black shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all font-black text-lg px-8 py-6"
              />
            </Unauthenticated>
            <Button 
              size="lg" 
              variant="outline"
              className="border-4 border-black shadow-neo hover:bg-neo-blue hover:border-black hover:shadow-neo-hover hover:-translate-y-2 transition-all font-black text-lg px-8 py-6"
            >
              <Play className="mr-2 h-5 w-5" />
              WATCH DEMO
            </Button>
          </div>

          {/* Loved by users */}
          <div className="pt-6">
            <div className="inline-flex items-center gap-3 bg-gray-900 text-white px-6 py-3 rounded-full border-2 border-black shadow-neo">
              <div className="flex -space-x-2">
                <img 
                  src="https://images.unsplash.com/photo-1520529277867-dbf8c5e0b340?w=80&h=80&fit=crop" 
                  alt="User" 
                  className="w-10 h-10 rounded-full border-2 border-white object-cover"
                />
                <img 
                  src="https://images.unsplash.com/photo-1636031479085-e7e34e7ad857?w=80&h=80&fit=crop" 
                  alt="User" 
                  className="w-10 h-10 rounded-full border-2 border-white object-cover"
                />
                <img 
                  src="https://images.unsplash.com/photo-1697551458746-b86ccf5049d4?w=80&h=80&fit=crop" 
                  alt="User" 
                  className="w-10 h-10 rounded-full border-2 border-white object-cover"
                />
                <img 
                  src="https://images.unsplash.com/photo-1679466061812-211a6b737175?w=80&h=80&fit=crop" 
                  alt="User" 
                  className="w-10 h-10 rounded-full border-2 border-white object-cover"
                />
                <img 
                  src="https://images.unsplash.com/photo-1492448497576-45b1efcdc02c?w=80&h=80&fit=crop" 
                  alt="User" 
                  className="w-10 h-10 rounded-full border-2 border-white object-cover"
                />
              </div>
              <p className="font-bold text-base">
                Loved by <span className="text-neo-yellow">500+</span> users
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-16 bg-neo-yellow border-y-4 border-black">
        <div className="max-w-screen-xl mx-auto px-4">
          <p className="text-center font-bold mb-8 uppercase tracking-wider">
            Trusted by creators worldwide
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center bg-white border-2 border-black p-4 shadow-neo">
              <p className="text-4xl font-black">500+</p>
              <p className="text-sm font-bold uppercase mt-1">Active Users</p>
            </div>
            <div className="text-center bg-white border-2 border-black p-4 shadow-neo">
              <p className="text-4xl font-black">1000+</p>
              <p className="text-sm font-bold uppercase mt-1">Projects</p>
            </div>
            <div className="text-center bg-white border-2 border-black p-4 shadow-neo">
              <p className="text-4xl font-black">99%</p>
              <p className="text-sm font-bold uppercase mt-1">Satisfaction</p>
            </div>
            <div className="text-center bg-white border-2 border-black p-4 shadow-neo">
              <div className="flex gap-0.5 justify-center mb-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-sm font-bold uppercase">4.9/5 Rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-4">
              POWERFUL FEATURES
            </h2>
            <p className="text-lg font-semibold bg-neo-blue border-2 border-black px-4 py-1 inline-block transform rotate-1">
              Everything you need in one place
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <Card className="border-2 border-black shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all transform hover:rotate-1">
              <CardHeader>
                <div className="h-14 w-14 bg-neo-pink border-2 border-black flex items-center justify-center mb-4 transform -rotate-6">
                  <Layers className="h-7 w-7" />
                </div>
                <CardTitle className="font-black uppercase">10+ Layouts</CardTitle>
                <CardDescription className="font-medium">
                  Grid, collage, overlay, circular, diagonal & more professional layouts
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 border-black shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all transform hover:-rotate-1">
              <CardHeader>
                <div className="h-14 w-14 bg-neo-blue border-2 border-black flex items-center justify-center mb-4 transform rotate-6">
                  <Palette className="h-7 w-7" />
                </div>
                <CardTitle className="font-black uppercase">Pro Editing</CardTitle>
                <CardDescription className="font-medium">
                  Filters, blend modes, masks, crop, rotate & professional tools
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 border-black shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all transform hover:rotate-1">
              <CardHeader>
                <div className="h-14 w-14 bg-neo-green border-2 border-black flex items-center justify-center mb-4 transform -rotate-6">
                  <Wand2 className="h-7 w-7" />
                </div>
                <CardTitle className="font-black uppercase">Text & Stickers</CardTitle>
                <CardDescription className="font-medium">
                  Add text layers, emoji stickers, and drawing annotations
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 border-black shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all transform hover:-rotate-1">
              <CardHeader>
                <div className="h-14 w-14 bg-neo-yellow border-2 border-black flex items-center justify-center mb-4 transform rotate-6">
                  <Download className="h-7 w-7" />
                </div>
                <CardTitle className="font-black uppercase">Export & Share</CardTitle>
                <CardDescription className="font-medium">
                  HD quality PNG/JPEG exports, animated GIFs & social sharing
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 border-black shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all transform hover:rotate-1">
              <CardHeader>
                <div className="h-14 w-14 bg-neo-purple border-2 border-black flex items-center justify-center mb-4 transform -rotate-6">
                  <Sparkles className="h-7 w-7" />
                </div>
                <CardTitle className="font-black uppercase">Image Masks</CardTitle>
                <CardDescription className="font-medium">
                  Apply shape masks (circle, heart, star) & gradient masks with effects
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 border-black shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all transform hover:-rotate-1">
              <CardHeader>
                <div className="h-14 w-14 bg-neo-pink border-2 border-black flex items-center justify-center mb-4 transform rotate-6">
                  <ImageIcon className="h-7 w-7" />
                </div>
                <CardTitle className="font-black uppercase">Crop & Transform</CardTitle>
                <CardDescription className="font-medium">
                  Crop images with preset ratios, rotate, flip & reorder layers
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 border-black shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all transform hover:rotate-1">
              <CardHeader>
                <div className="h-14 w-14 bg-neo-blue border-2 border-black flex items-center justify-center mb-4 transform -rotate-6">
                  <Zap className="h-7 w-7" />
                </div>
                <CardTitle className="font-black uppercase">Undo/Redo</CardTitle>
                <CardDescription className="font-medium">
                  Full history management with keyboard shortcuts - never lose work
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 border-black shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all transform hover:-rotate-1">
              <CardHeader>
                <div className="h-14 w-14 bg-neo-green border-2 border-black flex items-center justify-center mb-4 transform rotate-6">
                  <FolderOpen className="h-7 w-7" />
                </div>
                <CardTitle className="font-black uppercase">Save Projects</CardTitle>
                <CardDescription className="font-medium">
                  Save & load your projects - continue editing anytime, anywhere
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-neo-green/20">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-4">
              HOW IT WORKS
            </h2>
            <p className="text-lg font-semibold">Create stunning compositions in 3 simple steps</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white border-4 border-black p-8 shadow-neo hover:shadow-neo-hover hover:-translate-y-1 transition-all">
              <div className="h-16 w-16 bg-neo-pink text-white border-2 border-black flex items-center justify-center text-3xl font-black mx-auto mb-6 transform -rotate-6">
                1
              </div>
              <div className="h-12 w-12 bg-neo-yellow border-2 border-black flex items-center justify-center mx-auto mb-4">
                <ImageIcon className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-black uppercase mb-3 text-center">Upload Images</h3>
              <p className="text-center font-medium">
                Drag & drop up to 8 images. All formats supported!
              </p>
            </div>

            <div className="bg-white border-4 border-black p-8 shadow-neo hover:shadow-neo-hover hover:-translate-y-1 transition-all">
              <div className="h-16 w-16 bg-neo-blue text-white border-2 border-black flex items-center justify-center text-3xl font-black mx-auto mb-6 transform rotate-6">
                2
              </div>
              <div className="h-12 w-12 bg-neo-pink border-2 border-black flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-black uppercase mb-3 text-center">Edit & Style</h3>
              <p className="text-center font-medium">
                Choose layouts, apply filters, add text & customize everything
              </p>
            </div>

            <div className="bg-white border-4 border-black p-8 shadow-neo hover:shadow-neo-hover hover:-translate-y-1 transition-all">
              <div className="h-16 w-16 bg-neo-green text-white border-2 border-black flex items-center justify-center text-3xl font-black mx-auto mb-6 transform -rotate-6">
                3
              </div>
              <div className="h-12 w-12 bg-neo-blue border-2 border-black flex items-center justify-center mx-auto mb-4">
                <Download className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-black uppercase mb-3 text-center">Export & Share</h3>
              <p className="text-center font-medium">
                Download HD images or create GIFs. Share anywhere!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-white">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1">
              <h2 className="text-4xl font-black uppercase tracking-tighter mb-8">
                WHY CHOOSE US?
              </h2>
              <ul className="space-y-4">
                <li className="flex items-start gap-3 bg-neo-yellow/20 border-2 border-black p-4">
                  <CheckCircle2 className="h-6 w-6 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-black uppercase">Save Hours Weekly</p>
                    <p className="font-medium text-sm">Automate tasks that used to take hours in Photoshop</p>
                  </div>
                </li>
                <li className="flex items-start gap-3 bg-neo-pink/20 border-2 border-black p-4">
                  <CheckCircle2 className="h-6 w-6 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-black uppercase">Professional Quality</p>
                    <p className="font-medium text-sm">Studio-quality results without expensive software</p>
                  </div>
                </li>
                <li className="flex items-start gap-3 bg-neo-blue/20 border-2 border-black p-4">
                  <CheckCircle2 className="h-6 w-6 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-black uppercase">Boost Productivity</p>
                    <p className="font-medium text-sm">Create multiple variations in minutes, not hours</p>
                  </div>
                </li>
                <li className="flex items-start gap-3 bg-neo-green/20 border-2 border-black p-4">
                  <CheckCircle2 className="h-6 w-6 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-black uppercase">Cloud-Based</p>
                    <p className="font-medium text-sm">Access anywhere, anytime, on any device</p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="order-1 md:order-2 aspect-square border-4 border-black shadow-neo overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1639244554194-3195d25163b5?w=800&h=800&fit=crop" 
                alt="Photo collage showcase" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-20 bg-neo-purple/10">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-4">
              PERFECT FOR
            </h2>
            <p className="text-lg font-semibold">Designed for creators & professionals</p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Globe, title: "Social Media Managers", desc: "Create posts, stories & ads for all platforms", color: "neo-pink" },
              { icon: Briefcase, title: "Marketing Agencies", desc: "Deliver stunning visuals for campaigns faster", color: "neo-blue" },
              { icon: Users, title: "Content Creators", desc: "Design thumbnails & promotional graphics", color: "neo-yellow" },
              { icon: TrendingUp, title: "E-commerce Stores", desc: "Beautiful product collages & comparisons", color: "neo-green" },
              { icon: Sparkles, title: "Photographers", desc: "Create portfolios & before/after shots", color: "neo-purple" },
              { icon: Zap, title: "Small Businesses", desc: "Professional marketing materials easily", color: "neo-pink" },
            ].map((item, idx) => (
              <Card key={idx} className="border-2 border-black shadow-neo hover:shadow-neo-hover hover:-translate-y-1 transition-all">
                <CardHeader>
                  <div className={`h-12 w-12 bg-${item.color} border-2 border-black flex items-center justify-center mb-3`}>
                    <item.icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="font-black text-lg uppercase">{item.title}</CardTitle>
                  <CardDescription className="font-medium">{item.desc}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Projects */}
      <Authenticated>
        <RecentProjects />
      </Authenticated>

      {/* Pricing */}
      <section id="pricing" className="py-20 bg-white">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-4">
              SIMPLE PRICING
            </h2>
            <p className="text-lg font-semibold bg-neo-yellow border-2 border-black px-4 py-1 inline-block">
              Choose what works for you
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="border-2 border-black shadow-neo">
              <CardHeader>
                <CardTitle className="font-black uppercase">Free</CardTitle>
                <CardDescription>Perfect for trying out</CardDescription>
                <div className="mt-4">
                  <span className="text-5xl font-black">$0</span>
                  <span className="font-bold">/month</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {["10 exports/month", "Basic features", "Up to 4 images", "Standard quality"].map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" />
                      <span className="text-sm font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Unauthenticated>
                  <SignInButton className="w-full border-2 border-black shadow-neo-sm hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all" />
                </Unauthenticated>
                <Authenticated>
                  <Button className="w-full" variant="outline" disabled>Current Plan</Button>
                </Authenticated>
              </CardFooter>
            </Card>

            <Card className="border-4 border-black shadow-neo-hover scale-105 bg-neo-pink/10">
              <CardHeader>
                <div className="bg-neo-pink border-2 border-black px-3 py-1 w-fit mb-2 transform -rotate-2">
                  <span className="font-black text-sm uppercase">Most Popular</span>
                </div>
                <CardTitle className="font-black uppercase">Pro</CardTitle>
                <CardDescription>For serious creators</CardDescription>
                <div className="mt-4">
                  <span className="text-5xl font-black">$9</span>
                  <span className="font-bold">/month</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {["Unlimited exports", "All features", "Up to 8 images", "HD quality", "GIF animations", "Priority support"].map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" />
                      <span className="text-sm font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button className="w-full bg-neo-pink text-white border-2 border-black shadow-neo hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all font-bold">
                  UPGRADE NOW
                </Button>
              </CardFooter>
            </Card>

            <Card className="border-2 border-black shadow-neo">
              <CardHeader>
                <div className="bg-neo-yellow border-2 border-black px-3 py-1 w-fit mb-2 transform rotate-2">
                  <span className="font-black text-sm uppercase">Best Value</span>
                </div>
                <CardTitle className="font-black uppercase">Lifetime</CardTitle>
                <CardDescription>Pay once, use forever</CardDescription>
                <div className="mt-4">
                  <span className="text-5xl font-black">$120</span>
                  <span className="font-bold text-sm ml-1">one-time</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {["Everything in Pro", "Lifetime access", "All future updates", "Brand customization", "Dedicated support"].map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" />
                      <span className="text-sm font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button className="w-full bg-neo-yellow border-2 border-black shadow-neo hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all font-bold">
                  GET LIFETIME DEAL
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-neo-blue/10">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-4">
              WHAT USERS SAY
            </h2>
            <p className="text-lg font-semibold">Join thousands of happy creators</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: "Sarah Johnson", role: "Social Media Manager", text: "Saved me countless hours! Used to spend 2-3 hours in Photoshop. Now 10 minutes!" },
              { name: "Michael Chen", role: "Freelance Designer", text: "Best tool I've used. Professional results without the learning curve!" },
              { name: "Emily Rodriguez", role: "Store Owner", text: "Perfect for our e-commerce. Beautiful collages in minutes!" },
            ].map((testimonial, idx) => (
              <Card key={idx} className="border-2 border-black shadow-neo hover:shadow-neo-hover hover:-translate-y-1 transition-all">
                <CardHeader>
                  <div className="flex gap-0.5 mb-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <CardDescription className="text-base font-medium">
                    "{testimonial.text}"
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="font-black">{testimonial.name}</p>
                  <p className="text-sm font-medium text-muted-foreground">{testimonial.role}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black uppercase tracking-tighter mb-4">
              FAQ
            </h2>
            <p className="text-lg font-semibold">Everything you need to know</p>
          </div>
          
          <Accordion type="single" collapsible className="space-y-4">
            {[
              { q: "Do I need design skills?", a: "Not at all! Our intuitive interface is designed for everyone. Upload, choose a layout, and customize." },
              { q: "Can I cancel anytime?", a: "Yes! Cancel your subscription at any time with no questions asked." },
              { q: "What formats are supported?", a: "We support JPG, PNG, WebP and more. Export in PNG or JPEG, plus animated GIFs!" },
              { q: "Do you offer refunds?", a: "Yes! We offer a 14-day money-back guarantee on all paid plans." },
            ].map((item, idx) => (
              <AccordionItem key={idx} value={`item-${idx}`} className="border-2 border-black shadow-neo-sm">
                <AccordionTrigger className="px-4 font-bold hover:no-underline">{item.q}</AccordionTrigger>
                <AccordionContent className="px-4 pb-4 font-medium">{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-neo-yellow/20">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-4">
              GET IN TOUCH
            </h2>
            <p className="text-lg font-semibold bg-neo-pink border-2 border-black px-4 py-1 inline-block transform -rotate-1">
              We'd love to hear from you
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 max-w-5xl mx-auto">
            {/* Contact Info */}
            <div className="space-y-6">
              <Card className="border-2 border-black shadow-neo">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 font-black uppercase">
                    <Mail className="h-5 w-5" />
                    Email Support
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium">
                    Our team typically responds within 24 hours
                  </p>
                </CardContent>
              </Card>

              <Card className="border-2 border-black shadow-neo">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 font-black uppercase">
                    <MessageSquare className="h-5 w-5" />
                    Feedback Welcome
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium">
                    We value your input and use it to improve FixMyImage
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Contact Form */}
            <ContactForm />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-black text-white">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-8">
          <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter">
            READY TO START?
          </h2>
          <p className="text-xl font-medium">
            Join thousands creating stunning image compositions today
          </p>
          <div className="flex justify-center">
            <Authenticated>
              <Button 
                size="lg" 
                className="bg-neo-yellow text-black border-4 border-white shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all font-black text-lg"
                asChild
              >
                <Link to="/editor">
                  START CREATING NOW
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </Authenticated>
            <Unauthenticated>
              <SignInButton 
                size="lg" 
                className="bg-neo-yellow text-black border-4 border-white shadow-neo hover:shadow-neo-hover hover:-translate-y-2 transition-all font-black text-lg"
              />
            </Unauthenticated>
          </div>
          <p className="text-sm opacity-75 font-medium">No credit card required • Free forever plan</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t-4 border-black py-12">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4 bg-neo-yellow border-2 border-black px-3 py-2 w-fit">
                <Layers className="h-5 w-5" />
                <span className="font-black uppercase">FixMyImage</span>
              </div>
              <p className="text-sm font-medium">
                Professional image editing made easy
              </p>
            </div>

            <div>
              <h3 className="font-black uppercase mb-4">Product</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="font-medium hover:underline">Features</a></li>
                <li><a href="#pricing" className="font-medium hover:underline">Pricing</a></li>
                <li><Link to="/testimonials" className="font-medium hover:underline">Reviews</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-black uppercase mb-4">Company</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="font-medium hover:underline">About</a></li>
                <li><a href="#contact" className="font-medium hover:underline">Contact</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-black uppercase mb-4">Legal</h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/privacy" className="font-medium hover:underline">Privacy</Link></li>
                <li><Link to="/terms" className="font-medium hover:underline">Terms</Link></li>
                <li><Link to="/refund" className="font-medium hover:underline">Refund Policy</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t-2 border-black pt-8 text-center">
            <p className="text-sm font-medium">
              &copy; {new Date().getFullYear()} FixMyImage. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
