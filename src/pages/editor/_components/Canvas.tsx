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

interface CanvasProps {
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
}

export default function Canvas({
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
        filterSettings,
        overlaySettings,
        splitSettings,
        blendMode,
        transparencies
      );
    };

    loadImages();
  }, [images, layout, canvasSettings, visualEffects, imageTransforms, filterSettings, overlaySettings, splitSettings, blendMode, transparencies]);

  if (images.length === 0) {
    return (
      <Card className="h-full">
        <CardContent className="h-full flex items-center justify-center min-h-[500px]">
          <div className="text-center space-y-2">
            <p className="text-muted-foreground">Preview will appear here</p>
            <p className="text-sm text-muted-foreground">
              Upload images and select a layout to start
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4">
        <div className="bg-muted/30 rounded-lg p-4 flex items-center justify-center">
          <canvas
            ref={canvasRef}
            className="max-w-full h-auto border border-border rounded shadow-lg"
          />
        </div>
      </CardContent>
    </Card>
  );
}

// Helper function to get blend mode for canvas
function getCanvasBlendMode(mode: BlendMode): GlobalCompositeOperation {
  const modeMap: Record<BlendMode, GlobalCompositeOperation> = {
    normal: "source-over",
    multiply: "multiply",
    screen: "screen",
    overlay: "overlay",
    darken: "darken",
    lighten: "lighten",
    "soft-light": "soft-light",
    "hard-light": "hard-light",
  };
  return modeMap[mode];
}

// Helper function to get opacity for an image
function getImageOpacity(
  imageIndex: number,
  transparencies: ImageTransparency[]
): number {
  const transparency = transparencies.find((t) => t.imageIndex === imageIndex);
  return transparency ? transparency.opacity : 1;
}

// Helper to get transform for an image
function getImageTransform(
  imageIndex: number,
  transforms: ImageTransformData[]
): ImageTransformData {
  const existing = transforms.find((t) => t.imageIndex === imageIndex);
  return (
    existing || {
      imageIndex,
      rotation: 0,
      flipHorizontal: false,
      flipVertical: false,
    }
  );
}

// Helper function to create CSS filter string
function createFilterString(filters?: FilterSettings): string {
  if (!filters) return "none";
  
  const parts: string[] = [];
  
  if (filters.brightness !== 100) {
    parts.push(`brightness(${filters.brightness}%)`);
  }
  if (filters.contrast !== 100) {
    parts.push(`contrast(${filters.contrast}%)`);
  }
  if (filters.saturation !== 100) {
    parts.push(`saturate(${filters.saturation}%)`);
  }
  if (filters.blur > 0) {
    parts.push(`blur(${filters.blur}px)`);
  }
  if (filters.hueRotate !== 0) {
    parts.push(`hue-rotate(${filters.hueRotate}deg)`);
  }
  if (filters.grayscale > 0) {
    parts.push(`grayscale(${filters.grayscale}%)`);
  }
  if (filters.sepia > 0) {
    parts.push(`sepia(${filters.sepia}%)`);
  }
  if (filters.invert > 0) {
    parts.push(`invert(${filters.invert}%)`);
  }
  
  return parts.length > 0 ? parts.join(" ") : "none";
}

