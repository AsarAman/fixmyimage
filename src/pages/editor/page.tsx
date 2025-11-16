import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { SignInButton } from "@/components/ui/signin";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Layers, FolderOpen, Save, Download, ShieldCheck } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel.d.ts";
import ImageUpload, { type UploadedImage } from "./_components/ImageUpload";
import LayoutSelector, { type LayoutType } from "./_components/LayoutSelector";
import Canvas from "./_components/Canvas";
import OverlayControls, { type OverlaySettings } from "./_components/OverlayControls";
import SplitControls, { type SplitSettings } from "./_components/SplitControls";
import BlendModeSelector, { type BlendMode } from "./_components/BlendModeSelector";
import TransparencyControls, { type ImageTransparency } from "./_components/TransparencyControls";
import CanvasSettings, { type CanvasSettingsData } from "./_components/CanvasSettings";
import VisualEffects, { type VisualEffectsData } from "./_components/VisualEffects";
import ImageTransform, { type ImageTransformData } from "./_components/ImageTransform";
import Filters, { type FilterSettings } from "./_components/Filters";
import ProjectsDialog from "./_components/ProjectsDialog";
import SaveProjectDialog from "./_components/SaveProjectDialog";
import ExportDialog from "./_components/ExportDialog";
import SubscriptionBanner from "./_components/SubscriptionBanner";
import { toast } from "sonner";

function AdminLink() {
  const isAdmin = useQuery(api.admin.isCurrentUserAdmin);

  if (!isAdmin) return null;

  return (
    <Button variant="ghost" size="sm" asChild>
      <Link to="/admin">
        <ShieldCheck className="h-4 w-4 mr-2" />
        Admin
      </Link>
    </Button>
  );
}

