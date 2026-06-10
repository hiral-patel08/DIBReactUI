import api from "./axiosConfig";

export const getPreviousTaskComments = async (processInstanceId) => {

  console.log("getTaskCommentsByProcessId");
  console.log("processInstanceId is ", processInstanceId);

  try {
    const response = await api.get(
      `/flowable-service/task-action-logs/process-instances/${processInstanceId}`
    );

    return response.data;

  } catch (error) {

    // 🔍 Server error (4xx, 5xx)
    if (error.response) {
      console.error("Server Error:", error.response.data);
      throw new Error(
        error.response.data?.message || "Failed to fetch comments"
      );
    }

    // 🌐 Network error
    else if (error.request) {
      console.error("Network Error:", error.request);
      throw new Error("Network error. Please check your connection.");
    }

    // ⚙️ Other errors
    else {
      console.error("Error:", error.message);
      throw new Error(error.message);
    }
  }
};