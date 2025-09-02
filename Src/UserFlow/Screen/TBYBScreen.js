import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import { BASE_URL } from '../../config/apiConfig';

const { width } = Dimensions.get('window');

const TBYBScreen = ({ navigation }) => {
  const token = useSelector(state => state.auth.token);
  const [tbybEntries, setTbybEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Helper function to format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'long' });
    const suffix = getDaySuffix(day);
    return `${day}${suffix} ${month}`;
  };

  const getDaySuffix = (day) => {
    if (day >= 11 && day <= 13) return 'th';
    switch (day % 10) {
      case 1: return 'st';
      case 2: return 'nd';
      case 3: return 'rd';
      default: return 'th';
    }
  };

  // Fetch TBYB entries
  const fetchTBYBEntries = async () => {
    try {
      console.log('🔄 Fetching TBYB entries...');
      setLoading(true);
      setError(null);

      const response = await fetch(`${BASE_URL}/user/tbyb`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const responseText = await response.text();
      console.log('📡 TBYB Response Status:', response.status);
      console.log('📡 TBYB Response Text:', responseText);

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (jsonError) {
        console.error('❌ JSON Parse Error (TBYB):', jsonError.message);
        throw new Error(`Failed to parse TBYB response: ${responseText.substring(0, 100)}...`);
      }

      if (response.ok && data.success) {
        console.log('✅ TBYB entries fetched successfully:', data.data.length);
        setTbybEntries(data.data);
      } else {
        console.error('❌ Failed to fetch TBYB entries:', data.message);
        setError(data.message || 'Failed to fetch TBYB entries');
      }
    } catch (error) {
      console.error('❌ Error fetching TBYB entries:', error.message);
      setError('Something went wrong while fetching TBYB entries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchTBYBEntries();
    } else {
      setError('Please log in to view TBYB entries');
      setLoading(false);
    }
  }, [token]);

  // Flatten TBYB entries to get individual items
  const flattenedProducts = tbybEntries.flatMap(entry => 
    entry.images.map(image => ({
      id: `${entry._id}_${image.itemId._id}`,
      name: image.itemId.name,
      category: image.itemId.categoryId?.name || 'Unisex Collections',
      dateAdded: formatDate(entry.createdAt),
      image: { uri: image.itemId.image },
      itemId: image.itemId._id,
      tbybImages: image.tbybImageUrl,
    }))
  );
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.imageWrapper}>
        <Image source={item.image} style={styles.image} />
        {/* <TouchableOpacity style={styles.deleteIcon}>
          <Image source={require('../../assets/Images/delete.png')} style={styles.deleteImg} />
        </TouchableOpacity> */}
      </View>
      <View style={styles.details}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.category}>{item.category}</Text>
        <Text style={styles.date}>Added on {item.dateAdded}</Text>
      </View>
      <TouchableOpacity 
        style={styles.button}
        onPress={() => navigation.navigate('ProductDetail', { itemId: item.itemId })}
      >
        <Text style={styles.buttonText}>VIEW PRODUCT</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backArrow}>{'←'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>TBYB</Text>
        {/* <TouchableOpacity>
          <Image source={require('../../assets/Images/info.png')} style={styles.infoIcon} />
        </TouchableOpacity> */}
      </View>

      {/* Loading State */}
      {loading && (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#D6722F" />
          <Text style={styles.loadingText}>Loading TBYB entries...</Text>
        </View>
      )}

      {/* Error State */}
      {error && !loading && (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchTBYBEntries}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Empty State */}
      {!loading && !error && flattenedProducts.length === 0 && (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>No TBYB entries found</Text>
          <Text style={styles.emptySubtext}>Try some products to see them here</Text>
        </View>
      )}

      {/* Grid */}
      {!loading && !error && flattenedProducts.length > 0 && (
        <FlatList
          data={flattenedProducts}
          keyExtractor={(item) => item.id}
          numColumns={2}
          renderItem={renderItem}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          contentContainerStyle={{ padding: 12 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  backArrow: { fontSize: 20, fontWeight: '600' },
  headerTitle: { fontSize: 16, fontWeight: 'bold' },
  infoIcon: { width: 20, height: 20, resizeMode: 'contain' },

  card: {
    backgroundColor: '#fff',
    width: (width - 40) / 2,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
    elevation: 3,
  },
  imageWrapper: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 170,
    resizeMode: 'cover',
  },
  deleteIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    elevation: 2,
  },
  deleteImg: {
    width: 14,
    height: 14,
    resizeMode: 'contain',
  },
  details: {
    padding: 10,
  },
  name: {
    fontWeight: 'bold',
    fontSize: 13,
    marginBottom: 2,
  },
  category: {
    fontSize: 11,
    color: '#777',
    marginBottom: 2,
  },
  date: {
    fontSize: 11,
    color: '#D6722F',
  },
  button: {
    backgroundColor: '#D6722F',
    paddingVertical: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#ff4444',
    textAlign: 'center',
    marginBottom: 15,
  },
  retryButton: {
    backgroundColor: '#D6722F',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
  },
  retryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});

export default TBYBScreen;
