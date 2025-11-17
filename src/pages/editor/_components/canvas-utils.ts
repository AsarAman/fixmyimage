import type { LayoutType } from "./LayoutSelector";
import type { BlendMode } from "./BlendModeSelector";
import type { ImageTransparency } from "./TransparencyControls";
import type { VisualEffectsData } from "./VisualEffects";
import type { ImageTransformData } from "./ImageTransform";
import type { FilterSettings } from "./Filters";
import type { OverlaySettings } from "./OverlayControls";
import type { CropData } from "./CropTool";
import type { ImageMask } from "./ImageMasks";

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

// Helper to get crop for an image
function getImageCrop(
  imageIndex: number,
  crops: CropData[]
): CropData {
  const existing = crops[imageIndex];
  return (
    existing || { x: 0, y: 0, width: 100, height: 100 }
  );
}

// Helper to get mask for an image
function getImageMask(
  imageIndex: number,
  masks: ImageMask[]
): ImageMask | null {
  return masks.find((m) => m.imageIndex === imageIndex) || null;
}

// Helper to create shape mask path
function createShapeMaskPath(
  ctx: CanvasRenderingContext2D,
  shape: string,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const radius = Math.min(width, height) / 2;

  ctx.beginPath();

  switch (shape) {
    case "circle":
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      break;

    case "square":
      ctx.rect(x, y, width, height);
      break;

    case "heart": {
      // Heart shape
      const topCurveHeight = height * 0.3;
      ctx.moveTo(centerX, y + topCurveHeight);
      // Top left curve
      ctx.bezierCurveTo(
        centerX, y,
        x, y,
        x, y + topCurveHeight
      );
      // Bottom left curve
      ctx.bezierCurveTo(
        x, y + (height + topCurveHeight) / 2,
        centerX, y + (height + topCurveHeight) / 1.5,
        centerX, y + height
      );
      // Bottom right curve
      ctx.bezierCurveTo(
        centerX, y + (height + topCurveHeight) / 1.5,
        x + width, y + (height + topCurveHeight) / 2,
        x + width, y + topCurveHeight
      );
      // Top right curve
      ctx.bezierCurveTo(
        x + width, y,
        centerX, y,
        centerX, y + topCurveHeight
      );
      break;
    }

    case "star": {
      // 5-pointed star
      const spikes = 5;
      const outerRadius = radius;
      const innerRadius = radius * 0.5;
      let rot = (Math.PI / 2) * 3;
      const step = Math.PI / spikes;

      ctx.moveTo(centerX, centerY - outerRadius);
      for (let i = 0; i < spikes; i++) {
        // Outer point
        let x1 = centerX + Math.cos(rot) * outerRadius;
        let y1 = centerY + Math.sin(rot) * outerRadius;
        ctx.lineTo(x1, y1);
        rot += step;

        // Inner point
        x1 = centerX + Math.cos(rot) * innerRadius;
        y1 = centerY + Math.sin(rot) * innerRadius;
        ctx.lineTo(x1, y1);
        rot += step;
      }
      ctx.lineTo(centerX, centerY - outerRadius);
      break;
    }

    case "pentagon": {
      // Regular pentagon
      const sides = 5;
      const angle = (Math.PI * 2) / sides;
      const startAngle = -Math.PI / 2;
      
      for (let i = 0; i <= sides; i++) {
        const x1 = centerX + radius * Math.cos(startAngle + i * angle);
        const y1 = centerY + radius * Math.sin(startAngle + i * angle);
        if (i === 0) {
          ctx.moveTo(x1, y1);
        } else {
          ctx.lineTo(x1, y1);
        }
      }
      break;
    }

    case "hexagon": {
      // Regular hexagon
      const sides = 6;
      const angle = (Math.PI * 2) / sides;
      const startAngle = 0;
      
      for (let i = 0; i <= sides; i++) {
        const x1 = centerX + radius * Math.cos(startAngle + i * angle);
        const y1 = centerY + radius * Math.sin(startAngle + i * angle);
        if (i === 0) {
          ctx.moveTo(x1, y1);
        } else {
          ctx.lineTo(x1, y1);
        }
      }
      break;
    }

    default:
      // No mask
      ctx.rect(x, y, width, height);
  }

  ctx.closePath();
}

