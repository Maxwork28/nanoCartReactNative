// Src/utils/firebaseAuth.js
import auth from "@react-native-firebase/auth";

/**
 * Send OTP to phone number with invisible reCAPTCHA
 * @param {string} phoneNumber - Phone number with country code
 * @returns {Promise} Firebase confirmation object
 */
export const sendOTP = async (phoneNumber) => {
  try {
    // Use invisible reCAPTCHA to prevent website redirect
    const confirmation = await auth().signInWithPhoneNumber(phoneNumber, true);
    return { success: true, confirmation };
  } catch (error) {
    console.error("Firebase sendOTP error:", error);
    return { success: false, error };
  }
};

/**
 * Verify OTP with Firebase
 * @param {Object} confirmation - Firebase confirmation object
 * @param {string} otp - 6-digit OTP
 * @returns {Promise} User credential with ID token
 */
export const verifyOTP = async (confirmation, otp) => {
  try {
    const userCredential = await confirmation.confirm(otp);
    const idToken = await userCredential.user.getIdToken();
    return { success: true, userCredential, idToken };
  } catch (error) {
    console.error("Firebase verifyOTP error:", error);
    return { success: false, error };
  }
};

/**
 * Get user-friendly error message from Firebase error
 * @param {Object} error - Firebase error object
 * @returns {string} User-friendly error message
 */
export const getFirebaseErrorMessage = (error) => {
  if (!error || !error.code) {
    return "An unexpected error occurred. Please try again.";
  }

  switch (error.code) {
    case "auth/invalid-phone-number":
      return "Invalid phone number format";
    case "auth/too-many-requests":
      return "Too many requests. Please try again later";
    case "auth/quota-exceeded":
      return "SMS quota exceeded. Please try again later";
    case "auth/captcha-check-failed":
      return "Verification failed. Please try again.";
    case "auth/network-request-failed":
      return "Network error. Please check your connection and try again.";
    case "auth/app-not-authorized":
      return "App not authorized. Please contact support.";
    case "auth/invalid-verification-code":
      return "Invalid OTP.";
    case "auth/session-expired":
      return "OTP has expired. Please request a new one.";
    case "auth/invalid-verification-id":
      return "Invalid verification session. Please try again.";
    default:
      return "Unable to send OTP. Please try again.";
  }
};

/**
 * Check if error is related to reCAPTCHA
 * @param {Object} error - Firebase error object
 * @returns {boolean} True if error is reCAPTCHA related
 */
export const isRecaptchaError = (error) => {
  if (!error || !error.code) return false;
  
  const recaptchaErrors = [
    "auth/captcha-check-failed",
    "auth/network-request-failed",
    "auth/app-not-authorized"
  ];
  
  return recaptchaErrors.includes(error.code);
}; 