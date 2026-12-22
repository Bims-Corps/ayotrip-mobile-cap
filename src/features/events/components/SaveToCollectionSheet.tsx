import { useEffect, useState } from "react";
import { Bookmark, Check, FolderPlus, Loader2, Plus } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useAddEventToCollection,
  useCreateEventCollection,
  useEventCollections,
  useRemoveEventFromCollection,
} from "@/features/events/hooks/event.hook";
import { formatUrlServer } from "@/utils/helper";

interface SaveToCollectionSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eventId: string;
  eventName: string;
}

export function SaveToCollectionSheet({
  open,
  onOpenChange,
  eventId,
  eventName,
}: SaveToCollectionSheetProps) {
  const { data: collectionsRes, isLoading } = useEventCollections(
    { page: 1, limit: 50, sort: "desc", eventId },
    { enabled: open },
  );

  const createMutation = useCreateEventCollection();
  const addMutation = useAddEventToCollection();
  const removeMutation = useRemoveEventFromCollection();

  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setIsCreating(false);
      setTitle("");
      setDescription("");
      setPendingId(null);
    }
  }, [open]);

  const collections = collectionsRes?.data || [];

  const handleToggle = async (collectionId: string, isSaved: boolean) => {
    setPendingId(collectionId);
    try {
      if (isSaved) {
        await removeMutation.mutateAsync({ collectionId, eventId });
      } else {
        await addMutation.mutateAsync({ collectionId, eventId });
      }
    } finally {
      setPendingId(null);
    }
  };

  const handleCreateAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    try {
      const created = await createMutation.mutateAsync({
        title: trimmed,
        description: description.trim() || undefined,
      });
      await addMutation.mutateAsync({
        collectionId: created.data.id,
        eventId,
      });
      setTitle("");
      setDescription("");
      setIsCreating(false);
    } catch {
      // Handled by hook
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="max-w-md mx-auto rounded-t-3xl bg-white border-[#E7ECF0] p-5 max-h-[82vh] flex flex-col"
      >
        <SheetHeader className="text-left pb-3 border-b border-[#E7ECF0]">
          <SheetTitle className="text-sm font-extrabold text-[#172B3A] flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[#123B5D]" />
            Simpan ke Koleksi
          </SheetTitle>
          <SheetDescription className="text-xs text-[#7B8794] line-clamp-1">
            Pilih direktori untuk &ldquo;{eventName}&rdquo;
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {isLoading ? (
            <div className="py-8 flex items-center justify-center gap-2 text-xs text-[#7B8794]">
              <Loader2 className="w-4 h-4 animate-spin text-[#123B5D]" />
              <span>Memuat direktori koleksi...</span>
            </div>
          ) : collections.length === 0 && !isCreating ? (
            <div className="p-5 rounded-2xl border border-dashed border-[#E7ECF0] text-center space-y-2.5">
              <FolderPlus className="w-8 h-8 text-[#7B8794] mx-auto" />
              <p className="text-xs font-bold text-[#172B3A]">
                Belum Ada Direktori Koleksi
              </p>
              <p className="text-[11px] text-[#7B8794]">
                Buat direktori pertama untuk mengelompokkan event wisata pilihan
                Anda.
              </p>
              <Button
                type="button"
                size="sm"
                onClick={() => setIsCreating(true)}
                className="bg-[#123B5D] text-white rounded-xl text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Buat Koleksi Baru
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {collections.map((col) => {
                const isSaved =
                  col.containsEvent ?? col.eventIds?.includes(eventId) ?? false;
                const isBusy = pendingId === col.id;
                const cover = col.previewImages?.[0]
                  ? formatUrlServer(col.previewImages[0])
                  : "";

                return (
                  <button
                    key={col.id}
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggle(col.id, isSaved)}
                    className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl border text-left transition-colors ${
                      isSaved
                        ? "border-[#123B5D]/40 bg-[#EBF3F8]"
                        : "border-[#E7ECF0] bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Checkbox checked={isSaved} tabIndex={-1} />
                      <div className="w-10 h-10 rounded-xl bg-[#F7F9FC] border border-[#E7ECF0] overflow-hidden shrink-0 flex items-center justify-center">
                        {cover ? (
                          <img
                            src={cover}
                            alt={col.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Bookmark className="w-4 h-4 text-[#7B8794]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#172B3A] truncate">
                          {col.title}
                        </p>
                        <p className="text-[11px] text-[#7B8794]">
                          {col.itemCount} event tersimpan
                        </p>
                      </div>
                    </div>

                    {isBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#123B5D] shrink-0" />
                    ) : isSaved ? (
                      <Check className="w-4 h-4 text-[#123B5D] shrink-0" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}

          {isCreating ? (
            <form
              onSubmit={handleCreateAndSave}
              className="p-3.5 rounded-2xl bg-[#F7F9FC] border border-[#E7ECF0] space-y-2.5"
            >
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Nama koleksi (mis. Liburan Akhir Tahun)"
                maxLength={255}
                className="bg-white border-[#E7ECF0] text-xs h-10 rounded-xl"
                required
              />
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Deskripsi opsional..."
                maxLength={1000}
                rows={2}
                className="bg-white border-[#E7ECF0] text-xs rounded-xl"
              />
              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsCreating(false)}
                  className="text-xs"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={
                    !title.trim() ||
                    createMutation.isPending ||
                    addMutation.isPending
                  }
                  className="bg-[#123B5D] text-white rounded-xl text-xs font-bold"
                >
                  {(createMutation.isPending || addMutation.isPending) && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                  )}
                  Buat &amp; Simpan
                </Button>
              </div>
            </form>
          ) : (
            collections.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCreating(true)}
                className="w-full h-10 rounded-xl border-dashed border-[#2878A5]/40 text-[#123B5D] font-bold text-xs gap-1.5"
              >
                <FolderPlus className="w-4 h-4" />
                Buat Direktori Koleksi Baru
              </Button>
            )
          )}
        </div>

        <SheetFooter className="pt-2 border-t border-[#E7ECF0]">
          <Button
            type="button"
            onClick={() => onOpenChange(false)}
            className="w-full h-10 rounded-xl bg-[#123B5D] text-white font-bold text-xs"
          >
            Selesai
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