// Helper to create gradient mask
function createGradientMask(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  direction: string,
  startOpacity: number,
  endOpacity: number
): CanvasGradient {
  let gradient: CanvasGradient;

  switch (direction) {
    case "horizontal":
      gradient = ctx.createLinearGradient(x, y, x + width, y);
      break;
    case "vertical":
      gradient = ctx.createLinearGradient(x, y, x, y + height);
      break;
    case "diagonal":
      gradient = ctx.createLinearGradient(x, y, x + width, y + height);
      break;
    case "radial":
      gradient = ctx.createRadialGradient(
        x + width / 2,
        y + height / 2,
        0,
        x + width / 2,
        y + height / 2,
        Math.max(width, height) / 2
      );
      break;
    default:
      gradient = ctx.createLinearGradient(x, y, x + width, y);
  }

  gradient.addColorStop(0, `rgba(0, 0, 0, ${startOpacity})`);
  gradient.addColorStop(1, `rgba(0, 0, 0, ${endOpacity})`);

  return gradient;
}

// Helper function to draw image with blend mode, transparency, effects, transforms, crop, and masks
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
  crops: CropData[],
  masks: ImageMask[],
  filterSettings?: FilterSettings
) {
  const transform = getImageTransform(imageIndex, imageTransforms);
  const crop = getImageCrop(imageIndex, crops);
  const mask = getImageMask(imageIndex, masks);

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

  // Calculate crop coordinates
  const sx = (crop.x / 100) * img.naturalWidth;
  const sy = (crop.y / 100) * img.naturalHeight;
  const sWidth = (crop.width / 100) * img.naturalWidth;
  const sHeight = (crop.height / 100) * img.naturalHeight;

  // Apply shape mask if exists
  if (mask && mask.shape !== "none") {
    // Create mask path
    createShapeMaskPath(ctx, mask.shape, -width / 2, -height / 2, width, height);
    
    if (mask.invert) {
      // Invert mask by clipping to everything except the shape
      ctx.rect(-width * 2, -height * 2, width * 4, height * 4);
      ctx.clip("evenodd");
    } else {
      ctx.clip();
    }
  }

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
    ctx.drawImage(img, sx, sy, sWidth, sHeight, -width / 2, -height / 2, width, height);

    // Draw border
    if (borderWidth > 0) {
      ctx.strokeStyle = visualEffects.borderColor;
      ctx.lineWidth = borderWidth;
      ctx.stroke();
    }
  } else {
    ctx.drawImage(img, sx, sy, sWidth, sHeight, -width / 2, -height / 2, width, height);
  }

  // Apply gradient mask if enabled
  if (mask && mask.gradientEnabled) {
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = createGradientMask(
      ctx,
      -width / 2,
      -height / 2,
      width,
      height,
      mask.gradientDirection,
      mask.gradientStart / 100,
      mask.gradientEnd / 100
    );
    ctx.fillRect(-width / 2, -height / 2, width, height);
  }

  ctx.restore();
}

