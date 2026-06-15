"use client";
import { UserCog } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { assignBookingAction } from "../bookings.actions";

type Option = { id: string; name: string; mobile?: string; status?: string; number?: string };

export function BookingAssignmentDialog({
  bookingId,
  bookingNumber,
  assignedDriverId,
  assignedVehicleId,
  assignedStaffId,
  drivers,
  vehicles,
  staff,
  triggerClassName
}: {
  bookingId: string;
  bookingNumber: string;
  assignedDriverId?: string | null;
  assignedVehicleId?: string | null;
  assignedStaffId?: string | null;
  drivers: Option[];
  vehicles: Option[];
  staff: { id: string; name: string }[];
  triggerClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function submit(formData: FormData) {
      setPending(true);
      try {
      const result = await assignBookingAction(formData);
        if (!result.success) {
          toast.error(result.error ?? "Failed to update booking assignment.");
          return;
      }
      toast.success(result.message ?? "Booking assignment updated.");
      setOpen(false);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Button size="icon" variant="outline" className={triggerClassName} title="Assign booking" aria-label="Assign booking" onClick={() => setOpen(true)}>
        <UserCog className="h-4 w-4" />
      </Button>
      <Modal open={open} onOpenChange={setOpen} title={`Assign booking ${bookingNumber}`}>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void submit(new FormData(event.currentTarget));
          }}
        >
          <input type="hidden" name="id" value={bookingId} />
          <div className="space-y-2">
            <label className="text-sm font-medium">Driver</label>
            <Select name="assignedDriverId" defaultValue={assignedDriverId ?? ""}>
              <option value="">Unassigned</option>
              {drivers.map((driver) => (
                <option key={driver.id} value={driver.id}>
                  {driver.name}
                  {driver.mobile ? ` - ${driver.mobile}` : ""}
                  {driver.status ? ` - ${driver.status}` : ""}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Vehicle</label>
            <Select name="assignedVehicleId" defaultValue={assignedVehicleId ?? ""}>
              <option value="">Unassigned</option>
              {vehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.name}
                  {vehicle.number ? ` - ${vehicle.number}` : ""}
                  {vehicle.status ? ` - ${vehicle.status}` : ""}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Assigned staff</label>
            <Select name="assignedStaffId" defaultValue={assignedStaffId ?? ""}>
              <option value="">Unassigned</option>
              {staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving..." : "Save assignment"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
