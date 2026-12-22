import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bookmark,
  Clock,
  FolderOpen,
  FolderPlus,
  Heart,
  Loader2,
  LogIn,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateEventCollection,
  useDeleteEventCollection,
  useEventCollectionDetail,
  useEventCollections,
  useLikedEvents,
  useRemoveEventFromCollection,
  useToggleEventLike,
  useUpdateEventCollection,
} from "@/features/events/hooks/event.hook";
import { formatTripTypeLabel } from "@/features/events/components/event.utils";
import type {
  EngagementEventSummary,
  EventCollectionSummary,
} from "@/features/events/interface/event.type";
import { formatRupiah, formatUrlServer } from "@/utils/helper";
import { hasValidAuthSession } from "@/utils/token";

export const Route = createFileRoute("/wishlist")({
  component: WishlistPage,
});

function getCover(event: EngagementEventSummary): string {
  const first = Array.isArray(event.gallery) ? event.gallery[0] : undefined;
  return first?.url ? formatUrlServer(first.url) : "";
}

function WishlistEventCard({
  event,
  onAction,
  actionAriaLabel,
  actionIcon,
}: {
  event: EngagementEventSummary;
  onAction: () => void;
  actionAriaLabel: string;
  actionIcon: React.ReactNode;
}) {
  const cover = getCover(event);
  return (
    <Card className="bg-white border-[#E7ECF0] text-[#172B3A] overflow-hidden shadow-sm rounded-2xl">
      <div className="flex flex-col sm:flex-row">
        <div className="relative h-36 sm:w-36 shrink-0 bg-[#F7F9FC]">
          {cover ? (
            <img
              src={cover}
              alt={event.name}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[11px] text-[#7B8794]">
              Tanpa Gambar
            </div>
          )}
          <div className="absolute top-2 left-2">
            <Badge className="bg-white/90 text-[#123B5D] border border-[#E7ECF0] text-[9px] font-bold">
              {formatTripTypeLabel(event.tripType)}
            </Badge>
          </div>
        </div>

        <CardContent className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
          <div className="space-y-1">
            <span className="text-[10px] text-[#7B8794] flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#F4A340]" />
              {event.destination?.displayName ||
                event.eventRegency?.name ||
                "Indonesia"}
            </span>
            <h3 className="font-bold text-xs text-[#172B3A] line-clamp-1">
              {event.name}
            </h3>
            <p className="text-[11px] text-[#7B8794] flex items-center gap-1">
              <Clock className="w-3 h-3 text-[#2878A5]" />
              Durasi: {event.dayDuration} Hari
            </p>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#E7ECF0]">
            <span className="text-xs font-black text-[#123B5D]">
              {formatRupiah(event.startPrice)}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onAction}
                className="p-1.5 text-[#7B8794] hover:text-[#D9534F] transition-colors"
                aria-label={actionAriaLabel}
              >
                {actionIcon}
              </button>
              <Link to="/events/$eventId" params={{ eventId: event.id }}>
                <Button
                  size="sm"
                  className="h-8 px-3 text-[11px] bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-bold rounded-xl"
                >
                  Lihat &amp; Pesan
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </div>
    </Card>
  );
}

function WishlistPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => hasValidAuthSession());
  const [selectedCollectionId, setSelectedCollectionId] = useState<
    string | null
  >(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCollection, setEditingCollection] =
    useState<EventCollectionSummary | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");

  useEffect(() => {
    const syncAuth = () => setIsLoggedIn(hasValidAuthSession());
    window.addEventListener("ayotrip_user_updated", syncAuth);
    return () => window.removeEventListener("ayotrip_user_updated", syncAuth);
  }, []);

  const { data: likedRes, isLoading: isLikedLoading } = useLikedEvents(
    { page: 1, limit: 50, sort: "desc" },
    { enabled: isLoggedIn },
  );
  const { data: collectionsRes, isLoading: isCollectionsLoading } =
    useEventCollections(
      { page: 1, limit: 50, sort: "desc" },
      { enabled: isLoggedIn },
    );
  const { data: collectionDetailRes, isLoading: isDetailLoading } =
    useEventCollectionDetail(
      selectedCollectionId || "",
      { page: 1, limit: 50 },
      { enabled: isLoggedIn && Boolean(selectedCollectionId) },
    );

  const toggleLikeMutation = useToggleEventLike();
  const createCollectionMutation = useCreateEventCollection();
  const updateCollectionMutation = useUpdateEventCollection();
  const deleteCollectionMutation = useDeleteEventCollection();
  const removeFromCollectionMutation = useRemoveEventFromCollection();

  if (!isLoggedIn) {
    return (
      <div className="p-4 py-12 bg-[#F7F9FC] min-h-[80vh]">
        <div className="p-6 text-center bg-white rounded-3xl border border-[#E7ECF0] space-y-3 shadow-sm">
          <Bookmark className="w-10 h-10 text-[#123B5D] mx-auto" />
          <h1 className="text-base font-extrabold text-[#172B3A]">
            Favorit &amp; Koleksi Trip
          </h1>
          <p className="text-xs text-[#7B8794]">
            Masuk terlebih dahulu untuk melihat event yang Anda sukai dan
            mengelola direktori koleksi perjalanan Anda.
          </p>
          <Link to="/login" search={{ redirect: "/wishlist" }}>
            <Button
              size="sm"
              className="bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-bold text-xs rounded-xl mt-2 gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5" />
              Masuk Sekarang
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const likedItems = likedRes?.data || [];
  const collections = collectionsRes?.data || [];
  const activeCollectionDetail = collectionDetailRes?.data;

  const openCreateForm = () => {
    setEditingCollection(null);
    setFormTitle("");
    setFormDesc("");
    setIsFormOpen(true);
  };

  const openEditForm = (col: EventCollectionSummary) => {
    setEditingCollection(col);
    setFormTitle(col.title);
    setFormDesc(col.description || "");
    setIsFormOpen(true);
  };

  const handleSaveCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = formTitle.trim();
    if (!trimmed) return;
    if (editingCollection) {
      await updateCollectionMutation.mutateAsync({
        collectionId: editingCollection.id,
        payload: { title: trimmed, description: formDesc.trim() || null },
      });
    } else {
      await createCollectionMutation.mutateAsync({
        title: trimmed,
        description: formDesc.trim() || undefined,
      });
    }
    setIsFormOpen(false);
  };

  return (
    <div className="p-4 space-y-4 pb-24 bg-[#F7F9FC]">
      <div className="flex items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h1 className="text-lg font-extrabold text-[#172B3A] flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-[#123B5D]" />
            Favorit &amp; Koleksi
          </h1>
          <p className="text-xs text-[#7B8794]">
            Simpan perjalanan impian ke direktori atau daftar disukai.
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={openCreateForm}
          className="h-9 px-3 rounded-xl bg-[#123B5D] text-white text-xs font-bold gap-1 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Koleksi
        </Button>
      </div>

      <Tabs defaultValue="collections" className="w-full">
        <TabsList className="w-full grid grid-cols-2 h-10 rounded-xl bg-white border border-[#E7ECF0] p-1">
          <TabsTrigger
            value="collections"
            className="rounded-lg text-xs font-bold text-[#7B8794] data-[state=active]:bg-[#123B5D] data-[state=active]:text-white"
          >
            <FolderOpen className="w-3.5 h-3.5 mr-1.5" />
            Koleksi ({collections.length})
          </TabsTrigger>
          <TabsTrigger
            value="liked"
            className="rounded-lg text-xs font-bold text-[#7B8794] data-[state=active]:bg-[#D9534F] data-[state=active]:text-white"
          >
            <Heart className="w-3.5 h-3.5 mr-1.5" />
            Disukai ({likedItems.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="collections" className="mt-4 space-y-3">
          {selectedCollectionId ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setSelectedCollectionId(null)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123B5D]"
              >
                <ArrowLeft className="w-4 h-4" />
                Semua Direktori Koleksi
              </button>

              {isDetailLoading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <Skeleton
                      key={i}
                      className="h-32 w-full rounded-2xl bg-[#E7ECF0]"
                    />
                  ))}
                </div>
              ) : activeCollectionDetail ? (
                <>
                  <div className="p-4 rounded-2xl bg-white border border-[#E7ECF0] flex items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <h2 className="text-sm font-extrabold text-[#172B3A] truncate">
                        {activeCollectionDetail.title}
                      </h2>
                      {activeCollectionDetail.description && (
                        <p className="text-xs text-[#7B8794]">
                          {activeCollectionDetail.description}
                        </p>
                      )}
                      <span className="inline-block text-[10px] font-bold text-[#2878A5] pt-1">
                        {activeCollectionDetail.itemCount} Event Tersimpan
                      </span>
                    </div>
                  </div>

                  {activeCollectionDetail.items.length > 0 ? (
                    <div className="space-y-3">
                      {activeCollectionDetail.items.map(({ event }) => (
                        <WishlistEventCard
                          key={event.id}
                          event={event}
                          onAction={() =>
                            removeFromCollectionMutation.mutate({
                              collectionId: activeCollectionDetail.id,
                              eventId: event.id,
                            })
                          }
                          actionAriaLabel="Keluarkan dari koleksi"
                          actionIcon={<Trash2 className="w-4 h-4" />}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 text-center bg-white rounded-2xl border border-[#E7ECF0] text-xs text-[#7B8794]">
                      Belum ada event di direktori ini. Buka halaman detail
                      event lalu ketuk ikon simpan.
                    </div>
                  )}
                </>
              ) : null}
            </div>
          ) : isCollectionsLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <Skeleton
                  key={i}
                  className="h-24 w-full rounded-2xl bg-[#E7ECF0]"
                />
              ))}
            </div>
          ) : collections.length > 0 ? (
            <div className="space-y-3">
              {collections.map((col) => {
                const cover = col.previewImages?.[0]
                  ? formatUrlServer(col.previewImages[0])
                  : "";
                return (
                  <Card
                    key={col.id}
                    className="bg-white border-[#E7ECF0] rounded-2xl shadow-xs overflow-hidden"
                  >
                    <CardContent className="p-3.5 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedCollectionId(col.id)}
                        className="flex items-center gap-3 min-w-0 flex-1 text-left"
                      >
                        <div className="w-14 h-14 rounded-xl bg-[#EBF3F8] border border-[#E7ECF0] overflow-hidden shrink-0 flex items-center justify-center">
                          {cover ? (
                            <img
                              src={cover}
                              alt={col.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <FolderOpen className="w-5 h-5 text-[#123B5D]" />
                          )}
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <h3 className="text-xs font-extrabold text-[#172B3A] truncate">
                            {col.title}
                          </h3>
                          {col.description && (
                            <p className="text-[11px] text-[#7B8794] line-clamp-1">
                              {col.description}
                            </p>
                          )}
                          <span className="inline-block text-[10px] font-bold text-[#2878A5]">
                            {col.itemCount} Event
                          </span>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditForm(col)}
                          className="p-2 text-[#7B8794] hover:text-[#123B5D]"
                          aria-label={`Edit ${col.title}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={deleteCollectionMutation.isPending}
                          onClick={() => deleteCollectionMutation.mutate(col.id)}
                          className="p-2 text-[#7B8794] hover:text-[#D9534F]"
                          aria-label={`Hapus ${col.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center bg-white rounded-2xl border border-[#E7ECF0] space-y-3 shadow-sm">
              <FolderPlus className="w-10 h-10 text-[#7B8794] mx-auto" />
              <h2 className="text-sm font-bold text-[#172B3A]">
                Belum Ada Koleksi
              </h2>
              <p className="text-xs text-[#7B8794]">
                Buat direktori koleksi untuk menyimpan event wisata pilihan
                Anda.
              </p>
              <Button
                type="button"
                size="sm"
                onClick={openCreateForm}
                className="bg-[#123B5D] text-white font-bold text-xs rounded-xl"
              >
                Buat Koleksi Pertama
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="liked" className="mt-4 space-y-3">
          {isLikedLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <Skeleton
                  key={i}
                  className="h-32 w-full rounded-2xl bg-[#E7ECF0]"
                />
              ))}
            </div>
          ) : likedItems.length > 0 ? (
            <div className="space-y-3">
              {likedItems.map(({ event }) => (
                <WishlistEventCard
                  key={event.id}
                  event={event}
                  onAction={() =>
                    toggleLikeMutation.mutate({
                      eventId: event.id,
                      action: "unlike",
                    })
                  }
                  actionAriaLabel="Batal sukai event"
                  actionIcon={<Trash2 className="w-4 h-4" />}
                />
              ))}
            </div>
          ) : (
            <div className="p-8 text-center bg-white rounded-2xl border border-[#E7ECF0] space-y-3 shadow-sm">
              <Heart className="w-10 h-10 text-[#7B8794] mx-auto" />
              <h2 className="text-sm font-bold text-[#172B3A]">
                Belum Ada Event Disukai
              </h2>
              <p className="text-xs text-[#7B8794]">
                Ketuk ikon hati pada event yang Anda minati di halaman Jelajah!
              </p>
              <Link to="/events" search={{}}>
                <Button
                  size="sm"
                  className="bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-bold text-xs mt-2 rounded-xl"
                >
                  Jelajahi Event
                </Button>
              </Link>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-sm rounded-3xl bg-white border-[#E7ECF0]">
          <form onSubmit={handleSaveCollection} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="text-sm font-extrabold text-[#172B3A]">
                {editingCollection
                  ? "Edit Direktori Koleksi"
                  : "Buat Direktori Koleksi"}
              </DialogTitle>
              <DialogDescription className="text-xs text-[#7B8794]">
                Organisir daftar perjalanan impian Anda dalam direktori khusus.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3">
              <Input
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="Nama koleksi..."
                maxLength={255}
                className="bg-[#F7F9FC] border-[#E7ECF0] text-xs h-10 rounded-xl"
                required
              />
              <Textarea
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                placeholder="Deskripsi opsional..."
                maxLength={1000}
                rows={3}
                className="bg-[#F7F9FC] border-[#E7ECF0] text-xs rounded-xl"
              />
            </div>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsFormOpen(false)}
                className="rounded-xl text-xs"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={
                  !formTitle.trim() ||
                  createCollectionMutation.isPending ||
                  updateCollectionMutation.isPending
                }
                className="bg-[#123B5D] text-white rounded-xl text-xs font-bold"
              >
                {(createCollectionMutation.isPending ||
                  updateCollectionMutation.isPending) && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                )}
                Simpan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
