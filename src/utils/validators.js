// src/utils/validators.js

export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const validatePassword = (password) => {
  // Min 6 chars, nice to have but keeping it simple for hackathon
  return password.length >= 6;
};

export const validateRegistration = (email, password, confirmPassword) => {
  if (!email || !password || !confirmPassword) {
    return "All fields are required.";
  }
  if (!validateEmail(email)) {
    return "Please enter a valid email address.";
  }
  if (!validatePassword(password)) {
    return "Password must be at least 6 characters long.";
  }
  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }
  return null; // No errors
};