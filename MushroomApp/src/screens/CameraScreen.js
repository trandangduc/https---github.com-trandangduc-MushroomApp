// src/screens/CameraScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  ActivityIndicator,
  Dimensions,
  StatusBar,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch } from 'react-redux';
import {addPredictionWithImage, savePredictions , setLoading } from '../store/slices/predictionsSlice';
import { mushroomAPI } from '../services/api';
import { store } from '../store/store';
const { width, height } = Dimensions.get('window');

export default function CameraScreen({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [hasCameraPermission, setHasCameraPermission] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('checking');
  const dispatch = useDispatch();

  useEffect(() => {
    requestPermissions();
    checkServerConnection();
  }, []);

  const requestPermissions = async () => {
    try {
      // Request camera permission
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      setHasCameraPermission(cameraPermission.status === 'granted');
      
      // Request media library permission
      const mediaPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      setHasPermission(mediaPermission.status === 'granted');
      
      if (cameraPermission.status !== 'granted' || mediaPermission.status !== 'granted') {
        Alert.alert(
          'Quyền truy cập',
          'Ứng dụng cần quyền truy cập camera và thư viện ảnh để hoạt động đầy đủ.'
        );
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
      setHasPermission(false);
      setHasCameraPermission(false);
    }
  };

  const checkServerConnection = async () => {
    try {
      console.log('🔄 Kiểm tra kết nối server...');
      const response = await mushroomAPI.testConnection();
      console.log('✅ Server response:', response);
      setConnectionStatus('connected');
    } catch (error) {
      console.error('❌ Server connection failed:', error);
      setConnectionStatus('failed');
    }
  };

  const takePhoto = async () => {
    if (!hasCameraPermission) {
      Alert.alert(
        'Không có quyền truy cập camera',
        'Vui lòng cấp quyền truy cập camera để chụp ảnh.',
        [
          { text: 'Hủy', style: 'cancel' },
          { text: 'Cài đặt', onPress: () => requestPermissions() }
        ]
      );
      return;
    }

    try {
      setIsAnalyzing(true);
      dispatch(setLoading(true));

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        await analyzeMushroom(result.assets[0].base64);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Lỗi', 'Không thể chụp ảnh. Vui lòng thử lại.');
    } finally {
      setIsAnalyzing(false);
      dispatch(setLoading(false));
    }
  };

  const pickImageFromGallery = async () => {
    if (!hasPermission) {
      Alert.alert(
        'Không có quyền truy cập thư viện',
        'Vui lòng cấp quyền truy cập thư viện ảnh.',
        [
          { text: 'Hủy', style: 'cancel' },
          { text: 'Cài đặt', onPress: () => requestPermissions() }
        ]
      );
      return;
    }

    try {
      setIsAnalyzing(true);
      dispatch(setLoading(true));

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        await analyzeMushroom(result.assets[0].base64);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Lỗi', 'Không thể chọn ảnh từ thư viện.');
    } finally {
      setIsAnalyzing(false);
      dispatch(setLoading(false));
    }
  };

  const showImagePickerOptions = () => {
    Alert.alert(
      'Chọn ảnh nấm',
      'Bạn muốn chụp ảnh mới hay chọn từ thư viện?',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Chụp ảnh', onPress: takePhoto },
        { text: 'Từ thư viện', onPress: pickImageFromGallery }
      ],
      { cancelable: true }
    );
  };

  const analyzeMushroom = async (base64Image) => {
    try {
      const result = await mushroomAPI.predictMushroom(base64Image);
      
      if (result.status === 'success') {
        const imageUri = `data:image/jpeg;base64,${base64Image}`;
        
        // Thêm prediction với image
        dispatch(addPredictionWithImage({
          ...result,
          imageUri
        }));
        
        // Lưu thủ công sau khi thêm
        setTimeout(() => {
          const state = store.getState().predictions;
          dispatch(savePredictions({
            predictions: state.predictions,
            statistics: state.statistics,
            images: state.images
          }));
        }, 100);
        
        navigation.navigate('MushroomDetail', { 
          result: { ...result, imageUri }
        });
      }
    } catch (error) {
      console.error('Error analyzing mushroom:', error);
      Alert.alert('Lỗi kết nối', error.message);
    }
  };

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return '#4CAF50';
      case 'failed': return '#F44336';
      default: return '#FF9800';
    }
  };

  const getConnectionStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'Server OK';
      case 'failed': return 'Lỗi kết nối';
      default: return 'Đang kiểm tra...';
    }
  };

  if (hasPermission === null || hasCameraPermission === null) {
    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#4CAF50" />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Đang yêu cầu quyền truy cập...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (hasPermission === false && hasCameraPermission === false) {
    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#4CAF50" />
        <View style={styles.centerContainer}>
          <Ionicons name="camera-off-outline" size={80} color="#ccc" />
          <Text style={styles.permissionText}>
            Không có quyền truy cập camera và thư viện ảnh
          </Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermissions}>
            <Text style={styles.permissionButtonText}>Cấp quyền</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#4CAF50" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Nhận diện nấm AI</Text>
        <TouchableOpacity
          style={styles.connectionButton}
          onPress={checkServerConnection}
        >
          <Text style={[styles.connectionText, { color: getConnectionStatusColor() }]}>
            {getConnectionStatusText()}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <View style={styles.iconContainer}>
            <Ionicons name="camera-outline" size={100} color="#4CAF50" />
          </View>
          
          <Text style={styles.mainTitle}>Nhận diện nấm bằng AI</Text>
          <Text style={styles.subtitle}>
            Chụp ảnh nấm hoặc chọn từ thư viện để AI phân tích và xác định loại nấm
          </Text>

          <View style={styles.featuresContainer}>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
              <Text style={styles.featureText}>Nhận diện 50+ loại nấm</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="shield-checkmark" size={20} color="#4CAF50" />
              <Text style={styles.featureText}>Phân biệt nấm độc/ăn được</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="information-circle" size={20} color="#4CAF50" />
              <Text style={styles.featureText}>Thông tin chi tiết từ AI</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons - CHỈ GIỮ NÚT CHÍNH */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[styles.primaryButton, isAnalyzing && styles.buttonDisabled]}
            onPress={showImagePickerOptions}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? (
              <>
                <ActivityIndicator size="small" color="#fff" style={styles.buttonIcon} />
                <Text style={styles.primaryButtonText}>Đang phân tích...</Text>
              </>
            ) : (
              <>
                <Ionicons name="camera" size={24} color="#fff" style={styles.buttonIcon} />
                <Text style={styles.primaryButtonText}>Chọn ảnh nấm</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Secondary Actions - Chỉ giữ 2 nút phụ */}
          <View style={styles.secondaryActions}>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => navigation.navigate('Statistics')}
            >
              <Ionicons name="stats-chart" size={20} color="#4CAF50" />
              <Text style={styles.secondaryButtonText}>Xem thống kê</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => navigation.navigate('Guide')}
            >
              <Ionicons name="help-circle" size={20} color="#4CAF50" />
              <Text style={styles.secondaryButtonText}>Hướng dẫn</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Connection Status */}
        <View style={styles.statusContainer}>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Trạng thái server:</Text>
            <View style={[styles.statusBadge, { backgroundColor: getConnectionStatusColor() }]}>
              <Text style={styles.statusText}>{getConnectionStatusText()}</Text>
            </View>
          </View>
          {connectionStatus === 'failed' && (
            <TouchableOpacity 
              style={styles.retryButton}
              onPress={checkServerConnection}
            >
              <Ionicons name="refresh" size={16} color="#4CAF50" />
              <Text style={styles.retryText}>Thử lại</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Loading Overlay */}
      {isAnalyzing && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingContent}>
            <ActivityIndicator size="large" color="#4CAF50" />
            <Text style={styles.loadingTitle}>Đang phân tích nấm</Text>
            <Text style={styles.loadingSubtitle}>AI đang xử lý ảnh của bạn...</Text>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingTop: Platform.OS === 'ios' ? 0 : StatusBar.currentHeight,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#4CAF50',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  connectionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  connectionText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
  },
  instructionsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    minHeight: height * 0.4,
  },
  iconContainer: {
    marginBottom: 25,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 25,
    paddingHorizontal: 15,
  },
  featuresContainer: {
    alignItems: 'flex-start',
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  featureText: {
    fontSize: 14,
    color: '#555',
    marginLeft: 10,
  },
  actionsContainer: {
    paddingVertical: 20,
    marginBottom: 15,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    minHeight: 56,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonIcon: {
    marginRight: 10,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    flex: 0.48,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    minHeight: 44,
  },
  secondaryButtonText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  statusContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    marginBottom: Platform.OS === 'ios' ? 15 : 10,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusLabel: {
    fontSize: 14,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    paddingVertical: 8,
    minHeight: 36,
  },
  retryText: {
    color: '#4CAF50',
    fontSize: 14,
    marginLeft: 5,
    fontWeight: '500',
  },
  permissionText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginVertical: 20,
    lineHeight: 24,
  },
  permissionButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  permissionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 15,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingContent: {
    backgroundColor: '#fff',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
    minWidth: width * 0.7,
    marginHorizontal: 20,
  },
  loadingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 15,
  },
  loadingSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
});