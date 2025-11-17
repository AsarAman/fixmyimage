import { useState, useRef, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Share2,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  Copy,
  Download,
  Mail,
  MessageSquare,
  Link as LinkIcon,
  Check,
} from "lucide-react";
import type { UploadedImage } from "./ImageUpload";
import type { LayoutType } from "./LayoutSelector";
import type { OverlaySettings } from "./OverlayControls";
import type { SplitSettings } from "./SplitControls";
import type { BlendMode } from "./BlendModeSelector";
import type { ImageTransparency } from "./TransparencyControls";
import type { CanvasSettingsData } from "./CanvasSettings";
import type { VisualEffectsData } from "./VisualEffects";
import type { ImageTransformData } from "./ImageTransform";
import type { FilterSettings } from "./Filters";
import type { CropData } from "./CropTool";
import type { ImageMask } from "./ImageMasks";
import type { DrawingStroke } from "./DrawingTools";
import { drawLayout, drawTextLayers, drawStickerLayers, drawAnnotations, type TextLayer, type StickerLayer } from "./canvas-utils";

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  images: UploadedImage[];
  layout: LayoutType;
  canvasSettings: CanvasSettingsData;
  visualEffects: VisualEffectsData;
  imageTransforms: ImageTransformData[];
  crops?: CropData[];
  masks?: ImageMask[];
  filterSettings?: FilterSettings;
  overlaySettings?: OverlaySettings;
  splitSettings?: SplitSettings;
  blendMode?: BlendMode;
  transparencies?: ImageTransparency[];
  textLayers?: TextLayer[];
  stickerLayers?: StickerLayer[];
  drawingStrokes?: DrawingStroke[];
  projectName?: string;
}

