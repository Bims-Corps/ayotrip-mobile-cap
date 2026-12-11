import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Compass,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DestinationCard,
  DestinationCardSkeleton,
} from "@/features/destinations/components/DestinationCard";
import { useDestinationList } from "@/features/destinations/hooks/destination.hook";
import {
  DepartureCard,
  DepartureCardSkeleton,
} from "@/features/events/components/DepartureCard";
import { useDepartureList } from "@/features/events/hooks/event.hook";
import {
  TravelAgentCard,
  TravelAgentCardSkeleton,
} from "@/features/providers/components/TravelAgentCard";
import { useProviderList } from "@/features/providers/hooks/provider.hook";

export function LandingHomeView() {
  const navigate = useNavigate();
  const [quickSearch, setQuickSearch] = useState("");

  const { data: destRes, isLoading: isDestLoading } = useDestinationList({
    page: 1,
    limit: 6,
    status: "PUBLISHED",
    sort: "desc",
    sortTarget: "createdAt",
  });
  const destinations = destRes?.data ?? [];

  const { data: providerRes, isLoading: isProviderLoading } = useProviderList({
    page: 1,
    limit: 6,
    isActive: "true",
    sort: "desc",
    sortTarget: "createdAt",
  });
  const providers = (providerRes?.data ?? []).filter(
    (item) => item.isBanned !== true,
  );

  const { data: departureRes, isLoading: isDepartureLoading } =
    useDepartureList({
      page: 1,
      limit: 6,
      onlyPublic: true,
      preset: "newest",
    });
  const departures = departureRes?.data ?? [];

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickSearch.trim();
    navigate({
      to: "/events",
      search: cleaned ? { q: cleaned } : {},
    });
  };

  return (
    <div className="bg-[#F7F9FC] pb-6 space-y-6">
      {/* Hero Banner + Quick Search */}
      <section className="px-4 pt-3">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#123B5D] via-[#1B537C] to-[#2878A5] p-5 text-white shadow-lg shadow-[#123B5D]/20 space-y-4">
          <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-[#F4A340]/20 blur-2xl pointer-events-none" />
          <div className="absolute -left-6 -bottom-8 h-28 w-28 rounded-full bg-white/10 blur-xl pointer-events-none" />

          <div className="relative space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-[10px] font-bold text-[#F4A340] border border-white/15">
              <Sparkles className="w-3 h-3" />
              Eksplorasi Trip Terkurasi
            </span>
            <h1 className="text-xl font-extrabold leading-snug tracking-tight">
              Temukan Perjalanan Impianmu di Nusantara
            </h1>
            <p className="text-xs text-white/80 leading-relaxed">
              Pilih jadwal keberangkatan open trip &amp; private trip langsung
              dari mitra travel terverifikasi.
            </p>
          </div>

          <form
            onSubmit={handleQuickSearch}
            className="relative flex items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#7B8794] absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Cari trip, gunung, atau pantai..."
                className="pl-9 h-10 rounded-xl bg-white text-[#172B3A] border-none text-xs placeholder:text-[#7B8794]"
              />
            </div>
            <Button
              type="submit"
              size="sm"
              className="h-10 px-4 rounded-xl bg-[#F4A340] hover:bg-[#e59530] text-slate-950 font-extrabold text-xs shrink-0"
            >
              Cari
            </Button>
          </form>
        </div>
      </section>

      {/* Quick Navigation Tiles */}
      <section className="px-4">
        <div className="grid grid-cols-4 gap-2">
          <Link
            to="/events"
            search={{}}
            className="p-2.5 rounded-2xl bg-white border border-[#E7ECF0] flex flex-col items-center justify-center gap-1.5 text-center shadow-2xs active:scale-95 transition-transform"
          >
            <div className="h-9 w-9 rounded-xl bg-[#EBF3F8] flex items-center justify-center text-[#123B5D]">
              <CalendarDays className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-[#172B3A] leading-tight">
              Jadwal Trip
            </span>
          </Link>

          <Link
            to="/destinations"
            className="p-2.5 rounded-2xl bg-white border border-[#E7ECF0] flex flex-col items-center justify-center gap-1.5 text-center shadow-2xs active:scale-95 transition-transform"
          >
            <div className="h-9 w-9 rounded-xl bg-amber-50 flex items-center justify-center text-[#F4A340]">
              <MapPin className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-[#172B3A] leading-tight">
              Destinasi
            </span>
          </Link>

          <Link
            to="/travel-agents"
            search={{}}
            className="p-2.5 rounded-2xl bg-white border border-[#E7ECF0] flex flex-col items-center justify-center gap-1.5 text-center shadow-2xs active:scale-95 transition-transform"
          >
            <div className="h-9 w-9 rounded-xl bg-emerald-50 flex items-center justify-center text-[#2E9D70]">
              <Building2 className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-[#172B3A] leading-tight">
              Mitra Travel
            </span>
          </Link>

          <Link
            to="/compass"
            className="p-2.5 rounded-2xl bg-white border border-[#E7ECF0] flex flex-col items-center justify-center gap-1.5 text-center shadow-2xs active:scale-95 transition-transform"
          >
            <div className="h-9 w-9 rounded-xl bg-sky-50 flex items-center justify-center text-[#2878A5]">
              <Compass className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-[#172B3A] leading-tight">
              Kompas
            </span>
          </Link>
        </div>
      </section>

      {/* Destinasi Populer Horizontal Strip */}
      <section className="space-y-3">
        <div className="px-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-[#123B5D]">
              Destinasi Populer
            </h2>
            <p className="text-[11px] text-[#7B8794]">
              Inspirasi tempat wisata pilihan
            </p>
          </div>
          <Link
            to="/destinations"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#2878A5]"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="px-4 flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {isDestLoading ? (
            Array.from({ length: 3 }).map((_, idx) => (
              <DestinationCardSkeleton key={idx} variant="compact" />
            ))
          ) : destinations.length === 0 ? (
            <div className="w-full p-4 rounded-2xl bg-white border border-dashed border-[#E7ECF0] text-center text-xs text-[#7B8794]">
              Belum ada destinasi tersedia.
            </div>
          ) : (
            destinations.map((dest) => (
              <DestinationCard key={dest.id} item={dest} variant="compact" />
            ))
          )}
        </div>
      </section>

      {/* Mitra Travel Terverifikasi Strip */}
      <section className="space-y-3">
        <div className="px-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-[#123B5D]">
              Mitra Travel Terverifikasi
            </h2>
            <p className="text-[11px] text-[#7B8794]">
              Penyelenggara trip resmi &amp; tepercaya
            </p>
          </div>
          <Link
            to="/travel-agents"
            search={{}}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#2878A5]"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="px-4 flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {isProviderLoading ? (
            Array.from({ length: 3 }).map((_, idx) => (
              <TravelAgentCardSkeleton key={idx} variant="compact" />
            ))
          ) : providers.length === 0 ? (
            <div className="w-full p-4 rounded-2xl bg-white border border-dashed border-[#E7ECF0] text-center text-xs text-[#7B8794]">
              Belum ada mitra travel terdaftar.
            </div>
          ) : (
            providers.map((prov) => (
              <TravelAgentCard key={prov.id} item={prov} variant="compact" />
            ))
          )}
        </div>
      </section>

      {/* Jadwal Keberangkatan Terbaru */}
      <section className="px-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-[#123B5D]">
              Jadwal Keberangkatan Terbaru
            </h2>
            <p className="text-[11px] text-[#7B8794]">
              Trip terdekat yang siap kamu pesan
            </p>
          </div>
          <Link
            to="/events"
            search={{}}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#2878A5]"
          >
            <span>Semua</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isDepartureLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <DepartureCardSkeleton key={idx} />
            ))}
          </div>
        ) : departures.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white border border-dashed border-[#E7ECF0] text-center text-xs text-[#7B8794]">
            Belum ada jadwal keberangkatan publik saat ini.
          </div>
        ) : (
          <div className="space-y-3">
            {departures.map((dep) => (
              <DepartureCard key={dep.id} item={dep} />
            ))}
          </div>
        )}

        <Link to="/events" search={{}} className="block pt-1">
          <Button
            type="button"
            variant="outline"
            className="w-full h-10 rounded-xl border-[#123B5D]/25 bg-white text-xs font-bold text-[#123B5D] hover:bg-[#EBF3F8] gap-1.5"
          >
            <span>Lihat Semua Jadwal Keberangkatan</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </section>
    </div>
  );
}
