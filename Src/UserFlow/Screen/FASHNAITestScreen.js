import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';

const { width, height } = Dimensions.get('window');

const FASHNAITestScreen = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [base64Image, setBase64Image] = useState(null);
  const [isTesting, setIsTesting] = useState(false);
  const [testResults, setTestResults] = useState([]);
  const [generatedImage, setGeneratedImage] = useState(null);
  
  const API_KEY = 'fa-6uyMG6cRoh4c-o6CPGQYyxiRtUlGxNEbhhu0S';
  const BASE_URL = 'https://api.fashn.ai/v1';
  
  // Try different API key formats
  const API_KEY_WITHOUT_DASHES = 'fa6uyMG6cRoh4co6CPGQYyxiRtUlGxNEbhhu0S';
  const API_KEY_ALTERNATIVE = 'fa-6uyMG6cRoh4c-o6CPGQYyxiRtUlGxNEbhhu0S';
  
  // Sample garment image for testing
  const sampleGarmentImage = 'https://yoraaecommerce.s3.ap-south-1.amazonaws.com/Nanocart/categories/680e356dc3b1f982b9b47f0e/subCategories/6815ab8242ecd6cd1532dd41/item/68690227d2b1e5aaa4a1f78a/itemDetails/686904add2b1e5aaa4a1f79b/Black/1751712941086_Black_image_1.jpg';

  const addTestResult = (step, status, message, data = null) => {
    const result = {
      id: Date.now(),
      step,
      status,
      message,
      data,
      timestamp: new Date().toLocaleTimeString(),
    };
    setTestResults(prev => [...prev, result]);
    console.log(`TEST: ${step} - ${status}: ${message}`, data);
  };

  const handlePickImage = () => {
    const options = {
      mediaType: 'photo',
      includeBase64: true,
      quality: 0.8,
      maxHeight: 1500,
    };

    launchImageLibrary(options, (response) => {
      if (response.didCancel) { 
        addTestResult('Image Picker', 'CANCELLED', 'User cancelled image picker');
        console.log(`TEST: Image Picker - CANCELLED: User cancelled image picker`);
      } else if (response.errorCode) {
        addTestResult('Image Picker', 'ERROR', `Error: ${response.errorMessage}`);
        console.log(`TEST: Image Picker - ERROR: Error: ${response.errorMessage}`);
      } else {
        const source = { uri: response.assets[0].uri };
        const base64 = response.assets[0].base64;
        
        setSelectedImage(source);
        setBase64Image(`data:image/jpeg;base64,${base64}`);
        
        addTestResult('Image Picker', 'SUCCESS', `Image selected: ${base64.length} bytes`);
        console.log(`TEST: Image Picker - SUCCESS: Image selected: ${base64.length} bytes`);
      }
    });
  };

  const testAPIConnectivity = async () => {
    addTestResult('API Test', 'STARTING', 'Testing FASHN AI API connectivity...');
    console.log(`TEST: API Test - STARTING: Testing FASHN AI API connectivity...`);
    addTestResult('API Test', 'INFO', `API URL: ${BASE_URL}/credits`);
    console.log(`TEST: API Test - INFO: API URL: ${BASE_URL}/credits`);
    addTestResult('API Test', 'INFO', `API Key: ${API_KEY.slice(0, 10)}...`);
    console.log(`TEST: API Test - INFO: API Key: ${API_KEY.slice(0, 10)}...`);
    
    // Test 1: Try with Bearer token
    addTestResult('API Test', 'INFO', 'Test 1: Trying with Bearer token...');
    console.log(`TEST: API Test - INFO: Test 1: Trying with Bearer token...`);
    try {
      const controller1 = new AbortController();
      const timeoutId1 = setTimeout(() => controller1.abort(), 5000); // 5 second timeout
      
      const response1 = await fetch(`${BASE_URL}/credits`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${API_KEY}`,
        },
        signal: controller1.signal,
      });
      console.log("response1", response1);
      clearTimeout(timeoutId1);
      addTestResult('API Test', 'INFO', `Test 1 Response status: ${response1.status}`);
      console.log(`TEST: API Test - INFO: Test 1 Response status: ${response1.status}`);
      
      if (response1.ok) {
        const data = await response1.json();
        addTestResult('API Test', 'SUCCESS', 'API connectivity confirmed with Bearer token', data);
        console.log(`TEST: API Test - SUCCESS: API connectivity confirmed with Bearer token`, data);
        return true;
      } else {
        const errorText = await response1.text();
        addTestResult('API Test', 'ERROR', `Test 1 failed: HTTP ${response1.status}: ${errorText}`);
        console.log(`TEST: API Test - ERROR: Test 1 failed: HTTP ${response1.status}: ${errorText}`);
      }
    } catch (error) {
      clearTimeout(timeoutId1);
      if (error.name === 'AbortError') {
        addTestResult('API Test', 'ERROR', 'Test 1 timed out after 5 seconds');
        console.log(`TEST: API Test - ERROR: Test 1 timed out after 5 seconds`);
      } else {
        addTestResult('API Test', 'ERROR', `Test 1 error: ${error.message}`);
        console.log(`TEST: API Test - ERROR: Test 1 error: ${error.message}`);
      }
    }
    
    // Test 2: Try without Bearer prefix
    addTestResult('API Test', 'INFO', 'Test 2: Trying without Bearer prefix...');
    console.log(`TEST: API Test - INFO: Test 2: Trying without Bearer prefix...`);
    try {
      const controller2 = new AbortController();
      const timeoutId2 = setTimeout(() => controller2.abort(), 5000);
      
      const response2 = await fetch(`${BASE_URL}/credits`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: API_KEY,
        },
        signal: controller2.signal,
      });
      
      clearTimeout(timeoutId2);
      addTestResult('API Test', 'INFO', `Test 2 Response status: ${response2.status}`);
      console.log(`TEST: API Test - INFO: Test 2 Response status: ${response2.status}`);
      
      if (response2.ok) {
        const data = await response2.json();
        addTestResult('API Test', 'SUCCESS', 'API connectivity confirmed without Bearer prefix', data);
        console.log(`TEST: API Test - SUCCESS: API connectivity confirmed without Bearer prefix`, data);
        return true;
      } else {
        const errorText = await response2.text();
        addTestResult('API Test', 'ERROR', `Test 2 failed: HTTP ${response2.status}: ${errorText}`);
        console.log(`TEST: API Test - ERROR: Test 2 failed: HTTP ${response2.status}: ${errorText}`);
      }
    } catch (error) {
      clearTimeout(timeoutId2);
      if (error.name === 'AbortError') {
        addTestResult('API Test', 'ERROR', 'Test 2 timed out after 5 seconds');
        console.log(`TEST: API Test - ERROR: Test 2 timed out after 5 seconds`);
      } else {
        addTestResult('API Test', 'ERROR', `Test 2 error: ${error.message}`);
        console.log(`TEST: API Test - ERROR: Test 2 error: ${error.message}`);
      }
    }
    
    // Test 3: Try with different header format
    addTestResult('API Test', 'INFO', 'Test 3: Trying with X-API-Key header...');
    console.log(`TEST: API Test - INFO: Test 3: Trying with X-API-Key header...`);
    try {
      const controller3 = new AbortController();
      const timeoutId3 = setTimeout(() => controller3.abort(), 5000);
      
      const response3 = await fetch(`${BASE_URL}/credits`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY,
        },
        signal: controller3.signal,
      });
      
      clearTimeout(timeoutId3);
      addTestResult('API Test', 'INFO', `Test 3 Response status: ${response3.status}`);
      console.log(`TEST: API Test - INFO: Test 3 Response status: ${response3.status}`);
      
      if (response3.ok) {
        const data = await response3.json();
        addTestResult('API Test', 'SUCCESS', 'API connectivity confirmed with X-API-Key', data);
        console.log(`TEST: API Test - SUCCESS: API connectivity confirmed with X-API-Key`, data);
        return true;
      } else {
        const errorText = await response3.text();
        addTestResult('API Test', 'ERROR', `Test 3 failed: HTTP ${response3.status}: ${errorText}`);
        console.log(`TEST: API Test - ERROR: Test 3 failed: HTTP ${response3.status}: ${errorText}`);
      }
    } catch (error) {
      clearTimeout(timeoutId3);
      if (error.name === 'AbortError') {
        addTestResult('API Test', 'ERROR', 'Test 3 timed out after 5 seconds');
        console.log(`TEST: API Test - ERROR: Test 3 timed out after 5 seconds`);
      } else {
        addTestResult('API Test', 'ERROR', `Test 3 error: ${error.message}`);
        console.log(`TEST: API Test - ERROR: Test 3 error: ${error.message}`);
      }
    }
    
    // Test 4: Try with API key without dashes (as in Postman)
    addTestResult('API Test', 'INFO', 'Test 4: Trying with API key without dashes...');
    console.log(`TEST: API Test - INFO: Test 4: Trying with API key without dashes...`);
    try {
      const controller4 = new AbortController();
      const timeoutId4 = setTimeout(() => controller4.abort(), 5000);
      
      const response4 = await fetch(`${BASE_URL}/credits`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${API_KEY_WITHOUT_DASHES}`,
        },
        signal: controller4.signal,
      });
      
      console.log("response4", response4);
      clearTimeout(timeoutId4);
      addTestResult('API Test', 'INFO', `Test 4 Response status: ${response4.status}`);
      console.log(`TEST: API Test - INFO: Test 4 Response status: ${response4.status}`);
      
      if (response4.ok) {
        const data = await response4.json();
        addTestResult('API Test', 'SUCCESS', 'API connectivity confirmed with API key without dashes', data);
        console.log(`TEST: API Test - SUCCESS: API connectivity confirmed with API key without dashes`, data);
        return true;
      } else {
        const errorText = await response4.text();
        addTestResult('API Test', 'ERROR', `Test 4 failed: HTTP ${response4.status}: ${errorText}`);
        console.log(`TEST: API Test - ERROR: Test 4 failed: HTTP ${response4.status}: ${errorText}`);
      }
    } catch (error) {
      clearTimeout(timeoutId4);
      if (error.name === 'AbortError') {
        addTestResult('API Test', 'ERROR', 'Test 4 timed out after 5 seconds');
        console.log(`TEST: API Test - ERROR: Test 4 timed out after 5 seconds`);
      } else {
        addTestResult('API Test', 'ERROR', `Test 4 error: ${error.message}`);
        console.log(`TEST: API Test - ERROR: Test 4 error: ${error.message}`);
      }
    }
    
    addTestResult('API Test', 'ERROR', 'All API connectivity tests failed');
    console.log(`TEST: API Test - ERROR: All API connectivity tests failed`);
    
    // Test 5: Try without any authentication to see if endpoint exists
    addTestResult('API Test', 'INFO', 'Test 5: Trying without authentication...');
    console.log(`TEST: API Test - INFO: Test 5: Trying without authentication...`);
    try {
      const controller5 = new AbortController();
      const timeoutId5 = setTimeout(() => controller5.abort(), 5000);
      
      const response5 = await fetch(`${BASE_URL}/credits`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller5.signal,
      });
      
      console.log("response5", response5);
      clearTimeout(timeoutId5);
      addTestResult('API Test', 'INFO', `Test 5 Response status: ${response5.status}`);
      console.log(`TEST: API Test - INFO: Test 5 Response status: ${response5.status}`);
      
      if (response5.status === 401) {
        addTestResult('API Test', 'INFO', 'Endpoint exists but requires authentication');
        console.log(`TEST: API Test - INFO: Endpoint exists but requires authentication`);
      } else if (response5.status === 404) {
        addTestResult('API Test', 'ERROR', 'Endpoint does not exist');
        console.log(`TEST: API Test - ERROR: Endpoint does not exist`);
      } else {
        addTestResult('API Test', 'INFO', `Unexpected status: ${response5.status}`);
        console.log(`TEST: API Test - INFO: Unexpected status: ${response5.status}`);
      }
    } catch (error) {
      clearTimeout(timeoutId5);
      if (error.name === 'AbortError') {
        addTestResult('API Test', 'ERROR', 'Test 5 timed out after 5 seconds');
        console.log(`TEST: API Test - ERROR: Test 5 timed out after 5 seconds`);
      } else {
        addTestResult('API Test', 'ERROR', `Test 5 error: ${error.message}`);
        console.log(`TEST: API Test - ERROR: Test 5 error: ${error.message}`);
      }
    }
    
    // Test 6: Try a different endpoint to see if API is accessible
    addTestResult('API Test', 'INFO', 'Test 6: Trying different endpoint...');
    console.log(`TEST: API Test - INFO: Test 6: Trying different endpoint...`);
    try {
      const controller6 = new AbortController();
      const timeoutId6 = setTimeout(() => controller6.abort(), 5000);
      
      const response6 = await fetch(`${BASE_URL}/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller6.signal,
      });
      
      console.log("response6", response6);
      clearTimeout(timeoutId6);
      addTestResult('API Test', 'INFO', `Test 6 Response status: ${response6.status}`);
      console.log(`TEST: API Test - INFO: Test 6 Response status: ${response6.status}`);
      
      if (response6.ok) {
        addTestResult('API Test', 'INFO', 'API base endpoint is accessible');
        console.log(`TEST: API Test - INFO: API base endpoint is accessible`);
      } else {
        addTestResult('API Test', 'INFO', `API base endpoint status: ${response6.status}`);
        console.log(`TEST: API Test - INFO: API base endpoint status: ${response6.status}`);
      }
    } catch (error) {
      clearTimeout(timeoutId6);
      if (error.name === 'AbortError') {
        addTestResult('API Test', 'ERROR', 'Test 6 timed out after 5 seconds');
        console.log(`TEST: API Test - ERROR: Test 6 timed out after 5 seconds`);
      } else {
        addTestResult('API Test', 'ERROR', `Test 6 error: ${error.message}`);
        console.log(`TEST: API Test - ERROR: Test 6 error: ${error.message}`);
      }
    }
    
    // Test 7: Try to reach the FASHN AI domain at all
    addTestResult('API Test', 'INFO', 'Test 7: Testing FASHN AI domain connectivity...');
    console.log(`TEST: API Test - INFO: Test 7: Testing FASHN AI domain connectivity...`);
    try {
      const controller7 = new AbortController();
      const timeoutId7 = setTimeout(() => controller7.abort(), 5000);
      
      const response7 = await fetch('https://api.fashn.ai', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller7.signal,
      });
      
      console.log("response7", response7);
      clearTimeout(timeoutId7);
      addTestResult('API Test', 'INFO', `Test 7 Response status: ${response7.status}`);
      console.log(`TEST: API Test - INFO: Test 7 Response status: ${response7.status}`);
      
      if (response7.ok) {
        addTestResult('API Test', 'SUCCESS', 'FASHN AI domain is accessible');
        console.log(`TEST: API Test - SUCCESS: FASHN AI domain is accessible`);
      } else {
        addTestResult('API Test', 'INFO', `FASHN AI domain status: ${response7.status}`);
        console.log(`TEST: API Test - INFO: FASHN AI domain status: ${response7.status}`);
      }
    } catch (error) {
      clearTimeout(timeoutId7);
      if (error.name === 'AbortError') {
        addTestResult('API Test', 'ERROR', 'Test 7 timed out after 5 seconds');
        console.log(`TEST: API Test - ERROR: Test 7 timed out after 5 seconds`);
      } else {
        addTestResult('API Test', 'ERROR', `Test 7 error: ${error.message}`);
        console.log(`TEST: API Test - ERROR: Test 7 error: ${error.message}`);
      }
    }
    
    return false;
  };

  const testImageGeneration = async () => {
    if (!base64Image) {
      addTestResult('Generation', 'ERROR', 'No image selected');
      console.log(`TEST: Generation - ERROR: No image selected`);
      return;
    }

    addTestResult('Generation', 'STARTING', 'Starting image generation...');
    console.log(`TEST: Generation - STARTING: Starting image generation...`);
    
    // Use the full base64 image with prefix as per API requirements
    const modelImage = base64Image;
    const processedBase64 = base64Image.startsWith('data:image/') ? base64Image.split(',')[1] : base64Image;
    
    addTestResult('Generation', 'INFO', `MODEL IMAGE (user's photo): ${modelImage.slice(0, 50)}...`);
    console.log(`TEST: Generation - INFO: MODEL IMAGE (user's photo): ${modelImage.slice(0, 50)}...`);
    addTestResult('Generation', 'INFO', `GARMENT IMAGE (product): ${sampleGarmentImage}`);
    console.log(`TEST: Generation - INFO: GARMENT IMAGE (product): ${sampleGarmentImage}`);

    const requestData = { 
      model_name: "tryon-v1.6",
      inputs: {
        model_image: modelImage, // Full base64 with prefix
        garment_image: sampleGarmentImage,
        category: 'auto', // Default from docs
        segmentation_free: true, // Default from docs
        moderation_level: 'permissive', // Default from docs
        garment_photo_type: 'auto', // Default from docs
        mode: 'balanced', // Default from docs
        seed: 42, // Default from docs
        num_samples: 1, // Default from docs
        output_format: 'png', // Default from docs
        return_base64: false // Default from docs
      }
    };
    
    addTestResult('Generation', 'INFO', 'FASHN AI API call structure:');
    console.log(`TEST: Generation - INFO: FASHN AI API call structure:`);
    addTestResult('Generation', 'INFO', '  - model_image: User uploads this photo (person)');
    console.log(`TEST: Generation - INFO:   - model_image: User uploads this photo (person)`);
    addTestResult('Generation', 'INFO', '  - garment_image: Product image (clothing item)');
    console.log(`TEST: Generation - INFO:   - garment_image: Product image (clothing item)`);
    addTestResult('Generation', 'INFO', '  - Result: Person wearing the clothing item');
    console.log(`TEST: Generation - INFO:   - Result: Person wearing the clothing item`);
    addTestResult('Generation', 'INFO', `Request payload: ${JSON.stringify(requestData).length} bytes`);
    console.log(`TEST: Generation - INFO: Request payload: ${JSON.stringify(requestData).length} bytes`);

    try {
      // Step 1: Initiate prediction with full base64
      addTestResult('Generation', 'INFO', 'Sending /run request with full base64...');
      console.log(`TEST: Generation - INFO: Sending /run request with full base64...`);
      
      const runResponse = await fetch(`${BASE_URL}/run`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          Authorization: `Bearer ${API_KEY}`,
        },
        body: JSON.stringify(requestData),
      });

      addTestResult('Generation', 'INFO', `Run response status: ${runResponse.status}`);
      console.log(`TEST: Generation - INFO: Run response status: ${runResponse.status}`);

      if (!runResponse.ok) {
        const errorText = await runResponse.text();
        addTestResult('Generation', 'ERROR', `Run failed with full base64: ${errorText}`);
        console.log(`TEST: Generation - ERROR: Run failed with full base64: ${errorText}`);

        // Fallback: Try with raw base64 if full base64 fails
        addTestResult('Generation', 'INFO', 'Retrying with raw base64...');
        console.log(`TEST: Generation - INFO: Retrying with raw base64...`);
        const fallbackRequestData = { 
          model_name: "tryon-v1.6",
          inputs: {
            model_image: processedBase64, // Raw base64 without prefix
            garment_image: sampleGarmentImage,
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

        const fallbackResponse = await fetch(`${BASE_URL}/run`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            Authorization: `Bearer ${API_KEY}`,
          },
          body: JSON.stringify(fallbackRequestData),
        });

        addTestResult('Generation', 'INFO', `Run response status (raw base64): ${fallbackResponse.status}`);
        console.log(`TEST: Generation - INFO: Run response status (raw base64): ${fallbackResponse.status}`);

        if (!fallbackResponse.ok) {
          const errorText = await fallbackResponse.text();
          addTestResult('Generation', 'ERROR', `Run failed with raw base64: ${errorText}`);
          console.log(`TEST: Generation - ERROR: Run failed with raw base64: ${errorText}`);
          return;
        }
        runResponse = fallbackResponse; // Use fallback response for further processing
      }

      const runData = await runResponse.json();
      addTestResult('Generation', 'SUCCESS', 'Run request successful', runData);
      console.log(`TEST: Generation - SUCCESS: Run request successful`, runData);

      if (runData.error) {
        addTestResult('Generation', 'ERROR', `API error: ${runData.error}`);
        console.log(`TEST: Generation - ERROR: API error: ${runData.error}`);
        return;
      }

      const predictionId = runData.id;
      addTestResult('Generation', 'INFO', `Prediction ID: ${predictionId}`);
      console.log(`TEST: Generation - INFO: Prediction ID: ${predictionId}`);

      // Step 2: Poll for completion
      let pollCount = 0;
      const maxPolls = 10;
      
      while (pollCount < maxPolls) {
        pollCount++;
        addTestResult('Generation', 'INFO', `Polling attempt ${pollCount}/${maxPolls}`);
        console.log(`TEST: Generation - INFO: Polling attempt ${pollCount}/${maxPolls}`);
        
        const statusResponse = await fetch(`${BASE_URL}/status/${predictionId}`, {
          headers: {
            Authorization: `Bearer ${API_KEY}`,
          },
        });

        if (!statusResponse.ok) {
          const errorText = await statusResponse.text();
          addTestResult('Generation', 'ERROR', `Status check failed: ${errorText}`);
          console.log(`TEST: Generation - ERROR: Status check failed: ${errorText}`);
          return;
        }

        const statusData = await statusResponse.json();
        addTestResult('Generation', 'INFO', `Status: ${statusData.status}`, statusData);
        console.log(`TEST: Generation - INFO: Status: ${statusData.status}`, statusData);

        if (statusData.status === 'completed') {
          if (statusData.output && statusData.output.length > 0) {
            const generatedImageUrl = statusData.output[0];
            setGeneratedImage({ uri: generatedImageUrl });
            addTestResult('Generation', 'SUCCESS', 'Generation completed!', { imageUrl: generatedImageUrl });
            console.log(`TEST: Generation - SUCCESS: Generation completed!`, { imageUrl: generatedImageUrl });
            return;
          } else {
            addTestResult('Generation', 'ERROR', 'No output images received');
            console.log(`TEST: Generation - ERROR: No output images received`);
            return;
          }
        } else if (['starting', 'in_queue', 'processing'].includes(statusData.status)) {
          addTestResult('Generation', 'INFO', `Status: ${statusData.status} - Waiting 3 seconds...`);
          console.log(`TEST: Generation - INFO: Status: ${statusData.status} - Waiting 3 seconds...`);
          await new Promise(resolve => setTimeout(resolve, 3000));
        } else if (statusData.status === 'failed') {
          addTestResult('Generation', 'ERROR', `Generation failed: ${statusData.error}`);
          console.log(`TEST: Generation - ERROR: Generation failed: ${statusData.error}`);
          return;
        } else {
          addTestResult('Generation', 'ERROR', `Unknown status: ${statusData.status}`);
          console.log(`TEST: Generation - ERROR: Unknown status: ${statusData.status}`);
          return;
        }
      }

      addTestResult('Generation', 'ERROR', 'Generation timed out');
      console.log(`TEST: Generation - ERROR: Generation timed out`);
    } catch (error) {
      addTestResult('Generation', 'ERROR', `Generation error: ${error.message}`);
      console.log(`TEST: Generation - ERROR: Generation error: ${error.message}`);
    }
  };

  const runFullTest = async () => {
    setIsTesting(true);
    setTestResults([]);
    
    addTestResult('Test Suite', 'STARTING', 'Starting FASHN AI API test suite...');
    console.log(`TEST: Test Suite - STARTING: Starting FASHN AI API test suite...`);
    
    // Test 0: Basic Network Connectivity
    addTestResult('Network Test', 'STARTING', 'Testing basic network connectivity...');
    console.log(`TEST: Network Test - STARTING: Testing basic network connectivity...`);
    try {
      const networkResponse = await fetch('https://httpbin.org/get', { 
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      if (networkResponse.ok) {
        addTestResult('Network Test', 'SUCCESS', 'Basic network connectivity confirmed');
        console.log(`TEST: Network Test - SUCCESS: Basic network connectivity confirmed`);
      } else {
        addTestResult('Network Test', 'ERROR', 'Basic network connectivity failed');
        console.log(`TEST: Network Test - ERROR: Basic network connectivity failed`);
        setIsTesting(false);
        return;
      }
    } catch (error) {
      addTestResult('Network Test', 'ERROR', `Network connectivity error: ${error.message}`);
      console.log(`TEST: Network Test - ERROR: Network connectivity error: ${error.message}`);
      setIsTesting(false);
      return;
    }
    
    // Test 1: API Connectivity
    const apiConnected = await testAPIConnectivity();
    
    if (!apiConnected) {
      addTestResult('Test Suite', 'FAILED', 'API connectivity test failed');
      console.log(`TEST: Test Suite - FAILED: API connectivity test failed`);
      setIsTesting(false);
      return;
    }
    
    // Test 2: Image Generation (if image is selected)
    if (base64Image) {
      await testImageGeneration();
    } else {
      addTestResult('Test Suite', 'INFO', 'No image selected for generation test');
      console.log(`TEST: Test Suite - INFO: No image selected for generation test`);
    }
    
    addTestResult('Test Suite', 'COMPLETED', 'Test suite completed');
    console.log(`TEST: Test Suite - COMPLETED: Test suite completed`);
    setIsTesting(false);
  };

  const clearResults = () => {
    setTestResults([]);
    setSelectedImage(null);
    setBase64Image(null);
    setGeneratedImage(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>FASHN AI API Test</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Select Test Image (MODEL IMAGE)</Text>
          <Text style={styles.sectionSubtitle}>This is the user's photo (person) that will wear the clothing</Text>
          <TouchableOpacity style={styles.button} onPress={handlePickImage}>
            <Text style={styles.buttonText}>Pick Model Image</Text>
          </TouchableOpacity>
          {selectedImage && (
            <Image source={selectedImage} style={styles.previewImage} />
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Garment Image (PRODUCT)</Text>
          <Text style={styles.sectionSubtitle}>This is the clothing item that will be worn</Text>
          <Image source={{ uri: sampleGarmentImage }} style={styles.previewImage} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Run API Tests</Text>
          <TouchableOpacity 
            style={[styles.button, styles.primaryButton]} 
            onPress={runFullTest}
            disabled={isTesting}
          >
            {isTesting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Run Full Test</Text>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.button} onPress={clearResults}>
            <Text style={styles.buttonText}>Clear Results</Text>
          </TouchableOpacity>
        </View>

        {generatedImage && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Generated Image</Text>
            <Image source={generatedImage} style={styles.generatedImage} />
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Test Results</Text>
          {testResults.map((result) => (
            <View key={result.id} style={styles.resultItem}>
              <View style={styles.resultHeader}>
                <Text style={styles.resultStep}>{result.step}</Text>
                <Text style={[
                  styles.resultStatus,
                  { color: result.status === 'SUCCESS' ? '#4CAF50' : 
                          result.status === 'ERROR' ? '#F44336' : 
                          result.status === 'INFO' ? '#2196F3' : '#FF9800' }
                ]}>
                  {result.status}
                </Text>
              </View>
              <Text style={styles.resultMessage}>{result.message}</Text>
              <Text style={styles.resultTime}>{result.timestamp}</Text>
              {result.data && (
                <Text style={styles.resultData}>
                  Data: {JSON.stringify(result.data, null, 2)}
                </Text>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#D2691E',
    padding: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    fontStyle: 'italic',
  },
  button: {
    backgroundColor: '#e0e0e0',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryButton: {
    backgroundColor: '#D2691E',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  previewImage: {
    width: 200,
    height: 200,
    borderRadius: 10,
    marginTop: 10,
  },
  generatedImage: {
    width: '100%',
    height: 300,
    borderRadius: 10,
    marginTop: 10,
  },
  resultItem: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#D2691E',
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  resultStep: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  resultStatus: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  resultMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  resultTime: {
    fontSize: 12,
    color: '#999',
  },
  resultData: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    fontFamily: 'monospace',
  },
});

export default FASHNAITestScreen;