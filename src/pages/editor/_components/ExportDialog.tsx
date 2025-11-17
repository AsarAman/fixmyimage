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
import { Download, Loader2, AlertCircle } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api.js";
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
import UpgradeDialog from "./UpgradeDialog";

interface ExportDialogProps {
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

type ExportFormat = "png" | "jpeg";

export default function ExportDialog({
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
}: ExportDialogProps) {
  const [format, setFormat] = useState<ExportFormat>("png");
  const [quality, setQuality] = useState(92);
  const [isExporting, setIsExporting] = useState(false);
  const [renderKey, setRenderKey] = useState(0);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Check export limits
  const canExportData = useQuery(api.subscriptions.canExport);
  const trackExport = useMutation(api.subscriptions.trackExport);

  // Reset render key when dialog opens
  useEffect(() => {
    if (open) {
      setRenderKey(0);
    }
  }, [open]);

  // Import the canvas drawing logic
  useEffect(() => {
    console.log("ExportDialog useEffect triggered", {
      open,
      hasCanvas: !!canvasRef.current,
      imageCount: images.length,
      renderKey,
      canvasSize: { width: canvasSettings.width, height: canvasSettings.height }
    });

    if (!open || images.length === 0) {
      console.log("ExportDialog: Skipping render - dialog closed or no images");
      return;
    }

    // If canvas isn't mounted yet, wait a bit and try again
    if (!canvasRef.current) {
      console.log("ExportDialog: Canvas not mounted yet, retrying in 50ms...");
      const timer = setTimeout(() => {
        if (canvasRef.current) {
          console.log("ExportDialog: Canvas now available, incrementing renderKey...");
          // Increment renderKey to trigger useEffect again
          setRenderKey((k) => k + 1);
        }
      }, 50);
      return () => clearTimeout(timer);
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      console.error("ExportDialog: Failed to get canvas context");
      return;
    }

    // Set canvas size
    canvas.width = canvasSettings.width;
    canvas.height = canvasSettings.height;
    console.log("ExportDialog: Canvas sized to", canvas.width, "x", canvas.height);

    // Clear canvas with background color
    ctx.fillStyle = canvasSettings.backgroundColor;
    ctx.fillRect(0, 0, canvasSettings.width, canvasSettings.height);
    console.log("ExportDialog: Canvas cleared with background", canvasSettings.backgroundColor);

    // Load and draw images
    const loadImages = async () => {
      try {
        console.log("ExportDialog: Loading images...", images.map(img => img.preview));
        const imageElements = await Promise.all(
          images.map((img, index) => {
            return new Promise<HTMLImageElement>((resolve, reject) => {
              const imgElement = new Image();
              imgElement.onload = () => {
                console.log(`ExportDialog: Image ${index} loaded successfully`);
                resolve(imgElement);
              };
              imgElement.onerror = (error) => {
                console.error(`ExportDialog: Failed to load image ${index}:`, img.preview, error);
                reject(error);
              };
              imgElement.src = img.preview;
            });
          })
        );

        console.log("ExportDialog: All images loaded, drawing layout...");
        // Draw the layout using the same logic as Canvas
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
        console.log("ExportDialog: Layout drawn successfully");

        // Draw text layers on top
        if (textLayers.length > 0) {
          console.log("ExportDialog: Drawing text layers...");
          drawTextLayers(ctx, textLayers, canvasSettings.width, canvasSettings.height);
          console.log("ExportDialog: Text layers drawn successfully");
        }

        // Draw sticker layers on top
        if (stickerLayers.length > 0) {
          console.log("ExportDialog: Drawing sticker layers...");
          drawStickerLayers(ctx, stickerLayers, canvasSettings.width, canvasSettings.height);
          console.log("ExportDialog: Sticker layers drawn successfully");
        }

        // Draw drawing annotations on top
        if (drawingStrokes.length > 0) {
          console.log("ExportDialog: Drawing annotations...");
          drawAnnotations(ctx, drawingStrokes, canvasSettings.width, canvasSettings.height);
          console.log("ExportDialog: Annotations drawn successfully");
        }
      } catch (error) {
        console.error("ExportDialog: Failed to load images:", error);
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
    renderKey,
  ]);

  // Add watermark to canvas for free users
  const addWatermark = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.save();
    
    // Add semi-transparent watermark text
    ctx.font = "bold 24px sans-serif";
    ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    
    const text = "Image Fusion Studio - Free Version";
    const x = width / 2;
    const y = height - 40;
    
    // Add text shadow for visibility
    ctx.shadowColor = "rgba(255, 255, 255, 0.3)";
    ctx.shadowBlur = 4;
    ctx.fillText(text, x, y);
    
    ctx.restore();
  };

  const handleExport = async () => {
    if (!canvasRef.current || !canExportData) return;

    // Check if user can export
    if (!canExportData.canExport) {
      toast.error("Export limit reached. Please upgrade to premium.");
      setUpgradeDialogOpen(true);
      return;
    }

    setIsExporting(true);
    try {
      // Create a temporary canvas for export with watermark if needed
      const exportCanvas = document.createElement("canvas");
      exportCanvas.width = canvasSettings.width;
      exportCanvas.height = canvasSettings.height;
      const exportCtx = exportCanvas.getContext("2d");
      
      if (!exportCtx) {
        toast.error("Failed to create export canvas");
        setIsExporting(false);
        return;
      }

      // Copy the preview canvas to export canvas
      exportCtx.drawImage(canvasRef.current, 0, 0);

      // Add watermark for free users
      if (!canExportData.isPremium) {
        addWatermark(exportCtx, canvasSettings.width, canvasSettings.height);
      }

      // Convert canvas to blob
      const mimeType = format === "png" ? "image/png" : "image/jpeg";
      const qualityValue = format === "jpeg" ? quality / 100 : undefined;

      exportCanvas.toBlob(
        async (blob) => {
          if (!blob) {
            toast.error("Failed to export image");
            setIsExporting(false);
            return;
          }

          try {
            // Track the export
            await trackExport({ format });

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
          } catch (error) {
            console.error("Track export error:", error);
            toast.error("Failed to track export");
            setIsExporting(false);
          }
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

          {/* Free tier warning */}
          {canExportData && !canExportData.isPremium && (
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
              <div className="flex-1 text-sm">
                <p className="font-medium text-orange-900 dark:text-orange-100 mb-1">
                  Free Version Watermark
                </p>
                <p className="text-orange-800 dark:text-orange-200 text-xs">
                  Exported images will include a watermark. Upgrade to premium to remove it.
                </p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleExport} disabled={isExporting || images.length === 0 || !canExportData}>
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

      <UpgradeDialog
        open={upgradeDialogOpen}
        onOpenChange={setUpgradeDialogOpen}
      />
    </Dialog>
  );
}
