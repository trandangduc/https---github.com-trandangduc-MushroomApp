// src/store/slices/predictionsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'mushroom_predictions';
const IMAGES_STORAGE_KEY = 'mushroom_images';

// Async thunks for AsyncStorage operations
export const loadPredictions = createAsyncThunk(
  'predictions/loadPredictions',
  async (_, { rejectWithValue }) => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      const imagesData = await AsyncStorage.getItem(IMAGES_STORAGE_KEY);
      
      let predictions = [];
      let images = {};
      
      if (data) {
        const parsedData = JSON.parse(data);
        predictions = parsedData.predictions || [];
      }
      
      if (imagesData) {
        images = JSON.parse(imagesData);
      }
      
      // Gắn hình ảnh vào từng prediction
      const predictionsWithImages = predictions.map(prediction => ({
        ...prediction,
        imageUri: images[prediction.id] || null
      }));
      
      return { 
        predictions: predictionsWithImages, 
        statistics: calculateStatistics(predictionsWithImages),
        images 
      };
    } catch (error) {
      return rejectWithValue('Không thể tải lịch sử nhận diện');
    }
  }
);

export const savePredictions = createAsyncThunk(
  'predictions/savePredictions',
  async ({ predictions, statistics, images }, { rejectWithValue }) => {
    try {
      // Lưu predictions (không bao gồm imageUri để tiết kiệm dung lượng)
      const predictionsToSave = predictions.map(({ imageUri, ...prediction }) => prediction);
      
      const dataToSave = {
        predictions: predictionsToSave,
        statistics,
        lastUpdated: new Date().toISOString(),
      };
      
      // Lưu predictions và images riêng biệt
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
      await AsyncStorage.setItem(IMAGES_STORAGE_KEY, JSON.stringify(images));
      
      return { predictions, statistics, images };
    } catch (error) {
      return rejectWithValue('Không thể lưu dữ liệu');
    }
  }
);

export const saveImage = createAsyncThunk(
  'predictions/saveImage',
  async ({ predictionId, imageUri }, { getState, rejectWithValue }) => {
    try {
      const currentImages = getState().predictions.images;
      const updatedImages = {
        ...currentImages,
        [predictionId]: imageUri
      };
      
      await AsyncStorage.setItem(IMAGES_STORAGE_KEY, JSON.stringify(updatedImages));
      return { predictionId, imageUri, images: updatedImages };
    } catch (error) {
      return rejectWithValue('Không thể lưu hình ảnh');
    }
  }
);

export const removeImage = createAsyncThunk(
  'predictions/removeImage',
  async (predictionId, { getState, rejectWithValue }) => {
    try {
      const currentImages = getState().predictions.images;
      const updatedImages = { ...currentImages };
      delete updatedImages[predictionId];
      
      await AsyncStorage.setItem(IMAGES_STORAGE_KEY, JSON.stringify(updatedImages));
      return { predictionId, images: updatedImages };
    } catch (error) {
      return rejectWithValue('Không thể xóa hình ảnh');
    }
  }
);

const getInitialStatistics = () => ({
  totalPredictions: 0,
  poisonousCount: 0,
  edibleCount: 0,
  mostPredicted: null,
});

const calculateStatistics = (predictions) => {
  const stats = getInitialStatistics();
  stats.totalPredictions = predictions.length;
  
  const classCount = {};
  
  predictions.forEach(prediction => {
    if (prediction.is_poisonous) {
      stats.poisonousCount += 1;
    } else {
      stats.edibleCount += 1;
    }
    
    // Count occurrences of each class
    const className = prediction.predicted_class;
    classCount[className] = (classCount[className] || 0) + 1;
  });
  
  // Find most predicted class
  if (Object.keys(classCount).length > 0) {
    stats.mostPredicted = Object.keys(classCount).reduce((a, b) => 
      classCount[a] > classCount[b] ? a : b
    );
  }
  
  return stats;
};

const initialState = {
  predictions: [],
  images: {}, // Lưu trữ images theo predictionId
  loading: false,
  error: null,
  statistics: getInitialStatistics(),
  isLoaded: false,
  imageSaving: false, // Trạng thái lưu image
};

