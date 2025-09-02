import React, { useState } from 'react';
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
import CustomToast from '../../UserFlow/Component/CustomToast';
import { isItemInWishlist, getWishlistItem } from '../../utils/wishlistUtils';

const PartnerSubCategoryItem = ({ item, navigation }) => {
  const token = useSelector((state) => state.auth.token);
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const dispatch = useDispatch();
  const [showModal, setShowModal] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [forceUpdate, setForceUpdate] = useState(0);

  console.log('📦 Rendering SubCategoryItem:', JSON.stringify(item, null, 2));

  const handleHeartPress = async () => {
    const itemId = item?.itemId;
    const color = item?.defaultColor || 'Black';

    if (!itemId) {
      console.warn('item.itemId is missing');
      return;
    }

    // Check if item is already in wishlist
    const isInWishlist = isItemInWishlist(wishlistItems, itemId, color);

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
          setToastMessage('Item not found in wishlist');
          setToastType('error');
          setToastVisible(true);
          return;
        }

        const res = await fetch(`${BASE_URL}/partner/wishlist/removeitem`, {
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
          setToastMessage('Failed to remove from wishlist - server error');
          setToastType('error');
          setToastVisible(true);
          return;
        }
        
        if (res.ok && data.success) {
          // Remove from Redux state
          dispatch(removeFromWishlist(wishlistItem._id));
          setToastMessage('Item removed from wishlist successfully!');
          setToastType('wishlist');
          setToastVisible(true);
          // Force re-render to update icon color
          setForceUpdate(prev => prev + 1);
        } else {
          setToastMessage(data.message || 'Failed to remove from wishlist');
          setToastType('error');
          setToastVisible(true);
        }
      } else {
        // Add to wishlist
        const res = await fetch(`${BASE_URL}/partner/wishlist/create`, {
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
          setToastMessage('Failed to add to wishlist - server error');
          setToastType('error');
          setToastVisible(true);
          return;
        }
        
        if (res.ok && data.success) {
          // Update Redux state with the new wishlist item
          const wishlistItems = data.data.items || [];
          wishlistItems.forEach(item => {
            dispatch(addToWishlist(item));
          });
          console.log('➕ Added items to Redux:', wishlistItems);
          setToastMessage('Item added to wishlist successfully!');
          setToastType('wishlist');
          setToastVisible(true);
          // Force re-render to update icon color
          setForceUpdate(prev => prev + 1);
        } else {
          setToastMessage(data.message || 'Failed to add to wishlist');
          setToastType('error');
          setToastVisible(true);
        }
      }
    } catch (error) {
      console.error('Wishlist API error:', error);
      setToastMessage('Something went wrong while updating wishlist');
      setToastType('error');
      setToastVisible(true);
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
      style={styles.card}
      onPress={() => navigation.navigate('PartnerProductDetail', { itemId: item.itemId })}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: item.image?.uri || 'https://via.placeholder.com/150' }}
          style={styles.image}
          onError={(e) => console.log('Image load error:', e.nativeEvent.error)}
        />
        <TouchableOpacity style={styles.heartIcon} onPress={handleHeartPress}>
          <View style={styles.heartBackground}>
            <Icon 
              name={isItemInWishlist(wishlistItems, item?.itemId, item?.defaultColor || 'Black') ? 'heart' : 'heart-o'} 
              size={16} 
              color={isItemInWishlist(wishlistItems, item?.itemId, item?.defaultColor || 'Black') ? '#D2691E' : '#666'} 
              key={forceUpdate}
            />
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.contentContainer}>
        <Text numberOfLines={2} style={styles.title}>{item.name || 'No Name'}</Text>
        {/* <Text style={styles.subtitle}>Women's Party Wear</Text> */}

        <View style={styles.priceContainer}>
          <Text style={styles.mrpLabel}>MRP</Text>
          <Text style={styles.mrp}>₹{item.mrp || 'N/A'}</Text>
          <Text style={styles.price}>₹{item.price || 'N/A'}</Text>
          <Text style={styles.discount}>{Math.round(item.discount) || 0}% Off</Text>
        </View>

        <View style={styles.ratingContainer}>
          <View style={styles.stars}>
            {renderStars(item.userAverageRating || 0)}
            <Text style={styles.rating}> {item.userAverageRating ? item.userAverageRating.toFixed(1) : 'N/A'}</Text>
          </View>
        </View>
      </View>
      
      {/* Custom Toast */}
      <CustomToast
        visible={toastVisible}
        message={toastMessage}
        type={toastType}
        onHide={() => setToastVisible(false)}
      />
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
  heartIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 1,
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
  title: {
    fontSize: 14,
    color: '#333333',
    marginBottom: 4,
    lineHeight: 20,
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

export default PartnerSubCategoryItem;