// Helper function to draw image with blend mode, transparency, effects, and transforms
function drawImageWithEffects(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
  imageIndex: number,
  blendMode: BlendMode,
  transparencies: ImageTransparency[],
  visualEffects: VisualEffectsData,
  imageTransforms: ImageTransformData[],
  filterSettings?: FilterSettings
) {
  const transform = getImageTransform(imageIndex, imageTransforms);

  ctx.save();
  
  // Apply filters
  ctx.filter = createFilterString(filterSettings);
  
  // Apply blend mode and opacity
  ctx.globalCompositeOperation = getCanvasBlendMode(blendMode);
  ctx.globalAlpha = getImageOpacity(imageIndex, transparencies);

  // Apply shadow
  if (visualEffects.shadowBlur > 0) {
    ctx.shadowColor = visualEffects.shadowColor;
    ctx.shadowBlur = visualEffects.shadowBlur;
    ctx.shadowOffsetX = visualEffects.shadowOffsetX;
    ctx.shadowOffsetY = visualEffects.shadowOffsetY;
  }

  // Apply transformations
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  
  ctx.translate(centerX, centerY);
  ctx.rotate((transform.rotation * Math.PI) / 180);
  ctx.scale(
    transform.flipHorizontal ? -1 : 1,
    transform.flipVertical ? -1 : 1
  );

  // Draw with border and corner radius
  if (visualEffects.cornerRadius > 0 || visualEffects.borderWidth > 0) {
    const radius = visualEffects.cornerRadius;
    const borderWidth = visualEffects.borderWidth;

    // Draw rounded rectangle path
    ctx.beginPath();
    ctx.moveTo(-width / 2 + radius, -height / 2);
    ctx.lineTo(width / 2 - radius, -height / 2);
    ctx.arcTo(width / 2, -height / 2, width / 2, -height / 2 + radius, radius);
    ctx.lineTo(width / 2, height / 2 - radius);
    ctx.arcTo(width / 2, height / 2, width / 2 - radius, height / 2, radius);
    ctx.lineTo(-width / 2 + radius, height / 2);
    ctx.arcTo(-width / 2, height / 2, -width / 2, height / 2 - radius, radius);
    ctx.lineTo(-width / 2, -height / 2 + radius);
    ctx.arcTo(-width / 2, -height / 2, -width / 2 + radius, -height / 2, radius);
    ctx.closePath();
    
    ctx.clip();
    ctx.drawImage(img, -width / 2, -height / 2, width, height);

    // Draw border
    if (borderWidth > 0) {
      ctx.strokeStyle = visualEffects.borderColor;
      ctx.lineWidth = borderWidth;
      ctx.stroke();
    }
  } else {
    ctx.drawImage(img, -width / 2, -height / 2, width, height);
  }

  ctx.restore();
}

