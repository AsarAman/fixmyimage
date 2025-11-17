import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SignInButton } from "@/components/ui/signin";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Star, Quote, ArrowLeft } from "lucide-react";
import { ConvexError } from "convex/values";

function StarRating({ rating, onRatingChange, readonly = false }: { rating: number; onRatingChange?: (rating: number) => void; readonly?: boolean }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => !readonly && onRatingChange?.(star)}
          disabled={readonly}
          className={`${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'} transition-transform`}
        >
          <Star
            className={`h-6 w-6 ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-muted-foreground"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

function TestimonialForm() {
  const [rating, setRating] = useState(5);
  const [testimonial, setTestimonial] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createTestimonial = useMutation(api.testimonials.create);
  const existingTestimonial = useQuery(api.testimonials.getCurrentUserTestimonial);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!testimonial.trim()) {
      toast.error("Please write your testimonial");
      return;
    }

    if (testimonial.trim().length < 20) {
      toast.error("Testimonial must be at least 20 characters");
      return;
    }

    setIsSubmitting(true);
    try {
      await createTestimonial({ rating, testimonial: testimonial.trim() });
      toast.success("Thank you for your testimonial! It will be reviewed by our team.");
      setTestimonial("");
      setRating(5);
    } catch (error) {
      if (error instanceof ConvexError) {
        const { message } = error.data as { code: string; message: string };
        toast.error(message);
      } else {
        toast.error("Failed to submit testimonial");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (existingTestimonial) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your Testimonial</CardTitle>
          <CardDescription>
            {existingTestimonial.approved 
              ? "Thank you! Your testimonial has been published."
              : "Your testimonial is pending review by our team."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label>Your Rating</Label>
              <StarRating rating={existingTestimonial.rating} readonly />
            </div>
            <div>
              <Label>Your Testimonial</Label>
              <p className="text-sm text-muted-foreground mt-2">
                {existingTestimonial.testimonial}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Share Your Experience</CardTitle>
        <CardDescription>
          Tell us about your experience with Image Fusion Studio
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label>Your Rating</Label>
            <StarRating rating={rating} onRatingChange={setRating} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="testimonial">Your Testimonial</Label>
            <Textarea
              id="testimonial"
              placeholder="Share your thoughts about Image Fusion Studio..."
              value={testimonial}
              onChange={(e) => setTestimonial(e.target.value)}
              rows={5}
              required
            />
            <p className="text-xs text-muted-foreground">
              Minimum 20 characters
            </p>
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Submitting..." : "Submit Testimonial"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function TestimonialCard({ testimonial }: { testimonial: { userName: string; userEmail?: string; rating: number; testimonial: string } }) {
  // Generate avatar from name
  const avatarText = testimonial.userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card className="h-full">
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <span className="text-lg font-semibold text-primary">
              {avatarText}
            </span>
          </div>
          <div className="flex-1 space-y-3">
            <div>
              <h3 className="font-semibold">{testimonial.userName}</h3>
              <StarRating rating={testimonial.rating} readonly />
            </div>
            <div className="relative">
              <Quote className="absolute -left-2 -top-2 h-8 w-8 text-primary/20" />
              <p className="text-muted-foreground pl-6">
                {testimonial.testimonial}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TestimonialsContent() {
  const testimonials = useQuery(api.testimonials.getApproved);

  return (
    <div className="space-y-8">
      <Authenticated>
        <TestimonialForm />
      </Authenticated>

      <Unauthenticated>
        <Card>
          <CardHeader>
            <CardTitle>Share Your Experience</CardTitle>
            <CardDescription>
              Sign in to leave a testimonial
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <SignInButton />
          </CardContent>
        </Card>
      </Unauthenticated>

      <div>
        <h2 className="text-2xl font-bold mb-6">What Our Users Say</h2>
        {!testimonials ? (
          <div className="grid gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        ) : testimonials.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                No testimonials yet. Be the first to share your experience!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial._id} testimonial={testimonial} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TestimonialsPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="max-w-screen-xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <h1 className="text-2xl font-bold">Testimonials</h1>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 py-8">
        <AuthLoading>
          <div className="space-y-8">
            <Skeleton className="h-64" />
            <div className="grid gap-6 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-48" />
              ))}
            </div>
          </div>
        </AuthLoading>
        <Authenticated>
          <TestimonialsContent />
        </Authenticated>
        <Unauthenticated>
          <TestimonialsContent />
        </Unauthenticated>
      </main>
    </div>
  );
}
