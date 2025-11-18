import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eraser, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { removeBackground } from "@imgly/background-removal";
import type { UploadedImage } from "./ImageUpload";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface BackgroundRemovalProps {
  images: UploadedImage[];
  onImageUpdate: (index: number, newPreview: string) => void;
}

export default function BackgroundRemoval({
  images,
  onImageUpdate,
}: BackgroundRemovalProps) {
  const [processing, setProcessing] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);

  const handleRemoveBackground = async (index: number) => {
    if (processing) return;

    setProcessing(true);
    setSelectedImageIndex(index);
    setProgress(0);

    try {
      const image = images[index];
      
      // Show initial progress
      setProgress(10);
      toast.info("Removing background...", { duration: 2000 });

      // Create an image element to get the actual image
      const img = new Image();
      img.src = image.preview;
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      setProgress(20);

      // Remove background using AI
      const blob = await removeBackground(img, {
        progress: (key: string, current: number, total: number) => {
          // Map progress to 20-90% range
          const percentage = Math.floor(20 + (current / total) * 70);
          setProgress(percentage);
        },
      });

      setProgress(95);

      // Convert blob to data URL
      const url = URL.createObjectURL(blob);
      
      setProgress(100);

      // Update the image
      onImageUpdate(index, url);

      toast.success("Background removed successfully!");
    } catch (error) {
      console.error("Background removal error:", error);
      toast.error("Failed to remove background. Please try again.");
    } finally {
      setProcessing(false);
      setSelectedImageIndex(null);
      setProgress(0);
    }
  };

  if (images.length === 0) {
    return null;
  }

  return (
    <Card className="border-2 border-black shadow-neo">
      <CardHeader className="pb-3 bg-neo-purple/10">
        <CardTitle className="flex items-center gap-2 text-lg font-black uppercase">
          <Eraser className="h-5 w-5" />
          Remove Background
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        <Alert className="border-2 border-black">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-sm">
            Uses AI to remove backgrounds. First use downloads a 40MB model (~5 seconds).
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          {images.map((image, index) => {
            const isProcessing = processing && selectedImageIndex === index;
            
            return (
              <div key={index} className="space-y-2">
                <div className="flex items-center gap-3">
                  <img
                    src={image.preview}
                    alt={`Image ${index + 1}`}
                    className="h-16 w-16 object-cover rounded border-2 border-black"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold">Image {index + 1}</p>
                    {isProcessing && (
                      <p className="text-xs text-muted-foreground">
                        Processing... {progress}%
                      </p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleRemoveBackground(index)}
                    disabled={processing}
                    className="border-2 border-black shadow-neo-sm hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all font-bold shrink-0"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                        Processing
                      </>
                    ) : (
                      <>
                        <Eraser className="h-3 w-3 mr-2" />
                        Remove BG
                      </>
                    )}
                  </Button>
                </div>
                {isProcessing && (
                  <Progress
                    value={progress}
                    className="h-2 border-2 border-black"
                  />
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