const predictionsSlice = createSlice({
  name: 'predictions',
  initialState,
  reducers: {
    addPrediction: (state, action) => {
      const prediction = {
        ...action.payload,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
      };
      
      state.predictions.unshift(prediction);
      state.statistics = calculateStatistics(state.predictions);
    },
    
    addPredictionWithImage: (state, action) => {
      const { imageUri, ...predictionData } = action.payload;
      const predictionId = Date.now().toString();
      
      const prediction = {
        ...predictionData,
        id: predictionId,
        timestamp: new Date().toISOString(),
        imageUri, // Thêm imageUri vào prediction
      };
      
      // Lưu prediction
      state.predictions.unshift(prediction);
      
      // Lưu image riêng biệt
      if (imageUri) {
        state.images[predictionId] = imageUri;
      }
      
      state.statistics = calculateStatistics(state.predictions);
    },
    
    removePrediction: (state, action) => {
      const predictionId = action.payload;
      state.predictions = state.predictions.filter(p => p.id !== predictionId);
      
      // Xóa image tương ứng
      delete state.images[predictionId];
      
      state.statistics = calculateStatistics(state.predictions);
    },
    
    clearPredictions: (state) => {
      state.predictions = [];
      state.images = {};
      state.statistics = getInitialStatistics();
    },
    
    updatePredictionImage: (state, action) => {
      const { predictionId, imageUri } = action.payload;
      
      // Cập nhật imageUri trong prediction
      const predictionIndex = state.predictions.findIndex(p => p.id === predictionId);
      if (predictionIndex !== -1) {
        state.predictions[predictionIndex].imageUri = imageUri;
      }
      
      // Cập nhật trong images store
      if (imageUri) {
        state.images[predictionId] = imageUri;
      } else {
        delete state.images[predictionId];
      }
    },
    
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    
    setError: (state, action) => {
      state.error = action.payload;
    },
    
    resetError: (state) => {
      state.error = null;
    },
  },
  
  extraReducers: (builder) => {
    builder
      // Load predictions
      .addCase(loadPredictions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadPredictions.fulfilled, (state, action) => {
        state.loading = false;
        state.predictions = action.payload.predictions || [];
        state.statistics = action.payload.statistics || getInitialStatistics();
        state.images = action.payload.images || {};
        state.isLoaded = true;
      })
      .addCase(loadPredictions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isLoaded = true;
      })
      
      // Save predictions
      .addCase(savePredictions.pending, (state) => {
        // Optional: show saving indicator
      })
      .addCase(savePredictions.fulfilled, (state, action) => {
        // Data saved successfully
        if (action.payload.images) {
          state.images = action.payload.images;
        }
      })
      .addCase(savePredictions.rejected, (state, action) => {
        state.error = action.payload;
      })
      
      // Save image
      .addCase(saveImage.pending, (state) => {
        state.imageSaving = true;
      })
      .addCase(saveImage.fulfilled, (state, action) => {
        state.imageSaving = false;
        const { predictionId, imageUri, images } = action.payload;
        state.images = images;
        
        // Cập nhật imageUri trong prediction tương ứng
        const predictionIndex = state.predictions.findIndex(p => p.id === predictionId);
        if (predictionIndex !== -1) {
          state.predictions[predictionIndex].imageUri = imageUri;
        }
      })
      .addCase(saveImage.rejected, (state, action) => {
        state.imageSaving = false;
        state.error = action.payload;
      })
      
      // Remove image
      .addCase(removeImage.fulfilled, (state, action) => {
        const { predictionId, images } = action.payload;
        state.images = images;
        
        // Xóa imageUri khỏi prediction
        const predictionIndex = state.predictions.findIndex(p => p.id === predictionId);
        if (predictionIndex !== -1) {
          state.predictions[predictionIndex].imageUri = null;
        }
      })
      .addCase(removeImage.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const {
  addPrediction,
  addPredictionWithImage,
  removePrediction,
  clearPredictions,
  updatePredictionImage,
  setLoading,
  setError,
  resetError,
} = predictionsSlice.actions;

export default predictionsSlice.reducer;