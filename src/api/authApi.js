import { clearStoredUser } from "../utils/auth";
import api from "./axiosConfig";
export const loginUser = async (username, password) => {
  try {
    const response = await api.post("/flowable-service/users/authenticate", {
      userId: username,
      password
    });
    console.log("login response is ", response)

    const data = response.data;
    if (!data?.token) {
      throw new Error("Invalid credentials");
    }
    return {
      username,
      token: data.token,
      firstname: data.firstname,
      lastname: data.lastname,
      branchCode: data.branchCode,
      regionCode: data.regionCode,
      groups: data.groups
    };
  } catch (error) {
    if (error instanceof Error && error.response?.status === 401) {
      throw new Error("Invalid username or password");
    }
    if (error instanceof Error && error.message === "Invalid credentials") {
      throw error;
    }
    throw new Error(
      error.response?.data?.message || "Login failed. Please try again."
    );
  }
};

export const logout = async () => {
  try {
    console.log("start logout API")
    await api.get(`/flowable-service/users/logout`);

    clearStoredUser();

    window.location.href = '/login';
  } catch (error) {
    console.error('Logout error:', error);

    clearStoredUser();

    window.location.href = '/auth2/login';
  }
};