import { useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import type { UploadedImage } from "./ImageUpload";
import type { LayoutType } from "./LayoutSelector";

interface CanvasProps {
  images: UploadedImage[];
  layout: LayoutType;
  canvasWidth?: number;
  canvasHeight?: number;
  margin?: number;
}

export default function Canvas({
  images,
  layout,
  canvasWidth = 1200,
  canvasHeight = 800,
  margin = 0,
}: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || images.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    // Clear canvas
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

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

      drawLayout(ctx, imageElements, layout, canvasWidth, canvasHeight, margin);
    };

    loadImages();
  }, [images, layout, canvasWidth, canvasHeight, margin]);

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

function drawLayout(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  layout: LayoutType,
  canvasWidth: number,
  canvasHeight: number,
  margin: number
) {
  const padding = margin || 20;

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

        ctx.drawImage(
          img,
          x + offsetX,
          y + offsetY,
          scaledWidth,
          scaledHeight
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

        ctx.drawImage(
          img,
          x + offsetX,
          y + offsetY,
          scaledWidth,
          scaledHeight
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

          ctx.drawImage(
            img,
            x + offsetX,
            y + offsetY,
            scaledWidth,
            scaledHeight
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

          ctx.drawImage(
            img,
            x + offsetX,
            y + offsetY,
            scaledWidth,
            scaledHeight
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

          ctx.drawImage(
            img,
            x + offsetX,
            y + offsetY,
            scaledWidth,
            scaledHeight
          );
        }
      }
      break;
    }
  }
}
