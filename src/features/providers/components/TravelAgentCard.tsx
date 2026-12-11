import { Link } from "@tanstack/react-router";
import { Building2, ChevronRight, MapPin, ShieldCheck } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProviderListItem } from "@/features/providers/interface/provider.type";
import { formatShortDate, formatUrlServer, getInitials } from "@/utils/helper";

interface TravelAgentCardProps {
  item: ProviderListItem;
  variant?: "default" | "compact";
}

export function TravelAgentCard({
  item,
  variant = "default",
}: TravelAgentCardProps) {
  const logoUrl = formatUrlServer(item.logoUrl);
  const regencyName = item.regency?.altName || item.regency?.name;
  const provinceName = item.province?.altName || item.province?.name;
  const regionLabel = [regencyName, provinceName].filter(Boolean).join(", ");
  const isCompact = variant === "compact";

  if (isCompact) {
    return (
      <Link
        to="/travel-agents/$providerId"
        params={{ providerId: item.id }}
        className="w-[215px] shrink-0 p-3 rounded-2xl bg-white border border-[#E7ECF0] shadow-xs hover:shadow-md transition-all active:scale-[0.99] flex flex-col justify-between gap-2.5"
      >
        <div className="flex items-center gap-2.5">
          <Avatar size="lg" className="border border-[#E7ECF0] rounded-xl">
            {logoUrl && (
              <AvatarImage
                src={logoUrl}
                alt={item.brandName}
                className="rounded-xl"
              />
            )}
            <AvatarFallback className="rounded-xl bg-[#EBF3F8] text-[#123B5D] text-xs font-extrabold">
              {getInitials(item.brandName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h3 className="text-xs font-extrabold text-[#172B3A] truncate">
              {item.brandName}
            </h3>
            <span className="inline-flex items-center gap-1 text-[9px] font-bold text-[#2E9D70] bg-emerald-50 px-1.5 py-0.5 rounded-full border border-[#2E9D70]/25 mt-0.5">
              <ShieldCheck className="w-2.5 h-2.5" />
              Terverifikasi
            </span>
          </div>
        </div>

        <div className="pt-2 border-t border-[#E7ECF0] flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] text-[#7B8794] truncate">
            <MapPin className="w-3 h-3 text-[#F4A340] shrink-0" />
            <span className="truncate">{regionLabel || "Indonesia"}</span>
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-[#2878A5] shrink-0" />
        </div>
      </Link>
    );
  }

  return (
    <Link
      to="/travel-agents/$providerId"
      params={{ providerId: item.id }}
      className="group block p-3 rounded-2xl bg-white border border-[#E7ECF0] shadow-xs hover:border-[#2878A5]/45 hover:shadow-md transition-all active:scale-[0.99]"
    >
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12 rounded-xl border border-[#E7ECF0] shrink-0">
          {logoUrl && (
            <AvatarImage
              src={logoUrl}
              alt={item.brandName}
              className="rounded-xl"
            />
          )}
          <AvatarFallback className="rounded-xl bg-[#EBF3F8] text-[#123B5D] text-sm font-extrabold">
            {getInitials(item.brandName)}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-[#172B3A] truncate">
              {item.brandName}
            </h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[#2E9D70] border border-[#2E9D70]/25 text-[9px] font-bold shrink-0">
              <ShieldCheck className="w-3 h-3" />
              Terverifikasi
            </span>
          </div>

          <p className="text-[11px] text-[#7B8794] truncate flex items-center gap-1">
            <Building2 className="w-3 h-3 shrink-0 text-[#7B8794]" />
            <span className="truncate">{item.brandLegalName}</span>
          </p>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F7F9FC] border border-[#E7ECF0] text-[10px] font-semibold text-[#123B5D] truncate">
              <MapPin className="w-3 h-3 text-[#F4A340] shrink-0" />
              <span className="truncate">{regionLabel || "Indonesia"}</span>
            </span>

            <span className="text-[10px] text-[#7B8794] shrink-0 inline-flex items-center gap-0.5 group-hover:text-[#123B5D]">
              <span>Bergabung {formatShortDate(item.createdAt)}</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#2878A5]" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function TravelAgentCardSkeleton({
  variant = "default",
}: {
  variant?: "default" | "compact";
}) {
  if (variant === "compact") {
    return (
      <div className="w-[215px] shrink-0 p-3 rounded-2xl bg-white border border-[#E7ECF0] space-y-3">
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-10 w-10 rounded-xl bg-[#E7ECF0]" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-3.5 w-24 bg-[#E7ECF0]" />
            <Skeleton className="h-3 w-16 rounded-full bg-[#E7ECF0]" />
          </div>
        </div>
        <Skeleton className="h-3 w-28 bg-[#E7ECF0]" />
      </div>
    );
  }

  return (
    <div className="p-3 rounded-2xl bg-white border border-[#E7ECF0] flex items-center gap-3">
      <Skeleton className="h-12 w-12 rounded-xl shrink-0 bg-[#E7ECF0]" />
      <div className="flex-1 space-y-2">
        <div className="flex justify-between">
          <Skeleton className="h-4 w-32 bg-[#E7ECF0]" />
          <Skeleton className="h-4 w-20 rounded-full bg-[#E7ECF0]" />
        </div>
        <Skeleton className="h-3 w-40 bg-[#E7ECF0]" />
        <Skeleton className="h-4 w-28 bg-[#E7ECF0]" />
      </div>
    </div>
  );
}
