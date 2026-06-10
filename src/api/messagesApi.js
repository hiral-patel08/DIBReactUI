import api from "./axiosConfig";

// ✅ GET NOTIFICATIONS / MESSAGES (UPDATED)
export const getMessagesApi = async (sentTo, page = 0, size = 10) => {
  try {
    const response = await api.get(
      `/flowable-service/notifications`,
      {
        params: {
          sentTo ,   
          page,
          size,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Get Messages API error:", error.response || error);
    throw error;
  }
};