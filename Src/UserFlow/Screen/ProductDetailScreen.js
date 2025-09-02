
import { useRoute, useNavigation } from '@react-navigation/native';
import Header from '../Component/Header';
import AccordionItem from '../Component/AccordionItem';
import Icon from 'react-native-vector-icons/FontAwesome';
import Feather from 'react-native-vector-icons/Feather';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
  TextInput,
  Modal,
  Alert,
  SafeAreaView,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addToWishlist, removeFromWishlist } from '../../redux/reducers/wishlistSlice';
import { setCartItems } from '../../redux/reducers/cartSlice';
import { BASE_URL } from '../../config/apiConfig';
import { isItemInWishlist, getWishlistItem } from '../../utils/wishlistUtils';

const ProductDetailScreen = () => {
  const { width, height } = useWindowDimensions();
  const route = useRoute();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const token = useSelector(state => state.auth.token);
  const { itemId } = route.params || {};
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [product, setProduct] = useState(null);
  const [selectedColorImages, setSelectedColorImages] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [ratingsData, setRatingsData] = useState(null);
  const [ratingsLoading, setRatingsLoading] = useState(true);
  const [recommendedItems, setRecommendedItems] = useState([]);
  const [recommendedLoading, setRecommendedLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [forceUpdate, setForceUpdate] = useState(0);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const [showCartSuccessModal, setShowCartSuccessModal] = useState(false);
  const wishlistItems = useSelector(state => state.wishlist.items);
  const cartItems = useSelector(state => state.cart.items);

  // Force re-render when wishlist changes
  useEffect(() => {
    setForceUpdate(prev => prev + 1);
  }, [wishlistItems]);

  // Helper function to convert createdAt to "X time ago"
  const timeAgo = (dateString) => {
    console.log('🕒 timeAgo called with dateString:', dateString);
    
    const now = new Date();
    const pastDate = new Date(dateString);
    
    console.log('🕒 Current time:', now.toISOString());
    console.log('🕒 Past date:', pastDate.toISOString());
    
    const diffInMs = now - pastDate;
    console.log('🕒 Time difference in ms:', diffInMs);
    
    // Handle invalid dates or future dates
    if (isNaN(diffInMs) || diffInMs < 0) {
      console.log('⚠️ Invalid date or future date detected');
      return 'Just now';
    }
    
    const diffInSeconds = Math.floor(diffInMs / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const diffInWeeks = Math.floor(diffInDays / 7);
    const diffInMonths = Math.floor(diffInDays / 30);
    const diffInYears = Math.floor(diffInDays / 365);
    
    console.log('🕒 Calculated time differences:', {
      seconds: diffInSeconds,
      minutes: diffInMinutes,
      hours: diffInHours,
      days: diffInDays,
      weeks: diffInWeeks,
      months: diffInMonths,
      years: diffInYears
    });

    if (diffInYears > 0) {
      return `${diffInYears} year${diffInYears > 1 ? 's' : ''} ago`;
    } else if (diffInMonths > 0) {
      return `${diffInMonths} month${diffInMonths > 1 ? 's' : ''} ago`;
    } else if (diffInWeeks > 0) {
      return `${diffInWeeks} week${diffInWeeks > 1 ? 's' : ''} ago`;
    } else if (diffInDays > 0) {
      return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    } else if (diffInHours > 0) {
      return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else if (diffInMinutes > 0) {
      return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds > 0) {
      return `${diffInSeconds} second${diffInSeconds !== 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  };

  // Fetch product details
  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      if (!itemId) throw new Error('No item ID provided');
      if (!token) {
        Alert.alert(
          'Login Required',
          'Please log in to view product details.',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('Login', {
                fromScreen: 'ProductDetail',
                itemId,
              }),
            },
          ],
          { cancelable: false }
        );
        return;
      }

      const res = await fetch(`${BASE_URL}/itemDetails/item/${itemId}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || `HTTP error! Status: ${res.status}`);
      }

      const json = await res.json();
      console.log('Product details response:', json);
      if (json.data && json.data.length > 0) {
        const productData = json.data[0];
        console.log('🔍 DEBUG - Product data received:', {
          itemId: productData.itemId,
          isOutOfStock: productData.itemId?.isOutOfStock,
          totalStock: productData.itemId?.totalStock,
          imagesByColor: productData.imagesByColor?.length
        });
        setProduct(productData);
        if (productData.imagesByColor?.length > 0) {
          setSelectedColorImages(productData.imagesByColor[0].images);
          setSizes(productData.imagesByColor[0].sizes || []);
          setSelectedColor(productData.imagesByColor[0].color);
          setSelectedSize(productData.imagesByColor[0].sizes?.[0]?.size || null);
        }
      } else {
        throw new Error('No product data found');
      }
    } catch (err) {
      console.error('Error fetching product details:', err.message);
      setError(
        err.message.includes('401')
          ? 'Session expired. Please log in again.'
          : 'Failed to load product details. Please try again.',
      );
      if (err.message.includes('401')) {
        Alert.alert(
          'Session Expired',
          'Your session has expired. Please log in again.',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('Login', {
                fromScreen: 'ProductDetail',
                itemId,
              }),
            },
          ],
          { cancelable: false }
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetails();
  }, [itemId, token, navigation]);

  // Fetch ratings and reviews
  useEffect(() => {
    console.log('🔄 useEffect: Fetching ratings and reviews triggered');
    console.log('🎯 Dependencies:', { itemId, hasToken: !!token });
    
    const fetchRatingsReviews = async () => {
      try {
        console.log('📥 Fetching ratings and reviews from:', `${BASE_URL}/user/ratingreview/${itemId}`);
        setRatingsLoading(true);
        
        const res = await fetch(`${BASE_URL}/user/ratingreview/${itemId}`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        console.log('📡 Ratings response status:', res.status);
        console.log('📡 Ratings response headers:', Object.fromEntries(res.headers.entries()));
        
        const json = await res.json();
        console.log('🌐 Ratings response:', JSON.stringify(json, null, 2));
        
        if (json.success && json.data) {
          console.log('✅ Ratings data received successfully');
          console.log('📊 Ratings data structure:', {
            averageRating: json.data.averageRating,
            totalRating: json.data.totalRating,
            totalReview: json.data.totalReview,
            reviewsCount: json.data.data?.length || 0,
            hasCustomerImages: json.data.arrayOfCustomerImage?.length > 0
          });
          setRatingsData(json.data);
        } else {
          console.log('⚠️ No ratings data or invalid response');
          console.log('📋 Response structure:', Object.keys(json));
          setRatingsData(null);
        }
      } catch (err) {
        console.error('❌ Error fetching ratings and reviews:', err);
        console.error('❌ Error message:', err.message);
        console.error('❌ Error stack:', err.stack);
        setRatingsData(null);
      } finally {
        console.log('🔄 Setting ratings loading to false');
        setRatingsLoading(false);
      }
    };

    fetchRatingsReviews();
  }, [itemId, token]);

  // Fetch cart data
  useEffect(() => {
    const fetchCartData = async () => {
      if (!token) return;
      
      try {
        console.log('🛒 Fetching cart data');
        const res = await fetch(`${BASE_URL}/usercart`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        const json = await res.json();
        console.log('🛒 Cart data response:', json);
        
        if (json.success && json.data?.items) {
          dispatch(setCartItems(json.data.items));
          console.log('🛒 Cart items updated in Redux:', json.data.items.length);
        } else {
          console.log('🛒 No cart items found');
          dispatch(setCartItems([]));
        }
      } catch (err) {
        console.error('❌ Error fetching cart data:', err);
        dispatch(setCartItems([]));
      }
    };

    fetchCartData();
  }, [token, dispatch]);

  // Fetch recommended items
  useEffect(() => {
    const fetchRecommendedItems = async () => {
      try {
        setRecommendedLoading(true);
        const res = await fetch(`${BASE_URL}/items`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        const json = await res.json();
        console.log('🔄 Recommended items response:', json);
        if (json.success && json.data && json.data.items) {
          const filteredItems = json.data.items.filter(item => item._id !== itemId);
          console.log('🎯 Filtered recommended items:', filteredItems.length, 'items');
          console.log('🎯 Recommended items details:', filteredItems.map(item => ({
            _id: item._id,
            name: item.name,
            image: item.image
          })));
          setRecommendedItems(filteredItems);
        } else {
          console.log('⚠️ No recommended items found');
          setRecommendedItems([]);
        }
      } catch (err) {
        console.error('Error fetching recommended items:', err);
        setRecommendedItems([]);
      } finally {
        setRecommendedLoading(false);
      }
    };

    fetchRecommendedItems();
  }, [itemId, token]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#D2691E" />
        <Text style={styles.loadingText}>Loading product details...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchProductDetails}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>No product found</Text>
      </View>
    );
  }

  const { itemId: itemInfo, imagesByColor, sizeChart, deliveryDescription, returnPolicy, About, isSize, howToMeasure } = product;
  
  console.log('🔍 DEBUG - Full product object:', JSON.stringify(product, null, 2));
  console.log('🔍 DEBUG - itemInfo object:', JSON.stringify(itemInfo, null, 2));
  
  // Check if selected size and color combination is out of stock
  const selectedColorObj = imagesByColor?.find(colorObj => colorObj.color === selectedColor);
  const selectedSizeObj = selectedColorObj?.sizes?.find(sz => sz.size === selectedSize);
  const isOutOfStock = selectedSizeObj?.isOutOfStock || selectedSizeObj?.stock === 0;
  
  console.log('🔍 DEBUG - ProductDetailScreen out-of-stock check:', {
    selectedColor: selectedColor,
    selectedSize: selectedSize,
    selectedColorObj: selectedColorObj,
    selectedSizeObj: selectedSizeObj,
    isOutOfStock: selectedSizeObj?.isOutOfStock,
    stock: selectedSizeObj?.stock,
    calculatedIsOutOfStock: isOutOfStock
  });

  const handleColorSelect = (colorObj) => {
    console.log('🔍 DEBUG - Color selected:', colorObj.color);
    setSelectedColor(colorObj.color);
    setSelectedColorImages(colorObj.images);
    setSizes(colorObj.sizes);
    setSelectedSize(colorObj.sizes?.[0]?.size || null);
  };

  const handleSizeSelect = (size) => {
    console.log('🔍 DEBUG - Size selected:', size);
    setSelectedSize(size);
  };

  // PincodeChecker component for pincode input and check
  const PincodeChecker = ({ deliveryPincode }) => {
    const [pincode, setPincode] = useState('');
    const [result, setResult] = useState(null);

    const handleCheck = () => {
      if (!pincode) return;
      if (deliveryPincode.includes(Number(pincode))) {
        setResult('available');
      } else {
        setResult('not_available');
      }
    };

    return (
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <TextInput
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: '#ccc',
              borderRadius: 4,
              paddingVertical: 10,
              paddingHorizontal: 12,
              backgroundColor: '#fff',
              fontSize: 15,
            }}
            placeholder="Enter Pincode"
            keyboardType="numeric"
            value={pincode}
            onChangeText={setPincode}
            maxLength={6}
          />
          <TouchableOpacity
            style={{
              backgroundColor: '#FF6B00',
              paddingVertical: 10,
              paddingHorizontal: 18,
              borderRadius: 4,
              marginLeft: 8,
            }}
            onPress={handleCheck}
          >
            <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 15 }}>CHECK</Text>
          </TouchableOpacity>
        </View>
        {result === 'available' && (
          <Text style={{ color: 'green', fontSize: 14, marginTop: 2 }}>
            Delivery available to this pincode!
          </Text>
        )}
        {result === 'not_available' && (
          <Text style={{ color: 'red', fontSize: 14, marginTop: 2 }}>
            Sorry, delivery is not available to this pincode.
          </Text>
        )}
      </View>
    );
  };

  // Render stars dynamically based on average rating
  const renderStars = (averageRating) => {
    const rating = parseFloat(averageRating);
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <View style={styles.starsContainer}>
        {[...Array(fullStars)].map((_, idx) => (
          <Icon key={`full-${idx}`} name="star" size={16} color="#FFB800" />
        ))}
        {hasHalfStar && <Icon key="half" name="star-half-o" size={16} color="#FFB800" />}
        {[...Array(emptyStars)].map((_, idx) => (
          <Icon key={`empty-${idx}`} name="star-o" size={16} color="#FFB800" />
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      <View style={[styles.header, {
        paddingHorizontal: width * 0.04,
        paddingVertical: height * 0.02,
        marginTop: height * 0.02,
      }]}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Image
              source={require('../../assets/icon/BackIcon.png')}
              style={[styles.backIcon, {
                width: width * 0.06,
                height: width * 0.06,
                marginRight: width * 0.03,
              }]}
            />
          </TouchableOpacity>
          <Image
            source={require('../../assets/icon/logo.png')}
            style={[styles.logo, {
              width: width * 0.16,
              height: width * 0.16,
            }]}
          />
        </View>
        <View style={[styles.headerRight, { gap: width * 0.04 }]}>
          <TouchableOpacity onPress={() => navigation.navigate('Search')}>
            <Image
              source={require('../../assets/icon/SearchIcon.png')}
              style={[styles.headerIcon, {
                width: width * 0.06,
                height: width * 0.06,
              }]}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={styles.cartIconContainer}>
            <Image
              source={require('../../assets/icon/CartIcon.png')}
              style={[styles.headerIcon, {
                width: width * 0.06,
                height: width * 0.06,
              }]}
            />
            {cartItems.length > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>
                  {cartItems.length > 99 ? '99+' : cartItems.length}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 180 }} showsVerticalScrollIndicator={false}>
        {/* Main Image & Thumbnails */}
        <View style={styles.imageSection}>
          <TouchableWithoutFeedback onPress={() => navigation.navigate('ProductDetailPhoto', { images: selectedColorImages })}>
            <Image source={{ uri: selectedColorImages[0]?.url }} style={styles.mainImage} resizeMode="cover" />
          </TouchableWithoutFeedback>
          <ScrollView style={styles.sideImages} showsVerticalScrollIndicator={true}>
            {selectedColorImages.slice(1).map((img, idx) => (
              <Image key={idx} source={{ uri: img.url }} style={styles.thumbnail} resizeMode="cover" />
            ))}
          </ScrollView>
        </View>

        {/* Colors Section */}
        <View style={styles.colorsMainContainer}>
          <View style={styles.colorsRow}>
            <View style={styles.colorTitleContainer}>
              <Text style={styles.colorsText}>Colors</Text>
            </View>
            <View style={styles.colorBoxesRow}>
              {imagesByColor.map((colorObj, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.colorBox,
                    { backgroundColor: colorObj.hexCode },
                    selectedColor === colorObj.color ? styles.selectedColorBox : {},
                  ]}
                  onPress={() => handleColorSelect(colorObj)}
                />
              ))}
            </View>
            {/* <View style={styles.shareContainer}>
              <Text style={styles.shareText}>SHARE</Text>
              <Feather name="share-2" size={16} color="black" style={{ marginLeft: 5 }} />
            </View> */}
          </View>
        </View>

        {/* Product Details */}
        <View style={styles.details}>
          <Text style={styles.title}>{itemInfo?.name || 'Unknown Product'}</Text>
          <Text style={styles.subTitle}>{itemInfo?.description || 'No description available'}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.strikeThrough}>₹{itemInfo?.MRP || 'N/A'}</Text>
            <Text style={styles.price}> ₹{itemInfo?.discountedPrice || 'N/A'}</Text>
            <Text style={styles.discount}>({Math.round(itemInfo?.discountPercentage || 0)}% off)</Text>
          </View>
          <Text style={styles.delivery}>{deliveryDescription || 'No delivery information available'}</Text>
        </View>

        {/* Sizes */}
        {isSize && (
          <View style={styles.priceSizeSection}>
            <View style={styles.sizeRow}>
              <Text style={styles.sizeText}>Select a size</Text>
              <TouchableOpacity onPress={() => navigation.navigate('SizeChart', {
                sizeChart,
                howToMeasure,
                itemId: itemInfo?._id,
                imagesByColor,
                selectedColor,
                sizes,
                selectedColorObj: imagesByColor?.find(colorObj => colorObj.color === selectedColor),
              })}>
                <Text style={styles.sizeChartText}>SIZE CHART</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.sizeOptions}>
              {sizes.map((szObj, idx) => (
                <TouchableOpacity
                  key={szObj.size}
                  style={[
                    styles.sizeBox,
                    selectedSize === szObj.size ? styles.selectedSizeBox : {},
                    szObj.stock === 0 && { opacity: 0.5 },
                  ]}
                  onPress={() => szObj.stock > 0 && handleSizeSelect(szObj.size)}
                  disabled={szObj.stock === 0}
                >
                  <Text style={[
                    styles.sizeBoxText,
                    selectedSize === szObj.size ? styles.selectedSizeBoxText : {},
                    szObj.stock === 0 && { textDecorationLine: 'line-through', color: '#aaa' },
                  ]}>
                    {szObj.size}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.deliveryText}>Fastest 2-3 days delivery to 100+ pincodes</Text>

            {/* Try Before You Buy Button */}
            <TouchableOpacity
              style={[styles.tryBeforeButton, isOutOfStock && styles.disabledButton]}
              onPress={() => {
                console.log('🔍 DEBUG - Try Before You Buy button pressed:', {
                  isOutOfStock: isOutOfStock,
                  selectedColor: selectedColor,
                  selectedColorImages: selectedColorImages
                });
                
                if (isOutOfStock) {
                  console.log('🔍 DEBUG - Showing out of stock alert for Try Before You Buy');
                  Alert.alert('Out of Stock', 'This item is currently out of stock and cannot be tried on.');
                  return;
                }
                if (!selectedColor || !selectedColorImages || !selectedColorImages[0]?.url) {
                  console.log('🔍 DEBUG - No color selected for Try Before You Buy');
                  Alert.alert('Error', 'Please select a color before trying on.');
                  return;
                }
                console.log('🔍 DEBUG - Navigating to UploadTBYB');
                navigation.navigate('UploadTBYB', {
                  garmentImage: selectedColorImages[0].url,
                  itemId: itemInfo?._id,
                  category: itemInfo?.category || 'tops',
                  selectedColor,
                });
              }}
            >
              <Image
                source={require('../../assets/Images/Tshirt.png')}
                style={[styles.tbybIcon, isOutOfStock && styles.disabledIcon]}
              />
              <Text style={[styles.tryBeforeText, isOutOfStock && styles.disabledText]}>
                {isOutOfStock ? 'OUT OF STOCK' : 'TRY BEFORE YOU BUY'}
              </Text>
              {console.log('🔍 DEBUG - Try Before You Buy button render:', { isOutOfStock, text: isOutOfStock ? 'OUT OF STOCK' : 'TRY BEFORE YOU BUY' })}
            </TouchableOpacity>
          </View>
        )}

        {/* Accordion Sections */}
        <View style={styles.accordionContainer}>
          <AccordionItem title="About the Product">
            <Text>{About || 'No product information available'}</Text>
          </AccordionItem>

          <AccordionItem title="Check Delivery at Your Pincode">
            <PincodeChecker deliveryPincode={product?.deliveryPincode || []} />
          </AccordionItem>

          <AccordionItem title="Return Policies">
            <Text>{returnPolicy || 'No return policy available'}</Text>
          </AccordionItem>
        </View>

        {/* Ratings & Reviews */}
        <View style={styles.ratingsSection}>
          {console.log('🔄 Rendering ratings section:', {
            ratingsLoading,
            hasRatingsData: !!ratingsData,
            averageRating: ratingsData?.averageRating,
            totalRating: ratingsData?.totalRating,
            totalReview: ratingsData?.totalReview
          })}
          
          <Text style={styles.sectionTitle}>Ratings & Reviews</Text>
          {ratingsLoading ? (
            <View>
              {console.log('📊 Showing loading indicator for ratings')}
              <ActivityIndicator size="small" color="#9B5AF5" style={{ marginTop: 10 }} />
            </View>
          ) : ratingsData ? (
            <View style={styles.ratingContainer}>
              {console.log('📊 Rendering ratings data:', {
                averageRating: ratingsData.averageRating,
                totalRating: ratingsData.totalRating,
                totalReview: ratingsData.totalReview
              })}
              
              <View style={styles.ratingHeader}>
                <Text style={styles.ratingScore}>{ratingsData.averageRating}</Text>
                {renderStars(ratingsData.averageRating)}
              </View>
              <Text style={styles.ratingCount}>
                {ratingsData.totalRating} Ratings | {ratingsData.totalReview} Reviews
              </Text>
            </View>
          ) : (
            <View>
              {console.log('⚠️ No ratings data available to display')}
              <Text style={styles.ratingCount}>No ratings or reviews available</Text>
            </View>
          )}
        </View>

        {/* Customer Photos */}
        <View style={styles.customerPhotosSection}>
          {console.log('🔄 Rendering customer photos section:', {
            ratingsLoading,
            hasRatingsData: !!ratingsData,
            customerImagesCount: ratingsData?.arrayOfCustomerImage?.length || 0,
            hasCustomerImages: ratingsData?.arrayOfCustomerImage?.length > 0
          })}
          
          <Text style={styles.sectionTitle}>Customer Photos</Text>
          {ratingsLoading ? (
            <View>
              {console.log('📊 Showing loading indicator for customer photos')}
              <ActivityIndicator size="small" color="#9B5AF5" style={{ marginTop: 10 }} />
            </View>
          ) : ratingsData && ratingsData.arrayOfCustomerImage && ratingsData.arrayOfCustomerImage.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photosContainer}>
              {console.log('📊 Rendering customer photos:', {
                imagesCount: ratingsData.arrayOfCustomerImage.length,
                imageUrls: ratingsData.arrayOfCustomerImage
              })}
              
              {ratingsData.arrayOfCustomerImage.map((imgUrl, idx) => {
                console.log('🎨 Rendering customer photo at index:', idx, { imgUrl });
                return <Image key={idx} source={{ uri: imgUrl }} style={styles.customerPhoto} />;
              })}
            </ScrollView>
          ) : (
            <View>
              {console.log('⚠️ No customer photos available to display')}
              <Text style={styles.ratingCount}>No customer photos available</Text>
            </View>
          )}
        </View>

        {/* Customer Reviews */}
        <View style={styles.reviewsSection}>
          {console.log('🔄 Rendering reviews section:', {
            ratingsLoading,
            hasRatingsData: !!ratingsData,
            reviewsCount: ratingsData?.data?.length || 0,
            showAllReviews,
            displayedReviewsCount: showAllReviews ? (ratingsData?.data?.length || 0) : Math.min(1, ratingsData?.data?.length || 0)
          })}
          
          {ratingsLoading ? (
            <View>
              {console.log('📊 Showing loading indicator for reviews')}
              <ActivityIndicator size="small" color="#9B5AF5" style={{ marginTop: 10 }} />
            </View>
          ) : ratingsData && ratingsData.data && ratingsData.data.length > 0 ? (
            <>
              {console.log('📊 Rendering reviews:', {
                totalReviews: ratingsData.data.length,
                showingAll: showAllReviews,
                reviewsToShow: showAllReviews ? ratingsData.data.length : 1
              })}
              
              {(showAllReviews ? ratingsData.data : ratingsData.data.slice(0, 1)).map((review, idx) => {
                console.log('🎨 Rendering review at index:', idx, {
                  reviewerName: review.userId?.name || 'Anonymous',
                  rating: review.rating,
                  sizeBought: review.sizeBought,
                  createdAt: review.createdAt,
                  reviewText: review.review?.substring(0, 50) + '...'
                });
                
                return (
                  <View key={idx} style={styles.reviewItem}>
                    <View style={styles.reviewHeader}>
                      <Text style={styles.reviewerName}>{review.userId?.name || 'Anonymous'}</Text>
                      <View style={styles.ratingBadge}>
                        <Text style={styles.ratingText}>{review.rating} ★</Text>
                      </View>
                    </View>
                    <Text style={styles.reviewSize}>
                      Size bought: {review.sizeBought} | {timeAgo(review.createdAt)}
                    </Text>
                    <Text style={styles.reviewText}>{review.review}</Text>
                  </View>
                );
              })}
              
              {ratingsData.data.length > 1 && (
                <TouchableOpacity 
                  style={styles.seeMoreButton}
                  onPress={() => {
                    console.log('🔍 DEBUG - See more reviews pressed');
                    console.log('🔄 Toggling showAllReviews from', showAllReviews, 'to', !showAllReviews);
                    setShowAllReviews(!showAllReviews);
                  }}
                >
                  <Text style={styles.seeMoreText}>
                    {showAllReviews ? 'See less...' : 'See more...'}
                  </Text>
                </TouchableOpacity>
              )}
            </>
          ) : (
            <View>
              {console.log('⚠️ No reviews available to display')}
              <Text style={styles.reviewText}>No reviews available</Text>
            </View>
          )}
        </View>

        {/* You might also like section */}
        <View style={styles.recommendationsSection}>
          <Text style={styles.recommendationsTitle}>You might also like</Text>
          {console.log('🔄 Rendering recommendations section:', {
            recommendedLoading,
            recommendedItemsCount: recommendedItems.length,
            hasItems: recommendedItems.length > 0
          })}
          {recommendedLoading ? (
            <ActivityIndicator size="small" color="#9B5AF5" style={{ marginLeft: 15 }} />
          ) : recommendedItems.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.recommendationsScroll}
            >
              {recommendedItems.map((item) => (
                <TouchableOpacity
                  key={item._id}
                  style={styles.recommendationCard}
                  onPress={() => {
                    console.log('🎯 Recommendation item clicked:', item._id, item.name);
                    navigation.navigate('ProductDetail', { itemId: item._id });
                  }}
                >
                  <Image
                    source={{ uri: item.image }}
                    style={styles.recommendationImage}
                    resizeMode="cover"
                  />
                  <View style={styles.shopNowButton}>
                    <Text style={styles.shopNowText}>SHOP NOW</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : (
            <Text style={{ paddingLeft: 15, color: '#666' }}>No recommendations available</Text>
          )}
        </View>
      </ScrollView>

      {/* Modal for TBYB Terms & Conditions */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>TBYB Terms & Conditions</Text>
            <Text style={styles.modalSubtitle}>8/10 Free Trials Left</Text>
            <View style={styles.modalList}>
              <Text style={styles.modalBullet}>• Upload a clear full-body image to try outfits.</Text>
              <Text style={styles.modalBullet}>• Each virtual try-on session deducts one credit from your monthly limit.</Text>
              <Text style={styles.modalBullet}>• Users receive 10 free trials every month for virtual try-ons.</Text>
              <Text style={styles.modalBullet}>• Purchasing an item resets your credits, allowing more try-ons.</Text>
              <Text style={styles.modalBullet}>• The generated previews depend on image quality, lighting, and body posture.</Text>
              <Text style={styles.modalBullet}>• Unused credits do not carry over to the next month.</Text>
            </View>
            <TouchableOpacity 
              style={styles.modalCloseButton} 
              onPress={() => setIsModalVisible(false)}
            >
              <Text style={styles.modalCloseText}>CLOSE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal for Add to Cart Success */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showCartSuccessModal}
        onRequestClose={() => setShowCartSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.cartSuccessModalContent}>
            <View style={styles.cartSuccessHeader}>
              <Image
                source={require('../../assets/icon/logo.png')}
                style={styles.cartSuccessLogo}
              />
              <Text style={styles.cartSuccessTitle}>Success!</Text>
            </View>
            
            <View style={styles.cartSuccessBody}>
              <View style={styles.cartSuccessIconContainer}>
                <Feather name="check-circle" size={60} color="#4CAF50" />
              </View>
              <Text style={styles.cartSuccessMessage}>
                Item added to cart successfully!
              </Text>
              <Text style={styles.cartSuccessSubMessage}>
                Your item has been added to your shopping cart.
              </Text>
            </View>

            <View style={styles.cartSuccessButtons}>
              <TouchableOpacity 
                style={styles.cartSuccessContinueButton}
                onPress={() => setShowCartSuccessModal(false)}
              >
                <Text style={styles.cartSuccessContinueText}>Continue Shopping</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.cartSuccessViewCartButton}
                onPress={() => {
                  setShowCartSuccessModal(false);
                  navigation.navigate('Cart');
                }}
              >
                <Feather name="shopping-cart" size={18} color="#fff" />
                <Text style={styles.cartSuccessViewCartText}>View Cart</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <View style={styles.bottomButtons}>
        <TouchableOpacity
          style={styles.wishlistButton}
          onPress={async () => {
            if (!token) {
              navigation.navigate('Login', {
                fromScreen: 'ProductDetail',
                itemId: itemInfo?._id,
              });
              return;
            }

            const itemId = itemInfo?._id;
            const color = selectedColor || 'Black';

            // Check if item is already in wishlist
            const isInWishlist = isItemInWishlist(wishlistItems, itemId, color);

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
                  dispatch(removeFromWishlist(wishlistItem._id));
                }
              } else {
                // Add to wishlist
                const payload = {
                  itemId: itemInfo?._id,
                  color: selectedColor || 'Black',
                };

                const res = await fetch(`${BASE_URL}/userwishlist/create`, {
                  method: 'POST',
                  headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify(payload),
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
                  // Extract the items array from the wishlist object
                  const wishlistItems = data.data.items || [];
                  // Add each item individually to Redux
                  wishlistItems.forEach(item => {
                    dispatch(addToWishlist(item));
                  });
                  console.log('➕ Added items to Redux:', wishlistItems);
                }
              }
            } catch (err) {
              console.error('Wishlist API error:', err);
            }
          }}
        >
          <Icon 
            name={isItemInWishlist(wishlistItems, itemInfo?._id, selectedColor || 'Black') ? 'heart' : 'heart-o'} 
            size={18} 
            color={isItemInWishlist(wishlistItems, itemInfo?._id, selectedColor || 'Black') ? '#D2691E' : 'black'} 
            key={forceUpdate}
          />
          <Text style={styles.wishlistText}>WISHLIST</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.cartButton, isOutOfStock && styles.disabledButton]}
          onPress={async () => {
            if (cartLoading) {
              console.log('🛒 Cart operation in progress, ignoring button press');
              return;
            }
            console.log('🔍 DEBUG - Add to Cart button pressed:', {
              isOutOfStock: isOutOfStock,
              selectedSize: selectedSize,
              selectedColor: selectedColor
            });
            
            if (isOutOfStock) {
              console.log('🔍 DEBUG - Showing out of stock alert for Add to Cart');
              Alert.alert('Out of Stock', 'This item is currently out of stock and cannot be added to cart.');
              return;
            }
            
            if (!token) {
              navigation.navigate('Login', {
                fromScreen: 'ProductDetail',
                itemId: itemInfo?._id,
              });
              return;
            }

            if (!selectedSize) {
              alert('Please select a size.');
              return;
            }

            const selectedColorObj = imagesByColor.find(colorObj => colorObj.color === selectedColor);
            const selectedSizeObj = selectedColorObj?.sizes?.find(sz => sz.size === selectedSize);

            if (!selectedSizeObj) {
              alert('Selected size is not available for this color.');
              return;
            }

            const payload = {
              itemId: itemInfo?._id,
              // quantity,
              size: selectedSize,
              color: selectedColor || 'Black',
              skuId: selectedSizeObj.skuId,
            };
            console.log("payload->",payload)

            try {
              setCartLoading(true);
              console.log('🛒 Adding item to cart with payload:', payload);
              
              const response = await fetch(`${BASE_URL}/usercart/create`, {
                method: 'POST',
                headers: {
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
              });

              const data = await response.json();
              console.log('🛒 Add to cart response:', data);
              
              if (response.ok) {
                console.log('✅ Item added to cart successfully');
                
                // Update cart state instantly by adding the new item to existing cart
                const newCartItem = {
                  _id: data.data?._id || `temp_${Date.now()}`,
                  itemId: itemInfo?._id,
                  size: selectedSize,
                  color: selectedColor || 'Black',
                  skuId: selectedSizeObj.skuId,
                  quantity: 1,
                  item: {
                    _id: itemInfo?._id,
                    name: itemInfo?.name,
                    image: selectedColorImages[0]?.url,
                    discountedPrice: itemInfo?.discountedPrice,
                    MRP: itemInfo?.MRP,
                  }
                };
                
                // Add to existing cart items
                const updatedCartItems = [...cartItems, newCartItem];
                dispatch(setCartItems(updatedCartItems));
                console.log('🛒 Cart updated instantly in Redux with', updatedCartItems.length, 'items');
                
                // Show success modal
                setShowCartSuccessModal(true);
                
                // Background sync to ensure server state is up to date (non-blocking)
                setTimeout(async () => {
                  try {
                    console.log('🔄 Background sync: Fetching updated cart data');
                    const cartResponse = await fetch(`${BASE_URL}/usercart`, {
                      method: 'GET',
                      headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                      },
                    });
                    
                    const cartData = await cartResponse.json();
                    if (cartData.success && cartData.data?.items) {
                      dispatch(setCartItems(cartData.data.items));
                      console.log('🔄 Background sync: Cart updated with server data');
                    }
                  } catch (err) {
                    console.log('🔄 Background sync: Failed to sync cart data', err);
                  }
                }, 1000); // Sync after 1 second
              } else {
                console.log('❌ Failed to add to cart:', data.message);
                Alert.alert('Error', data.message || 'Failed to add to cart.');
              }
            } catch (err) {
              console.error('❌ Cart API Error:', err);
              Alert.alert('Error', 'Something went wrong while adding to cart.');
            } finally {
              setCartLoading(false);
            }
          }}
        >
          <Feather name="shopping-cart" size={18} color={isOutOfStock ? "#ccc" : "#fff"} />
          <Text style={[styles.cartText, isOutOfStock && styles.disabledText]}>
            {isOutOfStock ? 'OUT OF STOCK' : cartLoading ? 'ADDING...' : 'ADD TO CART'}
          </Text>
          {console.log('🔍 DEBUG - Add to Cart button render:', { 
            isOutOfStock, 
            cartLoading,
            cartItemsCount: cartItems.length,
            text: isOutOfStock ? 'OUT OF STOCK' : cartLoading ? 'ADDING...' : 'ADD TO CART' 
          })}
        </TouchableOpacity>
      </View>
      

    </SafeAreaView>
  );
};

