import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Wand2 } from "lucide-react";

export interface FilterSettings {
  brightness: number; // 0-200, default 100
  contrast: number; // 0-200, default 100
  saturation: number; // 0-200, default 100
  blur: number; // 0-20, default 0
  hueRotate: number; // 0-360, default 0
  grayscale: number; // 0-100, default 0
  sepia: number; // 0-100, default 0
  invert: number; // 0-100, default 0
}

interface FiltersProps {
  settings: FilterSettings;
  onChange: (settings: FilterSettings) => void;
}

export default function Filters({ settings, onChange }: FiltersProps) {
  const handleChange = (key: keyof FilterSettings, value: number) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wand2 className="h-4 w-4" />
          Filters & Enhancements
        </CardTitle>
        <CardDescription>Adjust image filters and color enhancements</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Brightness */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Brightness</Label>
            <span className="text-sm text-muted-foreground">{settings.brightness}%</span>
          </div>
          <Slider
            value={[settings.brightness]}
            onValueChange={([value]) => handleChange("brightness", value)}
            min={0}
            max={200}
            step={1}
          />
        </div>

        {/* Contrast */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Contrast</Label>
            <span className="text-sm text-muted-foreground">{settings.contrast}%</span>
          </div>
          <Slider
            value={[settings.contrast]}
            onValueChange={([value]) => handleChange("contrast", value)}
            min={0}
            max={200}
            step={1}
          />
        </div>

        {/* Saturation */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Saturation</Label>
            <span className="text-sm text-muted-foreground">{settings.saturation}%</span>
          </div>
          <Slider
            value={[settings.saturation]}
            onValueChange={([value]) => handleChange("saturation", value)}
            min={0}
            max={200}
            step={1}
          />
        </div>

        {/* Blur */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Blur</Label>
            <span className="text-sm text-muted-foreground">{settings.blur}px</span>
          </div>
          <Slider
            value={[settings.blur]}
            onValueChange={([value]) => handleChange("blur", value)}
            min={0}
            max={20}
            step={0.5}
          />
        </div>

        {/* Hue Rotate */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Hue Rotation</Label>
            <span className="text-sm text-muted-foreground">{settings.hueRotate}°</span>
          </div>
          <Slider
            value={[settings.hueRotate]}
            onValueChange={([value]) => handleChange("hueRotate", value)}
            min={0}
            max={360}
            step={1}
          />
        </div>

        {/* Grayscale */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Grayscale</Label>
            <span className="text-sm text-muted-foreground">{settings.grayscale}%</span>
          </div>
          <Slider
            value={[settings.grayscale]}
            onValueChange={([value]) => handleChange("grayscale", value)}
            min={0}
            max={100}
            step={1}
          />
        </div>

        {/* Sepia */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Sepia</Label>
            <span className="text-sm text-muted-foreground">{settings.sepia}%</span>
          </div>
          <Slider
            value={[settings.sepia]}
            onValueChange={([value]) => handleChange("sepia", value)}
            min={0}
            max={100}
            step={1}
          />
        </div>

        {/* Invert */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Invert</Label>
            <span className="text-sm text-muted-foreground">{settings.invert}%</span>
          </div>
          <Slider
            value={[settings.invert]}
            onValueChange={([value]) => handleChange("invert", value)}
            min={0}
            max={100}
            step={1}
          />
        </div>
      </CardContent>
    </Card>
  );
}
