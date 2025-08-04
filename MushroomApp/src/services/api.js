// src/services/api.js
import axios from 'axios';

// THAY ĐỔI IP NÀY THÀNH IP CỦA MÁY TÍNH CHẠY PYTHON API
const BASE_URL = 'http://192.168.1.8:5000'; // ⚠️ THAY ĐỔI IP NÀY!

console.log('🔗 API Base URL:', BASE_URL);

// Tạo axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000, // 30 giây
  headers: {
    'Content-Type': 'application/json',
    // Thêm headers cho ngrok nếu cần
    'ngrok-skip-browser-warning': 'true',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`🔄 API Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    const errorMessage = error.response?.data?.error || error.message || 'Unknown error';
    console.error('❌ Response Error:', {
      status: error.response?.status,
      message: errorMessage,
      url: error.config?.url,
    });
    return Promise.reject(error);
  }
);

export const mushroomAPI = {
  // ===== ENDPOINTS CÓ SẴN TRONG PYTHON API =====
  
  // Test kết nối với thông tin debug chi tiết
  testConnection: async () => {
    try {
      console.log('🔍 Testing connection to:', BASE_URL);
      const response = await api.get('/test');
      console.log('✅ Connection successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Connection failed:', error);
      
      // Thông báo lỗi chi tiết hơn
      let errorMessage = 'Không thể kết nối đến server. ';
      
      if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
        errorMessage += '\n🔍 Kiểm tra:\n';
        errorMessage += '• Máy tính đang chạy Python API?\n';
        errorMessage += '• Điện thoại và máy tính cùng WiFi?\n';
        errorMessage += `• IP address đúng: ${BASE_URL}?\n`;
        errorMessage += '• Tắt VPN nếu có\n';
        errorMessage += '• Kiểm tra firewall';
      } else if (error.response?.status === 404) {
        errorMessage += 'API endpoint không tồn tại';
      } else if (error.response?.status >= 500) {
        errorMessage += 'Lỗi server Python';
      }
      
      throw new Error(errorMessage);
    }
  },

  // Kiểm tra sức khỏe server
  healthCheck: async () => {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      throw new Error('Server không hoạt động: ' + (error.response?.data?.error || error.message));
    }
  },

  // Nhận diện nấm từ ảnh - Gemini info đã có trong response
  predictMushroom: async (base64Image) => {
    try {
      console.log('🍄 Sending prediction request...');
      const response = await api.post('/predict', {
        image: base64Image,
      });
      console.log('✅ Prediction successful');
      return response.data;
    } catch (error) {
      console.error('❌ Prediction failed:', error);
      
      let errorMessage = 'Không thể nhận diện nấm. ';
      
      if (error.code === 'NETWORK_ERROR') {
        errorMessage += 'Mất kết nối mạng.';
      } else if (error.response?.status === 400) {
        errorMessage += 'Ảnh không hợp lệ.';
      } else if (error.response?.status === 500) {
        errorMessage += 'Lỗi xử lý server.';
      } else {
        errorMessage += error.response?.data?.error || error.message;
      }
      
      throw new Error(errorMessage);
    }
  },

  // Test Gemini API riêng biệt
  testGemini: async (mushroomName = 'Agaricus bisporus') => {
    try {
      const response = await api.post('/test-gemini', {
        mushroom_name: mushroomName
      });
      return response.data;
    } catch (error) {
      throw new Error('Không thể test Gemini API: ' + (error.response?.data?.error || error.message));
    }
  },

  // Force redownload model files
  redownloadFiles: async () => {
    try {
      const response = await api.post('/redownload');
      return response.data;
    } catch (error) {
      throw new Error('Không thể tải lại files: ' + (error.response?.data?.error || error.message));
    }
  },

  // ===== LOCAL STORAGE FUNCTIONS =====
  // Những function này chỉ hoạt động với Redux/AsyncStorage, KHÔNG gọi API

  // ❌ KHÔNG GỌI API - Chỉ để tương thích với code cũ
  getHistory: async () => {
    console.log('📝 Note: getHistory chỉ hoạt động với local storage');
    return { message: 'History được lưu trong Redux store' };
  },

  // ❌ KHÔNG GỌI API - Chỉ để tương thích với code cũ  
  getFavorites: async () => {
    console.log('📝 Note: getFavorites chỉ hoạt động với local storage');
    return { message: 'Favorites được lưu trong Redux store' };
  },

  // ❌ KHÔNG GỌI API - Chỉ để tương thích với code cũ
  addToFavorites: async (favoriteData) => {
    console.log('📝 Note: addToFavorites chỉ hoạt động với Redux dispatch');
    console.log('✅ Data sẽ được lưu local:', favoriteData);
    return { success: true, message: 'Đã lưu vào local storage' };
  },

  // ❌ KHÔNG GỌI API - Chỉ để tương thích với code cũ
  removeFromFavorites: async (favoriteId) => {
    console.log('📝 Note: removeFromFavorites chỉ hoạt động với Redux dispatch');
    console.log('✅ ID sẽ được xóa local:', favoriteId);
    return { success: true, message: 'Đã xóa khỏi local storage' };
  },

  // ❌ KHÔNG GỌI API - Chỉ để tương thích với code cũ
  getStatistics: async () => {
    console.log('📝 Note: getStatistics chỉ hoạt động với local data');
    return { message: 'Statistics được tính từ local data' };
  },

  // Utility function để test nhiều URLs
  testMultipleConnections: async () => {
    const urlsToTest = [
      'http://192.168.1.8:5000',
      'http://localhost:5000',
      'http://127.0.0.1:5000'
    ];

    console.log('🔍 Testing multiple URLs...');
    
    for (const testUrl of urlsToTest) {
      try {
        console.log(`Testing: ${testUrl}`);
        const testApi = axios.create({
          baseURL: testUrl,
          timeout: 5000,
          headers: {
            'ngrok-skip-browser-warning': 'true',
          },
        });
        
        const response = await testApi.get('/test');
        console.log(`✅ SUCCESS: ${testUrl}`, response.data);
        return { url: testUrl, success: true, data: response.data };
      } catch (error) {
        console.log(`❌ FAILED: ${testUrl}`, error.message);
      }
    }
    
    throw new Error('Không thể kết nối đến bất kỳ URL nào');
  },
};

// Export default
export default api;