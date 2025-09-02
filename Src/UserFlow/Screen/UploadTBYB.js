import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  Modal,
  ActivityIndicator,
  Dimensions,
  Platform,
  StatusBar,
  Animated,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { BASE_URL } from '../../config/apiConfig';
import Icon from 'react-native-vector-icons/Feather';
import { setCartItems } from '../../redux/reducers/cartSlice';

const { width, height } = Dimensions.get('window');

const UploadTBYB = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { garmentImage, itemId, category, selectedColor } = route.params || {};
  const [selectedImage, setSelectedImage] = useState(null);
  const [base64Image, setBase64Image] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectImageModalVisible, setSelectImageModalVisible] = useState(false);
  const [trialsLeft, setTrialsLeft] = useState(8);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [generatedModalVisible, setGeneratedModalVisible] = useState(false);
  const [currentQuote, setCurrentQuote] = useState('');
  const [tbybSubmissionSuccess, setTbybSubmissionSuccess] = useState(false);
  const quoteIntervalRef = useRef(null);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const loaderScaleAnim = useRef(new Animated.Value(0.8)).current;
  const quoteOpacityAnim = useRef(new Animated.Value(1)).current;
  const API_KEY = 'fa-6uyMG6cRoh4c-o6CPGQYyxiRtUlGxNEbhhu0S';
  const FASHN_AI_BASE_URL = 'https://api.fashn.ai/v1';
  const TBYB_API_URL = `${BASE_URL}/user/tbyb`;

  // Fashion quotes for TBYB generation
  const fashionQuotes = [
    "Fashion is instant language. Your outfit is your accent!",
    "Hang tight, your new look is loading!",
    "Ever wondered what yellow says about your mood? You're about to wear it!",
    "Creating magic from pixels and fabric... 🧵✨",
    "In fashion, fit is everything. Let's get yours just right.",
    "Style tip: Confidence is always in fashion.",
    "Fashion fact: The average person wears only 20% of their wardrobe 80% of the time!",
    "Good clothes open all doors… well, almost!",
    "Patience is the best accessory right now 💁",
    "Fun Fact: The first fashion magazine was published in 1678!",
    "They say don't judge a book by its cover... but outfits? Go ahead!",
    "Virtually dressing you up so you don't have to!",
    "Almost there! This outfit might just be your new favorite.",
    "Style is a way to say who you are—without speaking.",
    "Fashion tip: Layer neutrals to keep it classy and effortless.",
    "You're about to see yourself like never before!",
    "Hold on... we're tailoring pixels into perfection.",
    "Virtual mirror says: this could look amazing on you.",
    "Designing dreams, one outfit at a time.",
    "Did you know? India is the second largest textile producer in the world!",
    "The perfect outfit is worth a few extra seconds.",
    "Your virtual wardrobe assistant is working hard right now.",
    "In the 1800s, purple dye was so expensive only royals wore it!",
    "Great style is being comfortable in what you wear—and we're making sure of that.",
    "Virtual styling magic in progress… don't blink!",
    "This is the fashion version of a plot twist.",
    "A great outfit is just a few seconds away!",
    "Style tip: One bold piece = effortless fashion.",
    "Your style, your rules. We're just helping visualize it.",
    "Digital fashionista at work. Stay tuned…",
    "Your virtual wardrobe stylist is working its magic...",
    "Style loading... because you deserve a runway moment!",
    "We're stitching pixels to perfection...",
    "Good fashion takes time. So does great tech.",
    "Draping your digital self in 3... 2... almost there...",
    "Warning: You may look fabulous after this.",
    "Hold tight! Your lookbook is about to go viral.",
    "Mirror mirror on the phone... Who's the trendiest of them all?",
    "Chic happens. Give it a sec.",
    "Even Vogue would wait for this look.",
    "Did you know? The modern T-shirt was first worn in the U.S. Navy in 1913.",
    "India is one of the world's largest textile producers – and proud of it!",
    "The word 'fashion' comes from Latin 'factionem', meaning 'a making'.",
    "Natural dyes were used centuries before chemical ones existed.",
    "Most people only wear 20% of their wardrobe 80% of the time.",
    "Style tip: Neutrals never go out of fashion.",
    "Mix textures, not just colors – cotton + denim = timeless.",
    "Want to look taller? Vertical stripes are your best friend.",
    "Dressing well is a form of good manners – and confidence.",
    "Accessorize smart – let one piece do the talking.",
    "A saree is not just an outfit. It's a legacy.",
    "Did you know? Bandhani tie-dye is over 5000 years old!",
    "Chikankari embroidery was introduced in India by Empress Noor Jahan.",
    "Fusion wear? Where east meets west, fabulously.",
    "India has over 100 types of regional textiles. That's real diversity.",
    "You're just seconds away from your next wow moment!",
    "Trying before buying? Smart and stunning – like you.",
    "Almost there... Good things come to those who style.",
    "You're about to see yourself in a whole new fit!",
    "Sit tight. The future of shopping is generating.",
  ];

  const token = useSelector((state) => state.auth.token);
  const cartItems = useSelector((state) => state.cart.items);
  const dispatch = useDispatch();

  console.log('UploadTBYB: Component initialized with params:', {
    garmentImage,
    itemId,
    category,
    selectedColor,
    token: token ? `${token.slice(0, 10)}...` : 'No token',
  });

  // Quote rotation functions
  const getRandomQuote = () => {
    const randomIndex = Math.floor(Math.random() * fashionQuotes.length);
    return fashionQuotes[randomIndex];
  };

  const startQuoteRotation = () => {
    console.log('startQuoteRotation: Starting quote rotation');
    try {
      const initialQuote = getRandomQuote();
      setCurrentQuote(initialQuote);
      console.log('startQuoteRotation: Initial quote set:', initialQuote);
      console.log('startQuoteRotation: Quote length:', initialQuote.length);

      // Animate loader and quote in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(loaderScaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();

      quoteIntervalRef.current = setInterval(() => {
        try {
          const newQuote = getRandomQuote();
          console.log('startQuoteRotation: Rotating to new quote:', newQuote);
          
          // Fade out current quote
          Animated.timing(quoteOpacityAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }).start(() => {
            setCurrentQuote(newQuote);
            // Fade in new quote
            Animated.timing(quoteOpacityAnim, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
            }).start();
          });
        } catch (error) {
          console.error('startQuoteRotation: Error during quote rotation:', error);
          setCurrentQuote("Your perfect look is on the way…");
        }
      }, 3000);
    } catch (error) {
      console.error('startQuoteRotation: Error starting quote rotation:', error);
      setCurrentQuote("Your perfect look is on the way…");
    }
  };

  const stopQuoteRotation = () => {
    console.log('stopQuoteRotation: Stopping quote rotation');
    if (quoteIntervalRef.current) {
      clearInterval(quoteIntervalRef.current);
      quoteIntervalRef.current = null;
    }
    
    // Animate out
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 50,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(loaderScaleAnim, {
        toValue: 0.8,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  };

  useEffect(() => {
    // Reset animation values
    fadeAnim.setValue(0);
    slideAnim.setValue(50);
    loaderScaleAnim.setValue(0.8);
    quoteOpacityAnim.setValue(1);
    
    return () => stopQuoteRotation();
  }, []);

  useEffect(() => {
    if (isGenerating) {
      console.log('useEffect: isGenerating changed to true, starting quote rotation');
      setCurrentQuote(getRandomQuote());
      startQuoteRotation();
    } else {
      console.log('useEffect: isGenerating changed to false, stopping quote rotation');
      stopQuoteRotation();
      setCurrentQuote('');
    }
  }, [isGenerating]);

  const handleUpload = () => {
    console.log('=== UPLOAD FLOW START ===');
    console.log('handleUpload: Starting image picker');
    console.log('handleUpload: Current state:', {
      garmentImage: garmentImage ? garmentImage.slice(0, 50) + '...' : 'null',
      selectedImage: !!selectedImage,
      base64Image: base64Image ? base64Image.slice(0, 50) + '...' : 'null',
      modalVisible,
      selectImageModalVisible,
      trialsLeft,
      isGenerating
    });

    if (!garmentImage) {
      console.error('handleUpload: No garment image provided');
      Alert.alert('Error', 'Garment image not provided. Please try again.');
      return;
    }

    const options = {
      mediaType: 'photo',
      includeBase64: true,
      quality: 0.8,
      maxHeight: 1500,
    };

    console.log('handleUpload: Image picker options:', options);

    launchImageLibrary(options, (response) => {
      console.log('=== IMAGE PICKER RESPONSE ===');
      console.log('handleUpload: Image picker response:', response);
      console.log('handleUpload: Response details:', {
        didCancel: response.didCancel,
        errorCode: response.errorCode,
        errorMessage: response.errorMessage,
        assetsCount: response.assets?.length || 0
      });

      if (response.didCancel) {
        console.log('handleUpload: User cancelled image picker');
        console.log('=== UPLOAD FLOW END (CANCELLED) ===');
      } else if (response.errorCode) {
        console.error('handleUpload: ImagePicker Error:', {
          code: response.errorCode,
          message: response.errorMessage,
        });
        Alert.alert('Error', 'Failed to pick image. Please try again.');
        console.log('=== UPLOAD FLOW END (ERROR) ===');
      } else {
        const source = { uri: response.assets[0].uri };
        const base64 = response.assets[0].base64;
        console.log('handleUpload: Selected image URI:', source.uri);
        console.log('handleUpload: Base64 length:', base64?.length);
        console.log('handleUpload: Base64 preview:', base64 ? base64.slice(0, 100) + '...' : 'null');

        if (!base64) {
          console.error('handleUpload: No base64 data in response');
          Alert.alert('Error', 'Failed to get image data. Please try again.');
          console.log('=== UPLOAD FLOW END (NO BASE64) ===');
          return;
        }

        console.log('handleUpload: Setting state variables...');
        setSelectedImage(source);
        setBase64Image(`data:image/jpeg;base64,${base64}`);
        setSelectImageModalVisible(true);
        console.log('handleUpload: State updated, opening select image modal');
        console.log('=== UPLOAD FLOW END (SUCCESS) ===');
      }
    });
  };

  const handleGenerate = async () => {
    console.log('=== GENERATE FLOW START ===');
    console.log('handleGenerate: Starting TBYB flow');
    console.log('handleGenerate: Current state:', {
      modelImage: base64Image ? `${base64Image.slice(0, 50)}...` : 'null',
      garmentImage,
      trialsLeft,
      token: token ? `${token.slice(0, 20)}...` : 'null',
      itemId,
      isGenerating
    });

    console.log('handleGenerate: Image roles:');
    console.log('  - MODEL IMAGE (user uploads):', base64Image ? `${base64Image.slice(0, 50)}...` : 'null');
    console.log('  - GARMENT IMAGE (product):', garmentImage);

    if (!base64Image) {
      console.error('handleGenerate: ❌ No base64 image available');
      Alert.alert('Error', 'Please upload a full-body image.');
      console.log('=== GENERATE FLOW END (NO BASE64) ===');
      return;
    }
    console.log('handleGenerate: ✅ Base64 image available');

    if (!garmentImage) {
      console.error('handleGenerate: ❌ No garment image provided');
      Alert.alert('Error', 'Garment image not available.');
      console.log('=== GENERATE FLOW END (NO GARMENT) ===');
      return;
    }
    console.log('handleGenerate: ✅ Garment image available');

    if (trialsLeft <= 0) {
      console.error('handleGenerate: ❌ No trials left');
      Alert.alert('Error', 'No free trials left. Please purchase an item to reset credits.');
      console.log('=== GENERATE FLOW END (NO TRIALS) ===');
      return;
    }
    console.log('handleGenerate: ✅ Trials available:', trialsLeft);

    if (!token) {
      console.error('handleGenerate: ❌ No authentication token available');
      Alert.alert('Error', 'You are not authenticated. Please log in and try again.');
      console.log('=== GENERATE FLOW END (NO TOKEN) ===');
      return;
    }
    console.log('handleGenerate: ✅ Authentication token available');

    if (!itemId) {
      console.error('handleGenerate: ❌ No itemId provided');
      Alert.alert('Error', 'Item information not available.');
      console.log('=== GENERATE FLOW END (NO ITEM ID) ===');
      return;
    }
    console.log('handleGenerate: ✅ Item ID available:', itemId);

    console.log('handleGenerate: ✅ All validations passed, setting isGenerating to true');
    setIsGenerating(true);
    setTbybSubmissionSuccess(false); // Reset status for new generation
    console.log('handleGenerate: Starting generation process');

    try {
      console.log('handleGenerate: Step 3 - Calling FASHN AI API');
      const generatedImageUrl = await generateTryOnImage();
      console.log('handleGenerate: ✅ Generated image URL:', generatedImageUrl);

      console.log('handleGenerate: Step 4 - Updating UI with generated image');
      setGeneratedImage({ uri: generatedImageUrl });
      setTrialsLeft(trialsLeft - 1);
      console.log('handleGenerate: ✅ UI updated, trials left:', trialsLeft - 1);

      console.log('handleGenerate: Step 5 - Submitting to TBYB API (optional)');
      try {
      await submitToTBYB(generatedImageUrl);
      console.log('handleGenerate: ✅ TBYB API submission successful');
        setTbybSubmissionSuccess(true);
      } catch (tbybError) {
        console.warn('handleGenerate: ⚠️ TBYB API submission failed, but continuing with UI update');
        console.warn('handleGenerate: TBYB Error:', tbybError.message);
        setTbybSubmissionSuccess(false);
        // Don't throw error - continue to show the generated image
      }

      console.log('handleGenerate: Step 6 - Showing success modal');
      setIsGenerating(false);
      setModalVisible(false);
      setGeneratedModalVisible(true);
      console.log('handleGenerate: ✅ Success modal shown');
      console.log('=== GENERATE FLOW END (SUCCESS) ===');
    } catch (error) {
      console.error('handleGenerate: ❌ Error in TBYB flow:', error.message);
      console.error('handleGenerate: Error type:', error.name);
      console.error('handleGenerate: Error stack:', error.stack);
      Alert.alert('Error', `Failed to generate try-on: ${error.message}`);
      setIsGenerating(false);
      console.log('=== GENERATE FLOW END (ERROR) ===');
    }
  };

  const generateTryOnImage = async () => {
    console.log('=== GENERATE TRY-ON IMAGE START ===');
    console.log('generateTryOnImage: Starting FASHN AI generation');
    console.log('generateTryOnImage: Input parameters:', {
      modelImageLength: base64Image?.length,
      garmentImage,
      API_KEY: API_KEY ? `${API_KEY.slice(0, 10)}...` : 'null',
      BASE_URL
    });

    console.log('generateTryOnImage: Image roles:');
    console.log('  - MODEL IMAGE (user uploads):', base64Image ? `${base64Image.slice(0, 50)}...` : 'null');
    console.log('  - GARMENT IMAGE (product):', garmentImage);

    const requestData = { 
      model_name: "tryon-v1.6",
      inputs: {
        model_image: base64Image,
        garment_image: garmentImage,
        category: 'auto',
        segmentation_free: true,
        moderation_level: 'permissive',
        garment_photo_type: 'auto',
        mode: 'balanced',
        seed: 42,
        num_samples: 1,
        output_format: 'png',
        return_base64: false
      }
    };

    console.log('generateTryOnImage: FASHN AI API call structure:');
    console.log('  - model_image: User uploads this photo (person)');
    console.log('  - garment_image: Product image (clothing item)');
    console.log('  - Result: Person wearing the clothing item');
    console.log('generateTryOnImage: Request payload size:', JSON.stringify(requestData).length, 'bytes');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    console.log('generateTryOnImage: 🔄 Making fetch request...');

    try {
      const runResponse = await fetch(`${FASHN_AI_BASE_URL}/run`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          Authorization: `Bearer ${API_KEY}`,
        },
        body: JSON.stringify(requestData),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      console.log('generateTryOnImage: ✅ Request completed successfully');
      console.log('generateTryOnImage: Response status:', runResponse.status);

      if (!runResponse.ok) {
        const errorText = await runResponse.text();
        console.error('generateTryOnImage: ❌ /run request failed');
        console.error('generateTryOnImage: Error status:', runResponse.status);
        console.error('generateTryOnImage: Error text:', errorText);
        throw new Error(`FASHN AI run request failed: ${errorText}`);
      }

      const runData = await runResponse.json();
      console.log('generateTryOnImage: ✅ /run response data:', runData);

      if (runData.error) {
        console.error('generateTryOnImage: ❌ /run API error:', runData.error);
        throw new Error(runData.error.message || runData.error || 'Failed to start prediction');
      }

      const predictionId = runData.id;
      console.log('generateTryOnImage: ✅ Prediction ID:', predictionId);

      let pollCount = 0;
      const maxPolls = 20;

      while (pollCount < maxPolls) {
        pollCount++;
        console.log(`generateTryOnImage: Polling /status (attempt ${pollCount}/${maxPolls})`);

        const statusController = new AbortController();
        const statusTimeoutId = setTimeout(() => statusController.abort(), 10000);

        try {
          const statusResponse = await fetch(`${FASHN_AI_BASE_URL}/status/${predictionId}`, {
            headers: {
              Authorization: `Bearer ${API_KEY}`,
            },
            signal: statusController.signal,
          });

          clearTimeout(statusTimeoutId);

          console.log('generateTryOnImage: /status response status:', statusResponse.status);
          if (!statusResponse.ok) {
            const errorText = await statusResponse.text();
            console.error('generateTryOnImage: /status request failed:', errorText);
            throw new Error(`FASHN AI status request failed: ${errorText}`);
          }

          const statusData = await statusResponse.json();
          console.log('generateTryOnImage: /status response data:', statusData);

          if (statusData.status === 'completed') {
            console.log('generateTryOnImage: Prediction completed, output:', statusData.output);
            if (!statusData.output || statusData.output.length === 0) {
              throw new Error('No output images received from FASHN AI');
            }
            const generatedImageUrl = statusData.output[0];
            console.log('generateTryOnImage: Generated image URL:', generatedImageUrl);
            return generatedImageUrl;
          } else if (['starting', 'in_queue', 'processing'].includes(statusData.status)) {
            console.log('generateTryOnImage: Status:', statusData.status, '- Waiting 3 seconds...');
            await new Promise(resolve => setTimeout(resolve, 3000));
          } else if (statusData.status === 'failed') {
            console.error('generateTryOnImage: ❌ Prediction failed');
            console.error('generateTryOnImage: Failed status data:', JSON.stringify(statusData, null, 2));
            let errorMessage = 'FASHN AI generation failed';
            if (statusData.error) {
              if (typeof statusData.error === 'string') {
                errorMessage = statusData.error;
              } else if (statusData.error.message) {
                errorMessage = statusData.error.message;
              } else if (statusData.error.detail) {
                errorMessage = statusData.error.detail;
              } else {
                errorMessage = JSON.stringify(statusData.error);
              }
            }
            console.error('generateTryOnImage: Final error message:', errorMessage);
            throw new Error(errorMessage);
          } else {
            console.error('generateTryOnImage: ❌ Unknown status:', statusData.status);
            throw new Error(`Unknown status: ${statusData.status}`);
          }
        } catch (statusError) {
          clearTimeout(statusTimeoutId);
          if (statusError.name === 'AbortError') {
            console.error('generateTryOnImage: Status check timed out');
            throw new Error('Status check timed out. Please try again.');
          }
          console.error('generateTryOnImage: Status check failed:', statusError.message);
          throw statusError;
        }
      }

      throw new Error('FASHN AI generation timed out. Please try again.');
    } catch (error) {
      clearTimeout(timeoutId);
      console.error('generateTryOnImage: ❌ Request failed:', error.message);
      throw error;
    }
  };

  const submitToTBYB = async (generatedImageUrl) => {
    console.log('=== SUBMIT TO TBYB API START ===');
    console.log('submitToTBYB: Starting TBYB API submission');
    console.log('submitToTBYB: Parameters:', {
      generatedImageUrl: generatedImageUrl ? generatedImageUrl.slice(0, 100) + '...' : 'null',
      itemId,
      token: token ? `${token.slice(0, 20)}...` : 'null',
      TBYB_API_URL
    });

    const tbybPayload = {
      images: [
        {
          itemId: itemId,
          tbybImageUrl: [generatedImageUrl],
        },
      ],
    };

    console.log('submitToTBYB: TBYB API payload:', JSON.stringify(tbybPayload, null, 2));
    console.log('submitToTBYB: Making request to:', TBYB_API_URL);

    try {
      console.log('submitToTBYB: Attempting to connect to:', TBYB_API_URL);
      
      // Add timeout to prevent hanging
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const tbybResponse = await fetch(TBYB_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(tbybPayload),
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);

      console.log('submitToTBYB: TBYB API response status:', tbybResponse.status);

      if (!tbybResponse.ok) {
        const errorText = await tbybResponse.text();
        console.error('submitToTBYB: ❌ TBYB API request failed');
        console.error('submitToTBYB: Error status:', tbybResponse.status);
        console.error('submitToTBYB: Error text:', errorText);
        throw new Error(`TBYB API request failed: ${tbybResponse.status} - ${errorText}`);
      }

      const tbybData = await tbybResponse.json();
      console.log('submitToTBYB: ✅ TBYB API response data:', JSON.stringify(tbybData, null, 2));

      if (!tbybData.success) {
        console.error('submitToTBYB: ❌ TBYB API error in response:', tbybData.message);
        throw new Error(tbybData.message || 'Failed to submit TBYB entry');
      }

      console.log('submitToTBYB: ✅ Successfully submitted to TBYB API');
      console.log('submitToTBYB: Saved entry ID:', tbybData.data?._id);
      console.log('=== SUBMIT TO TBYB API END (SUCCESS) ===');
    } catch (error) {
      console.error('submitToTBYB: ❌ TBYB API submission error:', error.message);
      console.error('submitToTBYB: Error type:', error.name);
      console.error('submitToTBYB: Error stack:', error.stack);
      
      if (error.name === 'AbortError') {
        throw new Error('Request timed out. Please check your network connection.');
      } else if (error.message.includes('Network request failed')) {
        throw new Error('Cannot connect to server. Please check if the backend is running on port 4000.');
      }
      
      throw error;
    }
  };

  const handleChangePhoto = () => {
    console.log('handleChangePhoto: Redirecting to upload from gallery');
    setGeneratedModalVisible(false);
    setSelectedImage(null);
    setBase64Image(null);
    setGeneratedImage(null);
    setTbybSubmissionSuccess(false);
    // The user will be back to the main upload screen
  };

  const handleShare = async () => {
    console.log('handleShare: Share button pressed');
    
    if (!generatedImage?.uri) {
      Alert.alert('Error', 'No image available to share.');
      return;
    }

    try {
      const shareOptions = {
        title: 'Check out my virtual try-on!',
        message: 'I just tried on this outfit using NanoCart\'s virtual try-on feature! 🛍️✨',
        url: generatedImage.uri, // This will work for web URLs
      };

      const result = await Share.share(shareOptions);
      
      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
          console.log('handleShare: Shared via', result.activityType);
        } else {
          // shared
          console.log('handleShare: Shared successfully');
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
        console.log('handleShare: Share dismissed');
      }
    } catch (error) {
      console.error('handleShare: Error sharing image:', error);
      Alert.alert('Error', 'Failed to share image. Please try again.');
    }
  };

  const handleAddToCart = async () => {
    console.log('handleAddToCart: Add to cart button pressed', { itemId, selectedColor });
    
    if (!token) {
      navigation.navigate('Login', {
        fromScreen: 'UploadTBYB',
        itemId,
      });
      return;
    }

    if (!itemId) {
      Alert.alert('Error', 'Item information not available.');
      return;
    }

    try {
      // First, fetch the product details to get the skuId
      const productResponse = await fetch(`${BASE_URL}/itemDetails/item/${itemId}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!productResponse.ok) {
        throw new Error('Failed to fetch product details');
      }

      const productData = await productResponse.json();
      console.log('handleAddToCart: Product data:', productData);

      if (!productData.data || productData.data.length === 0) {
        throw new Error('Product not found');
      }

      const product = productData.data[0];
      const selectedColorObj = product.imagesByColor?.find(colorObj => colorObj.color === selectedColor);
      
      if (!selectedColorObj) {
        Alert.alert('Error', 'Selected color not found for this product.');
        return;
      }

      // Get the default size (first available size) and its skuId
      const defaultSizeObj = selectedColorObj.sizes?.[0];
      
      if (!defaultSizeObj) {
        Alert.alert('Error', 'No sizes available for this product.');
        return;
      }

      const payload = {
        itemId: itemId,
        size: defaultSizeObj.size,
        color: selectedColor || 'Black',
        skuId: defaultSizeObj.skuId,
      };
      console.log("handleAddToCart: payload->", payload);

      const response = await fetch(`${BASE_URL}/usercart/create`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (response.ok) {
        console.log('handleAddToCart: Successfully added to cart');
        // Close modal and navigate directly to cart
        setGeneratedModalVisible(false);
        navigation.navigate('Cart');
      } else {
        console.error('handleAddToCart: Failed to add to cart:', data.message);
        Alert.alert('Error', data.message || 'Failed to add to cart.');
      }
    } catch (err) {
      console.error('handleAddToCart: Cart API Error:', err);
      Alert.alert('Error', 'Something went wrong while adding to cart. Please try again.');
    }
  };

  const handleRetryTBYBSubmission = async () => {
    console.log('handleRetryTBYBSubmission: Retrying TBYB submission');
    if (!generatedImage?.uri) {
      Alert.alert('Error', 'No generated image available to retry submission.');
      return;
    }

    try {
      await submitToTBYB(generatedImage.uri);
      setTbybSubmissionSuccess(true);
      Alert.alert('Success', 'Successfully saved to TBYB history!');
    } catch (error) {
      console.error('handleRetryTBYBSubmission: Retry failed:', error.message);
      Alert.alert('Error', `Failed to save to history: ${error.message}`);
    }
  };

  console.log('UploadTBYB: Render state:', {
    selectedImage: !!selectedImage,
    base64Image: base64Image?.slice(0, 50),
    modalVisible,
    trialsLeft,
    isGenerating,
    generatedModalVisible,
    currentQuote: currentQuote ? currentQuote.slice(0, 30) + '...' : 'null',
  });

  return (
    <View style={styles.container}>
      <StatusBar 
        barStyle="dark-content" 
        backgroundColor="#ffffff"
        translucent={true}
      />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Image 
              source={require('../../assets/icon/BackIcon.png')}
              style={styles.backIcon}
            />
          </TouchableOpacity>
          <Image 
            source={require('../../assets/Images/tbybHeader.png')}
            style={styles.headerLogo}
          />
        </View>

        <View style={styles.content}>
          <TouchableOpacity style={styles.uploadButton} onPress={handleUpload}>
            <Image
              source={require('../../assets/Images/uploadIcon.png')}
              style={styles.uploadButtonIcon}
            />
            <Text style={styles.uploadText}>UPLOAD FROM GALLERY</Text>
          </TouchableOpacity>
          
          <View style={styles.instructionsContainer}>
            <View style={styles.instructionsBox}>
              <Text style={styles.instructionText}>
                • Use a well-lit environment for best accuracy.{'\n'}
                • Wear form-fitting clothes for an accurate try-on experience.{'\n'}
                • Upload full-body images for better results.{'\n'}
                • Select a model with a similar body type if unsure about using your own image.{'\n'}
                • Ensure your camera is stable for real-time try-on.
              </Text>
            </View>
          </View>
        </View>
      </SafeAreaView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={selectImageModalVisible}
        onRequestClose={() => {
          console.log('Select Image Modal: Closing modal');
          setSelectImageModalVisible(false);
        }}
      >
        <View style={styles.selectImageModalOverlay}>
          <View style={styles.selectImageModalContainer}>
            <TouchableOpacity
              style={styles.selectImageCloseButton}
              onPress={() => {
                console.log('Select Image Modal: Close button pressed');
                setSelectImageModalVisible(false);
              }}
            >
              <Text style={styles.selectImageCloseText}>✕</Text>
            </TouchableOpacity>
            <Image
              source={selectedImage}
              style={styles.selectImageModalImage}
              resizeMode="cover"
            />
            <View style={styles.selectImageButtonContainer}>
              <TouchableOpacity
                style={styles.selectImageButton}
                onPress={() => {
                  console.log('Select Image button pressed');
                  setSelectImageModalVisible(false);
                  setModalVisible(true);
                }}
              >
                <Text style={styles.selectImageButtonText}>SELECT IMAGE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          console.log('Photo Selected Modal: Closing modal');
          setModalVisible(false);
        }}
      >
        <View style={styles.generateModalOverlay}>
          <View style={styles.generateModalContainer}>
            {selectedImage && (
              <Image
                source={selectedImage}
                style={styles.generateModalImage}
                resizeMode="cover"
              />
            )}
            <View style={styles.generateNoteContainer}>
              <View style={styles.generateNoteHeader}>
                <Text style={styles.generateNoteTitle}>NOTE</Text>
                <Text style={styles.generateTrialsText}>{trialsLeft}/10 Free Trials Left</Text>
              </View>
              <Text style={styles.generateNoteText}>
                • On generating, 1 Free Trial will be deducted.
              </Text>
              <Text style={styles.generateNoteText}>
                • Credits reset after each purchase or at the start of each month.
              </Text>
            </View>
            {isGenerating ? (
              <View style={styles.generateLoaderOverlay}>
                <Animated.View 
                  style={[
                    styles.generateLoaderContainer,
                    {
                      opacity: fadeAnim,
                      transform: [
                        { translateY: slideAnim },
                        { scale: loaderScaleAnim }
                      ]
                    }
                  ]}
                >
                  <View style={styles.loaderTextContainer}>
                    <ActivityIndicator size="large" color="#D2691E" />
                    <Text style={styles.generateLoadingText}>GENERATING...</Text>
                  </View>
                  <Animated.View 
                    style={[
                      styles.quoteContainer,
                      { opacity: quoteOpacityAnim }
                    ]}
                  >
                    <Text style={styles.quoteText}>
                      {currentQuote || "Your perfect look is on the way…"}
                    </Text>
                  </Animated.View>
                </Animated.View>
              </View>
            ) : (
              <View style={styles.generateButtonContainer}>
                <TouchableOpacity
                  style={[styles.generateButton, { opacity: trialsLeft === 0 ? 0.5 : 1 }]}
                  onPress={() => {
                    console.log('Generate button pressed');
                    handleGenerate();
                  }}
                  disabled={trialsLeft === 0}
                >
                  <Text style={styles.generateButtonText}>GENERATE</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => {
                    console.log('Close button pressed');
                    setModalVisible(false);
                  }}
                >
                  <Text style={styles.closeButtonText}>CLOSE</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        transparent={false}
        visible={generatedModalVisible}
        onRequestClose={() => {
          console.log('Generated Modal: Closing modal');
          setGeneratedModalVisible(false);
        }}
      >
        <SafeAreaView style={styles.generatedModalSafeArea}>
          <View style={styles.generatedModalHeader}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                console.log('Generated Modal: Back button pressed');
                setGeneratedModalVisible(false);
              }}
            >
              <Image 
                source={require('../../assets/icon/BackIcon.png')}
                style={styles.backIcon}
              />
            </TouchableOpacity>
            <Image 
              source={require('../../assets/Images/tbybHeader.png')}
              style={styles.headerLogo}
            />
            <Text style={styles.generatedModalTitle}>PHOTO SELECTED</Text>
          </View>
          
          <View style={styles.imageContainer}>
            {generatedImage && (
              <Image
                source={generatedImage}
                style={styles.generatedModalImage}
                resizeMode="cover"
              />
            )}
          </View>
          
          <View style={styles.buttonSection}>
            <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
              <Icon name="share-2" size={18} color="#000000" style={styles.buttonIcon} />
              <Text style={styles.shareButtonText}>SHARE</Text>
            </TouchableOpacity>
            
            <View style={styles.generatedButtonContainer}>
              <TouchableOpacity style={styles.changePhotoButton} onPress={handleChangePhoto}>
                <Text style={styles.changePhotoButtonText}>CHANGE PHOTO</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.addToCartButton} onPress={handleAddToCart}>
                <Icon name="shopping-cart" size={16} color="#ffffff" style={styles.buttonIcon} />
                <Text style={styles.addToCartButtonText}>ADD TO CART</Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 6,
  },
  backButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  backIcon: {
    width: 20,
    height: 20,
    tintColor: '#000000',
    resizeMode: 'contain',
  },
  headerLogo: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
    tintColor: '#000000',
    marginRight: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: width > 400 ? 30 : 20,
    paddingVertical: 20,
    backgroundColor: '#ffffff',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D2691E',
    paddingVertical: height > 700 ? 14 : 10,
    paddingHorizontal: width > 400 ? 30 : 20,
    marginBottom: height > 700 ? 25 : 20,
  },
  uploadButtonIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
    marginRight: 10,
  },
  uploadText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Poppins',
    textTransform: 'uppercase',
  },
  instructionsContainer: {
    width: '100%',
  },
  instructionsBox: {
    padding: width > 400 ? 20 : 15,
    backgroundColor: 'rgba(210, 105, 30, 0.1)',
  },
  instructionText: {
    fontSize: 14,
    color: '#000000',
    fontWeight: '400',
    fontFamily: 'Poppins',
    lineHeight: 22,
  },
  selectImageModalOverlay: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
  },
  selectImageModalContainer: {
    width: '100%',
    height: '95%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  selectImageCloseButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  selectImageCloseText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  selectImageModalImage: {
    width: '100%',
    height: '80%',
    resizeMode: 'cover',
  },
  selectImageButtonContainer: {
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectImageButton: {
    backgroundColor: '#D2691E',
    paddingVertical: 14,
    paddingHorizontal: 40,
    minWidth: 200,
  },
  selectImageButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Poppins',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  generateModalOverlay: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
  },
  generateModalContainer: {
    width: '100%',
    height: '95%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  generateModalImage: {
    width: '100%',
    height: '60%',
    resizeMode: 'cover',
  },
  generateNoteContainer: {
    padding: 20,
    backgroundColor: 'rgba(210, 105, 30, 0.1)',
  },
  generateNoteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  generateNoteTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    fontFamily: 'Poppins',
  },
  generateTrialsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#D2691E',
    fontFamily: 'Poppins',
  },
  generateNoteText: {
    fontSize: 14,
    color: '#000000',
    fontWeight: '400',
    fontFamily: 'Poppins',
    marginBottom: 5,
  },
  generateLoaderOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  generateLoaderContainer: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    minWidth: 280,
    minHeight: 200,
  },
  loaderTextContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  generateLoadingText: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: '700',
    color: '#D2691E',
    fontFamily: 'Poppins',
    textAlign: 'center',
  },
  quoteContainer: {
    maxWidth: '80%',
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 60,
    marginTop: 15,
  },
  quoteText: {
    fontSize: 15,
    color: '#000000',
    fontWeight: '500',
    fontFamily: 'Poppins',
    textAlign: 'center',
    lineHeight: 24,
  },
  generateButtonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 15,
  },
  generateButton: {
    backgroundColor: '#D2691E',
    paddingVertical: 15,
    paddingHorizontal: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    height: 50,
  },
  generateButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Poppins',
    textTransform: 'uppercase',
  },
  closeButton: {
    backgroundColor: '#666666',
    paddingVertical: 15,
    paddingHorizontal: 30,
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
  },
  closeButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Poppins',
    textTransform: 'uppercase',
  },
  generatedModalSafeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  generatedModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  generatedModalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
    fontFamily: 'Poppins',
    flex: 1,
    textAlign: 'center',
  },
  imageContainer: {
    flex: 1,
    paddingHorizontal: 8,
    paddingVertical: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  generatedModalImage: {
    width: '98%',
    height: '90%',
    resizeMode: 'cover',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D2691E',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },

  buttonSection: {
    paddingHorizontal: 20,
    paddingBottom: 25,
    paddingTop: 10,
    backgroundColor: '#ffffff',
  },
  generatedButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 12,
  },
  shareButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#D2691E',
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 15,
    height: 50,
  },
  shareButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Poppins',
    textTransform: 'uppercase',
  },
  changePhotoButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#D2691E',
    paddingVertical: 12,
    paddingHorizontal: 20,
    flex: 1,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
    height: 45,
  },
  changePhotoButtonText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Poppins',
    textTransform: 'uppercase',
  },
  addToCartButton: {
    backgroundColor: '#D2691E',
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    flex: 1,
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
    height: 45,
  },
  addToCartButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Poppins',
    textTransform: 'uppercase',
  },
  buttonIcon: {
    marginRight: 8,
  },
});

export default UploadTBYB;