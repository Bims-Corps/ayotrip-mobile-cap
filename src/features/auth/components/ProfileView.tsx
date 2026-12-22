import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ChevronRight,
  Compass,
  Edit3,
  Heart,
  KeyRound,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Phone,
  TicketCheck,
  User,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useChangePassword,
  useProfile,
  useSignOut,
  useUpdateProfile,
} from "@/features/auth/hooks/auth.hook";
import {
  changePasswordFormSchema,
  profileFormSchema,
} from "@/features/auth/interface/auth.schema";
import { useMyOrders } from "@/features/orders/hooks/order.hook";
import {
  useEventCollections,
  useLikedEventIds,
} from "@/features/events/hooks/event.hook";
import { getStoredAuthUser, hasValidAuthSession } from "@/utils/token";
import { BRAND_NAME } from "@/utils/config";

export function ProfileView() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => hasValidAuthSession());

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [editDisplayName, setEditDisplayName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editGender, setEditGender] = useState<"MALE" | "FEMALE">("MALE");

  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  useEffect(() => {
    const syncAuth = () => {
      setIsLoggedIn(hasValidAuthSession());
    };
    window.addEventListener("ayotrip_user_updated", syncAuth);
    return () => {
      window.removeEventListener("ayotrip_user_updated", syncAuth);
    };
  }, []);

  const {
    data: profileResponse,
    isLoading: isProfileLoading,
  } = useProfile({ enabled: isLoggedIn });

  const { data: myOrdersResponse } = useMyOrders(
    { page: 1, limit: 1 },
    { enabled: isLoggedIn },
  );
  const { data: likedIdsRes } = useLikedEventIds({ enabled: isLoggedIn });
  const { data: collectionsRes } = useEventCollections(
    { page: 1, limit: 50 },
    { enabled: isLoggedIn },
  );

  const favoritesCount =
    (likedIdsRes?.data?.eventIds?.length ?? 0) +
    (collectionsRes?.meta?.total ?? collectionsRes?.data?.length ?? 0);

  const signOutMutation = useSignOut();
  const updateProfileMutation = useUpdateProfile();
  const changePasswordMutation = useChangePassword();

  const serverProfile = profileResponse?.body?.data;
  const fallbackUser = getStoredAuthUser();

  const displayName =
    serverProfile?.displayName ||
    fallbackUser?.profile?.displayName ||
    fallbackUser?.username ||
    `Traveler ${BRAND_NAME}`;
  const email = serverProfile?.account?.email || fallbackUser?.email || "-";
  const phone =
    serverProfile?.account?.phoneNumber || fallbackUser?.phoneNumber || "-";
  const username =
    serverProfile?.account?.username || fallbackUser?.username || "";
  const avatarUrl =
    serverProfile?.avatarUrl || fallbackUser?.profile?.avatarUrl || null;
  const currentLocation = serverProfile?.currentLocation || "";
  const bio = serverProfile?.bio || "";
  const ordersCount = myOrdersResponse?.meta?.total ?? 0;

  const openEditProfile = () => {
    setEditDisplayName(displayName);
    setEditBio(bio);
    setEditLocation(currentLocation);
    const g = serverProfile?.gender;
    setEditGender(g === "FEMALE" ? "FEMALE" : "MALE");
    setIsEditProfileOpen(true);
  };

  const handleSaveProfile = async () => {
    const parsed = profileFormSchema.safeParse({
      displayName: editDisplayName,
      bio: editBio,
      currentLocation: editLocation,
      gender: editGender,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Data profil tidak valid");
      return;
    }

    try {
      await updateProfileMutation.mutateAsync(parsed.data);
      setIsEditProfileOpen(false);
    } catch {
      // Handled by hook
    }
  };

  const handleChangePassword = async () => {
    const parsed = changePasswordFormSchema.safeParse({
      currentPassword,
      newPassword,
      confirmNewPassword,
    });
    if (!parsed.success) {
      toast.error(
        parsed.error.issues[0]?.message || "Periksa kembali input kata sandi",
      );
      return;
    }

    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
      });
      setIsPasswordDialogOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch {
      // Handled by hook
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="p-4 space-y-4 pb-24 bg-[#F7F9FC]">
        <div className="p-5 rounded-3xl bg-gradient-to-br from-[#123B5D] to-[#2878A5] text-white space-y-3 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
              <User className="w-7 h-7 text-[#F4A340]" />
            </div>
            <div>
              <h1 className="text-base font-extrabold">Mode Tamu (Guest)</h1>
              <p className="text-xs text-white/80">
                Masuk untuk memesan trip, bayar online, dan lihat E-Ticket.
              </p>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Link to="/login" className="flex-1">
              <Button className="w-full h-10 bg-[#F4A340] hover:bg-[#e09335] text-slate-950 font-bold text-xs rounded-xl gap-1.5">
                <LogIn className="w-4 h-4" />
                Masuk
              </Button>
            </Link>
            <Link to="/register" className="flex-1">
              <Button
                variant="outline"
                className="w-full h-10 bg-white/10 hover:bg-white/20 text-white border-white/30 font-bold text-xs rounded-xl gap-1.5"
              >
                <UserPlus className="w-4 h-4" />
                Daftar
              </Button>
            </Link>
          </div>
        </div>

        <Card className="bg-white border-[#E7ECF0] rounded-2xl shadow-sm overflow-hidden">
          <CardHeader className="py-2.5 px-4 bg-[#F7F9FC]/70 border-b border-[#E7ECF0]">
            <CardTitle className="text-xs font-bold text-[#7B8794] uppercase tracking-wider">
              Menu &amp; Layanan
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 text-xs divide-y divide-[#E7ECF0]">
            <Link
              to="/bookings"
              className="flex items-center justify-between p-3.5 hover:bg-[#F7F9FC] transition-colors"
            >
              <div className="flex items-center gap-3">
                <TicketCheck className="w-4 h-4 text-[#2878A5]" />
                <span className="font-medium text-[#172B3A]">
                  Pesanan &amp; E-Ticket
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#7B8794]" />
            </Link>

            <Link
              to="/wishlist"
              className="flex items-center justify-between p-3.5 hover:bg-[#F7F9FC] transition-colors"
            >
              <div className="flex items-center gap-3">
                <Heart className="w-4 h-4 text-[#D9534F]" />
                <span className="font-medium text-[#172B3A]">
                  Event Favorit
                </span>
              </div>
              <div className="flex items-center gap-2">
                {favoritesCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-50 text-[#D9534F] text-[10px] font-bold">
                    {favoritesCount}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[#7B8794]" />
              </div>
            </Link>

            <Link
              to="/compass"
              className="flex items-center justify-between p-3.5 hover:bg-[#F7F9FC] transition-colors"
            >
              <div className="flex items-center gap-3">
                <Compass className="w-4 h-4 text-[#F4A340]" />
                <span className="font-medium text-[#172B3A]">
                  Kompas Kiblat
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#7B8794]" />
            </Link>

            <Link
              to="/near-mosque"
              className="flex items-center justify-between p-3.5 hover:bg-[#F7F9FC] transition-colors"
            >
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#2E9D70]" />
                <span className="font-medium text-[#172B3A]">
                  Masjid Terdekat
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#7B8794]" />
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 pb-24 bg-[#F7F9FC]">
      <div className="p-5 rounded-3xl bg-gradient-to-br from-[#123B5D] to-[#2878A5] text-white space-y-3 shadow-md">
        {isProfileLoading && !fallbackUser ? (
          <div className="flex items-center gap-3">
            <Skeleton className="w-16 h-16 rounded-2xl bg-white/20" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-36 bg-white/20" />
              <Skeleton className="h-3 w-48 bg-white/20" />
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3.5">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-white/15 border-2 border-white/40 flex items-center justify-center font-black text-xl text-[#F4A340] shrink-0">
                {displayName.slice(0, 2).toUpperCase()}
              </div>
            )}

            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h1 className="text-base font-extrabold text-white truncate">
                    {displayName}
                  </h1>
                  {username && (
                    <p className="text-[11px] text-white/75 font-mono truncate">
                      @{username}
                    </p>
                  )}
                </div>
                <button
                  onClick={openEditProfile}
                  className="p-1.5 rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors shrink-0"
                  aria-label="Edit Profil"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-white/85 flex items-center gap-1.5 truncate">
                <Mail className="w-3 h-3 text-white/70 shrink-0" />
                <span className="truncate">{email}</span>
              </p>
              <p className="text-xs text-white/85 flex items-center gap-1.5">
                <Phone className="w-3 h-3 text-white/70 shrink-0" />
                <span>{phone}</span>
              </p>
              {currentLocation && (
                <p className="text-[11px] text-white/80 flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-[#F4A340] shrink-0" />
                  <span>{currentLocation}</span>
                </p>
              )}
            </div>
          </div>
        )}

        {bio && (
          <p className="text-[11px] text-white/85 bg-white/10 rounded-xl p-2.5 border border-white/15">
            {bio}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Link to="/bookings" className="block">
          <Card className="bg-white border-[#E7ECF0] hover:border-[#2878A5]/40 transition-all p-3.5 text-center space-y-1 rounded-2xl shadow-sm">
            <TicketCheck className="w-5 h-5 text-[#2878A5] mx-auto" />
            <span className="text-[10px] text-[#7B8794] block">
              Pesanan Saya
            </span>
            <span className="text-base font-bold text-[#172B3A]">
              {ordersCount} Order
            </span>
          </Card>
        </Link>

        <Link to="/wishlist" className="block">
          <Card className="bg-white border-[#E7ECF0] hover:border-[#2878A5]/40 transition-all p-3.5 text-center space-y-1 rounded-2xl shadow-sm">
            <Heart className="w-5 h-5 text-[#D9534F] mx-auto" />
            <span className="text-[10px] text-[#7B8794] block">
              Event Favorit
            </span>
            <span className="text-base font-bold text-[#172B3A]">
              {favoritesCount} Disimpan
            </span>
          </Card>
        </Link>
      </div>

      <Card className="bg-white border-[#E7ECF0] text-[#172B3A] rounded-2xl shadow-sm overflow-hidden">
        <CardHeader className="py-2.5 px-4 bg-[#F7F9FC]/70 border-b border-[#E7ECF0]">
          <CardTitle className="text-xs font-bold text-[#7B8794] uppercase tracking-wider">
            Menu &amp; Layanan
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 text-xs divide-y divide-[#E7ECF0]">
          <Link
            to="/bookings"
            className="w-full flex items-center justify-between p-3.5 hover:bg-[#F7F9FC] transition-colors"
          >
            <div className="flex items-center gap-3">
              <TicketCheck className="w-4 h-4 text-[#2E9D70]" />
              <span className="font-medium">Pesanan &amp; E-Ticket</span>
            </div>
            <div className="flex items-center gap-2">
              {ordersCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#EBF3F8] text-[#123B5D] text-[10px] font-bold">
                  {ordersCount} Order
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-[#7B8794]" />
            </div>
          </Link>

          <Link
            to="/wishlist"
            className="w-full flex items-center justify-between p-3.5 hover:bg-[#F7F9FC] transition-colors"
          >
            <div className="flex items-center gap-3">
              <Heart className="w-4 h-4 text-[#D9534F]" />
              <span className="font-medium">Event Favorit</span>
            </div>
            <div className="flex items-center gap-2">
              {favoritesCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-50 text-[#D9534F] text-[10px] font-bold">
                  {favoritesCount}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-[#7B8794]" />
            </div>
          </Link>

          <Link
            to="/compass"
            className="w-full flex items-center justify-between p-3.5 hover:bg-[#F7F9FC] transition-colors"
          >
            <div className="flex items-center gap-3">
              <Compass className="w-4 h-4 text-[#F4A340]" />
              <span className="font-medium">Kompas Kiblat</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#7B8794]" />
          </Link>

          <Link
            to="/near-mosque"
            className="w-full flex items-center justify-between p-3.5 hover:bg-[#F7F9FC] transition-colors"
          >
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-[#2E9D70]" />
              <span className="font-medium">Masjid Terdekat</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#7B8794]" />
          </Link>
        </CardContent>
      </Card>

      <Card className="bg-white border-[#E7ECF0] text-[#172B3A] rounded-2xl shadow-sm overflow-hidden">
        <CardHeader className="py-2.5 px-4 bg-[#F7F9FC]/70 border-b border-[#E7ECF0]">
          <CardTitle className="text-xs font-bold text-[#7B8794] uppercase tracking-wider">
            Akun &amp; Keamanan
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 text-xs divide-y divide-[#E7ECF0]">
          <button
            onClick={openEditProfile}
            className="w-full flex items-center justify-between p-3.5 hover:bg-[#F7F9FC] transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <User className="w-4 h-4 text-[#123B5D]" />
              <span className="font-medium">Edit Profil Saya</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#7B8794]" />
          </button>

          <button
            onClick={() => setIsPasswordDialogOpen(true)}
            className="w-full flex items-center justify-between p-3.5 hover:bg-[#F7F9FC] transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <KeyRound className="w-4 h-4 text-[#2878A5]" />
              <span className="font-medium">Ubah Kata Sandi</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#7B8794]" />
          </button>
        </CardContent>
      </Card>

      <Button
        variant="outline"
        disabled={signOutMutation.isPending}
        onClick={() => signOutMutation.mutate()}
        className="w-full h-11 border-rose-200 text-[#D9534F] hover:bg-rose-50 text-xs font-bold gap-2 rounded-xl"
      >
        {signOutMutation.isPending ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <LogOut className="w-4 h-4" />
        )}
        Keluar dari Akun
      </Button>

      {/* Edit Profile Dialog */}
      <Dialog open={isEditProfileOpen} onOpenChange={setIsEditProfileOpen}>
        <DialogContent className="bg-white border-[#E7ECF0] text-[#172B3A] max-w-sm mx-auto rounded-3xl p-5 shadow-2xl">
          <DialogHeader className="pb-2 border-b border-[#E7ECF0]">
            <DialogTitle className="text-base font-bold">
              Edit Profil Pengguna
            </DialogTitle>
            <DialogDescription className="text-xs text-[#7B8794]">
              Perubahan disimpan langsung ke profil akun {BRAND_NAME} Anda.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="text-[11px] font-bold">Nama Tampilan</label>
              <Input
                value={editDisplayName}
                onChange={(e) => setEditDisplayName(e.target.value)}
                className="bg-[#F7F9FC] border-[#E7ECF0] text-xs h-10 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] font-bold">Jenis Kelamin</label>
                <select
                  value={editGender}
                  onChange={(e) =>
                    setEditGender(e.target.value as "MALE" | "FEMALE")
                  }
                  className="w-full h-10 px-2.5 rounded-xl bg-[#F7F9FC] border border-[#E7ECF0] text-xs"
                >
                  <option value="MALE">Laki-laki</option>
                  <option value="FEMALE">Perempuan</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold">Domisili</label>
                <Input
                  placeholder="Contoh: Bandung"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="bg-[#F7F9FC] border-[#E7ECF0] text-xs h-10 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold">Bio Singkat</label>
              <Textarea
                rows={3}
                placeholder="Ceritakan sedikit tentang minat perjalanan Anda..."
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                maxLength={500}
                className="bg-[#F7F9FC] border-[#E7ECF0] text-xs rounded-xl"
              />
            </div>
          </div>

          <DialogFooter className="flex flex-row gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setIsEditProfileOpen(false)}
              className="flex-1 text-xs border-[#E7ECF0] rounded-xl"
            >
              Batal
            </Button>
            <Button
              onClick={handleSaveProfile}
              disabled={updateProfileMutation.isPending}
              className="flex-1 text-xs bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-bold rounded-xl"
            >
              {updateProfileMutation.isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog
        open={isPasswordDialogOpen}
        onOpenChange={setIsPasswordDialogOpen}
      >
        <DialogContent className="bg-white border-[#E7ECF0] text-[#172B3A] max-w-sm mx-auto rounded-3xl p-5 shadow-2xl">
          <DialogHeader className="pb-2 border-b border-[#E7ECF0]">
            <DialogTitle className="text-base font-bold">
              Ubah Kata Sandi
            </DialogTitle>
            <DialogDescription className="text-xs text-[#7B8794]">
              Masukkan kata sandi lama dan kata sandi baru minimal 8 karakter.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="text-[11px] font-bold">
                Kata Sandi Saat Ini
              </label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="bg-[#F7F9FC] border-[#E7ECF0] text-xs h-10 rounded-xl"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold">Kata Sandi Baru</label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="bg-[#F7F9FC] border-[#E7ECF0] text-xs h-10 rounded-xl"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold">
                Konfirmasi Kata Sandi Baru
              </label>
              <Input
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className="bg-[#F7F9FC] border-[#E7ECF0] text-xs h-10 rounded-xl"
              />
            </div>
          </div>

          <DialogFooter className="flex flex-row gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setIsPasswordDialogOpen(false)}
              className="flex-1 text-xs border-[#E7ECF0] rounded-xl"
            >
              Batal
            </Button>
            <Button
              onClick={handleChangePassword}
              disabled={changePasswordMutation.isPending}
              className="flex-1 text-xs bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-bold rounded-xl"
            >
              {changePasswordMutation.isPending
                ? "Memproses..."
                : "Simpan Sandi"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
