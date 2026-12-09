const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:6001";

// AUTH API
export const IS_LOGIN_API = `${API_BASE_URL}/api/v1/auth/is-login`;
export const GET_OTP_API = `${API_BASE_URL}/api/v1/auth/get-otp`;
export const REGISTER_API = `${API_BASE_URL}/api/v1/auth/register`;
export const VERIFY_OTP_API = `${API_BASE_URL}/api/v1/auth/verify-otp`;
export const LOGIN_API = `${API_BASE_URL}/api/v1/auth/login`;
export const LOGOUT_API = `${API_BASE_URL}/api/v1/auth/logout`;
export const CHANGE_PASSWORD = `${API_BASE_URL}/api/v1/auth/change-password`;
export const VERIFY_OTP_EMAIL_API = `${API_BASE_URL}/api/v1/auth/verify-otp-for-verify-email`;
export const GET_OTP_EMAIL_API = `${API_BASE_URL}/api/v1/auth/get-otp-for-verify-email`;

// CATEGORIES API
export const CREATE_CATEGORY = `${API_BASE_URL}/api/v1/categories/create`;
export const GET_ALL_CATEGORIES = `${API_BASE_URL}/api/v1/categories/get-all`;
export const CATEGORY_GET_BY_ID = `${API_BASE_URL}/api/v1/categories/get`;
export const UPDATE_CATEGORY = `${API_BASE_URL}/api/v1/categories/update`;
export const DELETE_CATEGORY = `${API_BASE_URL}/api/v1/categories/delete`;
export const BULK_INACTIVE_CATEGORIES = `${API_BASE_URL}/api/v1/categories/bulk-inactive`;
export const GET_ACTIVE_CATEGORIES = `${API_BASE_URL}/api/v1/categories/get-active`;

// PRODUCTS API
export const CREATE_PRODUCT = `${API_BASE_URL}/api/v1/products/create`;
export const GET_ALL_PRODUCTS = `${API_BASE_URL}/api/v1/products/get-all`;
export const PRODUCT_GET_BY_ID = `${API_BASE_URL}/api/v1/products/get`;
export const UPDATE_PRODUCT = `${API_BASE_URL}/api/v1/products/update`;
export const DELETE_PRODUCT = `${API_BASE_URL}/api/v1/products/delete`;
export const BULK_INACTIVE_PRODUCTS = `${API_BASE_URL}/api/v1/products/bulk-inactive`;

// USERS API
export const CREATE_USER = `${API_BASE_URL}/api/v1/users/create`;
export const GET_ALL_USERS = `${API_BASE_URL}/api/v1/users/get-all`;
export const USER_GET_BY_ID = `${API_BASE_URL}/api/v1/users/get`;
export const UPDATE_USER = `${API_BASE_URL}/api/v1/users/update`;
export const DELETE_USER = `${API_BASE_URL}/api/v1/users/delete`;
export const BULK_INACTIVE_USERS = `${API_BASE_URL}/api/v1/users/bulk-inactive`;
