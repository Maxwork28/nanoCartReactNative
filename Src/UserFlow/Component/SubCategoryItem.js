 


import React, { useState ,useEffect} from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { setSelectedItem } from '../../redux/reducers/itemSlice';
import { addToWishlist, removeFromWishlist } from '../../redux/reducers/wishlistSlice';
import Icon from 'react-native-vector-icons/FontAwesome';
import { BASE_URL } from '../../config/apiConfig';
import { isItemInWishlist, getWishlistItem } from '../../utils/wishlistUtils';

const SubCategoryItem = ({ item, navigation, onWishlistChange }) => {
  const token = useSelector((state) => state.auth.token);
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const dispatch = useDispatch();

  // Debug: Log wishlist state for this item
  const isInWishlist = isItemInWishlist(wishlistItems, item?.itemId, item?.defaultColor || 'Black');
  
  // Force re-render when wishlist state changes
  useEffect(() => {
    setForceUpdate(prev => prev + 1);
  }, [wishlistItems]);
  const [showModal, setShowModal] = useState(false);
  const [forceUpdate, setForceUpdate] = useState(0);

  // Check if item is out of stock
  const isOutOfStock = item?.isOutOfStock || item?.totalStock === 0;

  // Component rendering

  const handleHeartPress = async () => {
    const itemId = item?.itemId;
    const color = item?.defaultColor || 'Black';

    if (!itemId) {
      console.warn('item.itemId is missing');
      return;
    }

    // Check if item is already in wishlist
    const isInWishlist = isItemInWishlist(wishlistItems, itemId, color);
    
    console.log('🔍 Heart pressed for item:', itemId, 'Color:', color, 'Is in wishlist:', isInWishlist);

    if (!token) {
      dispatch(setSelectedItem({ itemId, color }));
      navigation.navigate('Login', {
        fromScreen: 'SubCategoryScreen',
        actionAfterLogin: 'like_item',
        itemId,
      });
      return;
    }

    try {
      if (isInWishlist) {
        // Remove from wishlist
        const wishlistItem = getWishlistItem(wishlistItems, itemId, color);
        if (!wishlistItem?._id) {
          return;
        }

        const res = await fetch(`${BASE_URL}/userwishlist/remove`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ itemId, color }),
        });

        let data;
        try {
          data = await res.json();
          console.log('📥 Remove from wishlist API response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Failed to parse JSON response:', error);
          const errorText = await res.text();
          console.error('❌ Raw response:', errorText);
          return;
        }
        
        if (res.ok && data.success) {
          // Remove from Redux state
          console.log('➖ Removing from Redux state:', wishlistItem._id);
          dispatch(removeFromWishlist(wishlistItem._id));
          // Force re-render to update icon color
          setForceUpdate(prev => prev + 1);
          // Notify parent component
          if (onWishlistChange) {
            onWishlistChange();
          }
        }
      } else {
        // Add to wishlist
        const res = await fetch(`${BASE_URL}/userwishlist/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ itemId, color }),
        });

        let data;
        try {
          data = await res.json();
          console.log('📥 Add to wishlist API response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Failed to parse JSON response:', error);
          const errorText = await res.text();
          console.error('❌ Raw response:', errorText);
          return;
        }
        
        if (res.ok && data.success) {
          // Update Redux state with the new wishlist item
          console.log('➕ Adding to Redux state:', data.data);
          // Extract the items array from the wishlist object
          const wishlistItems = data.data.items || [];
          // Add each item individually to Redux
          wishlistItems.forEach(item => {
            dispatch(addToWishlist(item));
          });
          console.log('➕ Added items to Redux:', wishlistItems);
          // Force re-render to update icon color
          setForceUpdate(prev => prev + 1);
          // Notify parent component
          if (onWishlistChange) {
            onWishlistChange();
          }
        }
      }
    } catch (error) {
      console.error('Wishlist API error:', error);
    }
  };

  // Function to render dynamic stars based on userAverageRating
  const renderStars = (rating) => {
    const fullStars = Math.floor(rating); // Number of full stars
    const hasHalfStar = rating % 1 >= 0.5; // Check for half star (0.5 or greater)
    const totalStars = 5; // Total stars to display
    const stars = [];

    // Add full stars
    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Icon key={`full-${i}`} name="star" size={12} color="#FF9017" />
      );
    }

    // Add half star if applicable
    if (hasHalfStar && fullStars < totalStars) {
      stars.push(
        <Icon key="half" name="star-half-empty" size={12} color="#FF9017" />
      );
    }

    // Add empty stars to fill up to 5
    for (let i = stars.length; i < totalStars; i++) {
      stars.push(
        <Icon key={`empty-${i}`} name="star-o" size={12} color="#FF9017" />
      );
    }

    return stars;
  };

  return (
    <TouchableOpacity
      style={[styles.card, isOutOfStock && styles.outOfStockCard]}
      onPress={() => navigation.navigate('ProductDetail', { itemId: item.itemId })}
      disabled={isOutOfStock}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: item.image?.uri || 'https://via.placeholder.com/150' }}
          style={[styles.image, isOutOfStock && styles.outOfStockImage]}
          onError={(e) => console.log('Image load error:', e.nativeEvent.error)}
        />
        
        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <View style={styles.outOfStockOverlay}>
            <View style={styles.outOfStockStamp}>
              <Text style={styles.outOfStockStampText}>OUT OF STOCK</Text>
            </View>
          </View>
        )}
        
        <TouchableOpacity 
          style={[styles.heartIcon, isOutOfStock && styles.outOfStockHeartIcon]} 
          onPress={handleHeartPress}
          disabled={isOutOfStock}
        >
          <View style={styles.heartBackground}>
            <Icon 
              name={isInWishlist ? 'heart' : 'heart-o'} 
              size={16} 
              color={isInWishlist ? '#D2691E' : '#666'} 
              key={`${item?.itemId}-${isInWishlist}-${forceUpdate}`}
            />
          </View>
        </TouchableOpacity>
      </View>

      <View style={[styles.contentContainer, isOutOfStock && styles.outOfStockContent]}>
        <Text numberOfLines={2} style={[styles.title, isOutOfStock && styles.outOfStockTitle]}>
          {item.name || 'No Name'}
        </Text>
        {/* <Text style={styles.subtitle}>Women's Party Wear</Text> */}

        <View style={styles.priceContainer}>
          <Text style={[styles.mrpLabel, isOutOfStock && styles.outOfStockText]}>MRP</Text>
          <Text style={[styles.mrp, isOutOfStock && styles.outOfStockText]}>₹{item.mrp || 'N/A'}</Text>
          <Text style={[styles.price, isOutOfStock && styles.outOfStockText]}>₹{item.price || 'N/A'}</Text>
          <Text style={[styles.discount, isOutOfStock && styles.outOfStockText]}>
            {Math.round(item.discount) || 0}% Off
          </Text>
        </View>

        <View style={styles.ratingContainer}>
          <View style={styles.stars}>
            {renderStars(item.userAverageRating || 0)}
            <Text style={[styles.rating, isOutOfStock && styles.outOfStockText]}> 
              {item.userAverageRating ? item.userAverageRating.toFixed(1) : 'N/A'}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '47%',
    backgroundColor: '#fff',
    marginVertical: 8,
    marginHorizontal: '1.5%',
    borderRadius: 8,
    overflow: 'visible',
  },
  outOfStockCard: {
    opacity: 0.7,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 3/4,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  outOfStockImage: {
    opacity: 0.5,
  },
  outOfStockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  outOfStockStamp: {
    backgroundColor: '#FF4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    transform: [{ rotate: '-15deg' }],
  },
  outOfStockText: {
    color: '#999',
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  outOfStockStampText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  heartIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 1,
  },
  outOfStockHeartIcon: {
    opacity: 0.5,
  },
  heartBackground: {
    backgroundColor: '#FFFFFF',
    borderRadius: 50,
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  heartImage: {
    width: 16,
    height: 16,
  },
  contentContainer: {
    padding: 8,
  },
  outOfStockContent: {
    opacity: 0.7,
  },
  title: {
    fontSize: 14,
    color: '#333333',
    marginBottom: 4,
    lineHeight: 20,
  },
  outOfStockTitle: {
    color: '#999',
  },
  subtitle: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 6,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 4,
  },
  mrpLabel: {
    fontSize: 12,
    color: '#666666',
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
  },
  mrp: {
    fontSize: 12,
    color: '#666666',
    textDecorationLine: 'line-through',
  },
  discount: {
    fontSize: 12,
    color: '#FF6B00',
    fontWeight: '500',
  },
  ratingContainer: {
    marginTop: 4,
  },
  stars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 12,
    color: '#333333',
    marginLeft: 2,
  },
});

export default SubCategoryItem;