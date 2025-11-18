import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Authenticated, Unauthenticated } from "convex/react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { SignInButton } from "@/components/ui/signin";
import { 
  Layers, Sparkles, Download, Zap, ShieldCheck, Clock, FolderOpen, 
  ArrowRight, Image as ImageIcon, Palette, Wand2, Users, Briefcase,
  Globe, TrendingUp, CheckCircle2, Play, Star, ChevronDown, MessageSquare,
  Mail, Facebook, Twitter, Instagram, Linkedin, Upload, Settings, Share2
} from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel.d.ts";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

function AdminLink() {
  const isAdmin = useQuery(api.admin.isCurrentUserAdmin);

  if (!isAdmin) return null;

  return (
    <Button size="sm" variant="ghost" asChild>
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
    return null;
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Your Recent Projects</h2>
          <p className="text-muted-foreground">Continue editing your work</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentProjects.map((project) => (
            <Card
              key={project._id}
              className="group cursor-pointer hover:shadow-lg transition-shadow"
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
              </div>
              <CardContent className="pt-4">
                <h3 className="font-semibold text-lg truncate mb-2">{project.name}</h3>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{project.images.length} images</span>
                  <span className="capitalize">{project.settings.layout}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
                  <Clock className="h-3 w-3" />
                  {new Date(project._creationTime).toLocaleDateString()}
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
      <header className="sticky top-0 z-50 bg-white border-b">
        <div className="max-w-screen-xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Layers className="h-6 w-6" />
            <span className="font-bold text-xl">Image Fusion Studio</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm font-medium hover:text-primary">Features</a>
            <a href="#how-it-works" className="text-sm font-medium hover:text-primary">How It Works</a>
            <a href="#pricing" className="text-sm font-medium hover:text-primary">Pricing</a>
            <Link to="/testimonials" className="text-sm font-medium hover:text-primary">Testimonials</Link>
            <Link to="/contact" className="text-sm font-medium hover:text-primary">Contact</Link>
          </nav>
          
          <div className="flex items-center gap-3">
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
      <section className="py-20 md:py-32 bg-gradient-to-b from-primary/5 to-white">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <Badge className="mb-4">Professional Image Editing Made Easy</Badge>
            
            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              Transform Your Images with <span className="text-primary">AI-Powered</span> Fusion Studio
            </h1>
            
            <p className="text-xl text-muted-foreground">
              Merge, edit, and enhance multiple images with professional-grade tools. 
              No design experience needed.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Authenticated>
                <Button size="lg" asChild>
                  <Link to="/editor">
                    Start Creating Free
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </Authenticated>
              <Unauthenticated>
                <SignInButton size="lg" />
              </Unauthenticated>
              <Button size="lg" variant="outline">
                <Play className="mr-2 h-5 w-5" />
                Watch Demo
              </Button>
            </div>

            <div className="pt-8">
              <div className="aspect-video bg-muted rounded-lg border shadow-xl overflow-hidden">
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <ImageIcon className="h-20 w-20" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-12 border-y bg-gray-50">
        <div className="max-w-screen-xl mx-auto px-4">
          <p className="text-center text-sm text-muted-foreground mb-8">
            Trusted by creators, designers, and businesses worldwide
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center justify-items-center">
            <div className="text-center">
              <p className="text-3xl font-bold">10K+</p>
              <p className="text-sm text-muted-foreground">Active Users</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">50K+</p>
              <p className="text-sm text-muted-foreground">Projects Created</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">99%</p>
              <p className="text-sm text-muted-foreground">Satisfaction Rate</p>
            </div>
            <div className="text-center">
              <div className="flex gap-1 justify-center mb-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">4.9/5 Rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section id="features" className="py-20">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Powerful Features at Your Fingertips</h2>
            <p className="text-xl text-muted-foreground">Everything you need to create stunning image compositions</p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card>
              <CardHeader>
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Layers className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>10+ Layout Options</CardTitle>
                <CardDescription>
                  Grid, collage, overlay, diagonal, circular, and more professional layouts
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Palette className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Advanced Editing</CardTitle>
                <CardDescription>
                  Filters, blend modes, masks, crop, rotate, and professional image adjustments
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Wand2 className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Text & Graphics</CardTitle>
                <CardDescription>
                  Add text layers, stickers, annotations, and drawing tools to your creations
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Download className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>HD Export & GIFs</CardTitle>
                <CardDescription>
                  Export in high quality PNG/JPEG or create animated GIFs with transition effects
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-gray-50">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-xl text-muted-foreground">Create stunning image compositions in 3 simple steps</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="h-16 w-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                1
              </div>
              <Upload className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-3">Upload Your Images</h3>
              <p className="text-muted-foreground">
                Drag and drop up to 8 images or select from your device. Supports all common formats.
              </p>
            </div>

            <div className="text-center">
              <div className="h-16 w-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                2
              </div>
              <Settings className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-3">Edit & Customize</h3>
              <p className="text-muted-foreground">
                Choose layouts, apply filters, add text, adjust colors, and use professional editing tools.
              </p>
            </div>

            <div className="text-center">
              <div className="h-16 w-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                3
              </div>
              <Download className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-3">Export & Share</h3>
              <p className="text-muted-foreground">
                Download in high quality or share directly to social media. Create GIFs and animations too!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Why Choose Image Fusion Studio?</h2>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Save Hours Weekly</p>
                    <p className="text-muted-foreground">Automate image merging that used to take hours in Photoshop</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Professional Results</p>
                    <p className="text-muted-foreground">Studio-quality outputs without expensive software or training</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Boost Productivity</p>
                    <p className="text-muted-foreground">Create multiple variations in minutes, not hours</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Always Accessible</p>
                    <p className="text-muted-foreground">Cloud-based editor works anywhere, anytime, on any device</p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
              <ImageIcon className="h-32 w-32 text-muted-foreground" />
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Perfect For</h2>
            <p className="text-xl text-muted-foreground">Designed for creators, businesses, and professionals</p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <Globe className="h-8 w-8 text-primary mb-3" />
                <CardTitle>Social Media Managers</CardTitle>
                <CardDescription>
                  Create eye-catching posts, stories, and ads for Instagram, Facebook, and more
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Briefcase className="h-8 w-8 text-primary mb-3" />
                <CardTitle>Marketing Agencies</CardTitle>
                <CardDescription>
                  Deliver stunning visuals for client campaigns and presentations faster
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-8 w-8 text-primary mb-3" />
                <CardTitle>Content Creators</CardTitle>
                <CardDescription>
                  Design thumbnails, banners, and promotional graphics for your content
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <TrendingUp className="h-8 w-8 text-primary mb-3" />
                <CardTitle>E-commerce Stores</CardTitle>
                <CardDescription>
                  Showcase products with beautiful collages and comparison images
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Sparkles className="h-8 w-8 text-primary mb-3" />
                <CardTitle>Photographers</CardTitle>
                <CardDescription>
                  Create stunning portfolios and before/after comparisons quickly
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Zap className="h-8 w-8 text-primary mb-3" />
                <CardTitle>Small Businesses</CardTitle>
                <CardDescription>
                  Design professional marketing materials without hiring a designer
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-xl text-muted-foreground">Choose the plan that fits your needs</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Free</CardTitle>
                <CardDescription>Perfect for trying out</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold">$0</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm">5 exports per month</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm">All basic features</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm">Up to 4 images</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm">Standard quality</span>
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Unauthenticated>
                  <SignInButton className="w-full" />
                </Unauthenticated>
                <Authenticated>
                  <Button className="w-full" variant="outline" disabled>Current Plan</Button>
                </Authenticated>
              </CardFooter>
            </Card>

            <Card className="border-primary shadow-lg scale-105">
              <CardHeader>
                <Badge className="w-fit mb-2">Most Popular</Badge>
                <CardTitle>Pro</CardTitle>
                <CardDescription>For serious creators</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold">$19</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm">Unlimited exports</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm">All advanced features</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm">Up to 8 images</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm">HD quality exports</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm">GIF animations</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm">Priority support</span>
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Upgrade to Pro</Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Business</CardTitle>
                <CardDescription>For teams & agencies</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold">$49</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm">Everything in Pro</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm">5 team members</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm">Brand customization</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm">API access</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm">Dedicated support</span>
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button className="w-full" variant="outline">Contact Sales</Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">What Our Users Say</h2>
            <p className="text-xl text-muted-foreground">Join thousands of happy creators</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <div className="flex gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <CardDescription className="text-base">
                  "This tool has saved me countless hours! I used to spend 2-3 hours in Photoshop creating collages. Now it takes 10 minutes."
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-semibold">Sarah Johnson</p>
                <p className="text-sm text-muted-foreground">Social Media Manager</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <CardDescription className="text-base">
                  "The best image fusion tool I've used. Professional results without the learning curve. My clients love the quality!"
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-semibold">Michael Chen</p>
                <p className="text-sm text-muted-foreground">Freelance Designer</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <CardDescription className="text-base">
                  "Perfect for our e-commerce store. We create beautiful product collages in minutes. Highly recommend!"
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-semibold">Emily Rodriguez</p>
                <p className="text-sm text-muted-foreground">Store Owner</p>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-8">
            <Button variant="outline" asChild>
              <Link to="/testimonials">
                <MessageSquare className="mr-2 h-4 w-4" />
                Read More Reviews
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Recent Projects */}
      <Authenticated>
        <RecentProjects />
      </Authenticated>

      {/* FAQ */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
            <p className="text-xl text-muted-foreground">Everything you need to know</p>
          </div>
          
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger>Do I need design skills to use Image Fusion Studio?</AccordionTrigger>
              <AccordionContent>
                Not at all! Our intuitive interface is designed for everyone. Simply upload your images, 
                choose a layout, and customize to your liking. We provide templates and presets to get you started quickly.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2">
              <AccordionTrigger>Can I cancel my subscription anytime?</AccordionTrigger>
              <AccordionContent>
                Yes! You can cancel your subscription at any time with no questions asked. You'll continue 
                to have access until the end of your billing period.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3">
              <AccordionTrigger>What image formats do you support?</AccordionTrigger>
              <AccordionContent>
                We support all common image formats including JPG, PNG, WebP, and more. You can export 
                your final creations in PNG or JPEG, and even create animated GIFs.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4">
              <AccordionTrigger>Is there a limit on image size?</AccordionTrigger>
              <AccordionContent>
                Free users can upload images up to 10MB each. Pro and Business users can upload images 
                up to 50MB each. The editor handles high-resolution images with ease.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5">
              <AccordionTrigger>Do you offer customer support?</AccordionTrigger>
              <AccordionContent>
                Yes! Free users get community support, Pro users get priority email support (24-48 hour response), 
                and Business users get dedicated support with same-day responses.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-6">
              <AccordionTrigger>Can I use the images I create commercially?</AccordionTrigger>
              <AccordionContent>
                Absolutely! You own all the images you create with Image Fusion Studio. You're free to 
                use them for personal or commercial projects without any restrictions.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-7">
              <AccordionTrigger>Is my data secure?</AccordionTrigger>
              <AccordionContent>
                Yes, we take security seriously. All uploads are encrypted, and we never share your images 
                with third parties. Your projects are private and only accessible to you.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-8">
              <AccordionTrigger>Do you offer refunds?</AccordionTrigger>
              <AccordionContent>
                We offer a 14-day money-back guarantee on all paid plans. If you're not satisfied, 
                contact us within 14 days of your purchase for a full refund.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-8">
          <h2 className="text-3xl md:text-5xl font-bold">Ready to Transform Your Images?</h2>
          <p className="text-xl opacity-90">
            Join thousands of creators who are already making stunning image compositions
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Authenticated>
              <Button size="lg" variant="secondary" asChild>
                <Link to="/editor">
                  Start Creating Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </Authenticated>
            <Unauthenticated>
              <SignInButton size="lg" variant="secondary" />
            </Unauthenticated>
            <Button size="lg" variant="secondary">
              <Mail className="mr-2 h-5 w-5" />
              Contact Sales
            </Button>
          </div>
          <p className="text-sm opacity-75">No credit card required • Free plan available forever</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 border-t py-12">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Layers className="h-6 w-6" />
                <span className="font-bold text-lg">Image Fusion Studio</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Professional image merging and editing made easy for everyone.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="text-muted-foreground hover:text-foreground">Features</a></li>
                <li><a href="#pricing" className="text-muted-foreground hover:text-foreground">Pricing</a></li>
                <li><Link to="/testimonials" className="text-muted-foreground hover:text-foreground">Testimonials</Link></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground">Updates</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-muted-foreground hover:text-foreground">About</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground">Blog</a></li>
                <li><Link to="/contact" className="text-muted-foreground hover:text-foreground">Contact</Link></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground">Careers</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-muted-foreground hover:text-foreground">Privacy Policy</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground">Terms of Service</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground">Cookie Policy</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} Image Fusion Studio. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-muted-foreground hover:text-foreground">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
