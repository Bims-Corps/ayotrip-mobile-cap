import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Heart, MapPin, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useEventList } from "@/features/events/hooks/event.hook";
import {
  formatTripTypeLabel,
  getEventCoverImage,
} from "@/features/events/components/event.utils";
import { wishlistService } from "@/services/wishlistService";

export const Route = createFileRoute("/wishlist")({
  component: WishlistPage,
});

function WishlistPage() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    wishlistService.getWishlist(),
  );

  useEffect(() => {
    const syncWishlist = () => {
      setFavoriteIds(wishlistService.getWishlist());
    };
    window.addEventListener("ayotrip_wishlist_updated", syncWishlist);
    return () =>
      window.removeEventListener("ayotrip_wishlist_updated", syncWishlist);
  }, []);

  const { data: eventsRes, isLoading } = useEventList(
    { page: 1, limit: 100 },
    { enabled: favoriteIds.length > 0 },
  );

  const favoriteEvents = (eventsRes?.data || []).filter((ev) =>
    favoriteIds.includes(ev.id),
  );

  const handleRemove = (eventId: string, name: string) => {
    wishlistService.toggleWishlist(eventId);
    setFavoriteIds(wishlistService.getWishlist());
    toast.info(`"${name}" dihapus dari favorit.`);
  };

  return (
    <div className="p-4 space-y-4 pb-24 bg-[#F7F9FC]">
      <div className="space-y-1">
        <h1 className="text-lg font-extrabold text-[#172B3A] flex items-center gap-2">
          <Heart className="w-5 h-5 text-[#D9534F] fill-[#D9534F]" />
          Event Favorit
        </h1>
        <p className="text-xs text-[#7B8794]">
          Daftar perjalanan wisata yang Anda simpan ({favoriteEvents.length}{" "}
          tersimpan).
        </p>
      </div>

      {isLoading && favoriteIds.length > 0 ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-2xl bg-[#E7ECF0]" />
          ))}
        </div>
      ) : favoriteEvents.length > 0 ? (
        <div className="space-y-3">
          {favoriteEvents.map((ev) => (
            <Card
              key={ev.id}
              className="bg-white border-[#E7ECF0] text-[#172B3A] overflow-hidden shadow-sm rounded-2xl"
            >
              <div className="flex flex-col sm:flex-row">
                <div className="relative h-36 sm:w-36 shrink-0 bg-[#F7F9FC]">
                  <img
                    src={getEventCoverImage(ev)}
                    alt={ev.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2">
                    <Badge className="bg-white/90 text-[#123B5D] border border-[#E7ECF0] text-[9px] font-bold">
                      {formatTripTypeLabel(ev.tripType)}
                    </Badge>
                  </div>
                </div>

                <CardContent className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                  <div className="space-y-1">
                    <span className="text-[10px] text-[#7B8794] flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#F4A340]" />
                      {ev.destination?.displayName || ev.eventRegency?.name}
                    </span>
                    <h3 className="font-bold text-xs text-[#172B3A] line-clamp-1">
                      {ev.name}
                    </h3>
                    <p className="text-[11px] text-[#7B8794] flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#2878A5]" />
                      Durasi: {ev.dayDuration} Hari
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#E7ECF0]">
                    <span className="text-xs font-black text-[#123B5D]">
                      Rp {Number(ev.startPrice || 0).toLocaleString("id-ID")}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleRemove(ev.id, ev.name)}
                        className="p-1.5 text-[#7B8794] hover:text-[#D9534F] transition-colors"
                        aria-label="Hapus dari favorit"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <Link
                        to="/events/$eventId"
                        params={{ eventId: ev.id }}
                      >
                        <Button
                          size="sm"
                          className="h-8 px-3 text-[11px] bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-bold rounded-xl"
                        >
                          Lihat & Pesan
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="p-8 text-center bg-white rounded-2xl border border-[#E7ECF0] space-y-3 shadow-sm">
          <Heart className="w-10 h-10 text-[#7B8794] mx-auto" />
          <h4 className="text-sm font-bold text-[#172B3A]">
            Belum Ada Favorit
          </h4>
          <p className="text-xs text-[#7B8794]">
            Jelajahi event wisata di Beranda dan ketuk ikon hati pada event yang
            Anda sukai!
          </p>
          <Link to="/">
            <Button
              size="sm"
              className="bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-bold text-xs mt-2 rounded-xl"
            >
              Jelajahi Event
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
