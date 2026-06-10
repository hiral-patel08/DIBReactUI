import api from "./axiosConfig";

export const searchRecentProcesses = async (segment, referenceId) => {
  try {
    const response = await api.get(
      `/flowable-service/process-instances/recent`,
      {
        params: {
          segment,
          referenceId,
        },
      }
    );

    return response.data;

  } catch (error) {
    if (error.response) {
      console.error("Server Error:", error.response.data);
      throw new Error(error.response.data?.message || "Search failed");
    } else if (error.request) {
      console.error("Network Error:", error.request);
      throw new Error("Network error");
    } else {
      console.error("Error:", error.message);
      throw new Error(error.message);
    }
  }
};