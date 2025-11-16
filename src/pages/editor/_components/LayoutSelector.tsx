import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type LayoutType = "horizontal" | "vertical" | "grid";

interface LayoutSelectorProps {
  selectedLayout: LayoutType;
  onLayoutChange: (layout: LayoutType) => void;
  imageCount: number;
}

const layouts = [
  {
    id: "horizontal" as LayoutType,
    name: "Side by Side",
    description: "Place images horizontally",
    minImages: 2,
    icon: (
      <div className="flex gap-1 h-8">
        <div className="flex-1 bg-primary/20 rounded" />
        <div className="flex-1 bg-primary/20 rounded" />
      </div>
    ),
  },
  {
    id: "vertical" as LayoutType,
    name: "Top to Bottom",
    description: "Stack images vertically",
    minImages: 2,
    icon: (
      <div className="flex flex-col gap-1 h-8">
        <div className="flex-1 bg-primary/20 rounded" />
        <div className="flex-1 bg-primary/20 rounded" />
      </div>
    ),
  },
  {
    id: "grid" as LayoutType,
    name: "Grid",
    description: "Arrange in a grid layout",
    minImages: 2,
    icon: (
      <div className="grid grid-cols-2 gap-1 h-8">
        <div className="bg-primary/20 rounded" />
        <div className="bg-primary/20 rounded" />
        <div className="bg-primary/20 rounded col-span-2" />
      </div>
    ),
  },
];

export default function LayoutSelector({
  selectedLayout,
  onLayoutChange,
  imageCount,
}: LayoutSelectorProps) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold">Layout</h3>
        <p className="text-sm text-muted-foreground">
          Choose how to arrange your images
        </p>
      </div>

      <div className="grid gap-3">
        {layouts.map((layout) => {
          const isDisabled = imageCount < layout.minImages;
          const isSelected = selectedLayout === layout.id;

          return (
            <Card
              key={layout.id}
              className={cn(
                "cursor-pointer transition-all hover:border-primary/50",
                isSelected && "border-primary bg-primary/5",
                isDisabled && "opacity-50 cursor-not-allowed"
              )}
              onClick={() => !isDisabled && onLayoutChange(layout.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="w-16 flex-shrink-0">{layout.icon}</div>
                  <div className="flex-1">
                    <div className="font-medium">{layout.name}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {layout.description}
                    </p>
                  </div>
                  {isSelected && (
                    <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                      <svg
                        className="h-3 w-3 text-primary-foreground"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={3}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export type { LayoutType };