export default function ShareDialog({
  open,
  onOpenChange,
  images,
  layout,
  canvasSettings,
  visualEffects,
  imageTransforms,
  crops = [],
  masks = [],
  filterSettings,
  overlaySettings,
  splitSettings,
  blendMode = "normal",
  transparencies = [],
  textLayers = [],
  stickerLayers = [],
  drawingStrokes = [],
  projectName = "image-fusion",
}: ShareDialogProps) {
  const [shareUrl, setShareUrl] = useState("");
  const [shareTitle, setShareTitle] = useState("Check out my Image Fusion Studio creation!");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);

  // Generate image when dialog opens
  useEffect(() => {
    if (!open || images.length === 0) {
      return;
    }

    const generateImage = async () => {
      setIsGenerating(true);
      try {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Set canvas size
        canvas.width = canvasSettings.width;
        canvas.height = canvasSettings.height;

        // Clear canvas with background color
        ctx.fillStyle = canvasSettings.backgroundColor;
        ctx.fillRect(0, 0, canvasSettings.width, canvasSettings.height);

        // Load and draw images
        const imageElements = await Promise.all(
          images.map((img) => {
            return new Promise<HTMLImageElement>((resolve, reject) => {
              const imgElement = new Image();
              imgElement.onload = () => resolve(imgElement);
              imgElement.onerror = reject;
              imgElement.src = img.preview;
            });
          })
        );

        // Draw the layout
        drawLayout(
          ctx,
          imageElements,
          layout,
          canvasSettings.width,
          canvasSettings.height,
          visualEffects,
          imageTransforms,
          crops,
          masks,
          filterSettings,
          overlaySettings,
          splitSettings,
          blendMode,
          transparencies
        );

        // Draw text layers
        if (textLayers.length > 0) {
          drawTextLayers(ctx, textLayers, canvasSettings.width, canvasSettings.height);
        }

        // Draw sticker layers
        if (stickerLayers.length > 0) {
          drawStickerLayers(ctx, stickerLayers, canvasSettings.width, canvasSettings.height);
        }

        // Draw drawing annotations
        if (drawingStrokes.length > 0) {
          drawAnnotations(ctx, drawingStrokes, canvasSettings.width, canvasSettings.height);
        }

        // Convert to blob
        canvas.toBlob((blob) => {
          if (blob) {
            setImageBlob(blob);
            // Create a temporary URL for preview (not for actual sharing)
            const url = URL.createObjectURL(blob);
            setShareUrl(url);
          }
        }, "image/png");
      } catch (error) {
        console.error("Failed to generate image:", error);
        toast.error("Failed to generate image for sharing");
      } finally {
        setIsGenerating(false);
      }
    };

    generateImage();
  }, [
    open,
    images,
    layout,
    canvasSettings,
    visualEffects,
    imageTransforms,
    crops,
    masks,
    filterSettings,
    overlaySettings,
    splitSettings,
    blendMode,
    transparencies,
    textLayers,
    stickerLayers,
    drawingStrokes,
  ]);

  const handleDownloadAndShare = async () => {
    if (!imageBlob) {
      toast.error("Please wait for image to generate");
      return;
    }

    try {
      // Create download link
      const url = URL.createObjectURL(imageBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${projectName}-share.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success("Image downloaded! You can now share it on your preferred platform.");
    } catch (error) {
      console.error("Download failed:", error);
      toast.error("Failed to download image");
    }
  };

  const handleCopyLink = () => {
    const appUrl = window.location.origin;
    navigator.clipboard.writeText(appUrl);
    setIsCopied(true);
    toast.success("App link copied to clipboard!");
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleShareToEmail = () => {
    const subject = encodeURIComponent(shareTitle);
    const body = encodeURIComponent(
      `Check out my image created with Image Fusion Studio!\n\n${window.location.origin}`
    );
    window.open(`mailto:?subject=${subject}&body=${body}`, "_blank");
  };

  const handleShareToSMS = () => {
    const text = encodeURIComponent(
      `${shareTitle}\n${window.location.origin}`
    );
    window.open(`sms:?body=${text}`, "_blank");
  };

  const handleNativeShare = async () => {
    if (!imageBlob) {
      toast.error("Please wait for image to generate");
      return;
    }

    if (!navigator.share) {
      toast.error("Sharing not supported on this device");
      return;
    }

    try {
      const file = new File([imageBlob], `${projectName}.png`, { type: "image/png" });
      await navigator.share({
        title: shareTitle,
        text: "Check out my Image Fusion Studio creation!",
        files: [file],
      });
      toast.success("Shared successfully!");
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        console.error("Share failed:", error);
        toast.error("Failed to share");
      }
    }
  };

  const shareToSocial = (platform: string) => {
    const appUrl = window.location.origin;
    const text = encodeURIComponent(shareTitle);
    
    const urls: Record<string, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(appUrl)}`,
      twitter: `https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(appUrl)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(appUrl)}`,
      pinterest: `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(appUrl)}&description=${text}`,
    };

    if (urls[platform]) {
      window.open(urls[platform], "_blank", "width=600,height=400");
      toast.success(`Opening ${platform}...`);
    }
  };

  return (
    <>
      {/* Hidden canvas for rendering */}
      <canvas ref={canvasRef} style={{ display: "none" }} />

      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Share2 className="h-5 w-5" />
              Share Your Creation
            </DialogTitle>
            <DialogDescription>
              Share your image across social media or download to share manually
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Preview */}
            {shareUrl && (
              <div className="rounded-lg border bg-muted/30 p-4">
                <img
                  src={shareUrl}
                  alt="Preview"
                  className="w-full h-auto rounded shadow-sm max-h-64 object-contain mx-auto"
                />
              </div>
            )}

            {isGenerating && (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">Generating preview...</p>
              </div>
            )}

            {/* Share Title */}
            <div className="space-y-2">
              <Label htmlFor="share-title">Share Message</Label>
              <Input
                id="share-title"
                value={shareTitle}
                onChange={(e) => setShareTitle(e.target.value)}
                placeholder="Add a message to your share..."
              />
            </div>

            <Tabs defaultValue="social" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="social">Social Media</TabsTrigger>
                <TabsTrigger value="direct">Direct Share</TabsTrigger>
                <TabsTrigger value="download">Download</TabsTrigger>
              </TabsList>

              {/* Social Media Tab */}
              <TabsContent value="social" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    className="h-auto py-4 flex-col gap-2"
                    onClick={() => shareToSocial("facebook")}
                  >
                    <Facebook className="h-6 w-6 text-[#1877F2]" />
                    <span className="text-sm">Facebook</span>
                  </Button>

                  <Button
                    variant="outline"
                    className="h-auto py-4 flex-col gap-2"
                    onClick={() => shareToSocial("twitter")}
                  >
                    <Twitter className="h-6 w-6 text-[#1DA1F2]" />
                    <span className="text-sm">Twitter</span>
                  </Button>

                  <Button
                    variant="outline"
                    className="h-auto py-4 flex-col gap-2"
                    onClick={() => shareToSocial("linkedin")}
                  >
                    <Linkedin className="h-6 w-6 text-[#0A66C2]" />
                    <span className="text-sm">LinkedIn</span>
                  </Button>

                  <Button
                    variant="outline"
                    className="h-auto py-4 flex-col gap-2"
                    onClick={() => shareToSocial("pinterest")}
                  >
                    <Instagram className="h-6 w-6 text-[#E4405F]" />
                    <span className="text-sm">Pinterest</span>
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground text-center">
                  Note: You'll need to upload your image on these platforms after opening the share dialog
                </p>
              </TabsContent>

              {/* Direct Share Tab */}
              <TabsContent value="direct" className="space-y-4 mt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {"share" in navigator && (
                    <Button
                      variant="outline"
                      className="h-auto py-4 flex-col gap-2"
                      onClick={handleNativeShare}
                      disabled={!imageBlob || isGenerating}
                    >
                      <Share2 className="h-6 w-6" />
                      <span className="text-sm">Share via...</span>
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    className="h-auto py-4 flex-col gap-2"
                    onClick={handleCopyLink}
                  >
                    {isCopied ? (
                      <Check className="h-6 w-6 text-green-500" />
                    ) : (
                      <Copy className="h-6 w-6" />
                    )}
                    <span className="text-sm">Copy App Link</span>
                  </Button>

                  <Button
                    variant="outline"
                    className="h-auto py-4 flex-col gap-2"
                    onClick={handleShareToEmail}
                  >
                    <Mail className="h-6 w-6" />
                    <span className="text-sm">Email</span>
                  </Button>

                  <Button
                    variant="outline"
                    className="h-auto py-4 flex-col gap-2"
                    onClick={handleShareToSMS}
                  >
                    <MessageSquare className="h-6 w-6" />
                    <span className="text-sm">SMS</span>
                  </Button>
                </div>

                {"share" in navigator && (
                  <p className="text-xs text-muted-foreground text-center">
                    Use "Share via..." to share your image directly to installed apps
                  </p>
                )}
              </TabsContent>

              {/* Download Tab */}
              <TabsContent value="download" className="space-y-4 mt-4">
                <div className="space-y-3">
                  <Button
                    variant="default"
                    className="w-full h-auto py-4 flex items-center justify-center gap-3"
                    onClick={handleDownloadAndShare}
                    disabled={!imageBlob || isGenerating}
                  >
                    <Download className="h-5 w-5" />
                    <div className="text-left">
                      <div className="font-semibold">Download Image</div>
                      <div className="text-xs opacity-90">
                        Save to your device and share anywhere
                      </div>
                    </div>
                  </Button>

                  <div className="rounded-lg border bg-muted/30 p-4 space-y-2">
                    <div className="flex items-start gap-2">
                      <LinkIcon className="h-4 w-4 mt-0.5 text-muted-foreground" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">App URL</p>
                        <p className="text-xs text-muted-foreground break-all">
                          {window.location.origin}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCopyLink}
                      >
                        {isCopied ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg bg-blue-50 dark:bg-blue-950/20 p-4 space-y-2 border border-blue-200 dark:border-blue-800">
                  <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                    💡 Sharing Tips
                  </p>
                  <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1 list-disc list-inside">
                    <li>Download the image to share on Instagram Stories or Posts</li>
                    <li>Use the app link to invite others to Image Fusion Studio</li>
                    <li>High-quality PNG format preserves all your edits</li>
                  </ul>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
