import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function IdentificationGuideScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Ionicons name="book-outline" size={60} color="#4CAF50" />
          <Text style={styles.title}>Hướng dẫn nhận diện nấm</Text>
        </View>
        
        <View style={styles.guideSection}>
          <Text style={styles.sectionTitle}>🍄 Cách sử dụng ứng dụng:</Text>
          <Text style={styles.guideText}>
            1. Chụp ảnh nấm rõ nét, đủ ánh sáng{'\n'}
            2. Đảm bảo nấm chiếm ít nhất 70% khung hình{'\n'}
            3. Chụp từ nhiều góc độ khác nhau{'\n'}
            4. Xem kết quả và thông tin chi tiết
          </Text>
        </View>

        <View style={styles.warningSection}>
          <Text style={styles.warningTitle}>⚠️ Cảnh báo quan trọng:</Text>
          <Text style={styles.warningText}>
            • KHÔNG bao giờ ăn nấm dựa vào kết quả từ ứng dụng{'\n'}
            • Luôn tham khảo chuyên gia về nấm{'\n'}
            • Ứng dụng chỉ mang tính tham khảo{'\n'}
            • Nhiều loại nấm độc rất giống nấm ăn được
          </Text>
        </View>

        <View style={styles.guideSection}>
          <Text style={styles.sectionTitle}>📸 Mẹo chụp ảnh tốt:</Text>
          <Text style={styles.guideText}>
            • Chụp trong điều kiện ánh sáng tự nhiên{'\n'}
            • Tránh chụp khi quá tối hoặc quá sáng{'\n'}
            • Làm sạch nấm trước khi chụp{'\n'}
            • Chụp cả mũ nấm và cuống nấm{'\n'}
            • Không sử dụng flash nếu không cần thiết
          </Text>
        </View>

        <View style={styles.guideSection}>
          <Text style={styles.sectionTitle}>🔍 Các đặc điểm cần chú ý:</Text>
          <Text style={styles.guideText}>
            • Màu sắc và hình dạng mũ nấm{'\n'}
            • Cấu trúc phiến nấm hoặc lỗ nhỏ{'\n'}
            • Hình dạng và màu sắc cuống{'\n'}
            • Môi trường sống (đất, gỗ, cây){'\n'}
            • Mùi hương đặc trưng
          </Text>
        </View>

        <View style={styles.disclaimerSection}>
          <Text style={styles.disclaimerTitle}>📋 Từ chối trách nhiệm:</Text>
          <Text style={styles.disclaimerText}>
            Ứng dụng này được phát triển cho mục đích giáo dục và tham khảo. 
            Chúng tôi không chịu trách nhiệm cho bất kỳ hậu quả nào từ việc 
            sử dụng thông tin từ ứng dụng này để quyết định ăn nấm.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
    paddingTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 15,
    textAlign: 'center',
  },
  guideSection: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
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
    marginBottom: 12,
  },
  guideText: {
    fontSize: 15,
    color: '#555',
    lineHeight: 24,
  },
  warningSection: {
    backgroundColor: '#FFF3E0',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  warningTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#E65100',
    marginBottom: 12,
  },
  warningText: {
    fontSize: 15,
    color: '#E65100',
    lineHeight: 24,
    fontWeight: '500',
  },
  disclaimerSection: {
    backgroundColor: '#FFEBEE',
    padding: 20,
    borderRadius: 12,
    marginBottom: 30,
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  disclaimerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#C62828',
    marginBottom: 12,
  },
  disclaimerText: {
    fontSize: 15,
    color: '#C62828',
    lineHeight: 24,
  },
});