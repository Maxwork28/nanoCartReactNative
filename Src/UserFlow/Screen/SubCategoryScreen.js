import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Text,
  Image,
  Modal,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { setWishlist } from '../../redux/reducers/wishlistSlice';
import Header from '../Component/Header';
import SubCategoryItem from '../Component/SubCategoryItem';
import FilterComponent from '../Component/FilterComponent';
import SortComponent from '../Component/SortComponent';
import { BASE_URL } from '../../config/apiConfig';

const SubCategoryScreen = ({ navigation, route }) => {
  console.log('🚀 SubCategoryScreen component initialized');
  console.log('📋 Route params:', route.params);
  
  const { width, height } = useWindowDimensions();
  console.log('📱 Screen dimensions:', { width, height });
  
  const { subCategory, subCategoryId } = route.params;
  console.log('📂 SubCategory data:', subCategory);
  console.log('🆔 SubCategoryId from params:', subCategoryId);
  
  const subcategoryId = subCategory?._id || subCategoryId;
  console.log('🎯 Final subcategoryId:', subcategoryId);
  
  const token = useSelector(state => state.auth.token);
  console.log('🔑 Auth token available:', !!token);

  const [products, setProducts] = useState([]);
  const [isFilterModalVisible, setFilterModalVisible] = useState(false);
  const [isSortModalVisible, setSortModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filterLoading, setFilterLoading] = useState(false);
  const [sortBy, setSortBy] = useState('latestAddition');
  const [appliedFilters, setAppliedFilters] = useState({});
  const [listKey, setListKey] = useState(Date.now().toString());
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [activeFilterCount, setActiveFilterCount] = useState(0);
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [forceUpdate, setForceUpdate] = useState(0);
  const wishlistItems = useSelector(state => state.wishlist.items);
  const dispatch = useDispatch();
  const limit = 5;
  
  console.log('📊 Initial state values:', {
    productsCount: products.length,
    loading,
    filterLoading,
    sortBy,
    appliedFilters,
    page,
    totalPages,
    activeFilterCount,
    priceRange,
    forceUpdate,
    wishlistItemsCount: wishlistItems?.length || 0,
    limit
  });

  // Fetch wishlist data when screen loads
  useEffect(() => {
    console.log('🔄 useEffect: Fetching wishlist data triggered');
    console.log('🔑 Token available for wishlist fetch:', !!token);
    
    const fetchWishlistData = async () => {
      if (token) {
        try {
          console.log('📥 Fetching wishlist data for SubCategoryScreen');
          console.log('🌐 API URL:', `${BASE_URL}/userwishlist`);
          
          const response = await fetch(`${BASE_URL}/userwishlist`, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });

          console.log('📡 Wishlist response status:', response.status);
          console.log('📡 Wishlist response headers:', Object.fromEntries(response.headers.entries()));

          if (response.ok) {
            const data = await response.json();
            console.log('📥 Wishlist API response:', JSON.stringify(data, null, 2));
            
            if (data.success && data.data?.items) {
              // Update Redux state with fetched wishlist items
              console.log('✅ Found items in data.data.items');
              dispatch(setWishlist(data.data.items));
              console.log('🔄 Updated wishlist state with', data.data.items.length, 'items');
            } else if (data.success && data.data && Array.isArray(data.data)) {
              // Alternative response structure
              console.log('✅ Found items in data.data (array)');
              dispatch(setWishlist(data.data));
              console.log('🔄 Updated wishlist state with', data.data.length, 'items');
            } else if (data.success && data.data) {
              // Handle case where data.data is the wishlist object itself
              console.log('📋 Response data structure:', Object.keys(data.data));
              if (data.data.items && Array.isArray(data.data.items)) {
                console.log('✅ Found items in data.data.items');
                dispatch(setWishlist(data.data.items));
                console.log('🔄 Updated wishlist state with', data.data.items.length, 'items');
              } else {
                console.log('⚠️ No wishlist items found or invalid response structure');
                console.log('📋 Available keys in data.data:', Object.keys(data.data || {}));
              }
            } else {
              console.log('⚠️ No wishlist items found or invalid response structure');
              console.log('📋 Response data structure:', Object.keys(data));
              if (data.data) {
                console.log('📋 Data keys:', Object.keys(data.data));
              }
            }
          } else {
            console.log('❌ Wishlist API error:', response.status, response.statusText);
            const errorText = await response.text();
            console.log('❌ Error response body:', errorText);
          }
        } catch (error) {
          console.error('❌ Error fetching wishlist data:', error);
          console.error('❌ Error stack:', error.stack);
        }
      } else {
        console.log('⚠️ No token available, skipping wishlist fetch');
      }
    };

    fetchWishlistData();
  }, [token]);

  // Force re-render when wishlist changes
  useEffect(() => {
    console.log('🔄 useEffect: Wishlist items changed');
    console.log('📊 Wishlist items in Redux state:', wishlistItems?.length || 0);
    console.log('📋 Wishlist items details:', wishlistItems?.map(item => ({ 
      id: item?.itemId?._id || item?.itemId, 
      color: item?.color,
      wishlistId: item?._id 
    })));
    console.log('🔄 Incrementing forceUpdate from', forceUpdate, 'to', forceUpdate + 1);
    setForceUpdate(prev => prev + 1);
  }, [wishlistItems]);

  // Refresh wishlist state when screen comes into focus
  useEffect(() => {
    console.log('🔄 useEffect: Setting up navigation focus listener');
    
    const unsubscribe = navigation.addListener('focus', () => {
      // Force re-render to ensure wishlist state is reflected
      console.log('🔄 SubCategoryScreen focused, refreshing wishlist state');
      console.log('🔄 Current forceUpdate value:', forceUpdate);
      setForceUpdate(prev => {
        console.log('🔄 Incrementing forceUpdate from', prev, 'to', prev + 1);
        return prev + 1;
      });
    });

    return unsubscribe;
  }, [navigation]);

  // Update active filter count
  useEffect(() => {
    console.log('🔄 useEffect: Updating active filter count');
    console.log('📋 Applied filters:', appliedFilters);
    console.log('💰 Price range:', priceRange);
    
    let count = Object.values(appliedFilters)
      .flatMap(obj => Object.values(obj))
      .filter(v => v).length;
    if (priceRange.min && priceRange.max) count += 1;
    
    console.log('📊 Calculated active filter count:', count);
    console.log('📊 Previous active filter count:', activeFilterCount);
    
    setActiveFilterCount(count);
    console.log('📊 Active filter count updated to:', count);
  }, [appliedFilters, priceRange]);

  // Fetch products using the /items/filtering API
  useEffect(() => {
    console.log('🔄 useEffect: Fetching products triggered');
    console.log('🎯 Dependencies changed:', {
      subcategoryId,
      sortBy,
      appliedFilters: Object.keys(appliedFilters),
      page,
      hasToken: !!token
    });
    
    const fetchItems = async () => {
      if (!subcategoryId) {
        console.log('⚠️ No subcategoryId, skipping fetch');
        return;
      }

      console.log('🔄 Setting loading to true');
      setLoading(true);
      
      const filterArray = [];
      Object.keys(appliedFilters).forEach(key => {
        if (key === 'Price range' && priceRange.min && priceRange.max) {
          filterArray.push({
            key: 'Price range',
            value: `₹${priceRange.min} - ₹${priceRange.max}`,
          });
        } else {
          Object.entries(appliedFilters[key])
            .filter(([_, isSelected]) => isSelected)
            .forEach(([val]) => {
              filterArray.push({ key, value: val });
            });
        }
      });

      console.log('📋 Filter array:', filterArray);

      const requestBody = {
        subCategoryId: subcategoryId,
        filters: filterArray,
        name: '',
        keyword: '',
        sortBy,
        page,
        limit,
      };

      const apiUrl = `${BASE_URL}/items/filtering`;
      console.log('🌐 API URL:', apiUrl);
      console.log('📦 Request body:', JSON.stringify(requestBody, null, 2));

      try {
        console.log('📥 Fetching products from:', apiUrl);
        console.log('📦 Request body:', JSON.stringify(requestBody, null, 2));
        
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            Authorization: token ? `Bearer ${token}` : undefined,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });

        console.log('📡 Response status:', response.status);
        console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()));

        if (!response.ok) {
          const errorText = await response.text();
          console.error('❌ Filtering server response:', errorText);
          console.error('❌ Response status:', response.status);
          console.error('❌ Response status text:', response.statusText);
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const json = await response.json();
        console.log('🌐 Filtering response:', JSON.stringify(json, null, 2));

        if (json?.success) {
          console.log('✅ API call successful');
          console.log('📦 Raw items from API:', json.data?.items?.length || 0);
          
          const formattedItems = (json.data?.items || []).map(item => {
            const formattedItem = {
              name: item.name || 'Unnamed Item',
              description: item.description || '',
              mrp: item.MRP || 0,
              price: item.discountedPrice || 0,
              discount: item.discountPercentage || 0,
              image: { uri: item.image || '' },
              itemId: item._id || '',
              defaultColor: item.defaultColor || '',
              userAverageRating: item.userAverageRating || 4.5,
              isOutOfStock: item.isOutOfStock || false,
              totalStock: item.totalStock || 0,
            };
            console.log('📦 Formatted item:', formattedItem);
            return formattedItem;
          });
          
          console.log('📦 Total formatted items:', formattedItems.length);
          console.log('📄 Current page:', page);
          console.log('📦 Current products count:', products.length);
          
          const newProducts = page === 1 ? formattedItems : [...products, ...formattedItems];
          console.log('📦 New products array length:', newProducts.length);
          
          setProducts(newProducts);
          setTotalPages(json.data?.totalPages || 1);
          setListKey(Date.now().toString());
          
          if (formattedItems.length === 0 && page === 1) {
            console.log('⚠️ No items found for page 1, clearing products');
            setProducts([]);
          }
          
          console.log('✅ Products set successfully:', formattedItems.length);
          console.log('📄 Total pages:', json.data?.totalPages || 1);
        } else {
          console.log('❌ API call failed:', json?.message);
          throw new Error(json?.message || 'Failed to load products');
        }
      } catch (error) {
        console.error('❌ Fetch products error:', error);
        console.error('❌ Error message:', error.message);
        console.error('❌ Error stack:', error.stack);
        
        const errorMessage = error.message.includes('401')
          ? 'Login required to see details'
          : 'Failed to fetch products. Please try again.';
        console.error('❌ User-friendly error message:', errorMessage);
        
        setProducts([]);
        setListKey(Date.now().toString());
      } finally {
        console.log('🔄 Setting loading to false');
        setLoading(false);
      }
    };

    fetchItems();
  }, [subcategoryId, sortBy, appliedFilters, page, token]);

  const handleApplyFilters = (filteredItems, filters, pagination, newPriceRange) => {
    console.log('🔄 handleApplyFilters called');
    console.log('📦 Filtered items:', filteredItems?.length || 0);
    console.log('📋 Filters:', JSON.stringify(filters, null, 2));
    console.log('📄 Pagination:', pagination);
    console.log('💰 New price range:', newPriceRange);
    
    setProducts(filteredItems);
    setAppliedFilters(filters);
    setPriceRange(newPriceRange);
    setPage(1);
    setTotalPages(pagination?.totalPages || 1);
    setListKey(Date.now().toString());
    setFilterModalVisible(false);
    console.log('✅ Filters applied successfully');
  };

  const handleApplySort = sortOption => {
    console.log('🔄 handleApplySort called');
    console.log('🗂️ Sort option:', sortOption);
    console.log('🗂️ Previous sort by:', sortBy);
    
    setSortBy(sortOption || 'latestAddition');
    setPage(1);
    setListKey(Date.now().toString());
    setSortModalVisible(false);
    console.log('✅ Sort applied successfully:', sortOption || 'latestAddition');
  };

  const openFilterModal = () => {
    console.log('🔄 openFilterModal called');
    console.log('🔑 Token available:', !!token);
    
    if (!token) {
      console.log('⚠️ No token, redirecting to login for filters');
      navigation.navigate('Login', {
        fromScreen: 'SubCategoryScreen',
        actionAfterLogin: 'view_filters',
        subCategoryId,
      });
      return;
    }
    
    console.log('ℹ️ Setting filter modal visible to true');
    setFilterModalVisible(true);
    console.log('✅ Filter modal opened successfully');
  };

  const closeFilterModal = () => {
    console.log('🔄 closeFilterModal called');
    setFilterModalVisible(false);
    console.log('✅ Filter modal closed successfully');
  };

  const openSortModal = () => {
    console.log('🔄 openSortModal called');
    setSortModalVisible(true);
    console.log('✅ Sort modal opened successfully');
  };

  const closeSortModal = () => {
    console.log('🔄 closeSortModal called');
    setSortModalVisible(false);
    console.log('✅ Sort modal closed successfully');
  };

  const handleLoadMore = () => {
    console.log('🔄 handleLoadMore called');
    console.log('📄 Current page:', page);
    console.log('📄 Total pages:', totalPages);
    console.log('🔄 Loading state:', loading);
    
    if (page < totalPages && !loading) {
      console.log('📄 Loading more, incrementing page from', page, 'to', page + 1);
      setPage(prev => prev + 1);
    } else {
      console.log('⚠️ Cannot load more:', {
        page,
        totalPages,
        loading,
        canLoad: page < totalPages && !loading
      });
    }
  };

  console.log('🔄 SubCategoryScreen render');
  console.log('📦 Products count:', products.length);
  console.log('🔄 Loading state:', loading);
  console.log('🔄 Filter loading state:', filterLoading);
  console.log('📄 Current page:', page);
  console.log('📄 Total pages:', totalPages);
  console.log('📊 Active filter count:', activeFilterCount);
  console.log('🔄 Force update value:', forceUpdate);
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      <View style={[styles.header, {
        paddingHorizontal: width * 0.04,
        paddingVertical: height * 0.02,
        marginTop: height * 0.02,
      }]}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => {
            console.log('🔄 Back button pressed');
            navigation.goBack();
          }}>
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
            source={require('../../assets/Images/tbybHeader.png')}
            style={[styles.logo, {
              width: width * 0.08,
              height: width * 0.08,
            }]}
          />
          <Text style={[styles.subcategoryTitle, {
            fontSize: width * 0.04,
            fontWeight: 'bold',
            color: '#333',
            marginLeft: width * 0.02,
          }]}>
            {subCategory?.name || 'Category'}
          </Text>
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
          <TouchableOpacity onPress={() => navigation.navigate('Cart')}>
            <Image
              source={require('../../assets/icon/CartIcon.png')}
              style={[styles.headerIcon, {
                width: width * 0.06,
                height: width * 0.06,
              }]}
            />
          </TouchableOpacity>
        </View>
      </View>
      {(loading || filterLoading) ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#9B5AF5" style={{ marginTop: 20 }} />
          <Text style={{ marginTop: 10, color: '#666' }}>
            {loading ? 'Loading products...' : 'Loading filters...'}
          </Text>
        </View>
      ) : products.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={styles.noItemsText}>No items found</Text>
          <Text style={{ marginTop: 5, color: '#999', fontSize: 12 }}>
            Try adjusting your filters or search criteria
          </Text>
        </View>
      ) : (
        <FlatList
          key={listKey}
          data={products}
          keyExtractor={item => {
            console.log('🔑 Key extractor for item:', item.itemId);
            return item.itemId;
          }}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => {
            console.log('🎨 Rendering item at index:', index, 'with ID:', item.itemId);
            return (
              <SubCategoryItem 
                item={item} 
                itemId={item.itemId} 
                navigation={navigation}
                key={`${item.itemId}-${forceUpdate}`}
                onWishlistChange={() => {
                  console.log('🔄 Wishlist change triggered for item:', item.itemId);
                  setForceUpdate(prev => prev + 1);
                }}
              />
            );
          }}
          contentContainerStyle={styles.grid}
          onEndReached={() => {
            console.log('📄 FlatList onEndReached triggered');
            handleLoadMore();
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={() => {
            console.log('📄 Rendering ListFooterComponent');
            if (loading && page > 1) {
              console.log('📄 Showing loading indicator in footer');
              return <ActivityIndicator size="small" color="#9B5AF5" style={{ marginVertical: 10 }} />;
            } else if (page === totalPages && products.length > 0) {
              console.log('📄 Showing "no more items" text');
              return <Text style={styles.noMoreText}>No more items to load</Text>;
            } else {
              console.log('📄 No footer component to show');
              return null;
            }
          }}
        />
      )}

      <View style={styles.footerButtons}>
        <TouchableOpacity
          style={[styles.filterBtn, !token && styles.disabledBtn]}
          onPress={() => {
            console.log('🔄 Filter button pressed');
            console.log('🔑 Token available:', !!token);
            console.log('📊 Active filter count:', activeFilterCount);
            openFilterModal();
          }}
          disabled={!token}
          accessibilityLabel={`Filter products${activeFilterCount > 0 ? `, ${activeFilterCount} active` : ''}`}
        >
          <Image
            source={require('../../assets/Images/Filter.png')}
            style={[styles.icon, !token && styles.disabledIcon]}
          />
          <Text style={[styles.iconText, !token && styles.disabledText]}>
            FILTER{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.sortBtn}
          onPress={() => {
            console.log('🔄 Sort button pressed');
            openSortModal();
          }}
          accessibilityLabel="Sort products"
        >
          <Image source={require('../../assets/Images/Sort.png')} style={styles.icon} />
          <Text style={styles.iconText}>SORT</Text>
        </TouchableOpacity>
      </View>

      <Modal
        animationType="slide"
        transparent
        visible={isFilterModalVisible}
        onRequestClose={() => {
          console.log('🔄 Filter modal onRequestClose triggered');
          closeFilterModal();
        }}
      >
        <FilterComponent
          onClose={() => {
            console.log('🔄 FilterComponent onClose called');
            closeFilterModal();
          }}
          onApplyFilters={(filteredItems, filters, pagination, newPriceRange) => {
            console.log('🔄 FilterComponent onApplyFilters called');
            console.log('📦 Filtered items from component:', filteredItems?.length || 0);
            handleApplyFilters(filteredItems, filters, pagination, newPriceRange);
          }}
          subCategoryId={subcategoryId}
          initialFilters={appliedFilters}
          sortBy={sortBy}
          initialPriceRange={priceRange}
        />
      </Modal>

      <Modal
        animationType="slide"
        transparent
        visible={isSortModalVisible}
        onRequestClose={() => {
          console.log('🔄 Sort modal onRequestClose triggered');
          closeSortModal();
        }}
      >
        <SortComponent
          onClose={() => {
            console.log('🔄 SortComponent onClose called');
            closeSortModal();
          }}
          onApplySort={(sortOption) => {
            console.log('🔄 SortComponent onApplySort called');
            console.log('🗂️ Sort option from component:', sortOption);
            handleApplySort(sortOption);
          }}
          selectedSort={sortBy}
        />
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f6f6',
  },
  grid: {
    padding: 10,
    paddingBottom: 100,
  },
  noItemsText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  noMoreText: {
    textAlign: 'center',
    marginVertical: 10,
    fontSize: 14,
    color: '#666',
  },
  footerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  filterBtn: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    width: '45%',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  sortBtn: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    width: '45%',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  disabledBtn: {
    backgroundColor: '#f5f5f5',
    borderColor: '#e0e0e0',
  },
  icon: {
    width: 18,
    height: 18,
    marginRight: 6,
    resizeMode: 'contain',
  },
  disabledIcon: {
    opacity: 0.5,
  },
  iconText: {
    fontSize: 14,
    fontWeight: '500',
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
  subcategoryTitle: {
    fontWeight: 'bold',
    color: '#333',
  },
});

export default SubCategoryScreen;