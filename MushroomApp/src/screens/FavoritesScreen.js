// src/screens/FavoritesScreen.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Image,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { removeFavorite } from '../store/slices/favoritesSlice';

export default function FavoritesScreen({ navigation }) {
  const { favorites } = useSelector(state => state.favorites);
  const dispatch = useDispatch();

  const handleRemoveFavorite = (item) => {
    Alert.alert(
      'Xóa khỏi yêu thích',
      `Bạn có chắc muốn xóa "${item.mushroom_name}" khỏi danh sách yêu thích?`,
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            dispatch(removeFavorite(item.id));
            console.log('✅ Removed from favorites:', item.mushroom_name);
          },
        },
      ]
    );
  };

  const handleItemPress = (item) => {
    // Chuyển đến màn hình chi tiết với dữ liệu từ favorites
    const result = {
      predicted_class: item.mushroom_name,
      confidence: item.confidence || 0,
      is_poisonous: item.is_poisonous || false,
      imageUri: item.image_uri,
      gemini_info: JSON.stringify({
        name: item.mushroom_name,
        scientific_name: item.scientific_name,
        edibility: item.edibility,
        toxicity_level: item.toxicity_level,
        appearance: item.description,
        warnings: item.is_poisonous ? "Cảnh báo: Có thể độc!" : "Có thể ăn được nhưng hãy xác nhận với chuyên gia"
      })
    };

    navigation.navigate('MushroomDetail', { result });
  };

  const renderFavoriteItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.favoriteItem}
      onPress={() => handleItemPress(item)}
      activeOpacity={0.7}
    >
      {/* Hiển thị ảnh nếu có */}
      {item.image_uri && (
        <View style={styles.imageContainer}>
          <Image source={{ uri: item.image_uri }} style={styles.image} />
        </View>
      )}

      <View style={styles.favoriteContent}>
        <View style={styles.favoriteInfo}>
          <Text style={styles.mushroomName}>{item.mushroom_name}</Text>
          
          {item.scientific_name && item.scientific_name !== item.mushroom_name && (
            <Text style={styles.scientificName}>{item.scientific_name}</Text>
          )}

          {/* Hiển thị thông tin về độ tin cậy */}
          {item.confidence && (
            <Text style={styles.confidence}>Độ tin cậy: {item.confidence}%</Text>
          )}

          {/* Hiển thị trạng thái an toàn */}
          <View style={[
            styles.safetyBadge,
            { backgroundColor: item.is_poisonous ? '#F44336' : '#4CAF50' }
          ]}>
            <Text style={styles.safetyText}>
              {item.is_poisonous ? '⚠️ Có thể độc' : '✅ Có thể ăn được'}
            </Text>
          </View>

          {/* Hiển thị ngày thêm */}
          <Text style={styles.addedDate}>
            Thêm vào: {new Date(item.created_at || item.added_date || Date.now()).toLocaleDateString('vi-VN')}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleRemoveFavorite(item)}
        >
          <Ionicons name="heart" size={24} color="#F44336" />
        </TouchableOpacity>
      </View>

      {/* Hiển thị mô tả */}
      {item.description && (
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>
      )}

      {/* Hiển thị khả năng ăn được */}
      {item.edibility && (
        <Text style={styles.edibility}>
          Khả năng ăn được: {item.edibility}
        </Text>
      )}
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="heart-outline" size={80} color="#ccc" />
      <Text style={styles.emptyText}>Chưa có nấm yêu thích</Text>
      <Text style={styles.emptySubText}>
        Thêm nấm vào danh sách yêu thích từ màn hình chi tiết
      </Text>
      <TouchableOpacity 
        style={styles.goToCameraButton}
        onPress={() => navigation.navigate('Camera')}
      >
        <Ionicons name="camera" size={20} color="#4CAF50" />
        <Text style={styles.goToCameraText}>Chụp ảnh nhận diện nấm</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header với số lượng */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Nấm yêu thích</Text>
        <Text style={styles.headerCount}>({favorites.length} loại)</Text>
      </View>

      <FlatList
        data={favorites}
        renderItem={renderFavoriteItem}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={favorites.length === 0 ? styles.emptyList : styles.list}
        showsVerticalScrollIndicator={false}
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
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  headerCount: {
    fontSize: 14,
    color: '#666',
  },
  list: {
    padding: 15,
  },
  emptyList: {
    flex: 1,
    justifyContent: 'center',
  },
  favoriteItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageContainer: {
    height: 120,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    marginBottom: 10,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  favoriteContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  favoriteInfo: {
    flex: 1,
  },
  mushroomName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  scientificName: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#666',
    marginBottom: 4,
  },
  confidence: {
    fontSize: 12,
    color: '#888',
    marginBottom: 4,
  },
  safetyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginBottom: 4,
  },
  safetyText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  addedDate: {
    fontSize: 12,
    color: '#999',
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    lineHeight: 18,
  },
  edibility: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
    fontStyle: 'italic',
  },
  deleteButton: {
    padding: 5,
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
  goToCameraButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 20,
  },
  goToCameraText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
});