export function drawLayout(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  layout: LayoutType,
  canvasWidth: number,
  canvasHeight: number,
  visualEffects: VisualEffectsData,
  imageTransforms: ImageTransformData[],
  crops: CropData[],
  masks: ImageMask[],
  filterSettings?: FilterSettings,
  overlaySettings?: OverlaySettings,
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
          crops,
          masks,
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
          crops,
          masks,
          filterSettings
        );
      });
      break;
    }

    case "grid": {
      // Dynamic grid layout for 2-8 images
      const imageCount = images.length;
      
      // Calculate optimal grid dimensions
      let cols = 2;
      let rows = 2;
      
      if (imageCount <= 2) {
        cols = imageCount;
        rows = 1;
      } else if (imageCount <= 4) {
        cols = 2;
        rows = Math.ceil(imageCount / 2);
      } else if (imageCount <= 6) {
        cols = 3;
        rows = Math.ceil(imageCount / 3);
      } else {
        cols = Math.ceil(Math.sqrt(imageCount));
        rows = Math.ceil(imageCount / cols);
      }

      const cellWidth = (canvasWidth - padding * (cols + 1)) / cols;
      const cellHeight = (canvasHeight - padding * (rows + 1)) / rows;

      images.forEach((img, index) => {
        const col = index % cols;
        const row = Math.floor(index / cols);

        const cellX = padding + col * (cellWidth + padding);
        const cellY = padding + row * (cellHeight + padding);

        // Scale image to fit cell
        const scale = Math.min(cellWidth / img.width, cellHeight / img.height);
        const scaledWidth = img.width * scale;
        const scaledHeight = img.height * scale;

        // Center in cell
        const offsetX = (cellWidth - scaledWidth) / 2;
        const offsetY = (cellHeight - scaledHeight) / 2;

        drawImageWithEffects(
          ctx,
          img,
          cellX + offsetX,
          cellY + offsetY,
          scaledWidth,
          scaledHeight,
          index,
          blendMode,
          transparencies,
          visualEffects,
          imageTransforms,
          crops,
          masks,
          filterSettings
        );
      });
      break;
    }

    case "collage1": {
      // Creative overlapping layout - displays all images in scattered arrangement
      if (images.length >= 2) {
        // Define positions and sizes for each image slot (up to 8)
        const positions = [
          { x: 0.1, y: 0.15, width: 0.5, height: 0.55, rotation: -5 },   // Large left
          { x: 0.45, y: 0.5, width: 0.45, height: 0.45, rotation: 8 },   // Medium right-bottom
          { x: 0.55, y: 0.05, width: 0.35, height: 0.35, rotation: -3 }, // Small top-right
          { x: 0.05, y: 0.65, width: 0.3, height: 0.3, rotation: 5 },    // Small bottom-left
          { x: 0.65, y: 0.45, width: 0.25, height: 0.25, rotation: -8 }, // Tiny right-center
          { x: 0.25, y: 0.05, width: 0.25, height: 0.25, rotation: 4 },  // Tiny top-center
          { x: 0.35, y: 0.7, width: 0.25, height: 0.25, rotation: -6 },  // Tiny bottom-center
          { x: 0.75, y: 0.15, width: 0.2, height: 0.2, rotation: 10 },   // Tiny far-right
        ];

        images.forEach((img, index) => {
          const pos = positions[index];
          if (!pos) return; // Skip if more than 8 images

          const imgWidth = canvasWidth * pos.width;
          const imgHeight = canvasHeight * pos.height;
          const scale = Math.min(imgWidth / img.width, imgHeight / img.height);
          const scaledWidth = img.width * scale;
          const scaledHeight = img.height * scale;

          const x = canvasWidth * pos.x;
          const y = canvasHeight * pos.y;

          ctx.save();
          ctx.filter = createFilterString(filterSettings);
          ctx.globalCompositeOperation = getCanvasBlendMode(blendMode);
          ctx.globalAlpha = getImageOpacity(index, transparencies);
          
          // Translate and rotate
          ctx.translate(x + scaledWidth / 2, y + scaledHeight / 2);
          ctx.rotate((pos.rotation * Math.PI) / 180);
          
          // Shadow
          ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
          ctx.shadowBlur = 15 + index * 2;
          ctx.shadowOffsetX = 8;
          ctx.shadowOffsetY = 8;
          
          // Apply crop
          const crop = getImageCrop(index, crops);
          const sx = (crop.x / 100) * img.naturalWidth;
          const sy = (crop.y / 100) * img.naturalHeight;
          const sWidth = (crop.width / 100) * img.naturalWidth;
          const sHeight = (crop.height / 100) * img.naturalHeight;
          
          // Apply shape mask if exists
          const mask = getImageMask(index, masks);
          if (mask && mask.shape !== "none") {
            createShapeMaskPath(ctx, mask.shape, -scaledWidth / 2, -scaledHeight / 2, scaledWidth, scaledHeight);
            if (mask.invert) {
              ctx.rect(-scaledWidth * 2, -scaledHeight * 2, scaledWidth * 4, scaledHeight * 4);
              ctx.clip("evenodd");
            } else {
              ctx.clip();
            }
          }
          
          ctx.drawImage(img, sx, sy, sWidth, sHeight, -scaledWidth / 2, -scaledHeight / 2, scaledWidth, scaledHeight);
          
          // Apply gradient mask if enabled
          if (mask && mask.gradientEnabled) {
            ctx.globalCompositeOperation = "destination-in";
            ctx.fillStyle = createGradientMask(
              ctx,
              -scaledWidth / 2,
              -scaledHeight / 2,
              scaledWidth,
              scaledHeight,
              mask.gradientDirection,
              mask.gradientStart / 100,
              mask.gradientEnd / 100
            );
            ctx.fillRect(-scaledWidth / 2, -scaledHeight / 2, scaledWidth, scaledHeight);
          }
          
          ctx.restore();
        });
      }
      break;
    }

    case "collage2": {
      // Magazine-style arrangement - main image on left, stack on right
      if (images.length >= 2) {
        // First image - large on the left (60% width)
        const img1 = images[0];
        const leftWidth = canvasWidth * 0.6 - padding * 1.5;
        const leftHeight = canvasHeight - padding * 2;
        const scale1 = Math.min(leftWidth / img1.width, leftHeight / img1.height);
        const scaled1Width = img1.width * scale1;
        const scaled1Height = img1.height * scale1;

        drawImageWithEffects(
          ctx,
          img1,
          padding,
          padding + (leftHeight - scaled1Height) / 2,
          scaled1Width,
          scaled1Height,
          0,
          blendMode,
          transparencies,
          visualEffects,
          imageTransforms,
          crops,
          masks,
          filterSettings
        );

        // Right column - stack remaining images (40% width)
        const rightColWidth = canvasWidth * 0.4 - padding * 1.5;
        const rightX = canvasWidth * 0.6 + padding * 0.5;
        const remainingImages = images.slice(1);
        const cellHeight = (canvasHeight - padding * (remainingImages.length + 1)) / remainingImages.length;

        remainingImages.forEach((img, idx) => {
          const actualIndex = idx + 1;
          const cellY = padding + idx * (cellHeight + padding);

          const scale = Math.min(rightColWidth / img.width, cellHeight / img.height);
          const scaledWidth = img.width * scale;
          const scaledHeight = img.height * scale;

          const offsetX = (rightColWidth - scaledWidth) / 2;
          const offsetY = (cellHeight - scaledHeight) / 2;

          drawImageWithEffects(
            ctx,
            img,
            rightX + offsetX,
            cellY + offsetY,
            scaledWidth,
            scaledHeight,
            actualIndex,
            blendMode,
            transparencies,
            visualEffects,
            imageTransforms,
            crops,
            masks,
            filterSettings
          );
        });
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
          crops,
          masks,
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

        // Apply crop for overlay image
        const overlayCrop = getImageCrop(1, crops);
        const osx = (overlayCrop.x / 100) * overlayImg.naturalWidth;
        const osy = (overlayCrop.y / 100) * overlayImg.naturalHeight;
        const osWidth = (overlayCrop.width / 100) * overlayImg.naturalWidth;
        const osHeight = (overlayCrop.height / 100) * overlayImg.naturalHeight;

        ctx.drawImage(
          overlayImg,
          osx,
          osy,
          osWidth,
          osHeight,
          -finalWidth / 2,
          -finalHeight / 2,
          finalWidth,
          finalHeight
        );

        ctx.restore();
      }
      break;
    }

    case "diagonal": {
      // Diagonal layout - images arranged diagonally from top-left to bottom-right
      const imageSize = Math.min(canvasWidth, canvasHeight) * 0.35;
      const step = (Math.min(canvasWidth, canvasHeight) - imageSize) / (images.length || 1);

      images.forEach((img, index) => {
        const x = padding + step * index;
        const y = padding + step * index;

        const scale = Math.min(imageSize / img.width, imageSize / img.height);
        const scaledWidth = img.width * scale;
        const scaledHeight = img.height * scale;

        drawImageWithEffects(
          ctx,
          img,
          x,
          y,
          scaledWidth,
          scaledHeight,
          index,
          blendMode,
          transparencies,
          visualEffects,
          imageTransforms,
          crops,
          masks,
          filterSettings
        );
      });
      break;
    }

    case "circular": {
      // Circular layout - images arranged in a circle
      const centerX = canvasWidth / 2;
      const centerY = canvasHeight / 2;
      const radius = Math.min(canvasWidth, canvasHeight) * 0.3;
      const imageSize = Math.min(canvasWidth, canvasHeight) * 0.25;

      images.forEach((img, index) => {
        const angle = (index / images.length) * Math.PI * 2 - Math.PI / 2;
        const x = centerX + Math.cos(angle) * radius - imageSize / 2;
        const y = centerY + Math.sin(angle) * radius - imageSize / 2;

        const scale = Math.min(imageSize / img.width, imageSize / img.height);
        const scaledWidth = img.width * scale;
        const scaledHeight = img.height * scale;

        drawImageWithEffects(
          ctx,
          img,
          x,
          y,
          scaledWidth,
          scaledHeight,
          index,
          blendMode,
          transparencies,
          visualEffects,
          imageTransforms,
          crops,
          masks,
          filterSettings
        );
      });
      break;
    }

    case "stacked": {
      // Stacked polaroid-style layout
      const baseWidth = Math.min(canvasWidth, canvasHeight) * 0.5;
      const baseHeight = baseWidth * 1.1; // Polaroid proportions
      const centerX = canvasWidth / 2;
      const centerY = canvasHeight / 2;
      const rotationStep = 12; // degrees between each photo

      images.forEach((img, index) => {
        const rotation = (index - Math.floor(images.length / 2)) * rotationStep;
        const offsetX = (index - Math.floor(images.length / 2)) * 15;
        const offsetY = (index - Math.floor(images.length / 2)) * 10;

        const scale = Math.min((baseWidth * 0.85) / img.width, (baseHeight * 0.75) / img.height);
        const scaledWidth = img.width * scale;
        const scaledHeight = img.height * scale;

        ctx.save();
        ctx.translate(centerX + offsetX, centerY + offsetY);
        ctx.rotate((rotation * Math.PI) / 180);

        // Draw polaroid frame
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
        ctx.shadowBlur = 20;
        ctx.shadowOffsetX = 5;
        ctx.shadowOffsetY = 5;
        ctx.fillRect(-baseWidth / 2, -baseHeight / 2, baseWidth, baseHeight);

        // Reset shadow for image
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;

        // Apply filters and effects
        ctx.filter = createFilterString(filterSettings);
        ctx.globalCompositeOperation = getCanvasBlendMode(blendMode);
        ctx.globalAlpha = getImageOpacity(index, transparencies);

        // Apply crop
        const crop = getImageCrop(index, crops);
        const sx = (crop.x / 100) * img.naturalWidth;
        const sy = (crop.y / 100) * img.naturalHeight;
        const sWidth = (crop.width / 100) * img.naturalWidth;
        const sHeight = (crop.height / 100) * img.naturalHeight;

        // Draw image centered in polaroid
        ctx.drawImage(
          img,
          sx,
          sy,
          sWidth,
          sHeight,
          -scaledWidth / 2,
          -scaledHeight / 2 - baseHeight * 0.05,
          scaledWidth,
          scaledHeight
        );

        ctx.restore();
      });
      break;
    }

    case "mosaic": {
      // Mosaic layout - artistic asymmetric arrangement
      const positions = [
        { x: 0.05, y: 0.05, width: 0.4, height: 0.55 },    // Large left
        { x: 0.5, y: 0.05, width: 0.45, height: 0.35 },    // Medium top-right
        { x: 0.5, y: 0.45, width: 0.25, height: 0.5 },     // Tall right-bottom
        { x: 0.05, y: 0.65, width: 0.4, height: 0.3 },     // Wide bottom-left
        { x: 0.78, y: 0.45, width: 0.17, height: 0.25 },   // Small right-mid
        { x: 0.78, y: 0.73, width: 0.17, height: 0.22 },   // Small right-bottom
        { x: 0.3, y: 0.42, width: 0.15, height: 0.2 },     // Floating small
        { x: 0.62, y: 0.15, width: 0.12, height: 0.15 },   // Tiny accent
      ];

      images.forEach((img, index) => {
        const pos = positions[index];
        if (!pos) return;

        const x = canvasWidth * pos.x;
        const y = canvasHeight * pos.y;
        const targetWidth = canvasWidth * pos.width;
        const targetHeight = canvasHeight * pos.height;

        const scale = Math.min(targetWidth / img.width, targetHeight / img.height);
        const scaledWidth = img.width * scale;
        const scaledHeight = img.height * scale;

        const offsetX = (targetWidth - scaledWidth) / 2;
        const offsetY = (targetHeight - scaledHeight) / 2;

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
          crops,
          masks,
          filterSettings
        );
      });
      break;
    }
  }
}

