const WISHLIST_KEY = "ayotrip_wishlist";

export const wishlistService = {
  getWishlist: (): string[] => {
    try {
      const data = localStorage.getItem(WISHLIST_KEY);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error(e);
    }
    return [];
  },

  isInWishlist: (eventId: string): boolean => {
    const list = wishlistService.getWishlist();
    return list.includes(eventId);
  },

  toggleWishlist: (eventId: string): boolean => {
    const list = wishlistService.getWishlist();
    let updated: string[];
    let added = false;
    if (list.includes(eventId)) {
      updated = list.filter((id) => id !== eventId);
      added = false;
    } else {
      updated = [...list, eventId];
      added = true;
    }
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event("ayotrip_wishlist_updated"));
    } catch (e) {
      console.error(e);
    }
    return added;
  },
};
