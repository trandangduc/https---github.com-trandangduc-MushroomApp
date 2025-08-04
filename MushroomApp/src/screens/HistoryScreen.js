// src/screens/HistoryScreen.js
import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { 
  removePrediction, 
  clearPredictions, 
  loadPredictions,
  resetError 
} from '../store/slices/predictionsSlice';

export default function HistoryScreen({ navigation }) {
  const { predictions, loading, error, isLoaded } = useSelector(state => state.predictions);
  const dispatch = useDispatch();

  useEffect(() => {
    // Load predictions from AsyncStorage when component mounts
    if (!isLoaded) {
      dispatch(loadPredictions());
    }
  }, [dispatch, isLoaded]);

  useEffect(() => {
    // Handle errors
    if (error) {
      Alert.alert(
        'Lỗi',
        error,
        [
          { text: 'OK', onPress: () => dispatch(resetError()) }
        ]
      );
    }
  }, [error, dispatch]);

  const handleDeletePrediction = (id) => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa kết quả nhận diện này?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Xóa', 
          style: 'destructive',
          onPress: () => dispatch(removePrediction(id))
        }
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      'Xác nhận xóa tất cả',
      'Bạn có chắc chắn muốn xóa toàn bộ lịch sử nhận diện?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Xóa tất cả', 
          style: 'destructive',
          onPress: () => dispatch(clearPredictions())
        }
      ]
    );
  };

  const renderPredictionItem = ({ item }) => (
    <TouchableOpacity
      style={styles.predictionItem}
      onPress={() => navigation.navigate('MushroomDetail', { result: item })}
    >
      <View style={styles.predictionContent}>
        <View style={styles.predictionInfo}>
          <Text style={styles.mushroomName}>{item.predicted_class}</Text>
          <Text style={styles.confidence}>Độ tin cậy: {item.confidence}%</Text>
          <Text style={styles.timestamp}>
            {new Date(item.timestamp).toLocaleString('vi-VN')}
          </Text>
        </View>
        <View style={[
          styles.safetyBadge,
          { backgroundColor: item.is_poisonous ? '#F44336' : '#4CAF50' }
        ]}>
          <Text style={styles.safetyText}>
            {item.is_poisonous ? 'Độc' : 'An toàn'}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeletePrediction(item.id)}
      >
        <Ionicons name="trash-outline" size={20} color="#F44336" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="time-outline" size={80} color="#ccc" />
      <Text style={styles.emptyText}>Chưa có lịch sử nhận diện</Text>
      <Text style={styles.emptySubText}>
        Hãy chụp ảnh nấm để bắt đầu nhận diện
      </Text>
    </View>
  );

  const renderLoadingState = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#4CAF50" />
      <Text style={styles.loadingText}>Đang tải lịch sử...</Text>
    </View>
  );

  if (loading && !isLoaded) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Lịch sử nhận diện</Text>
        </View>
        {renderLoadingState()}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Lịch sử nhận diện</Text>
        {predictions.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleClearAll}
          >
            <Text style={styles.clearButtonText}>Xóa tất cả</Text>
          </TouchableOpacity>
        )}
      </View>
      
      <FlatList
        data={predictions}
        renderItem={renderPredictionItem}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={predictions.length === 0 ? styles.emptyList : styles.list}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={() => dispatch(loadPredictions())}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  clearButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#F44336',
    borderRadius: 20,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  list: {
    padding: 15,
  },
  emptyList: {
    flex: 1,
    justifyContent: 'center',
  },
  predictionItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  predictionContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  predictionInfo: {
    flex: 1,
  },
  mushroomName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  confidence: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 12,
    color: '#999',
  },
  safetyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 10,
  },
  safetyText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  deleteButton: {
    padding: 10,
    marginLeft: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 20,
    textAlign: 'center',
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
    marginTop: 10,
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
});