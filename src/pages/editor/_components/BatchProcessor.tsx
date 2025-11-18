import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Upload, X, Download, Image as ImageIcon, Check, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import JSZip from "jszip";

interface BatchImage {
  id: string;
  file: File;
  url: string;
  name: string;
  processed: boolean;
}

interface BatchSettings {
  // Filters
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
  hueRotate: number;
  grayscale: boolean;
  sepia: boolean;
  invert: boolean;
  // Resize
  resizeWidth: number;
  resizeHeight: number;
  maintainAspectRatio: boolean;
  // Quality
  quality: number;
  format: "png" | "jpeg" | "webp";
}

interface BatchProcessorProps {
  open: boolean;
  onClose: () => void;
}

export default function BatchProcessor({ open, onClose }: BatchProcessorProps) {
  const [images, setImages] = useState<BatchImage[]>([]);
  const [settings, setSettings] = useState<BatchSettings>({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
    hueRotate: 0,
    grayscale: false,
    sepia: false,
    invert: false,
    resizeWidth: 0,
    resizeHeight: 0,
    maintainAspectRatio: true,
    quality: 90,
    format: "png",
  });
  const [processing, setProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files) return;

    const newImages: BatchImage[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type.startsWith("image/")) {
        newImages.push({
          id: `${Date.now()}-${i}`,
          file,
          url: URL.createObjectURL(file),
          name: file.name,
          processed: false,
        });
      }
    }

    setImages((prev) => [...prev, ...newImages]);
    toast.success(`Added ${newImages.length} images`);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      handleFileSelect(e.dataTransfer.files);
    },
    [handleFileSelect]
  );

  const handleRemoveImage = (id: string) => {
    setImages((prev) => {
      const updated = prev.filter((img) => img.id !== id);
      const removed = prev.find((img) => img.id === id);
      if (removed) URL.revokeObjectURL(removed.url);
      return updated;
    });
  };

  const applyFiltersToCanvas = (
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D
  ) => {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // Apply brightness, contrast, saturation
    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];

      // Brightness
      const brightnessFactor = settings.brightness / 100;
      r *= brightnessFactor;
      g *= brightnessFactor;
      b *= brightnessFactor;

      // Contrast
      const contrastFactor = settings.contrast / 100;
      r = ((r / 255 - 0.5) * contrastFactor + 0.5) * 255;
      g = ((g / 255 - 0.5) * contrastFactor + 0.5) * 255;
      b = ((b / 255 - 0.5) * contrastFactor + 0.5) * 255;

      // Saturation
      const saturationFactor = settings.saturation / 100;
      const gray = 0.2989 * r + 0.587 * g + 0.114 * b;
      r = gray + (r - gray) * saturationFactor;
      g = gray + (g - gray) * saturationFactor;
      b = gray + (b - gray) * saturationFactor;

      // Grayscale
      if (settings.grayscale) {
        const avg = (r + g + b) / 3;
        r = g = b = avg;
      }

      // Sepia
      if (settings.sepia) {
        const tr = 0.393 * r + 0.769 * g + 0.189 * b;
        const tg = 0.349 * r + 0.686 * g + 0.168 * b;
        const tb = 0.272 * r + 0.534 * g + 0.131 * b;
        r = tr;
        g = tg;
        b = tb;
      }

      // Invert
      if (settings.invert) {
        r = 255 - r;
        g = 255 - g;
        b = 255 - b;
      }

      data[i] = Math.max(0, Math.min(255, r));
      data[i + 1] = Math.max(0, Math.min(255, g));
      data[i + 2] = Math.max(0, Math.min(255, b));
    }

    ctx.putImageData(imageData, 0, 0);

    // Apply blur if needed
    if (settings.blur > 0) {
      ctx.filter = `blur(${settings.blur}px)`;
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      const tempCtx = tempCanvas.getContext("2d");
      if (tempCtx) {
        tempCtx.drawImage(canvas, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(tempCanvas, 0, 0);
      }
      ctx.filter = "none";
    }

    // Apply hue rotation
    if (settings.hueRotate !== 0) {
      ctx.filter = `hue-rotate(${settings.hueRotate}deg)`;
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      const tempCtx = tempCanvas.getContext("2d");
      if (tempCtx) {
        tempCtx.drawImage(canvas, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(tempCanvas, 0, 0);
      }
      ctx.filter = "none";
    }
  };

  const processImage = async (image: BatchImage): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        
        // Determine output size
        let width = img.width;
        let height = img.height;
        
        if (settings.resizeWidth > 0 || settings.resizeHeight > 0) {
          if (settings.maintainAspectRatio) {
            if (settings.resizeWidth > 0) {
              width = settings.resizeWidth;
              height = (img.height / img.width) * width;
            } else if (settings.resizeHeight > 0) {
              height = settings.resizeHeight;
              width = (img.width / img.height) * height;
            }
          } else {
            width = settings.resizeWidth || img.width;
            height = settings.resizeHeight || img.height;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Failed to get canvas context"));
          return;
        }

        // Draw image
        ctx.drawImage(img, 0, 0, width, height);

        // Apply filters
        applyFiltersToCanvas(canvas, ctx);

        // Convert to blob
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error("Failed to create blob"));
            }
          },
          `image/${settings.format}`,
          settings.quality / 100
        );
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = image.url;
    });
  };

  const handleProcessAll = async () => {
    if (images.length === 0) {
      toast.error("Please add images first");
      return;
    }

    setProcessing(true);
    const zip = new JSZip();

    try {
      for (let i = 0; i < images.length; i++) {
        const image = images[i];
        const blob = await processImage(image);
        
        // Add to zip
        const filename = image.name.replace(/\.[^/.]+$/, "") + `.${settings.format}`;
        zip.file(filename, blob);

        // Update progress
        setImages((prev) =>
          prev.map((img) =>
            img.id === image.id ? { ...img, processed: true } : img
          )
        );
      }

      // Generate ZIP
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `batch-export-${Date.now()}.zip`;
      a.click();
      URL.revokeObjectURL(url);

      toast.success(`Successfully processed ${images.length} images!`);
    } catch (error) {
      console.error("Batch processing error:", error);
      toast.error("Failed to process images");
    } finally {
      setProcessing(false);
    }
  };

  const handleClearAll = () => {
    images.forEach((img) => URL.revokeObjectURL(img.url));
    setImages([]);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] sm:max-w-[90vw] lg:max-w-6xl max-h-[90vh] border-4 border-black shadow-neo overflow-hidden flex flex-col">
        <DialogHeader className="border-b-4 border-black bg-neo-yellow pb-4 shrink-0">
          <DialogTitle className="text-xl sm:text-2xl font-black uppercase">
            Batch Processing
          </DialogTitle>
          <p className="text-xs sm:text-sm font-bold text-foreground/80">
            Apply the same edits to multiple images at once
          </p>
        </DialogHeader>

        <ScrollArea className="flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 p-4 sm:p-6">
          {/* Left side - Images */}
          <div className="lg:col-span-2 space-y-4">
            {/* Upload area */}
            <Card className="border-4 border-black shadow-neo-sm">
              <CardHeader className="pb-3 bg-neo-blue/10">
                <CardTitle className="text-base sm:text-lg font-black uppercase flex items-center justify-between">
                  <span className="flex items-center gap-1.5 sm:gap-2">
                    <ImageIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                    Images ({images.length})
                  </span>
                  {images.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClearAll}
                      className="border-2 border-black shadow-neo-sm hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all font-bold text-xs h-7"
                    >
                      Clear All
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                {/* Drop zone */}
                <div
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => fileInputRef.current?.click()}
                  className="border-4 border-dashed border-black bg-background hover:bg-neo-yellow/10 rounded-lg p-4 sm:p-8 text-center cursor-pointer transition-all"
                >
                  <Upload className="h-8 w-8 sm:h-12 sm:w-12 mx-auto mb-2 sm:mb-4" />
                  <p className="font-bold text-sm sm:text-lg mb-1 sm:mb-2">
                    Drop images here or click to upload
                  </p>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Supports JPG, PNG, WebP, GIF
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleFileSelect(e.target.files)}
                    className="hidden"
                  />
                </div>

                {/* Images grid */}
                {images.length > 0 && (
                  <ScrollArea className="h-[200px] sm:h-[250px] lg:h-[300px] mt-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                      {images.map((image) => (
                        <div
                          key={image.id}
                          className="relative border-4 border-black bg-white shadow-neo-sm rounded overflow-hidden group"
                        >
                          <img
                            src={image.url}
                            alt={image.name}
                            className="w-full h-24 sm:h-32 object-cover"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveImage(image.id);
                            }}
                            className="absolute top-1 right-1 h-6 w-6 border-2 border-black bg-white shadow-neo-sm opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                          {image.processed && (
                            <Badge className="absolute bottom-8 sm:bottom-7 left-1 bg-green-500 border-2 border-black text-xs">
                              <Check className="h-2 w-2 sm:h-3 sm:w-3 mr-0.5 sm:mr-1" />
                              Done
                            </Badge>
                          )}
                          <p className="text-xs font-bold truncate px-2 py-1 bg-white border-t-2 border-black">
                            {image.name}
                          </p>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right side - Settings */}
          <div className="space-y-4">
            <Card className="border-4 border-black shadow-neo-sm">
              <CardHeader className="pb-3 bg-neo-pink/10">
                <CardTitle className="text-base sm:text-lg font-black uppercase">
                  Batch Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <Tabs defaultValue="filters" className="w-full">
                  <TabsList className="grid w-full grid-cols-3 border-2 border-black text-xs sm:text-sm">
                    <TabsTrigger value="filters">Filters</TabsTrigger>
                    <TabsTrigger value="resize">Resize</TabsTrigger>
                    <TabsTrigger value="export">Export</TabsTrigger>
                  </TabsList>

                  <TabsContent value="filters" className="space-y-3 sm:space-y-4 mt-4">
                    <ScrollArea className="h-[300px] sm:h-[350px] pr-2 sm:pr-4">
                      <div className="space-y-3 sm:space-y-4">
                        <div>
                          <Label className="font-bold text-xs sm:text-sm">Brightness</Label>
                          <div className="flex items-center gap-2 sm:gap-3 mt-1.5 sm:mt-2">
                            <Slider
                              value={[settings.brightness]}
                              onValueChange={([v]) =>
                                setSettings((s) => ({ ...s, brightness: v }))
                              }
                              min={0}
                              max={200}
                              step={1}
                              className="flex-1"
                            />
                            <span className="text-xs sm:text-sm font-bold w-10 sm:w-12 text-right">
                              {settings.brightness}%
                            </span>
                          </div>
                        </div>

                        <div>
                          <Label className="font-bold text-xs sm:text-sm">Contrast</Label>
                          <div className="flex items-center gap-2 sm:gap-3 mt-1.5 sm:mt-2">
                            <Slider
                              value={[settings.contrast]}
                              onValueChange={([v]) =>
                                setSettings((s) => ({ ...s, contrast: v }))
                              }
                              min={0}
                              max={200}
                              step={1}
                              className="flex-1"
                            />
                            <span className="text-xs sm:text-sm font-bold w-10 sm:w-12 text-right">
                              {settings.contrast}%
                            </span>
                          </div>
                        </div>

                        <div>
                          <Label className="font-bold text-xs sm:text-sm">Saturation</Label>
                          <div className="flex items-center gap-2 sm:gap-3 mt-1.5 sm:mt-2">
                            <Slider
                              value={[settings.saturation]}
                              onValueChange={([v]) =>
                                setSettings((s) => ({ ...s, saturation: v }))
                              }
                              min={0}
                              max={200}
                              step={1}
                              className="flex-1"
                            />
                            <span className="text-xs sm:text-sm font-bold w-10 sm:w-12 text-right">
                              {settings.saturation}%
                            </span>
                          </div>
                        </div>

                        <div>
                          <Label className="font-bold text-xs sm:text-sm">Blur</Label>
                          <div className="flex items-center gap-2 sm:gap-3 mt-1.5 sm:mt-2">
                            <Slider
                              value={[settings.blur]}
                              onValueChange={([v]) =>
                                setSettings((s) => ({ ...s, blur: v }))
                              }
                              min={0}
                              max={20}
                              step={1}
                              className="flex-1"
                            />
                            <span className="text-xs sm:text-sm font-bold w-10 sm:w-12 text-right">
                              {settings.blur}px
                            </span>
                          </div>
                        </div>

                        <div>
                          <Label className="font-bold text-xs sm:text-sm">Hue Rotate</Label>
                          <div className="flex items-center gap-2 sm:gap-3 mt-1.5 sm:mt-2">
                            <Slider
                              value={[settings.hueRotate]}
                              onValueChange={([v]) =>
                                setSettings((s) => ({ ...s, hueRotate: v }))
                              }
                              min={0}
                              max={360}
                              step={1}
                              className="flex-1"
                            />
                            <span className="text-xs sm:text-sm font-bold w-10 sm:w-12 text-right">
                              {settings.hueRotate}°
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1.5 sm:space-y-2 pt-2 border-t-2 border-black">
                          <Button
                            variant={settings.grayscale ? "default" : "outline"}
                            size="sm"
                            onClick={() =>
                              setSettings((s) => ({ ...s, grayscale: !s.grayscale }))
                            }
                            className="w-full border-2 border-black shadow-neo-sm hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all font-bold text-xs sm:text-sm h-8 sm:h-9"
                          >
                            Grayscale
                          </Button>
                          <Button
                            variant={settings.sepia ? "default" : "outline"}
                            size="sm"
                            onClick={() =>
                              setSettings((s) => ({ ...s, sepia: !s.sepia }))
                            }
                            className="w-full border-2 border-black shadow-neo-sm hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all font-bold text-xs sm:text-sm h-8 sm:h-9"
                          >
                            Sepia
                          </Button>
                          <Button
                            variant={settings.invert ? "default" : "outline"}
                            size="sm"
                            onClick={() =>
                              setSettings((s) => ({ ...s, invert: !s.invert }))
                            }
                            className="w-full border-2 border-black shadow-neo-sm hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all font-bold text-xs sm:text-sm h-8 sm:h-9"
                          >
                            Invert
                          </Button>
                        </div>
                      </div>
                    </ScrollArea>
                  </TabsContent>

                  <TabsContent value="resize" className="space-y-3 sm:space-y-4 mt-4">
                    <div>
                      <Label className="font-bold text-xs sm:text-sm">Width (px)</Label>
                      <Input
                        type="number"
                        min={0}
                        value={settings.resizeWidth || ""}
                        onChange={(e) =>
                          setSettings((s) => ({
                            ...s,
                            resizeWidth: parseInt(e.target.value) || 0,
                          }))
                        }
                        placeholder="Original"
                        className="mt-1.5 sm:mt-2 border-2 border-black shadow-neo-sm font-bold text-sm"
                      />
                    </div>
                    <div>
                      <Label className="font-bold text-xs sm:text-sm">Height (px)</Label>
                      <Input
                        type="number"
                        min={0}
                        value={settings.resizeHeight || ""}
                        onChange={(e) =>
                          setSettings((s) => ({
                            ...s,
                            resizeHeight: parseInt(e.target.value) || 0,
                          }))
                        }
                        placeholder="Original"
                        className="mt-1.5 sm:mt-2 border-2 border-black shadow-neo-sm font-bold text-sm"
                      />
                    </div>
                    <Button
                      variant={settings.maintainAspectRatio ? "default" : "outline"}
                      size="sm"
                      onClick={() =>
                        setSettings((s) => ({
                          ...s,
                          maintainAspectRatio: !s.maintainAspectRatio,
                        }))
                      }
                      className="w-full border-2 border-black shadow-neo-sm hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all font-bold text-xs sm:text-sm h-8 sm:h-9"
                    >
                      Maintain Aspect Ratio
                    </Button>
                    <div className="p-2 sm:p-3 border-2 border-black bg-neo-blue/10 rounded">
                      <p className="text-xs font-bold flex items-start gap-1.5 sm:gap-2">
                        <AlertCircle className="h-3 w-3 sm:h-4 sm:w-4 shrink-0 mt-0.5" />
                        <span>Leave width or height at 0 to keep original size. Enable
                        aspect ratio to auto-calculate the other dimension.</span>
                      </p>
                    </div>
                  </TabsContent>

                  <TabsContent value="export" className="space-y-3 sm:space-y-4 mt-4">
                    <div>
                      <Label className="font-bold text-xs sm:text-sm">Format</Label>
                      <Select
                        value={settings.format}
                        onValueChange={(v: "png" | "jpeg" | "webp") =>
                          setSettings((s) => ({ ...s, format: v }))
                        }
                      >
                        <SelectTrigger className="mt-1.5 sm:mt-2 border-2 border-black shadow-neo-sm font-bold text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="border-2 border-black">
                          <SelectItem value="png">PNG</SelectItem>
                          <SelectItem value="jpeg">JPEG</SelectItem>
                          <SelectItem value="webp">WebP</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="font-bold text-xs sm:text-sm">Quality</Label>
                      <div className="flex items-center gap-2 sm:gap-3 mt-1.5 sm:mt-2">
                        <Slider
                          value={[settings.quality]}
                          onValueChange={([v]) =>
                            setSettings((s) => ({ ...s, quality: v }))
                          }
                          min={10}
                          max={100}
                          step={5}
                          className="flex-1"
                        />
                        <span className="text-xs sm:text-sm font-bold w-10 sm:w-12 text-right">
                          {settings.quality}%
                        </span>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Process button */}
            <Button
              onClick={handleProcessAll}
              disabled={images.length === 0 || processing}
              className="w-full bg-neo-pink text-white border-4 border-black shadow-neo hover:shadow-neo-sm hover:translate-x-1 hover:translate-y-1 transition-all font-black text-sm sm:text-base lg:text-lg py-4 sm:py-5 lg:py-6 uppercase"
            >
              <Download className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
              {processing ? "Processing..." : `Process ${images.length} ${images.length === 1 ? "Image" : "Images"}`}
            </Button>
          </div>
        </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
