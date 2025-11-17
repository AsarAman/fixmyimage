import { useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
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
import { drawLayout, drawTextLayers, drawStickerLayers, type TextLayer, type StickerLayer } from "./canvas-utils";

interface CanvasProps {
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
}

export default function Canvas({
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
}: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || images.length === 0) return;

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

      // Draw text layers on top
      if (textLayers.length > 0) {
        drawTextLayers(ctx, textLayers, canvasSettings.width, canvasSettings.height);
      }

      // Draw sticker layers on top
      if (stickerLayers.length > 0) {
        drawStickerLayers(ctx, stickerLayers, canvasSettings.width, canvasSettings.height);
      }
    };

    loadImages();
  }, [images, layout, canvasSettings, visualEffects, imageTransforms, crops, masks, filterSettings, overlaySettings, splitSettings, blendMode, transparencies, textLayers, stickerLayers]);

  if (images.length === 0) {
    return (
      <Card className="h-full">
        <CardContent className="h-full flex items-center justify-center min-h-[300px] sm:min-h-[500px]">
          <div className="text-center space-y-2 px-4">
            <p className="text-sm sm:text-base text-muted-foreground">Preview will appear here</p>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Upload images and select a layout to start
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-2 sm:p-4">
        <div className="bg-muted/30 rounded-lg p-2 sm:p-4 overflow-x-auto">
          <canvas
            ref={canvasRef}
            className="max-w-full h-auto border border-border rounded shadow-lg mx-auto"
            style={{
              touchAction: "pan-x pan-y pinch-zoom",
              display: "block",
            }}
          />
        </div>
      </CardContent>
    </Card>
  );
}
