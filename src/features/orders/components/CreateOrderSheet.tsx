import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Loader2,
  Minus,
  PackagePlus,
  Plus,
  ShoppingBag,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { useProviderAddons } from "@/features/events/hooks/event.hook";
import type { EventDepartureListResponse } from "@/features/events/interface/event.type";
import { useOrderCreate } from "@/features/orders/hooks/order.hook";
import {
  EventCheckoutType,
  type CheckoutAddonSchemaType,
  type CheckoutEventSchemaType,
} from "@/features/orders/interface/order.schema";
import type { CreateOrderResponse } from "@/features/orders/interface/order.type";
import {
  formatDateRange,
  formatRupiah,
} from "@/features/orders/components/OrderStatusBadge";
import { getCurrentAccountId } from "@/utils/token";

interface NormalizedAddon {
  id: number;
  name: string;
  price: number;
  description?: string;
}

interface CreateOrderSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eventName: string;
  providerId: string;
  providerName: string;
  departure: EventDepartureListResponse;
  onOrderCreated: (order: CreateOrderResponse) => void;
}

export function CreateOrderSheet({
  open,
  onOpenChange,
  eventName,
  providerId,
  providerName,
  departure,
  onOrderCreated,
}: CreateOrderSheetProps) {
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [selectedAddons, setSelectedAddons] = useState<Record<number, number>>(
    {},
  );

  const createOrderMutation = useOrderCreate();

  const needsAddonHydration = useMemo(() => {
    if (!departure.addons || departure.addons.length === 0) return false;
    return departure.addons.some(
      (item) => typeof item === "number" || typeof item === "string",
    );
  }, [departure.addons]);

  const { data: providerAddonsRes } = useProviderAddons(providerId, {
    enabled: open && Boolean(providerId) && needsAddonHydration,
  });

  useEffect(() => {
    if (open) {
      setQuantity(1);
      setMessage("");
      setSelectedAddons({});
    }
  }, [open, departure.id]);

  const normalizedAddons: NormalizedAddon[] = useMemo(() => {
    if (!departure.addons || !Array.isArray(departure.addons)) return [];

    const catalog = providerAddonsRes?.data || [];
    const results: NormalizedAddon[] = [];

    for (const item of departure.addons) {
      if (typeof item === "number" || typeof item === "string") {
        const idNum = Number(item);
        const found = catalog.find((a) => a.id === idNum);
        results.push({
          id: idNum,
          name: found?.name || `Addon #${idNum}`,
          price: Number(found?.price || 0),
          description: found?.description,
        });
      } else if (typeof item === "object" && item !== null) {
        const idNum = Number(item.id);
        if (!Number.isNaN(idNum)) {
          results.push({
            id: idNum,
            name: item.name || `Addon #${idNum}`,
            price: Number(item.price || 0),
            description: item.description,
          });
        }
      }
    }

    return results;
  }, [departure.addons, providerAddonsRes?.data]);

  const maxSeats = Math.max(1, departure.seatAvailable || 1);
  const unitPrice = Number(departure.price || 0);
  const ticketSubtotal = unitPrice * quantity;

  const addonsSubtotal = useMemo(() => {
    return Object.entries(selectedAddons).reduce((sum, [idStr, qty]) => {
      const addon = normalizedAddons.find((a) => a.id === Number(idStr));
      return sum + (addon ? addon.price * qty : 0);
    }, 0);
  }, [selectedAddons, normalizedAddons]);

  const estimatedSubtotal = ticketSubtotal + addonsSubtotal;
  const selectedAddonCount = Object.values(selectedAddons).filter(
    (q) => q > 0,
  ).length;

  const toggleAddon = (addonId: number) => {
    setSelectedAddons((prev) => {
      const next = { ...prev };
      if (next[addonId]) {
        delete next[addonId];
      } else {
        next[addonId] = 1;
      }
      return next;
    });
  };

  const updateAddonQty = (addonId: number, qty: number) => {
    setSelectedAddons((prev) => {
      const next = { ...prev };
      if (qty <= 0) {
        delete next[addonId];
      } else {
        next[addonId] = qty;
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const accountId = getCurrentAccountId();
    if (!accountId) {
      toast.error("Sesi akun tidak ditemukan. Silakan login kembali.");
      return;
    }

    const items: Array<CheckoutEventSchemaType | CheckoutAddonSchemaType> = [
      {
        type: EventCheckoutType.EVENT,
        eventDepartureId: departure.id,
        quantity,
        message: message.trim() || undefined,
      },
    ];

    for (const [idStr, qty] of Object.entries(selectedAddons)) {
      if (qty > 0) {
        items.push({
          type: EventCheckoutType.ADDON,
          eventDepartureId: departure.id,
          addonId: Number(idStr),
          quantity: qty,
        });
      }
    }

    try {
      const res = await createOrderMutation.mutateAsync({
        accountId,
        items,
      });

      if (res?.data) {
        onOpenChange(false);
        onOrderCreated(res.data);
      }
    } catch {
      // Handled in mutation hook
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="max-w-md mx-auto rounded-t-3xl bg-white border-t border-[#E7ECF0] p-0 max-h-[90vh] flex flex-col"
      >
        <form
          onSubmit={handleSubmit}
          className="flex flex-col max-h-[90vh] overflow-hidden"
        >
          <SheetHeader className="px-5 pt-5 pb-3 border-b border-[#E7ECF0] shrink-0 text-left">
            <SheetTitle className="text-base font-extrabold text-[#172B3A] flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#123B5D]" />
              Konfirmasi Pesanan Kursi
            </SheetTitle>
            <SheetDescription className="text-xs text-[#7B8794]">
              {eventName} • {providerName}
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 text-xs">
            {/* Departure Summary */}
            <div className="p-3.5 rounded-2xl bg-[#F7F9FC] border border-[#E7ECF0] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#123B5D] flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5 text-[#2878A5]" />
                  {formatDateRange(departure.startDate, departure.endDate)}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EBF3F8] text-[#123B5D]">
                  {departure.tripType.replace(/_/g, " ")}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#7B8794]">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#F4A340]" />
                  Tersedia{" "}
                  <strong className="text-[#172B3A]">
                    {departure.seatAvailable}
                  </strong>{" "}
                  kursi
                </span>
                <span className="font-extrabold text-[#123B5D]">
                  {formatRupiah(unitPrice)} / kursi
                </span>
              </div>
            </div>

            {/* Seat Quantity */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-[#E7ECF0]">
              <div>
                <span className="font-bold text-[#172B3A] block">
                  Jumlah Kursi (Pax)
                </span>
                <span className="text-[10px] text-[#7B8794]">
                  Maksimal {maxSeats} kursi tersedia
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="w-8 h-8 rounded-lg bg-[#F7F9FC] border border-[#E7ECF0] text-[#172B3A] flex items-center justify-center disabled:opacity-40"
                  aria-label="Kurangi kursi"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-extrabold text-sm w-5 text-center text-[#172B3A]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxSeats, q + 1))}
                  disabled={quantity >= maxSeats}
                  className="w-8 h-8 rounded-lg bg-[#123B5D] text-white flex items-center justify-center disabled:opacity-40"
                  aria-label="Tambah kursi"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Optional Addons */}
            {normalizedAddons.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-white border border-[#E7ECF0] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#172B3A] flex items-center gap-1.5">
                    <PackagePlus className="w-4 h-4 text-[#2878A5]" />
                    Fasilitas Tambahan (Addon)
                  </span>
                  <span className="text-[10px] text-[#7B8794]">
                    {selectedAddonCount > 0
                      ? `${selectedAddonCount} dipilih`
                      : "Opsional"}
                  </span>
                </div>

                <div className="divide-y divide-[#E7ECF0]">
                  {normalizedAddons.map((addon) => {
                    const qty = selectedAddons[addon.id] || 0;
                    const isChecked = qty > 0;
                    return (
                      <div
                        key={addon.id}
                        className="py-2.5 flex items-center justify-between gap-2 first:pt-1 last:pb-1"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <Checkbox
                            id={`mobile-addon-${addon.id}`}
                            checked={isChecked}
                            onCheckedChange={() => toggleAddon(addon.id)}
                            className="mt-0.5"
                          />
                          <label
                            htmlFor={`mobile-addon-${addon.id}`}
                            className="cursor-pointer min-w-0"
                          >
                            <span className="font-semibold text-[#172B3A] block truncate">
                              {addon.name}
                            </span>
                            <span className="text-[11px] font-bold text-[#2E9D70]">
                              +{formatRupiah(addon.price)} / unit
                            </span>
                            {addon.description && (
                              <span className="text-[10px] text-[#7B8794] line-clamp-1 block">
                                {addon.description}
                              </span>
                            )}
                          </label>
                        </div>

                        {isChecked && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => updateAddonQty(addon.id, qty - 1)}
                              className="w-6 h-6 rounded-md bg-[#F7F9FC] border border-[#E7ECF0] flex items-center justify-center"
                              aria-label={`Kurangi ${addon.name}`}
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-bold w-4 text-center">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateAddonQty(addon.id, qty + 1)}
                              className="w-6 h-6 rounded-md bg-[#123B5D] text-white flex items-center justify-center"
                              aria-label={`Tambah ${addon.name}`}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Notes */}
            <div className="space-y-1">
              <label
                htmlFor="order-note"
                className="font-bold text-[#172B3A] text-[11px]"
              >
                Catatan untuk Penyelenggara (Opsional)
              </label>
              <Textarea
                id="order-note"
                rows={2}
                maxLength={255}
                placeholder="Misal: Ukuran helm/jaket, alergi makanan, atau titik jemput..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="bg-[#F7F9FC] border-[#E7ECF0] text-xs rounded-xl"
              />
            </div>

            {/* Price Breakdown */}
            <div className="p-3.5 rounded-2xl bg-[#EBF3F8] border border-[#2878A5]/25 space-y-1.5">
              <div className="flex justify-between text-[#172B3A]">
                <span>Tiket ({quantity}x)</span>
                <span className="font-semibold">
                  {formatRupiah(ticketSubtotal)}
                </span>
              </div>
              {addonsSubtotal > 0 && (
                <div className="flex justify-between text-[#2E9D70]">
                  <span>Addon ({selectedAddonCount} item)</span>
                  <span className="font-semibold">
                    +{formatRupiah(addonsSubtotal)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#2878A5]/20 text-sm font-extrabold text-[#123B5D]">
                <span>Estimasi Subtotal</span>
                <span>{formatRupiah(estimatedSubtotal)}</span>
              </div>
              <p className="text-[10px] text-[#7B8794]">
                * Pajak layanan akan dihitung otomatis oleh sistem saat order
                dibuat.
              </p>
            </div>
          </div>

          <SheetFooter className="px-5 py-3.5 border-t border-[#E7ECF0] bg-white shrink-0 flex-row gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 h-11 rounded-xl text-xs border-[#E7ECF0] text-[#7B8794]"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={
                createOrderMutation.isPending || departure.seatAvailable <= 0
              }
              className="flex-[1.5] h-11 rounded-xl text-xs bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-bold shadow-md gap-1.5"
            >
              {createOrderMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                "Buat Pesanan & Bayar"
              )}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