function drawLayout(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  layout: LayoutType,
  canvasWidth: number,
  canvasHeight: number,
  visualEffects: VisualEffectsData,
  imageTransforms: ImageTransformData[],
  filterSettings?: FilterSettings,
  overlaySettings?: OverlaySettings,
  splitSettings?: SplitSettings,
  blendMode: BlendMode = "normal",
  transparencies: ImageTransparency[] = []
) {
  const padding = visualEffects.margin || 20;

  switch (layout) {
    case "horizontal": {
      // Side by side horizontal
      const imageWidth = (canvasWidth - padding * (images.length + 1)) / images.length;
      const imageHeight = canvasHeight - padding * 2;

      images.forEach((img, index) => {
        const x = padding + index * (imageWidth + padding);
        const y = padding;

        // Calculate aspect ratio fit
        const scale = Math.min(imageWidth / img.width, imageHeight / img.height);
        const scaledWidth = img.width * scale;
        const scaledHeight = img.height * scale;

        // Center in allocated space
        const offsetX = (imageWidth - scaledWidth) / 2;
        const offsetY = (imageHeight - scaledHeight) / 2;

        drawImageWithEffects(
          ctx,
          img,
          x + offsetX,
          y + offsetY,
          scaledWidth,
          scaledHeight,
          index,
          blendMode,
          transparencies,
          visualEffects,
          imageTransforms,
          filterSettings
        );
      });
      break;
    }

    case "vertical": {
      // Vertical top to bottom
      const imageHeight = (canvasHeight - padding * (images.length + 1)) / images.length;
      const imageWidth = canvasWidth - padding * 2;

      images.forEach((img, index) => {
        const x = padding;
        const y = padding + index * (imageHeight + padding);

        // Calculate aspect ratio fit
        const scale = Math.min(imageWidth / img.width, imageHeight / img.height);
        const scaledWidth = img.width * scale;
        const scaledHeight = img.height * scale;

        // Center in allocated space
        const offsetX = (imageWidth - scaledWidth) / 2;
        const offsetY = (imageHeight - scaledHeight) / 2;

        drawImageWithEffects(
          ctx,
          img,
          x + offsetX,
          y + offsetY,
          scaledWidth,
          scaledHeight,
          index,
          blendMode,
          transparencies,
          visualEffects,
          imageTransforms,
          filterSettings
        );
      });
      break;
    }

    case "grid": {
      // Grid layout
      if (images.length === 2) {
        // 2 images: side by side
        const imageWidth = (canvasWidth - padding * 3) / 2;
        const imageHeight = canvasHeight - padding * 2;

        images.forEach((img, index) => {
          const x = padding + index * (imageWidth + padding);
          const y = padding;

          const scale = Math.min(imageWidth / img.width, imageHeight / img.height);
          const scaledWidth = img.width * scale;
          const scaledHeight = img.height * scale;

          const offsetX = (imageWidth - scaledWidth) / 2;
          const offsetY = (imageHeight - scaledHeight) / 2;

          drawImageWithEffects(
            ctx,
            img,
            x + offsetX,
            y + offsetY,
            scaledWidth,
            scaledHeight,
            index,
            blendMode,
            transparencies,
            visualEffects,
            imageTransforms
          );
        });
      } else if (images.length === 3) {
        // 3 images: 2 on top, 1 on bottom
        const topImageWidth = (canvasWidth - padding * 3) / 2;
        const topImageHeight = (canvasHeight - padding * 3) / 2;
        const bottomImageWidth = canvasWidth - padding * 2;
        const bottomImageHeight = (canvasHeight - padding * 3) / 2;

        // Top row
        for (let i = 0; i < 2 && i < images.length; i++) {
          const img = images[i];
          const x = padding + i * (topImageWidth + padding);
          const y = padding;

          const scale = Math.min(
            topImageWidth / img.width,
            topImageHeight / img.height
          );
          const scaledWidth = img.width * scale;
          const scaledHeight = img.height * scale;

          const offsetX = (topImageWidth - scaledWidth) / 2;
          const offsetY = (topImageHeight - scaledHeight) / 2;

          drawImageWithEffects(
            ctx,
            img,
            x + offsetX,
            y + offsetY,
            scaledWidth,
            scaledHeight,
            i,
            blendMode,
            transparencies,
            visualEffects,
            imageTransforms
          );
        }

        // Bottom row
        if (images.length > 2) {
          const img = images[2];
          const x = padding;
          const y = padding * 2 + topImageHeight;

          const scale = Math.min(
            bottomImageWidth / img.width,
            bottomImageHeight / img.height
          );
          const scaledWidth = img.width * scale;
          const scaledHeight = img.height * scale;

          const offsetX = (bottomImageWidth - scaledWidth) / 2;
          const offsetY = (bottomImageHeight - scaledHeight) / 2;

          drawImageWithEffects(
            ctx,
            img,
            x + offsetX,
            y + offsetY,
            scaledWidth,
            scaledHeight,
            2,
            blendMode,
            transparencies,
            visualEffects,
            imageTransforms
          );
        }
      }
      break;
    }

    case "collage1": {
      // Creative overlapping layout
      if (images.length >= 2) {
        const img1 = images[0];
        const img2 = images[1];

        // First image - larger, on the left/top
        const img1Width = canvasWidth * 0.6;
        const img1Height = canvasHeight * 0.7;
        const scale1 = Math.min(img1Width / img1.width, img1Height / img1.height);
        const scaled1Width = img1.width * scale1;
        const scaled1Height = img1.height * scale1;

        ctx.save();
        ctx.filter = createFilterString(filterSettings);
        ctx.globalCompositeOperation = getCanvasBlendMode(blendMode);
        ctx.globalAlpha = getImageOpacity(0, transparencies);
        ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
        ctx.shadowBlur = 20;
        ctx.shadowOffsetX = 10;
        ctx.shadowOffsetY = 10;
        ctx.drawImage(img1, padding * 2, padding * 3, scaled1Width, scaled1Height);
        ctx.restore();

        // Second image - smaller, overlapping bottom-right
        const img2Width = canvasWidth * 0.5;
        const img2Height = canvasHeight * 0.6;
        const scale2 = Math.min(img2Width / img2.width, img2Height / img2.height);
        const scaled2Width = img2.width * scale2;
        const scaled2Height = img2.height * scale2;

        const x2 = canvasWidth - scaled2Width - padding * 2;
        const y2 = canvasHeight - scaled2Height - padding * 2;

        ctx.save();
        ctx.filter = createFilterString(filterSettings);
        ctx.globalCompositeOperation = getCanvasBlendMode(blendMode);
        ctx.globalAlpha = getImageOpacity(1, transparencies);
        ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
        ctx.shadowBlur = 20;
        ctx.shadowOffsetX = 10;
        ctx.shadowOffsetY = 10;
        ctx.drawImage(img2, x2, y2, scaled2Width, scaled2Height);
        ctx.restore();

        // Third image if available - smallest, top-right
        if (images.length >= 3) {
          const img3 = images[2];
          const img3Width = canvasWidth * 0.35;
          const img3Height = canvasHeight * 0.4;
          const scale3 = Math.min(img3Width / img3.width, img3Height / img3.height);
          const scaled3Width = img3.width * scale3;
          const scaled3Height = img3.height * scale3;

          const x3 = canvasWidth - scaled3Width - padding * 3;
          const y3 = padding * 2;

          ctx.save();
          ctx.filter = createFilterString(filterSettings);
          ctx.globalCompositeOperation = getCanvasBlendMode(blendMode);
          ctx.globalAlpha = getImageOpacity(2, transparencies);
          ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
          ctx.shadowBlur = 15;
          ctx.shadowOffsetX = 8;
          ctx.shadowOffsetY = 8;
          ctx.drawImage(img3, x3, y3, scaled3Width, scaled3Height);
          ctx.restore();
        }
      }
      break;
    }

    case "collage2": {
      // Magazine-style arrangement
      if (images.length >= 2) {
        // First image - large on the left
        const img1 = images[0];
        const img1Width = canvasWidth * 0.65 - padding * 2;
        const img1Height = canvasHeight - padding * 2;
        const scale1 = Math.min(img1Width / img1.width, img1Height / img1.height);
        const scaled1Width = img1.width * scale1;
        const scaled1Height = img1.height * scale1;

        drawImageWithEffects(
          ctx,
          img1,
          padding,
          padding + (img1Height - scaled1Height) / 2,
          scaled1Width,
          scaled1Height,
          0,
          blendMode,
          transparencies,
          visualEffects,
          imageTransforms,
          filterSettings
        );

        // Second image - top right
        const img2 = images[1];
        const rightColWidth = canvasWidth * 0.35 - padding * 2;
        const img2Height = images.length === 2 ? canvasHeight - padding * 2 : (canvasHeight - padding * 3) / 2;
        const scale2 = Math.min(rightColWidth / img2.width, img2Height / img2.height);
        const scaled2Width = img2.width * scale2;
        const scaled2Height = img2.height * scale2;

        const x2 = canvasWidth - rightColWidth - padding;
        drawImageWithEffects(
          ctx,
          img2,
          x2 + (rightColWidth - scaled2Width) / 2,
          padding + (img2Height - scaled2Height) / 2,
          scaled2Width,
          scaled2Height,
          1,
          blendMode,
          transparencies,
          visualEffects,
          imageTransforms,
          filterSettings
        );

        // Third image - bottom right
        if (images.length >= 3) {
          const img3 = images[2];
          const img3Height = (canvasHeight - padding * 3) / 2;
          const scale3 = Math.min(rightColWidth / img3.width, img3Height / img3.height);
          const scaled3Width = img3.width * scale3;
          const scaled3Height = img3.height * scale3;

          const y3 = padding * 2 + img2Height;
          drawImageWithEffects(
            ctx,
            img3,
            x2 + (rightColWidth - scaled3Width) / 2,
            y3 + (img3Height - scaled3Height) / 2,
            scaled3Width,
            scaled3Height,
            2,
            blendMode,
            transparencies,
            visualEffects,
            imageTransforms
          );
        }
      }
      break;
    }

    case "overlay": {
      // Overlay mode - layer images on top of each other
      if (images.length >= 2 && overlaySettings) {
        // Draw base image (first image) - full canvas
        const baseImg = images[0];
        const baseWidth = canvasWidth - padding * 2;
        const baseHeight = canvasHeight - padding * 2;
        const baseScale = Math.min(baseWidth / baseImg.width, baseHeight / baseImg.height);
        const scaledBaseWidth = baseImg.width * baseScale;
        const scaledBaseHeight = baseImg.height * baseScale;

        const baseX = padding + (baseWidth - scaledBaseWidth) / 2;
        const baseY = padding + (baseHeight - scaledBaseHeight) / 2;

        drawImageWithEffects(
          ctx,
          baseImg,
          baseX,
          baseY,
          scaledBaseWidth,
          scaledBaseHeight,
          0,
          blendMode,
          transparencies,
          visualEffects,
          imageTransforms,
          filterSettings
        );

        // Draw overlay image (second image) with transforms
        const overlayImg = images[1];
        const overlayMaxWidth = canvasWidth * 0.6;
        const overlayMaxHeight = canvasHeight * 0.6;
        const overlayScale = Math.min(
          overlayMaxWidth / overlayImg.width,
          overlayMaxHeight / overlayImg.height
        );
        const baseOverlayWidth = overlayImg.width * overlayScale;
        const baseOverlayHeight = overlayImg.height * overlayScale;

        // Apply user settings
        const finalWidth = baseOverlayWidth * overlaySettings.scale;
        const finalHeight = baseOverlayHeight * overlaySettings.scale;

        // Center position + user offsets
        const centerX = canvasWidth / 2;
        const centerY = canvasHeight / 2;

        ctx.save();
        ctx.filter = createFilterString(filterSettings);
        ctx.globalCompositeOperation = getCanvasBlendMode(blendMode);
        // Combine overlay opacity with transparency setting
        ctx.globalAlpha = overlaySettings.opacity * getImageOpacity(1, transparencies);

        // Apply transformations
        ctx.translate(centerX + overlaySettings.x, centerY + overlaySettings.y);
        ctx.rotate((overlaySettings.rotation * Math.PI) / 180);

        // Add shadow
        ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
        ctx.shadowBlur = 15;
        ctx.shadowOffsetX = 5;
        ctx.shadowOffsetY = 5;

        ctx.drawImage(
          overlayImg,
          -finalWidth / 2,
          -finalHeight / 2,
          finalWidth,
          finalHeight
        );

        ctx.restore();
      }
      break;
    }

    case "split": {
      // Split view - before/after comparison
      if (images.length >= 2 && splitSettings) {
        const img1 = images[0];
        const img2 = images[1];

        const availableWidth = canvasWidth - padding * 2;
        const availableHeight = canvasHeight - padding * 2;

        // Scale both images to fit
        const scale1 = Math.min(availableWidth / img1.width, availableHeight / img1.height);
        const scale2 = Math.min(availableWidth / img2.width, availableHeight / img2.height);
        const scale = Math.min(scale1, scale2);

        const scaledWidth = Math.min(img1.width, img2.width) * scale;
        const scaledHeight = Math.min(img1.height, img2.height) * scale;

        const x = padding + (availableWidth - scaledWidth) / 2;
        const y = padding + (availableHeight - scaledHeight) / 2;

        // Calculate split position
        const splitX = x + scaledWidth * splitSettings.splitPosition;

        // Draw left image (clipped)
        ctx.save();
        ctx.filter = createFilterString(filterSettings);
        ctx.globalCompositeOperation = getCanvasBlendMode(blendMode);
        ctx.globalAlpha = getImageOpacity(0, transparencies);
        ctx.beginPath();
        ctx.rect(x, y, splitX - x, scaledHeight);
        ctx.clip();
        ctx.drawImage(img1, x, y, scaledWidth, scaledHeight);
        ctx.restore();

        // Draw right image (clipped)
        ctx.save();
        ctx.filter = createFilterString(filterSettings);
        ctx.globalCompositeOperation = getCanvasBlendMode(blendMode);
        ctx.globalAlpha = getImageOpacity(1, transparencies);
        ctx.beginPath();
        ctx.rect(splitX, y, x + scaledWidth - splitX, scaledHeight);
        ctx.clip();
        ctx.drawImage(img2, x, y, scaledWidth, scaledHeight);
        ctx.restore();

        // Draw split line
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(splitX, y);
        ctx.lineTo(splitX, y + scaledHeight);
        ctx.stroke();

        // Draw split handle
        const handleY = y + scaledHeight / 2;
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(splitX, handleY, 20, 0, Math.PI * 2);
        ctx.fill();

        // Draw arrows
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 2;
        ctx.shadowBlur = 0;
        
        // Left arrow
        ctx.beginPath();
        ctx.moveTo(splitX - 8, handleY);
        ctx.lineTo(splitX - 3, handleY - 5);
        ctx.moveTo(splitX - 8, handleY);
        ctx.lineTo(splitX - 3, handleY + 5);
        ctx.stroke();

        // Right arrow
        ctx.beginPath();
        ctx.moveTo(splitX + 8, handleY);
        ctx.lineTo(splitX + 3, handleY - 5);
        ctx.moveTo(splitX + 8, handleY);
        ctx.lineTo(splitX + 3, handleY + 5);
        ctx.stroke();
      }
      break;
    }
  }
}
