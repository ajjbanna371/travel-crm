import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CustomizationApproveDialog } from "./customization-approve-dialog";
import { CustomizationModifyDialog } from "./customization-modify-dialog";
import { CustomizationRejectDialog } from "./customization-reject-dialog";

export function CustomizationReviewForm({ customization }: { customization: any }) {
  return (
    <Card id="review" className="rounded-xl">
      <CardHeader><CardTitle>Admin review</CardTitle></CardHeader>
      <CardContent className="grid gap-4 lg:grid-cols-3">
        <CustomizationApproveDialog customizationId={customization.id} />
        <CustomizationModifyDialog customizationId={customization.id} requestDetails={customization.requestDetails ?? {}} />
        <CustomizationRejectDialog customizationId={customization.id} />
      </CardContent>
    </Card>
  );
}