// Text Layer Interface
export interface TextLayer {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontFamily: string;
  color: string;
  align: "left" | "center" | "right";
  bold: boolean;
  italic: boolean;
  strokeWidth: number;
  strokeColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  shadowColor: string;
}

// Function to draw text layers on canvas
export function drawTextLayers(
  ctx: CanvasRenderingContext2D,
  textLayers: TextLayer[],
  canvasWidth: number,
  canvasHeight: number
) {
  textLayers.forEach((layer) => {
    ctx.save();

    // Calculate position (percentage to pixels)
    const x = (layer.x / 100) * canvasWidth;
    const y = (layer.y / 100) * canvasHeight;

    // Set font
    const fontStyle = `${layer.italic ? "italic" : ""} ${layer.bold ? "bold" : ""} ${layer.fontSize}px ${layer.fontFamily}`.trim();
    ctx.font = fontStyle;
    ctx.textAlign = layer.align;
    ctx.textBaseline = "middle";

    // Set shadow
    if (layer.shadowBlur > 0) {
      ctx.shadowColor = layer.shadowColor;
      ctx.shadowBlur = layer.shadowBlur;
      ctx.shadowOffsetX = layer.shadowOffsetX;
      ctx.shadowOffsetY = layer.shadowOffsetY;
    }

    // Draw stroke (outline)
    if (layer.strokeWidth > 0) {
      ctx.strokeStyle = layer.strokeColor;
      ctx.lineWidth = layer.strokeWidth;
      ctx.strokeText(layer.text, x, y);
    }

    // Draw fill text
    ctx.fillStyle = layer.color;
    ctx.fillText(layer.text, x, y);

    ctx.restore();
  });
}

