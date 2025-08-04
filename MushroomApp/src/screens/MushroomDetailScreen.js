// src/screens/MushroomDetailScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch } from 'react-redux';
import { addFavorite } from '../store/slices/favoritesSlice';
// ❌ KHÔNG IMPORT mushroomAPI nữa vì không cần gọi API cho favorites
// import { mushroomAPI } from '../services/api';

export default function MushroomDetailScreen({ route, navigation }) {
  const { result } = route.params;
  const [detailedInfo, setDetailedInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    loadDetailedInfo();
  }, []);

  const loadDetailedInfo = async () => {
    try {
      // Thông tin từ Gemini đã có trong result.gemini_info
      if (result.gemini_info) {
        try {
          // Thử parse JSON từ Gemini
          const cleanedInfo = result.gemini_info.replace(/```json|```/g, '').trim();
          const info = JSON.parse(cleanedInfo);
          setDetailedInfo(info);
          console.log('✅ Successfully parsed Gemini info:', info);
        } catch (parseError) {
          console.log('❌ Error parsing Gemini JSON:', parseError);
          // Nếu parse lỗi, tạo thông tin cơ bản
          setDetailedInfo({
            name: result.predicted_class,
            scientific_name: result.predicted_class,
            edibility: result.is_poisonous ? "Độc" : "Ăn được",
            appearance: "Thông tin chi tiết không có sẵn",
            warnings: result.is_poisonous ? "Cảnh báo: Có thể độc, không nên ăn!" : "Có thể ăn được nhưng hãy xác nhận với chuyên gia"
          });
        }
      } else {
        // Nếu không có gemini_info, tạo thông tin cơ bản
        setDetailedInfo({
          name: result.predicted_class,
          scientific_name: result.predicted_class,
          edibility: result.is_poisonous ? "Độc" : "Ăn được",
          appearance: "Thông tin chi tiết không có sẵn",
          warnings: result.is_poisonous ? "Cảnh báo: Có thể độc, không nên ăn!" : "Có thể ăn được nhưng hãy xác nhận với chuyên gia"
        });
      }
    } catch (error) {
      console.log('❌ Error in loadDetailedInfo:', error);
      // Fallback với thông tin cơ bản
      setDetailedInfo({
        name: result.predicted_class,
        scientific_name: result.predicted_class,
        edibility: result.is_poisonous ? "Độc" : "Ăn được",
        appearance: "Không thể tải thông tin chi tiết",
        warnings: "Luôn tham khảo chuyên gia trước khi sử dụng nấm"
      });
    } finally {
      setLoading(false);
    }
  };

  // ✅ SỬA: Chỉ lưu vào Redux/localStorage, KHÔNG gọi API
  const addToFavorites = async () => {
    try {
      const favoriteData = {
        id: `${result.predicted_class}_${Date.now()}`, // Tạo ID unique
        mushroom_name: result.predicted_class,
        scientific_name: detailedInfo?.scientific_name || result.predicted_class,
        description: detailedInfo?.appearance || 'Mô tả không có sẵn',
        confidence: result.confidence,
        is_poisonous: result.is_poisonous,
        image_uri: result.imageUri,
        created_at: new Date().toISOString(),
        edibility: detailedInfo?.edibility || (result.is_poisonous ? "Độc" : "Ăn được"),
        toxicity_level: detailedInfo?.toxicity_level || "Không rõ"
      };
      
      // ✅ CHỈ dispatch vào Redux store (sẽ tự động lưu vào AsyncStorage)
      dispatch(addFavorite(favoriteData));
      
      console.log('✅ Added to favorites locally:', favoriteData);
      Alert.alert('Thành công', 'Đã thêm vào danh sách yêu thích');
      
    } catch (error) {
      console.error('❌ Error adding to favorites:', error);
      Alert.alert('Lỗi', 'Không thể thêm vào yêu thích: ' + error.message);
    }
  };

  const searchOnGoogle = () => {
    const query = encodeURIComponent(`${result.predicted_class} mushroom identification`);
    Linking.openURL(`https://www.google.com/search?q=${query}`);
  };

  const getToxicityColor = (level) => {
    if (!level) return '#9E9E9E';
    
    switch (level.toLowerCase()) {
      case 'không độc': return '#4CAF50';
      case 'nhẹ': return '#FFC107';
      case 'trung bình': return '#FF9800';
      case 'cao': return '#F44336';
      case 'chết người': return '#D32F2F';
      default: return '#9E9E9E';
    }
  };

  const InfoRow = ({ title, value }) => {
    if (!value || value === "null" || value === "undefined") return null;
    return (
      <View style={styles.infoRow}>
        <Text style={styles.infoTitle}>{title}:</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header với ảnh */}
        {result.imageUri && (
          <View style={styles.imageContainer}>
            <Image source={{ uri: result.imageUri }} style={styles.image} />
          </View>
        )}

        {/* Main Result Card */}
        <View style={styles.resultCard}>
          <View style={styles.resultHeader}>
            <Text style={styles.mushroomName}>{result.predicted_class}</Text>
            <Text style={styles.confidence}>Độ tin cậy: {result.confidence}%</Text>
          </View>
          
          <View style={[
            styles.safetyBadge,
            { backgroundColor: result.is_poisonous ? '#F44336' : '#4CAF50' }
          ]}>
            <Text style={styles.safetyText}>
              {result.is_poisonous ? '⚠️ CÓ THỂ ĐỘC' : '✅ CÓ THỂ ĂN ĐƯỢC'}
            </Text>
          </View>

          {result.is_poisonous && (
            <View style={styles.warningBox}>
              <Ionicons name="warning" size={20} color="#F44336" />
              <Text style={styles.warningText}>
                Cảnh báo: Không ăn nấm này! Hãy tham khảo chuyên gia trước khi sử dụng.
              </Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton} onPress={addToFavorites}>
            <Ionicons name="heart-outline" size={20} color="#4CAF50" />
            <Text style={styles.actionButtonText}>Yêu thích</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={searchOnGoogle}>
            <Ionicons name="search-outline" size={20} color="#4CAF50" />
            <Text style={styles.actionButtonText}>Tìm Google</Text>
          </TouchableOpacity>
        </View>

        {/* Detailed Information */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4CAF50" />
            <Text style={styles.loadingText}>Đang tải thông tin chi tiết...</Text>
          </View>
        ) : detailedInfo ? (
          <View style={styles.detailCard}>
            <Text style={styles.sectionTitle}>Thông tin chi tiết</Text>
            
            <InfoRow title="Tên tiếng Việt" value={detailedInfo.name} />
            <InfoRow title="Tên khoa học" value={detailedInfo.scientific_name} />
            <InfoRow title="Khả năng ăn được" value={detailedInfo.edibility} />
            
            {detailedInfo.toxicity_level && (
              <View style={styles.infoRow}>
                <Text style={styles.infoTitle}>Mức độ độc tính:</Text>
                <View style={[
                  styles.toxicityBadge,
                  { backgroundColor: getToxicityColor(detailedInfo.toxicity_level) }
                ]}>
                  <Text style={styles.toxicityText}>{detailedInfo.toxicity_level}</Text>
                </View>
              </View>
            )}
            
            <InfoRow title="Mô tả hình dáng" value={detailedInfo.appearance} />
            <InfoRow title="Môi trường sống" value={detailedInfo.habitat} />
            <InfoRow title="Mùa xuất hiện" value={detailedInfo.season} />
            <InfoRow title="Loài tương tự" value={detailedInfo.similar_species} />
            
            {detailedInfo.cooking_methods && (
              <InfoRow title="Cách chế biến" value={detailedInfo.cooking_methods} />
            )}
            
            {detailedInfo.health_benefits && (
              <InfoRow title="Lợi ích sức khỏe" value={detailedInfo.health_benefits} />
            )}
            
            {detailedInfo.warnings && (
              <View style={styles.warningsSection}>
                <Text style={styles.warningsTitle}>⚠️ Cảnh báo và lưu ý:</Text>
                <Text style={styles.warningsText}>{detailedInfo.warnings}</Text>
              </View>
            )}
            
            <InfoRow title="Phân bố địa lý" value={detailedInfo.distribution} />
          </View>
        ) : (
          <View style={styles.noInfoContainer}>
            <Ionicons name="information-circle-outline" size={50} color="#ccc" />
            <Text style={styles.noInfoText}>Không có thông tin chi tiết</Text>
          </View>
        )}

        {/* Footer với disclaimer */}
        <View style={styles.disclaimerContainer}>
          <Text style={styles.disclaimerText}>
            ⚠️ Lưu ý: Thông tin này chỉ mang tính chất tham khảo. 
            Không sử dụng ứng dụng này để quyết định ăn nấm trong tự nhiên. 
            Luôn tham khảo ý kiến chuyên gia về nấm trước khi sử dụng.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    height: 250,
    backgroundColor: '#000',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  resultCard: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultHeader: {
    marginBottom: 15,
  },
  mushroomName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  confidence: {
    fontSize: 16,
    color: '#666',
  },
  safetyBadge: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    alignItems: 'center',
  },
  safetyText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  warningText: {
    flex: 1,
    marginLeft: 10,
    color: '#E65100',
    fontSize: 14,
    fontWeight: '500',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 15,
    marginBottom: 15,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  actionButtonText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
    color: '#4CAF50',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 30,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
  },
  detailCard: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  infoRow: {
    marginBottom: 12,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  toxicityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 4,
  },
  toxicityText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  warningsSection: {
    backgroundColor: '#FFEBEE',
    padding: 15,
    borderRadius: 8,
    marginVertical: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  warningsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#C62828',
    marginBottom: 8,
  },
  warningsText: {
    fontSize: 14,
    color: '#C62828',
    lineHeight: 20,
  },
  noInfoContainer: {
    alignItems: 'center',
    padding: 40,
  },
  noInfoText: {
    marginTop: 15,
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  disclaimerContainer: {
    backgroundColor: '#FFF3E0',
    margin: 15,
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  disclaimerText: {
    fontSize: 12,
    color: '#E65100',
    lineHeight: 18,
    textAlign: 'center',
  },
});