import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, Crown, Zap } from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { toast } from "sonner";
import { useState } from "react";

interface UpgradeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function UpgradeDialog({
  open,
  onOpenChange,
}: UpgradeDialogProps) {
  const [isUpgrading, setIsUpgrading] = useState(false);
  const upgradeToPremium = useMutation(api.subscriptions.upgradeToPremium);

  const handleUpgrade = async () => {
    setIsUpgrading(true);
    try {
      // In a real app, this would redirect to a payment page
      // For demo purposes, we'll just upgrade immediately
      await upgradeToPremium();
      toast.success("Upgraded to premium!");
      onOpenChange(false);
    } catch (error) {
      console.error("Upgrade error:", error);
      toast.error("Failed to upgrade");
    } finally {
      setIsUpgrading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Crown className="h-6 w-6 text-primary" />
            Upgrade to Premium
          </DialogTitle>
          <DialogDescription>
            Unlock unlimited exports and remove watermarks
          </DialogDescription>
        </DialogHeader>

        <div className="grid md:grid-cols-2 gap-6 my-6">
          {/* Free Tier */}
          <div className="border rounded-lg p-6 space-y-4">
            <div>
              <h3 className="font-semibold text-lg mb-1">Free</h3>
              <div className="text-3xl font-bold">$0</div>
              <p className="text-sm text-muted-foreground">per month</p>
            </div>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <span className="text-sm">10 exports per month</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <span className="text-sm">All layouts and effects</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <span className="text-sm">Project management</span>
              </li>
              <li className="flex items-start gap-2 opacity-50">
                <span className="text-sm">❌ Watermark on exports</span>
              </li>
            </ul>
          </div>

          {/* Premium Tier */}
          <div className="border-2 border-primary rounded-lg p-6 space-y-4 bg-gradient-to-br from-primary/5 to-primary/10 relative overflow-hidden">
            <div className="absolute top-3 right-3">
              <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full font-medium">
                Popular
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1 flex items-center gap-2">
                Premium
                <Crown className="h-5 w-5 text-primary" />
              </h3>
              <div className="text-3xl font-bold">$9.99</div>
              <p className="text-sm text-muted-foreground">per month</p>
            </div>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span className="text-sm font-medium">
                  Unlimited exports
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span className="text-sm font-medium">
                  No watermarks
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span className="text-sm">All layouts and effects</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span className="text-sm">Priority support</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span className="text-sm">Early access to new features</span>
              </li>
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Maybe Later
          </Button>
          <Button onClick={handleUpgrade} disabled={isUpgrading}>
            {isUpgrading ? (
              "Upgrading..."
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Upgrade Now
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
