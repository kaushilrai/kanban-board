import axios from "axios";
import axiosInstance from "./axiosInstance";
import { setAuthData } from "../utils/tokenService";

const AUTH_URL = `${process.env.REACT_APP_AUTH_BASE_URL}/auth`;

export const login = async (data) => {
  const response = await axios.post(`${AUTH_URL}/login`, data);

  const { token, role, userId, profileImageUrl } = response.data;
  setAuthData({ token, role, userId });

  if (profileImageUrl) {
    localStorage.setItem("profileImageUrl", profileImageUrl);
  } else {
    localStorage.removeItem("profileImageUrl");
  }

  return response.data;
};

export const register = (data) =>
  axios.post(`${AUTH_URL}/register`, data);

export const approveUser = (email) =>
  axiosInstance.put(`/auth/approve/${email}`);

export const forgotPassword = (email) =>
  axios.post(`${AUTH_URL}/password/forgot`, { email });

export const resetPassword = (payload) =>
  axios.post(`${AUTH_URL}/password/reset`, payload);

export const getApprovedEmployees = async () => {
  const response = await axiosInstance.get(
    `${process.env.REACT_APP_AUTH_BASE_URL}/auth/employees/approved`
  );
  return response.data;
};

export const uploadProfileImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await axiosInstance.post(
    `${process.env.REACT_APP_AUTH_BASE_URL}/auth/profile/image`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }
  );

  return response.data;
};

