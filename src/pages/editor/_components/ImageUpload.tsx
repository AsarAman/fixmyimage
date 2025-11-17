import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { toast } from "sonner";

interface UploadedImage {
  file: File;
  preview: string;
  storageId?: string;
  order: number;
}

interface ImageUploadProps {
  onImagesChange: (images: UploadedImage[]) => void;
  maxImages?: number;
}

export default function ImageUpload({
  onImagesChange,
  maxImages = 8,
}: ImageUploadProps) {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const generateUploadUrl = useMutation(api.projects.generateUploadUrl);

  const handleFileSelect = useCallback(
    async (files: FileList | null) => {
      if (!files) return;

      const fileArray = Array.from(files);
      const validFiles = fileArray.filter((file) =>
        file.type.startsWith("image/")
      );

      if (validFiles.length === 0) {
        toast.error("Please select valid image files");
        return;
      }

      const currentCount = images.length;
      const availableSlots = maxImages - currentCount;

      if (validFiles.length > availableSlots) {
        toast.error(`You can only upload ${maxImages} images total`);
        return;
      }

      setUploading(true);

      try {
        const newImages: UploadedImage[] = [];

        for (let i = 0; i < validFiles.length; i++) {
          const file = validFiles[i];
          const preview = URL.createObjectURL(file);

          // Upload to Convex storage
          const uploadUrl = await generateUploadUrl();
          const result = await fetch(uploadUrl, {
            method: "POST",
            headers: { "Content-Type": file.type },
            body: file,
          });

          const { storageId } = await result.json();

          newImages.push({
            file,
            preview,
            storageId,
            order: currentCount + i,
          });
        }

        const updatedImages = [...images, ...newImages];
        setImages(updatedImages);
        onImagesChange(updatedImages);
        toast.success(`${validFiles.length} image(s) uploaded successfully`);
      } catch (error) {
        console.error("Upload error:", error);
        toast.error("Failed to upload images");
      } finally {
        setUploading(false);
      }
    },
    [images, maxImages, generateUploadUrl, onImagesChange]
  );

  const removeImage = (index: number) => {
    const updatedImages = images.filter((_, i) => i !== index);
    // Update order
    const reorderedImages = updatedImages.map((img, i) => ({
      ...img,
      order: i,
    }));
    setImages(reorderedImages);
    onImagesChange(reorderedImages);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Upload Images</h3>
          <p className="text-sm text-muted-foreground">
            Upload 2-{maxImages} images to merge
          </p>
        </div>
        <div className="text-sm text-muted-foreground">
          {images.length}/{maxImages}
        </div>
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {images.map((image, index) => (
          <Card key={index} className="relative group overflow-hidden">
            <CardContent className="p-2">
              <img
                src={image.preview}
                alt={`Upload ${index + 1}`}
                className="w-full h-32 object-cover rounded"
              />
              <Button
                size="icon"
                variant="destructive"
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6"
                onClick={() => removeImage(index)}
              >
                <X className="h-3 w-3" />
              </Button>
            </CardContent>
          </Card>
        ))}

        {/* Upload Button */}
        {images.length < maxImages && (
          <label className="cursor-pointer">
            <Card className="h-full border-dashed hover:bg-muted/50 transition-colors">
              <CardContent className="p-2 h-full flex flex-col items-center justify-center min-h-[152px]">
                {uploading ? (
                  <div className="space-y-2 text-center">
                    <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
                    <p className="text-xs text-muted-foreground">Uploading...</p>
                  </div>
                ) : (
                  <div className="space-y-2 text-center">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                      <Upload className="h-4 w-4 text-primary" />
                    </div>
                    <p className="text-xs text-muted-foreground">Add Image</p>
                  </div>
                )}
              </CardContent>
            </Card>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files)}
              disabled={uploading}
            />
          </label>
        )}
      </div>

      {images.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center space-y-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <ImageIcon className="h-8 w-8 text-primary" />
            </div>
            <div>
              <p className="font-medium">No images uploaded</p>
              <p className="text-sm text-muted-foreground">
                Upload {maxImages} images to start merging
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export type { UploadedImage };
