import { useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useOrderCancel } from "@/features/orders/hooks/order.hook";
import { orderCancelFormSchema } from "@/features/orders/interface/order.schema";

const QUICK_REASONS = [
  "Ingin mengubah jadwal atau jumlah kursi",
  "Salah memilih paket / addon tambahan",
  "Berhalangan hadir pada tanggal tersebut",
];

interface CancelOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderId: string;
  orderNumber: string;
}

export function CancelOrderDialog({
  open,
  onOpenChange,
  orderId,
  orderNumber,
}: CancelOrderDialogProps) {
  const [reason, setReason] = useState("");
  const cancelMutation = useOrderCancel(orderId);

  const handleConfirm = async () => {
    const parsed = orderCancelFormSchema.safeParse({ orderId, reason });
    if (!parsed.success) {
      toast.error(
        parsed.error.issues[0]?.message ||
          "Harap isi alasan pembatalan minimal 3 karakter.",
      );
      return;
    }

    try {
      await cancelMutation.mutateAsync({
        orderId,
        payload: parsed.data,
      });
      setReason("");
      onOpenChange(false);
    } catch {
      // Handled by hook
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border-[#E7ECF0] text-[#172B3A] max-w-sm mx-auto rounded-3xl p-5 shadow-2xl">
        <DialogHeader className="text-center pb-2">
          <div className="mx-auto w-10 h-10 rounded-2xl bg-rose-50 text-[#D9534F] flex items-center justify-center mb-2">
            <AlertCircle className="w-6 h-6" />
          </div>
          <DialogTitle className="text-base font-bold text-[#172B3A]">
            Batalkan Pesanan #{orderNumber}?
          </DialogTitle>
          <DialogDescription className="text-xs text-[#7B8794]">
            Pesanan yang dibatalkan tidak dapat diaktifkan kembali. Anda dapat
            membuat pesanan baru kapan saja.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-1 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_REASONS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setReason(item)}
                className={`text-[10px] px-2.5 py-1 rounded-full border text-left transition-colors ${
                  reason === item
                    ? "bg-[#123B5D] text-white border-[#123B5D]"
                    : "bg-[#F7F9FC] text-[#7B8794] border-[#E7ECF0] hover:text-[#172B3A]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-[#172B3A]">
              Alasan Pembatalan <span className="text-[#D9534F]">*</span>
            </label>
            <Textarea
              rows={3}
              maxLength={255}
              placeholder="Tuliskan alasan pembatalan..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="bg-[#F7F9FC] border-[#E7ECF0] text-xs rounded-xl"
            />
          </div>
        </div>

        <DialogFooter className="flex flex-row gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1 text-xs border-[#E7ECF0] text-[#7B8794] rounded-xl"
          >
            Kembali
          </Button>
          <Button
            type="button"
            disabled={cancelMutation.isPending}
            onClick={handleConfirm}
            className="flex-1 text-xs bg-[#D9534F] hover:bg-[#c94541] text-white font-bold rounded-xl gap-1.5"
          >
            {cancelMutation.isPending && (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            )}
            Konfirmasi Batal
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
