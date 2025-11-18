import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, X, Image as ImageIcon, ChevronUp, ChevronDown, GripVertical } from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { toast } from "sonner";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from "@dnd-kit/sortable";

interface UploadedImage {
  file: File;
  preview: string;
  storageId?: string;
  order: number;
  transparentPreview?: string; // Stores the version with background removed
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

  const moveImage = (index: number, direction: "up" | "down") => {
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= images.length) return;

    const updatedImages = arrayMove(images, index, newIndex);
    const reorderedImages = updatedImages.map((img, i) => ({
      ...img,
      order: i,
    }));
    setImages(reorderedImages);
    onImagesChange(reorderedImages);
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = images.findIndex((_, i) => i === active.id);
      const newIndex = images.findIndex((_, i) => i === over.id);

      const updatedImages = arrayMove(images, oldIndex, newIndex);
      const reorderedImages = updatedImages.map((img, i) => ({
        ...img,
        order: i,
      }));
      setImages(reorderedImages);
      onImagesChange(reorderedImages);
    }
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
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={images.map((_, i) => i)} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {images.map((image, index) => (
              <SortableImageCard
                key={index}
                id={index}
                image={image}
                index={index}
                onRemove={() => removeImage(index)}
                onMoveUp={() => moveImage(index, "up")}
                onMoveDown={() => moveImage(index, "down")}
                canMoveUp={index > 0}
                canMoveDown={index < images.length - 1}
              />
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
        </SortableContext>
      </DndContext>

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

interface SortableImageCardProps {
  id: number;
  image: UploadedImage;
  index: number;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
}

function SortableImageCard({
  id,
  image,
  index,
  onRemove,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
}: SortableImageCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className="relative group overflow-hidden"
    >
      <CardContent className="p-2">
        {/* Drag Handle */}
        <div
          {...attributes}
          {...listeners}
          className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing z-10 bg-background/80 backdrop-blur-sm rounded p-1"
        >
          <GripVertical className="h-4 w-4" />
        </div>

        {/* Image Order Badge */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-background/80 backdrop-blur-sm rounded-full px-2 py-0.5 text-xs font-semibold z-10">
          {index + 1}
        </div>

        {/* Image */}
        <img
          src={image.preview}
          alt={`Upload ${index + 1}`}
          className="w-full h-32 object-cover rounded"
        />

        {/* Controls */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
          <Button
            size="icon"
            variant="secondary"
            className="h-6 w-6"
            onClick={onMoveUp}
            disabled={!canMoveUp}
          >
            <ChevronUp className="h-3 w-3" />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="h-6 w-6"
            onClick={onMoveDown}
            disabled={!canMoveDown}
          >
            <ChevronDown className="h-3 w-3" />
          </Button>
          <Button
            size="icon"
            variant="destructive"
            className="h-6 w-6"
            onClick={onRemove}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export type { UploadedImage };
