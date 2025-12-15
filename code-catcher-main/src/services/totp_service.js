import { authenticator } from "otplib";

authenticator.options = { digits: 6, step: 30, algorithm: "SHA1" };

/**
 * Generates a 6-digit OTP code using a given secret
 * @param string secret
 */
export function generateTOTP(secret) {
  return authenticator.generate(secret);
}

/**
 * Returns the remaining time in seconds before it generates a new OTP code
 */
export function getRemainingTime() {
  return authenticator.timeRemaining();
}

/**
 * Validates if a given token is correct for the secret
 * @param string token
 * @param string secret
 */
export function validateSecret(token, secret) {
  return authenticator.check(token, secret);
}
