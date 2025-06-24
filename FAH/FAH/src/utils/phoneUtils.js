/**
 * Phone number utilities for international formatting and validation
 */

// Regex patterns for phone validation
const PHONE_REGEX = /^\+[1-9]\d{1,14}$/; // E.164 format
const MOROCCO_REGEX = /^(?:\+212|0)[567]\d{8}$/; // Moroccan format

/**
 * Formats a phone number to E.164 international format
 * @param {string} phoneNumber - The phone number to format
 * @param {string} defaultCountryCode - Default country code to use if none provided (without +)
 * @returns {string} - The formatted phone number in E.164 format
 */
export function formatToE164(phoneNumber, defaultCountryCode = "212") {
  if (!phoneNumber) return "";

  // If already in E.164 format, return as is
  if (phoneNumber.startsWith("+") && PHONE_REGEX.test(phoneNumber)) {
    return phoneNumber;
  }

  // Remove any non-digit characters except the leading +
  const digits = phoneNumber.replace(/[^\d+]/g, "");

  // Handle different country formats
  if (digits.startsWith("00")) {
    // Convert 00XXX to +XXX (international dialing format)
    return "+" + digits.substring(2);
  }

  if (digits.startsWith("0")) {
    // Assume this is a national format number, add the default country code
    return "+" + defaultCountryCode + digits.substring(1);
  }

  // If no + or 0 prefix, assume it's a national number and add country code
  if (!digits.startsWith("+")) {
    return "+" + defaultCountryCode + digits;
  }

  return digits;
}

/**
 * Validates if a phone number is in a valid international format
 * @param {string} phoneNumber - The phone number to validate
 * @returns {boolean} - Whether the phone number is valid
 */
export function isValidPhoneNumber(phoneNumber) {
  const formattedNumber = formatToE164(phoneNumber);
  return PHONE_REGEX.test(formattedNumber);
}

/**
 * Formats a phone number for display based on country
 * @param {string} phoneNumber - The E.164 formatted phone number
 * @returns {string} - The formatted display number
 */
export function formatForDisplay(phoneNumber) {
  if (!phoneNumber) return "";

  // Format Moroccan numbers
  if (phoneNumber.startsWith("+212")) {
    const national = phoneNumber.substring(4);
    return `+212 ${national.substring(0, 1)} ${national.substring(
      1,
      3
    )} ${national.substring(3, 5)} ${national.substring(
      5,
      7
    )} ${national.substring(7)}`;
  }

  // Generic international format
  return phoneNumber.replace(/(\+\d{1,3})(\d{3})(\d{3})(\d{4})/, "$1 $2 $3 $4");
}

/**
 * Gets the country code from an E.164 formatted phone number
 * @param {string} phoneNumber - The phone number in E.164 format
 * @returns {string} - The country code with + prefix
 */
export function getCountryCode(phoneNumber) {
  if (!phoneNumber || !phoneNumber.startsWith("+")) return "";

  // Extract country code using regex
  const match = phoneNumber.match(/^\+(\d{1,3})/);
  return match ? "+" + match[1] : "";
}

/**
 * Detects the likely country from a phone number
 * @param {string} phoneNumber - The phone number
 * @returns {string} - The detected country code (ISO)
 */
export function detectCountry(phoneNumber) {
  const formatted = formatToE164(phoneNumber);

  // This is a simplified version - in production you'd use a library like libphonenumber-js
  if (formatted.startsWith("+212")) return "MA"; // Morocco
  if (formatted.startsWith("+1")) return "US"; // USA/Canada
  if (formatted.startsWith("+44")) return "GB"; // UK
  if (formatted.startsWith("+33")) return "FR"; // France
  if (formatted.startsWith("+49")) return "DE"; // Germany
  if (formatted.startsWith("+34")) return "ES"; // Spain

  return "UNKNOWN";
}