function EditorInner() {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [layout, setLayout] = useState<LayoutType>("horizontal");
  const [overlaySettings, setOverlaySettings] = useState<OverlaySettings>({
    opacity: 0.8,
    x: 0,
    y: 0,
    scale: 1,
    rotation: 0,
  });
  const [splitSettings, setSplitSettings] = useState<SplitSettings>({
    splitPosition: 0.5,
  });
  const [blendMode, setBlendMode] = useState<BlendMode>("normal");
  const [transparencies, setTransparencies] = useState<ImageTransparency[]>([]);
  const [canvasSettings, setCanvasSettings] = useState<CanvasSettingsData>({
    width: 1200,
    height: 800,
    backgroundColor: "#ffffff",
  });
  const [visualEffects, setVisualEffects] = useState<VisualEffectsData>({
    borderWidth: 0,
    borderColor: "#000000",
    cornerRadius: 0,
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    shadowColor: "#000000",
    margin: 20,
  });
  const [imageTransforms, setImageTransforms] = useState<ImageTransformData[]>([]);
  const [filterSettings, setFilterSettings] = useState<FilterSettings>({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
    hueRotate: 0,
    grayscale: 0,
    sepia: 0,
    invert: 0,
  });

  // Project management state
  const [currentProjectId, setCurrentProjectId] = useState<Id<"projects"> | null>(null);
  const [currentProjectName, setCurrentProjectName] = useState("");
  const [projectsDialogOpen, setProjectsDialogOpen] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);

  // Load project data if we have a project ID
  const projectData = useQuery(
    api.projects.get,
    currentProjectId ? { projectId: currentProjectId } : "skip"
  );

  // Load project when projectData is available
  useEffect(() => {
    if (!projectData) return;

    // Load images
    const loadedImages: UploadedImage[] = projectData.images.map((img, index) => {
      const imageUrl = projectData.imageUrls?.[index]?.url || "";
      return {
        file: new File([], "loaded-image"),
        preview: imageUrl,
        storageId: img.storageId,
        order: img.order,
      };
    });
    setImages(loadedImages);

    // Load settings
    const settings = projectData.settings;
    setLayout(settings.layout as LayoutType);
    setCanvasSettings({
      width: settings.canvasWidth,
      height: settings.canvasHeight,
      backgroundColor: settings.backgroundColor,
    });

    if (settings.blendMode) setBlendMode(settings.blendMode as BlendMode);
    if (settings.overlaySettings) setOverlaySettings(settings.overlaySettings);
    if (settings.splitSettings) setSplitSettings(settings.splitSettings);
    if (settings.transparencies) setTransparencies(settings.transparencies);
    if (settings.visualEffects) setVisualEffects(settings.visualEffects);
    if (settings.imageTransforms) setImageTransforms(settings.imageTransforms);
    if (settings.filters) setFilterSettings(settings.filters);

    toast.success("Project loaded");
  }, [projectData]);

  const generateProjectData = () => {
    return {
      images: images
        .filter((img) => img.storageId)
        .map((img) => ({
          storageId: img.storageId as Id<"_storage">,
          order: img.order,
        })),
      settings: {
        layout,
        canvasWidth: canvasSettings.width,
        canvasHeight: canvasSettings.height,
        backgroundColor: canvasSettings.backgroundColor,
        blendMode,
        overlaySettings,
        splitSettings,
        transparencies,
        visualEffects,
        imageTransforms,
        filters: filterSettings,
      },
    };
  };

  const handleSaveProject = (projectId: Id<"projects">, name: string) => {
    setCurrentProjectId(projectId);
    setCurrentProjectName(name);
  };

  const handleLoadProject = (projectId: Id<"projects">) => {
    setCurrentProjectId(projectId);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link to="/">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5" />
              <h1 className="text-lg font-bold">Image Fusion Studio</h1>
            </div>
            {currentProjectName && (
              <span className="text-sm text-muted-foreground">
                • {currentProjectName}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <AdminLink />
            <Button
              variant="outline"
              size="sm"
              onClick={() => setProjectsDialogOpen(true)}
            >
              <FolderOpen className="h-4 w-4 mr-2" />
              Projects
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSaveDialogOpen(true)}
            >
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => setExportDialogOpen(true)}
              disabled={images.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-[350px,1fr] gap-6">
          {/* Left Sidebar - Controls */}
          <aside className="space-y-6">
            <SubscriptionBanner />

            <ImageUpload
              onImagesChange={setImages}
              maxImages={3}
            />

            <LayoutSelector
              selectedLayout={layout}
              onLayoutChange={setLayout}
              imageCount={images.length}
            />

            {/* Canvas Settings */}
            {images.length >= 1 && (
              <CanvasSettings
                settings={canvasSettings}
                onChange={setCanvasSettings}
              />
            )}

            {/* Visual Effects */}
            {images.length >= 1 && (
              <VisualEffects
                settings={visualEffects}
                onChange={setVisualEffects}
              />
            )}

            {/* Image Transform */}
            {images.length >= 1 && (
              <ImageTransform
                imageCount={images.length}
                transforms={imageTransforms}
                onChange={setImageTransforms}
              />
            )}

            {/* Overlay Controls */}
            {layout === "overlay" && images.length >= 2 && (
              <OverlayControls
                settings={overlaySettings}
                onChange={setOverlaySettings}
              />
            )}

            {/* Split View Controls */}
            {layout === "split" && images.length >= 2 && (
              <SplitControls
                settings={splitSettings}
                onChange={setSplitSettings}
              />
            )}

            {/* Blend Mode */}
            {images.length >= 2 && (
              <BlendModeSelector
                blendMode={blendMode}
                onChange={setBlendMode}
              />
            )}

            {/* Transparency Controls */}
            {images.length >= 1 && (
              <TransparencyControls
                imageCount={images.length}
                transparencies={transparencies}
                onChange={setTransparencies}
              />
            )}

            {/* Filters */}
            {images.length >= 1 && (
              <Filters
                settings={filterSettings}
                onChange={setFilterSettings}
              />
            )}

            {images.length >= 2 && (
              <div className="pt-4 space-y-2">
                <Button
                  className="w-full"
                  onClick={() => setExportDialogOpen(true)}
                  disabled={images.length === 0}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Image
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Undo/redo coming in next features!
                </p>
              </div>
            )}
          </aside>

          {/* Right Side - Canvas */}
          <main>
            <Canvas
              images={images}
              layout={layout}
              canvasSettings={canvasSettings}
              visualEffects={visualEffects}
              imageTransforms={imageTransforms}
              filterSettings={filterSettings}
              overlaySettings={overlaySettings}
              splitSettings={splitSettings}
              blendMode={blendMode}
              transparencies={transparencies}
            />
          </main>
        </div>
      </div>

      {/* Dialogs */}
      <ProjectsDialog
        open={projectsDialogOpen}
        onOpenChange={setProjectsDialogOpen}
        onLoadProject={handleLoadProject}
      />
      
      <SaveProjectDialog
        open={saveDialogOpen}
        onOpenChange={setSaveDialogOpen}
        currentProjectId={currentProjectId}
        currentProjectName={currentProjectName}
        onSave={handleSaveProject}
        generateProjectData={generateProjectData}
      />

      <ExportDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        images={images}
        layout={layout}
        canvasSettings={canvasSettings}
        visualEffects={visualEffects}
        imageTransforms={imageTransforms}
        filterSettings={filterSettings}
        overlaySettings={overlaySettings}
        splitSettings={splitSettings}
        blendMode={blendMode}
        transparencies={transparencies}
        projectName={currentProjectName || "image-fusion"}
      />
    </div>
  );
}

export default function EditorPage() {
  return (
    <>
      <Unauthenticated>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center space-y-6 max-w-md">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <Layers className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Sign in to continue</h2>
              <p className="text-muted-foreground mt-2">
                You need to be signed in to use the Image Fusion Studio editor
              </p>
            </div>
            <SignInButton size="lg" />
            <Button variant="ghost" asChild>
              <Link to="/">Back to Home</Link>
            </Button>
          </div>
        </div>
      </Unauthenticated>

      <AuthLoading>
        <div className="min-h-screen flex items-center justify-center">
          <div className="space-y-4 w-full max-w-md px-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </AuthLoading>

      <Authenticated>
        <EditorInner />
      </Authenticated>
    </>
  );
}
