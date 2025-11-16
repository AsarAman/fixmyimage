import { useState, useRef, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Download, Loader2 } from "lucide-react";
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

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  images: UploadedImage[];
  layout: LayoutType;
  canvasSettings: CanvasSettingsData;
  visualEffects: VisualEffectsData;
  imageTransforms: ImageTransformData[];
  filterSettings?: FilterSettings;
  overlaySettings?: OverlaySettings;
  splitSettings?: SplitSettings;
  blendMode?: BlendMode;
  transparencies?: ImageTransparency[];
  projectName?: string;
}

type ExportFormat = "png" | "jpeg";

export default function ExportDialog({
  open,
  onOpenChange,
  images,
  layout,
  canvasSettings,
  visualEffects,
  imageTransforms,
  filterSettings,
  overlaySettings,
  splitSettings,
  blendMode = "normal",
  transparencies = [],
  projectName = "image-fusion",
}: ExportDialogProps) {
  const [format, setFormat] = useState<ExportFormat>("png");
  const [quality, setQuality] = useState(92);
  const [isExporting, setIsExporting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Import the canvas drawing logic
  useEffect(() => {
    if (!open || !canvasRef.current || images.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    canvas.width = canvasSettings.width;
    canvas.height = canvasSettings.height;

    // Clear canvas with background color
    ctx.fillStyle = canvasSettings.backgroundColor;
    ctx.fillRect(0, 0, canvasSettings.width, canvasSettings.height);

    // Load and draw images
    const loadImages = async () => {
      try {
        const imageElements = await Promise.all(
          images.map((img) => {
            return new Promise<HTMLImageElement>((resolve, reject) => {
              const imgElement = new Image();
              // Don't set crossOrigin for blob URLs - it prevents them from loading
              imgElement.onload = () => resolve(imgElement);
              imgElement.onerror = (error) => {
                console.error("Failed to load image:", img.preview, error);
                reject(error);
              };
              imgElement.src = img.preview;
            });
          })
        );

        // Use the same drawing logic from Canvas component
        const { drawLayout } = await import("./canvas-utils");
        drawLayout(
          ctx,
          imageElements,
          layout,
          canvasSettings.width,
          canvasSettings.height,
          visualEffects,
          imageTransforms,
          filterSettings,
          overlaySettings,
          splitSettings,
          blendMode,
          transparencies
        );
      } catch (error) {
        console.error("Failed to load images:", error);
        toast.error("Failed to generate preview");
      }
    };

    loadImages();
  }, [
    open,
    images,
    layout,
    canvasSettings,
    visualEffects,
    imageTransforms,
    filterSettings,
    overlaySettings,
    splitSettings,
    blendMode,
    transparencies,
  ]);

  const handleExport = async () => {
    if (!canvasRef.current) return;

    setIsExporting(true);
    try {
      const canvas = canvasRef.current;
      
      // Convert canvas to blob
      const mimeType = format === "png" ? "image/png" : "image/jpeg";
      const qualityValue = format === "jpeg" ? quality / 100 : undefined;

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            toast.error("Failed to export image");
            setIsExporting(false);
            return;
          }

          // Create download link
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          const fileName = `${projectName.toLowerCase().replace(/\s+/g, "-")}.${format}`;
          link.href = url;
          link.download = fileName;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);

          toast.success(`Image exported as ${fileName}`);
          setIsExporting(false);
          onOpenChange(false);
        },
        mimeType,
        qualityValue
      );
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export image");
      setIsExporting(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const estimatedSize = () => {
    const pixels = canvasSettings.width * canvasSettings.height;
    if (format === "png") {
      // PNG is roughly 3-4 bytes per pixel
      return formatFileSize(pixels * 3.5);
    } else {
      // JPEG varies by quality
      const bytesPerPixel = 0.5 + (quality / 100) * 2;
      return formatFileSize(pixels * bytesPerPixel);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Export Image</DialogTitle>
          <DialogDescription>
            Configure export settings and download your merged image
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Preview */}
          <div className="space-y-2">
            <Label>Preview</Label>
            <div className="bg-muted/30 rounded-lg p-4 flex items-center justify-center">
              <canvas
                ref={canvasRef}
                className="max-w-full max-h-96 h-auto border border-border rounded shadow-sm"
              />
            </div>
          </div>

          {/* Format Selection */}
          <div className="space-y-2">
            <Label>Format</Label>
            <Select value={format} onValueChange={(v) => setFormat(v as ExportFormat)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="png">PNG - Lossless (best quality)</SelectItem>
                <SelectItem value="jpeg">JPEG - Compressed (smaller file)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Quality Slider (JPEG only) */}
          {format === "jpeg" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Quality</Label>
                <span className="text-sm text-muted-foreground">{quality}%</span>
              </div>
              <Slider
                value={[quality]}
                onValueChange={([value]) => setQuality(value)}
                min={1}
                max={100}
                step={1}
              />
              <p className="text-xs text-muted-foreground">
                Higher quality = larger file size, better image quality
              </p>
            </div>
          )}

          {/* Image Info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Dimensions</p>
              <p className="font-medium">
                {canvasSettings.width} × {canvasSettings.height}px
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Estimated Size</p>
              <p className="font-medium">{estimatedSize()}</p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleExport} disabled={isExporting || images.length === 0}>
            {isExporting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Export
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
