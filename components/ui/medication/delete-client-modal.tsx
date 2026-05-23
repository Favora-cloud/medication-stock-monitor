"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Client } from "@/types/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type DeleteClientModalProps = {
  client: Client;
};

export function DeleteClientModal({ client }: DeleteClientModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleDeleteClient() {
    setLoading(true);

    const { error } = await supabase
      .from("clients")
      .delete()
      .eq("id", client.id);

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Client deleted successfully");
    setOpen(false);
    router.push("/");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive" className="h-10 px-4 text-base font-medium">
          <Trash2 className="mr-2 h-4 w-4" />
          Delete Client
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[500px] rounded-2xl p-7">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-slate-900">
            Delete Client
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-5">
          <p className="text-base text-slate-600">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-slate-900">
              {client.full_name}
            </span>
            ? This will also remove their medications and medication order logs.
          </p>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="h-12 flex-1 text-base font-medium"
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              onClick={handleDeleteClient}
              disabled={loading}
              className="h-12 flex-1 text-base font-medium"
            >
              {loading ? "Deleting..." : "Delete Client"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}