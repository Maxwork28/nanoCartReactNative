import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    addToWishlist: (state, action) => {
      console.log('➕ Adding to wishlist:', action.payload);
      state.items.push(action.payload);
    },
    setWishlist: (state, action) => {
      console.log('📋 Setting wishlist:', action.payload);
      state.items = action.payload;
    },
    removeFromWishlist: (state, action) => {
      console.log('➖ Removing from wishlist:', action.payload);
      state.items = state.items.filter(item => item._id !== action.payload);
    },
  },
});

export const { addToWishlist, setWishlist, removeFromWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;