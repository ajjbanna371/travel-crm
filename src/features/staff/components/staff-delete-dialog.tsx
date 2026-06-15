"use client";
import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { deleteStaffAction } from "../staff.actions";
export function StaffDeleteDialog({ staffId }: { staffId: string }) { const [open,setOpen]=useState(false); const [pending,startTransition]=useTransition(); return <><Button size="sm" variant="danger" onClick={()=>setOpen(true)}><Trash2 className="h-4 w-4" /> Delete</Button><Modal open={open} onOpenChange={setOpen} title="Delete staff" description="This staff user will be deactivated and archived."><div className="flex justify-end gap-2"><Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button><Button variant="danger" disabled={pending} onClick={()=>startTransition(async()=>{const fd=new FormData();fd.set("id",staffId);const r=await deleteStaffAction(fd);r.success?toast.success(r.message):toast.error(r.error);setOpen(false);})}>Delete</Button></div></Modal></>; }
