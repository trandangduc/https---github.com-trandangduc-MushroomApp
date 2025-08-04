// src/store/slices/favoritesSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  favorites: [],
  loading: false,
  error: null,
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    addFavorite: (state, action) => {
      const favorite = {
        ...action.payload,
        id: Date.now().toString(),
        added_date: new Date().toISOString(),
      };
      
      // Check if already exists
      const exists = state.favorites.find(
        f => f.mushroom_name === favorite.mushroom_name
      );
      
      if (!exists) {
        state.favorites.unshift(favorite);
      }
    },
    
    removeFavorite: (state, action) => {
      state.favorites = state.favorites.filter(f => f.id !== action.payload);
    },
    
    setFavorites: (state, action) => {
      state.favorites = action.payload;
    },
    
    clearFavorites: (state) => {
      state.favorites = [];
    },
    
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const {
  addFavorite,
  removeFavorite,
  setFavorites,
  clearFavorites,
  setLoading,
  setError,
} = favoritesSlice.actions;

export default favoritesSlice.reducer;