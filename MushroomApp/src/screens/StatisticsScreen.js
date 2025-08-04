import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useSelector } from 'react-redux';

export default function StatisticsScreen() {
  const { statistics } = useSelector(state => state.predictions);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Thống kê</Text>
        <Text style={styles.stat}>Tổng số lần nhận diện: {statistics.totalPredictions}</Text>
        <Text style={styles.stat}>Số nấm độc: {statistics.poisonousCount}</Text>
        <Text style={styles.stat}>Số nấm an toàn: {statistics.edibleCount}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  text: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  mushroomName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  confidence: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  safetyBadge: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  safetyText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  stat: {
    fontSize: 16,
    color: '#333',
    marginBottom: 10,
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 5,
  },
});