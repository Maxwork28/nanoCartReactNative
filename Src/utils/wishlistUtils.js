// Utility function to check if an item is in the wishlist
export const isItemInWishlist = (wishlistItems, itemId, color = 'Black') => {
  if (!wishlistItems || !Array.isArray(wishlistItems)) {
    return false;
  }
  
  return wishlistItems.some(item => {
    const itemIdToCheck = item?.itemId?._id || item?.itemId;
    const colorToCheck = item?.color || 'Black';
    
    return itemIdToCheck === itemId && colorToCheck.toLowerCase() === color.toLowerCase();
  });
};

// Get wishlist item if exists
export const getWishlistItem = (wishlistItems, itemId, color = 'Black') => {
  if (!wishlistItems || !Array.isArray(wishlistItems)) {
    return null;
  }
  
  return wishlistItems.find(item => {
    const itemIdToCheck = item?.itemId?._id || item?.itemId;
    const colorToCheck = item?.color || 'Black';
    
    return itemIdToCheck === itemId && colorToCheck.toLowerCase() === color.toLowerCase();
  });
}; 