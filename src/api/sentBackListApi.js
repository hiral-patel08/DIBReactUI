import api from "./axiosConfig";

export const getSentBackList = async (processId, from = 0, to = 10) => {
    console.log("processId is ",processId)
    try {
        const response = await api.get(
            `/flowable-service/historic-tasks/completed/process-instances/${processId}`,
            {
                params: { from, to },
            }
        );
        console.log("response is ",response)

        return response.data;

    } catch (error) {
        // 🔍 Handle different error cases
        if (error.response) {
            // Server responded with error status (4xx, 5xx)
            console.error("Server Error:", error.response.data);
            throw new Error(error.response.data?.message || "Server Error");
        }

        else if (error.request) {
            // Request made but no response
            console.error("Network Error:", error.request);
            throw new Error("Network error. Please check your connection.");
        }

        else {
            // Something else happened
            console.error("Error:", error.message);
            throw new Error(error.message);
        }
    }
};