export default ProductDetailScreen;

const styles = StyleSheet.create({
  tryBeforeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  tryBeforeButton: {
    flexDirection: 'row',
    backgroundColor: 'rgba(210, 105, 30, 1)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  tbybIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
    marginRight: 8,
    tintColor: '#fff',
  },
  tryBeforeText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  infoIcon: {
    width: 36,
    height: 36,
    resizeMode: 'contain',
    marginLeft: 8,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 10,

  },
  imageSection: {
    flexDirection: 'row',
    marginVertical: 10,
  },
  mainImage: {
    width: '70%',
    height: 350,
    borderRadius: 0,
  },
  sideImages: {
    marginLeft: 10,
    width: '25%',
    height: 350,
  },
  thumbnail: {
    width: '100%',
    height: 100,
    borderRadius: 0,
    marginBottom: 10,
  },
  colorsMainContainer: {
    padding: 15,
    backgroundColor: '#fff',
  },
  colorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  colorTitleContainer: {
    marginRight: 15,
  },
  colorsText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  colorBoxesRow: {
    flexDirection: 'row',
    flex: 1,
  },
  colorBox: {
    width: 40,
    height: 30,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 0,
  },
  selectedColorBox: {
    borderWidth: 2,
    borderColor: '#D2691E',
  },
  shareContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
  },
  shareText: {
    fontSize: 14,
  },
  details: {
    marginVertical: 10,
    
  },
  title: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  subTitle: {
    color: 'gray',
    marginBottom: 5,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  strikeThrough: {
    textDecorationLine: 'line-through',
    color: 'gray',
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  discount: {
    color: 'orange',
    marginLeft: 8,
  },
  delivery: {
    color: 'gray',
    marginTop: 5,
  },
  priceSizeSection: {
    backgroundColor: '#fff',
    marginTop: 10,
  },
  sizeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sizeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  sizeChartText: {
    color: '#F57C00',
    textDecorationLine: 'underline',
  },
  sizeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 15,
  },
  sizeBox: {
    width: 45,
    height: 45,
    borderWidth: 1,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
  },
  selectedSizeBox: {
    borderColor: '#D2691E',
    backgroundColor: '#D2691E',
  },
  sizeBoxText: {
    fontSize: 14,
    color: '#000',
  },
  selectedSizeBoxText: {
    color: '#fff',
  },
  deliveryText: {
    color: '#666',
    fontSize: 14,
    marginBottom: 15,
  },
  accordionContainer: {
    marginTop: 15,
  },
  ratingsSection: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  ratingContainer: {
    marginBottom: 15,
  },
  ratingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  ratingScore: {
    fontSize: 24,
    fontWeight: 'bold',
    marginRight: 10,
  },
  starsContainer: {
    flexDirection: 'row',
  },
  ratingCount: {
    color: '#666',
    fontSize: 14,
  },
  customerPhotosSection: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  photosContainer: {
    marginTop: 10,
  },
  customerPhoto: {
    width: 120,
    height: 120,
    marginRight: 10,
    borderRadius: 5,
  },
  reviewsSection: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  reviewItem: {
    marginBottom: 15,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  reviewerName: {
    fontSize: 15,
    fontWeight: '600',
    marginRight: 10,
  },
  ratingBadge: {
    backgroundColor: '#F57C00',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 3,
  },
  ratingText: {
    color: '#fff',
    fontSize: 12,
  },
  reviewSize: {
    color: '#666',
    fontSize: 12,
    marginBottom: 5,
  },
  reviewText: {
    color: '#333',
    fontSize: 14,
    lineHeight: 20,
  },
  seeMoreButton: {
    marginTop: 10,
  },
  seeMoreText: {
    color: '#F57C00',
    fontSize: 14,
  },
  bottomButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    justifyContent: 'space-between',
  },
  wishlistButton: {
    borderWidth: 1,
    borderColor: '#D2691E',
    paddingHorizontal: 20,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 3,
    flex: 1,
    marginRight: 10,
    justifyContent: 'center',
  },
  wishlistText: {
    marginLeft: 8,
    fontWeight: 'bold',
    color: '#000',
  },
  cartButton: {
    backgroundColor: '#D2691E',
    paddingHorizontal: 20,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 3,
    flex: 1,
    justifyContent: 'center',
  },
  cartText: {
    marginLeft: 8,
    fontWeight: 'bold',
    color: '#fff',
  },
  recommendationsSection: {
    marginTop: 15,
    paddingVertical: 15,
    backgroundColor: '#fff',
  },
  recommendationsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 15,
    paddingHorizontal: 15,
  },
  recommendationsScroll: {
    paddingLeft: 15,
  },
  recommendationCard: {
    width: 180,
    height: 240,
    marginRight: 15,
    position: 'relative',
  },
  recommendationImage: {
    width: '100%',
    height: '100%',
    borderRadius: 0,
  },
  shopNowButton: {
    position: 'absolute',
    bottom: 10,
    left: '45%',
    transform: [{ translateX: -50 }],
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#fff',
  },
  shopNowText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#FF6B00',
    textAlign: 'center',
    marginBottom: 15,
  },
  modalList: {
    marginBottom: 20,
  },
  modalBullet: {
    fontSize: 14,
    marginVertical: 5,
    lineHeight: 20,
  },
  modalCloseButton: {
    backgroundColor: '#FF6B00',
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: 'center',
  },
  modalCloseText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  errorText: {
    fontSize: 14,
    color: '#E74C3C',
    marginBottom: 15,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#D2691E',
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 4,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#f5f5f5',
    borderColor: '#e0e0e0',
    opacity: 0.6,
  },
  disabledIcon: {
    opacity: 0.5,
  },
  disabledText: {
    color: '#999',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    minHeight: 60,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backIcon: {
    resizeMode: 'contain',
  },
  logo: {
    resizeMode: 'contain',
  },
  headerIcon: {
    resizeMode: 'contain',
  },
  cartIconContainer: {
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#FF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  cartSuccessModalContent: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 0,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  cartSuccessHeader: {
    alignItems: 'center',
    paddingTop: 25,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  cartSuccessLogo: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
    marginBottom: 10,
  },
  cartSuccessTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  cartSuccessBody: {
    padding: 25,
    alignItems: 'center',
  },
  cartSuccessIconContainer: {
    marginBottom: 15,
  },
  cartSuccessMessage: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  cartSuccessSubMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  cartSuccessButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 25,
    gap: 12,
  },
  cartSuccessContinueButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D2691E',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartSuccessContinueText: {
    color: '#D2691E',
    fontSize: 14,
    fontWeight: '600',
  },
  cartSuccessViewCartButton: {
    flex: 1,
    backgroundColor: '#D2691E',
    paddingVertical: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartSuccessViewCartText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
});