// Sticker Layer Interface
export interface StickerLayer {
  id: string;
  type: string;
  emoji: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  zIndex: number;
}

// Function to draw sticker layers on canvas
export function drawStickerLayers(
  ctx: CanvasRenderingContext2D,
  stickerLayers: StickerLayer[],
  canvasWidth: number,
  canvasHeight: number
) {
  // Sort by zIndex to draw in correct order
  const sortedLayers = [...stickerLayers].sort((a, b) => a.zIndex - b.zIndex);
  
  sortedLayers.forEach((layer) => {
    ctx.save();

    // Calculate position (percentage to pixels)
    const x = (layer.x / 100) * canvasWidth;
    const y = (layer.y / 100) * canvasHeight;

    // Set opacity
    ctx.globalAlpha = layer.opacity;

    // Move to position and rotate
    ctx.translate(x, y);
    ctx.rotate((layer.rotation * Math.PI) / 180);

    // Set font size for emoji
    ctx.font = `${layer.height}px Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Draw emoji/sticker
    ctx.fillText(layer.emoji, 0, 0);

    ctx.restore();
  });
}

// Drawing Stroke Interface
export interface DrawingStroke {
  id: string;
  tool: "pen" | "line" | "arrow" | "rectangle" | "circle" | "highlighter";
  color: string;
  size: number;
  opacity: number;
  points: { x: number; y: number }[];
  startPoint?: { x: number; y: number };
  endPoint?: { x: number; y: number };
}

// Function to draw annotation strokes on canvas
export function drawAnnotations(
  ctx: CanvasRenderingContext2D,
  strokes: DrawingStroke[],
  canvasWidth: number,
  canvasHeight: number
) {
  strokes.forEach((stroke) => {
    ctx.save();
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    ctx.lineWidth = stroke.size;
    ctx.globalAlpha = stroke.opacity;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    switch (stroke.tool) {
      case "pen":
        if (stroke.points.length > 1) {
          ctx.beginPath();
          ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
          for (let i = 1; i < stroke.points.length; i++) {
            ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
          }
          ctx.stroke();
        }
        break;

      case "highlighter":
        ctx.globalAlpha = stroke.opacity * 0.4;
        ctx.lineWidth = stroke.size * 1.5;
        if (stroke.points.length > 1) {
          ctx.beginPath();
          ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
          for (let i = 1; i < stroke.points.length; i++) {
            ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
          }
          ctx.stroke();
        }
        break;

      case "line":
        if (stroke.startPoint && stroke.endPoint) {
          ctx.beginPath();
          ctx.moveTo(stroke.startPoint.x, stroke.startPoint.y);
          ctx.lineTo(stroke.endPoint.x, stroke.endPoint.y);
          ctx.stroke();
        }
        break;

      case "arrow":
        if (stroke.startPoint && stroke.endPoint) {
          const headLength = stroke.size * 3;
          const dx = stroke.endPoint.x - stroke.startPoint.x;
          const dy = stroke.endPoint.y - stroke.startPoint.y;
          const angle = Math.atan2(dy, dx);

          ctx.beginPath();
          ctx.moveTo(stroke.startPoint.x, stroke.startPoint.y);
          ctx.lineTo(stroke.endPoint.x, stroke.endPoint.y);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(stroke.endPoint.x, stroke.endPoint.y);
          ctx.lineTo(
            stroke.endPoint.x - headLength * Math.cos(angle - Math.PI / 6),
            stroke.endPoint.y - headLength * Math.sin(angle - Math.PI / 6)
          );
          ctx.moveTo(stroke.endPoint.x, stroke.endPoint.y);
          ctx.lineTo(
            stroke.endPoint.x - headLength * Math.cos(angle + Math.PI / 6),
            stroke.endPoint.y - headLength * Math.sin(angle + Math.PI / 6)
          );
          ctx.stroke();
        }
        break;

      case "rectangle":
        if (stroke.startPoint && stroke.endPoint) {
          const x = Math.min(stroke.startPoint.x, stroke.endPoint.x);
          const y = Math.min(stroke.startPoint.y, stroke.endPoint.y);
          const w = Math.abs(stroke.endPoint.x - stroke.startPoint.x);
          const h = Math.abs(stroke.endPoint.y - stroke.startPoint.y);
          ctx.strokeRect(x, y, w, h);
        }
        break;

      case "circle":
        if (stroke.startPoint && stroke.endPoint) {
          const centerX = stroke.startPoint.x;
          const centerY = stroke.startPoint.y;
          const radius = Math.sqrt(
            Math.pow(stroke.endPoint.x - stroke.startPoint.x, 2) +
              Math.pow(stroke.endPoint.y - stroke.startPoint.y, 2)
          );
          ctx.beginPath();
          ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
    }

    ctx.restore();
  });
}
